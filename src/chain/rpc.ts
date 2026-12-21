import {
  Account,
  authorizeEntry,
  BASE_FEE,
  Contract,
  type Keypair,
  rpc,
  type Transaction,
  TransactionBuilder,
  type xdr,
} from "@stellar/stellar-sdk";
import {
  contractErrorFromDiagnostics,
  contractErrorFromText,
  contractEventsOf,
  type DecodedContractError,
  diagnosticEventsOf,
} from "./contract-errors.js";

/** Timebounds for ordinary transactions. */
export const TX_TIMEOUT_SECONDS = 120;
/** Timebounds for a transaction prepared now and submitted later (the freeze beat). */
export const PRESIGN_TIMEOUT_SECONDS = 600;
/** Ledgers an address-credential auth entry stays valid after the simulation's latest ledger. */
export const AUTH_VALID_LEDGERS = 720;
/** A well-known unfunded account used as the source of read-only simulations. */
export const NULL_ACCOUNT = "GAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAWHF";

/** The subset of `rpc.Api.SendTransactionResponse` this module reads. */
export interface SendResultLike {
  status: rpc.Api.SendTransactionStatus;
  hash: string;
  errorResult?: xdr.TransactionResult;
}

/** The subset of `rpc.Api.GetTransactionResponse` this module reads. */
export interface TxResultLike {
  status: rpc.Api.GetTransactionStatus;
  txHash: string;
  ledger?: number;
  createdAt?: number;
  returnValue?: xdr.ScVal;
  diagnosticEventsXdr?: xdr.DiagnosticEvent[];
  resultMetaXdr?: xdr.TransactionMeta;
}

/** The RPC methods this project uses. `rpc.Server` satisfies it; tests pass a fake. */
export interface RpcLike {
  getAccount(address: string): Promise<Account>;
  simulateTransaction(tx: Transaction): Promise<rpc.Api.SimulateTransactionResponse>;
  sendTransaction(tx: Transaction): Promise<SendResultLike>;
  pollTransaction(
    hash: string,
    opts?: { attempts?: number; sleepStrategy?: (iter: number) => number },
  ): Promise<TxResultLike>;
  getLedgerEntries(...keys: xdr.LedgerKey[]): Promise<rpc.Api.GetLedgerEntriesResponse>;
}

/** One contract invocation. */
export interface ContractCall {
  contractId: string;
  method: string;
  args: xdr.ScVal[];
}

/** A transaction the network has applied, successfully or not. */
export interface TxOutcome {
  hash: string;
  status: "SUCCESS" | "FAILED";
  ledger: number;
  /** ISO-8601 close time of the ledger that applied it. */
  closedAt: string;
  returnValue?: xdr.ScVal;
  /** Contract events the transaction emitted (empty when it failed). */
  events: xdr.ContractEvent[];
  diagnosticEvents: xdr.DiagnosticEvent[];
}

/** Simulation refused the call. `contractErrorCode` is set when the refusal was a contract error. */
export class SimulationFailed extends Error {
  readonly contractErrorCode: number | undefined;
  constructor(
    readonly label: string,
    readonly detail: string,
  ) {
    super(`simulation of ${label} failed: ${detail.split("\n")[0] ?? detail}`);
    this.name = "SimulationFailed";
    this.contractErrorCode = contractErrorFromText(detail);
  }
}

/** The network rejected a transaction before applying it, or it never appeared. */
export class SubmitFailed extends Error {
  constructor(
    message: string,
    readonly hash: string,
  ) {
    super(message);
    this.name = "SubmitFailed";
  }
}

