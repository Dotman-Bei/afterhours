import { randomBytes } from "node:crypto";
import { pathToFileURL } from "node:url";
import { Asset, Contract, Keypair, rpc, StrKey, xdr } from "@stellar/stellar-sdk";
import { authorizeOp, ISSUER_FLAGS, issuerFlagOps, paymentOp, trustOp } from "../chain/classic.js";
import { type ChainConfig, loadConfig } from "../chain/config.js";
import { contractErrorFromDiagnostics } from "../chain/contract-errors.js";
import { deployAssetContract } from "../chain/deploy.js";
import { type FetchLike, fundAccount } from "../chain/friendbot.js";
import {
  AUTH_VALID_LEDGERS,
  type ContractCall,
  explainFailure,
  invoke,
  PRESIGN_TIMEOUT_SECONDS,
  prepareSigned,
  type RpcLike,
  send,
  SimulationFailed,
  simulateRead,
  submitOps,
  TxFailed,
} from "../chain/rpc.js";
import { addressVal, bigintOf, boolOf, i128Val } from "../chain/values.js";
import { PROBE_CLAIMS, PROBE_SCHEMA, type ProbeId, type ProbeItem, type ProbeReport, writeProbeFiles } from "./report.js";

export interface ProbeDeps {
  server: RpcLike;
  fetchFn: FetchLike;
  config: ChainConfig;
  log: (line: string) => void;
}

/** The issuer account's flags, read from its ledger entry. */
export async function accountFlags(server: Pick<RpcLike, "getLedgerEntries">, accountId: string): Promise<number> {
  const key = xdr.LedgerKey.account(new xdr.LedgerKeyAccount({ accountId: Keypair.fromPublicKey(accountId).xdrPublicKey() }));
  const entry = (await server.getLedgerEntries(key)).entries[0];
  if (entry === undefined || entry.val.type !== "account") throw new Error(`no account entry for ${accountId}`);
  return entry.val.account.flags;
}

function describeError(error: unknown): string {
  if (error instanceof SimulationFailed) return `refused in simulation (${error.detail.split("\n")[0] ?? ""})`;
  if (error instanceof TxFailed) return `failed on-chain in ${error.outcome.hash}`;
  return error instanceof Error ? error.message : String(error);
}

/** Runs P1 to P5 against testnet with fresh Friendbot keys and no custom wasm. */
export async function runProbe(deps: ProbeDeps): Promise<ProbeReport> {
  const { server, fetchFn, config, log } = deps;
  const passphrase = config.networkPassphrase;
  const issuer = Keypair.random();
  const holderA = Keypair.random();
  const holderB = Keypair.random();
  for (const [name, keypair] of [["issuer", issuer], ["holder A", holderA], ["holder B", holderB]] as const) {
    await fundAccount(fetchFn, config.friendbotUrl, keypair.publicKey());
    log(`funded ${name} ${keypair.publicKey()}`);
  }

  const items: ProbeItem[] = [];
  const record = (id: ProbeId, confirmed: boolean, observed: string, txHashes: string[]): void => {
    items.push({ id, ...PROBE_CLAIMS[id], observed, status: confirmed ? "confirmed" : "contradicted", txHashes });
    log(`${id} ${confirmed ? "confirmed" : "CONTRADICTED"}: ${observed}`);
  };

  // Flags first: clawback is fixed on a balance or trustline when it is created.
  const flagsTx = await submitOps(server, passphrase, issuer, issuerFlagOps(issuer.publicKey()));
  const flags = await accountFlags(server, issuer.publicKey());
  const asset = new Asset("AHPROBE", issuer.publicKey());
  const sac = await deployAssetContract(server, passphrase, issuer, asset);
  log(`SAC ${sac.contractId}`);
  const standIn = StrKey.encodeContract(randomBytes(32));
  const sacCall = (method: string, args: xdr.ScVal[]): ContractCall => ({ contractId: sac.contractId, method, args });
  const authorized = async (id: string): Promise<boolean> =>
    boolOf(await simulateRead(server, passphrase, sacCall("authorized", [addressVal(id)])));
  const balance = async (id: string): Promise<bigint> =>
    bigintOf(await simulateRead(server, passphrase, sacCall("balance", [addressVal(id)])));

  // P1: a contract address needs the issuer's set_authorized before it can hold the asset.
  let p1Ok = false;
  try {
    const before = await authorized(standIn);
    let refusal = "accepted";
    try {
      await invoke(server, passphrase, issuer, sacCall("mint", [addressVal(standIn), i128Val(1_000n)]));
    } catch (error) {
      refusal = describeError(error);
    }
    const authTx = await invoke(server, passphrase, issuer, sacCall("set_authorized", [addressVal(standIn), xdr.ScVal.scvBool(true)]));
    const after = await authorized(standIn);
    const mintTx = await invoke(server, passphrase, issuer, sacCall("mint", [addressVal(standIn), i128Val(1_000n)]));
    const held = await balance(standIn);
    p1Ok = before === false && refusal !== "accepted" && after === true && held === 1_000n;
    record("P1", p1Ok, `authorized before: ${before}; first mint: ${refusal}; authorized after set_authorized: ${after}; balance after mint: ${held}`, [
      authTx.hash,
      mintTx.hash,
    ]);
  } catch (error) {
    record("P1", false, describeError(error), []);
  }

  // P2: clawback from the contract balance.
  try {
    const clawTx = await invoke(server, passphrase, issuer, sacCall("clawback", [addressVal(standIn), i128Val(400n)]));
    const held = await balance(standIn);
    record("P2", held === 600n, `clawback(C, 400) succeeded; balance now ${held}`, [clawTx.hash]);
  } catch (error) {
    record("P2", false, describeError(error), []);
  }

  // P3: a SAC transfer to the issuer burns.
  try {
    const setup = await submitOps(
      server,
      passphrase,
      issuer,
      [trustOp(holderA.publicKey(), asset), authorizeOp(issuer.publicKey(), holderA.publicKey(), asset, true), paymentOp(issuer.publicKey(), holderA.publicKey(), asset, 10_000n)],
      [holderA],
    );
    const before = await balance(holderA.publicKey());
    const burnTx = await invoke(server, passphrase, holderA, sacCall("transfer", [addressVal(holderA.publicKey()), addressVal(issuer.publicKey()), i128Val(2_500n)]));
    const after = await balance(holderA.publicKey());
    record("P3", before - after === 2_500n, `transfer(holder, issuer, 2500) succeeded; holder balance ${before} -> ${after}`, [setup.hash, burnTx.hash]);
  } catch (error) {
    record("P3", false, describeError(error), []);
  }

  // P4 and P5: freeze a holder after it pre-signed a transfer, then submit the transfer.
  try {
    const setup = await submitOps(
      server,
      passphrase,
      issuer,
      [trustOp(holderB.publicKey(), asset), authorizeOp(issuer.publicKey(), holderB.publicKey(), asset, true), paymentOp(issuer.publicKey(), holderB.publicKey(), asset, 10_000n)],
      [holderB],
    );
    const before = await authorized(holderB.publicKey());
    const transfer = sacCall("transfer", [addressVal(holderB.publicKey()), addressVal(standIn), i128Val(1_000n)]);
    const presigned = await prepareSigned(
      server,
      passphrase,
      holderB,
      new Contract(transfer.contractId).call(transfer.method, ...transfer.args),
      "pre-signed transfer",
      { timeoutSeconds: PRESIGN_TIMEOUT_SECONDS, authValidLedgers: AUTH_VALID_LEDGERS },
    );
    const freezeTx = await submitOps(server, passphrase, issuer, [authorizeOp(issuer.publicKey(), holderB.publicKey(), asset, false)]);
    const after = await authorized(holderB.publicKey());
    record(
      "P4",
      flags === ISSUER_FLAGS && before === true && after === false,
      `issuer flags read back as ${flags}; holder authorized before freeze: ${before}; after: ${after}`,
      [flagsTx.hash, setup.hash, freezeTx.hash],
    );

    const outcome = await send(server, presigned);
    const carried = contractErrorFromDiagnostics(outcome.diagnosticEvents, sac.contractId) !== undefined;
    const decoded = outcome.status === "FAILED" ? await explainFailure(server, passphrase, outcome, transfer, holderB.publicKey()) : undefined;
    record(
      "P5",
      outcome.status === "FAILED",
      `pre-signed transfer status ${outcome.status}; diagnostics carry the contract error: ${carried}; decoded: ${
        decoded === undefined ? "none" : `#${decoded.code} via ${decoded.source}`
      }`,
      [outcome.hash],
    );
    return finish(outcome.hash, carried, decoded ?? null);
  } catch (error) {
    record("P4", false, describeError(error), []);
    record("P5", false, describeError(error), []);
    return finish("", false, null);
  }

  function finish(failedTxHash: string, diagnosticsCarryError: boolean, decoded: ProbeReport["p5"]["decoded"]): ProbeReport {
    return {
      schema: PROBE_SCHEMA,
      network: "testnet",
      networkPassphrase: passphrase,
      rpcUrl: config.rpcUrl,
      ranAt: new Date().toISOString(),
      sdk: "@stellar/stellar-sdk 17.4.0",
      asset: { code: asset.getCode(), issuer: issuer.publicKey(), sac: sac.contractId },
      standInContract: standIn,
      p5: { failedTxHash, diagnosticsCarryError, decoded },
      items,
    };
  }
}

async function main(): Promise<void> {
  const config = loadConfig();
  const report = await runProbe({ server: new rpc.Server(config.rpcUrl), fetchFn: fetch, config, log: console.log });
  writeProbeFiles(report, "docs/probe");
  const confirmed = report.items.filter((item) => item.status === "confirmed").length;
  console.log(`wrote docs/probe/sac-probe.json and docs/probe/sac-probe.md: ${confirmed}/5 confirmed`);
}

if (process.argv[1] !== undefined && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main().catch((error: unknown) => {
    console.error(error);
    process.exitCode = 1;
  });
}