/** The network applied a transaction and it failed. */
export class TxFailed extends Error {
  constructor(
    readonly outcome: TxOutcome,
    readonly contractErrorCode: number | undefined,
  ) {
    super(`transaction ${outcome.hash} failed${contractErrorCode === undefined ? "" : ` with contract error #${contractErrorCode}`}`);
    this.name = "TxFailed";
  }
}

export function callLabel(call: ContractCall): string {
  return `${call.method} on ${call.contractId}`;
}

/** Builds an unsigned transaction from `source`'s current sequence number. */
export async function buildTx(
  server: Pick<RpcLike, "getAccount">,
  networkPassphrase: string,
  source: string,
  operations: xdr.Operation[],
  timeoutSeconds: number = TX_TIMEOUT_SECONDS,
): Promise<Transaction> {
  const account = await server.getAccount(source);
  const builder = new TransactionBuilder(account, { fee: BASE_FEE, networkPassphrase });
  for (const operation of operations) builder.addOperation(operation);
  return builder.setTimeout(timeoutSeconds).build();
}

/** Converts a finished `getTransaction` result into a `TxOutcome`. */
export function outcomeOf(result: TxResultLike): TxOutcome {
  if (result.status === rpc.Api.GetTransactionStatus.NOT_FOUND) {
    throw new SubmitFailed(`transaction ${result.txHash} was not found`, result.txHash);
  }
  return {
    hash: result.txHash,
    status: result.status === rpc.Api.GetTransactionStatus.SUCCESS ? "SUCCESS" : "FAILED",
    ledger: result.ledger ?? 0,
    closedAt: new Date((result.createdAt ?? 0) * 1000).toISOString(),
    returnValue: result.returnValue,
    events: contractEventsOf(result),
    diagnosticEvents: diagnosticEventsOf(result),
  };
}

/** Sends a signed transaction and polls until the network applies it. Returns FAILED outcomes too. */
export async function send(
  server: Pick<RpcLike, "sendTransaction" | "pollTransaction">,
  tx: Transaction,
): Promise<TxOutcome> {
  const sent = await server.sendTransaction(tx);
  if (sent.status === "ERROR" || sent.status === "TRY_AGAIN_LATER") {
    const reason = sent.errorResult?.result.type ?? sent.status;
    throw new SubmitFailed(`sendTransaction returned ${sent.status} (${reason}) for ${sent.hash}`, sent.hash);
  }
  const final = await server.pollTransaction(sent.hash, { attempts: 60, sleepStrategy: () => 1_000 });
  return outcomeOf(final);
}

/** Builds, signs by `source` and every extra signer, sends, and requires SUCCESS. For classic operations. */
export async function submitOps(
  server: RpcLike,
  networkPassphrase: string,
  source: Keypair,
  operations: xdr.Operation[],
  extraSigners: Keypair[] = [],
): Promise<TxOutcome> {
  const tx = await buildTx(server, networkPassphrase, source.publicKey(), operations);
  tx.sign(source, ...extraSigners);
  const outcome = await send(server, tx);
  if (outcome.status !== "SUCCESS") throw new TxFailed(outcome, contractErrorFromDiagnostics(outcome.diagnosticEvents));
  return outcome;
}

/**
 * Prepare now, submit later: builds a one-operation Soroban transaction with `signer` as source,
 * simulates it, signs any address-credential auth entry to expire `authValidLedgers` after the
 * simulation's latest ledger, assembles the footprint and fee, and signs the envelope.
 */
export async function prepareSigned(
  server: RpcLike,
  networkPassphrase: string,
  signer: Keypair,
  operation: xdr.Operation,
  label: string,
  options: { timeoutSeconds?: number; authValidLedgers?: number } = {},
): Promise<Transaction> {
  const timeoutSeconds = options.timeoutSeconds ?? TX_TIMEOUT_SECONDS;
  const authValidLedgers = options.authValidLedgers ?? AUTH_VALID_LEDGERS;
  const tx = await buildTx(server, networkPassphrase, signer.publicKey(), [operation], timeoutSeconds);
  const simulation = await server.simulateTransaction(tx);
  if (rpc.Api.isSimulationError(simulation)) throw new SimulationFailed(label, simulation.error);
  if (rpc.Api.isSimulationRestore(simulation)) {
    throw new SimulationFailed(label, "archived ledger entries must be restored first");
  }
  if (simulation.result !== undefined) {
    const validUntil = simulation.latestLedger + authValidLedgers;
    simulation.result.auth = await Promise.all(
      simulation.result.auth.map((entry) =>
        entry.credentials.type === "sorobanCredentialsSourceAccount"
          ? entry
          : authorizeEntry(entry, signer, validUntil, networkPassphrase),
      ),
    );
  }
  const prepared = rpc.assembleTransaction(tx, simulation).build();
  prepared.sign(signer);
  return prepared;
}

/** Prepares, signs and sends one Soroban operation; requires SUCCESS. */
export async function submitSoroban(
  server: RpcLike,
  networkPassphrase: string,
  signer: Keypair,
  operation: xdr.Operation,
  label: string,
  contractId?: string,
): Promise<TxOutcome> {
  const tx = await prepareSigned(server, networkPassphrase, signer, operation, label);
  const outcome = await send(server, tx);
  if (outcome.status !== "SUCCESS") {
    throw new TxFailed(outcome, contractErrorFromDiagnostics(outcome.diagnosticEvents, contractId));
  }
  return outcome;
}

/** Invokes a contract function signed by `signer` (also the transaction source); requires SUCCESS. */
export async function invoke(
  server: RpcLike,
  networkPassphrase: string,
  signer: Keypair,
  call: ContractCall,
): Promise<TxOutcome> {
  const operation = new Contract(call.contractId).call(call.method, ...call.args);
  return submitSoroban(server, networkPassphrase, signer, operation, callLabel(call), call.contractId);
}

/** Simulates a read-only call (from `source`, default an unfunded null account) and returns its value. */
export async function simulateRead(
  server: Pick<RpcLike, "simulateTransaction">,
  networkPassphrase: string,
  call: ContractCall,
  source: string = NULL_ACCOUNT,
): Promise<xdr.ScVal> {
  const tx = new TransactionBuilder(new Account(source, "0"), { fee: BASE_FEE, networkPassphrase })
    .addOperation(new Contract(call.contractId).call(call.method, ...call.args))
    .setTimeout(TX_TIMEOUT_SECONDS)
    .build();
  const simulation = await server.simulateTransaction(tx);
  if (rpc.Api.isSimulationError(simulation)) throw new SimulationFailed(callLabel(call), simulation.error);
  if (simulation.result === undefined) throw new SimulationFailed(callLabel(call), "no result returned");
  return simulation.result.retval;
}

/**
 * Names the contract error behind a FAILED transaction: from its diagnostic events when the RPC
 * returned them (`tx-diagnostics`), else by simulating the same call again from the same source
 * (`resimulation`). Undefined when neither yields a contract error.
 */
export async function explainFailure(
  server: Pick<RpcLike, "simulateTransaction">,
  networkPassphrase: string,
  outcome: TxOutcome,
  call: ContractCall,
  source: string,
): Promise<DecodedContractError | undefined> {
  const fromDiagnostics = contractErrorFromDiagnostics(outcome.diagnosticEvents, call.contractId);
  if (fromDiagnostics !== undefined) return { code: fromDiagnostics, source: "tx-diagnostics" };
  try {
    await simulateRead(server, networkPassphrase, call, source);
  } catch (error) {
    if (error instanceof SimulationFailed && error.contractErrorCode !== undefined) {
      return { code: error.contractErrorCode, source: "resimulation" };
    }
    throw error;
  }
  return undefined;
}
