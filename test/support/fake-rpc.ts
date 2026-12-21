import { Account, rpc, SorobanDataBuilder, type Transaction, xdr } from "@stellar/stellar-sdk";
import type { RpcLike, SendResultLike, TxResultLike } from "../../src/chain/rpc.js";

/** What the fake answers for one simulation: a return value (success) or a host error string. */
export type SimulationScript = { retval: xdr.ScVal; auth?: xdr.SorobanAuthorizationEntry[] } | { error: string };

/** A successful simulation response, parsed the way `rpc.Server` returns it. */
export function simulationSuccess(retval: xdr.ScVal, auth: xdr.SorobanAuthorizationEntry[] = [], latestLedger = 1_000) {
  return rpc.parseRawSimulation({
    id: "1",
    latestLedger,
    minResourceFee: "100",
    transactionData: new SorobanDataBuilder().build().toXdr("base64"),
    results: [{ auth: auth.map((a) => a.toXdr("base64")), xdr: retval.toXdr("base64") }],
    events: [],
  });
}

/** A failed simulation response. */
export function simulationError(error: string) {
  return rpc.parseRawSimulation({ id: "1", latestLedger: 1_000, error, events: [] });
}

/**
 * An in-memory `RpcLike`. Simulations and transaction results are answered from queues the test
 * fills; every simulated and sent transaction is recorded.
 */
export class FakeRpc implements RpcLike {
  readonly simulated: Transaction[] = [];
  readonly sent: Transaction[] = [];
  readonly simulations: SimulationScript[] = [];
  readonly results: Array<Partial<TxResultLike>> = [];
  /** Ledger entries by base64 key XDR; `getLedgerEntries` returns the ones present. */
  readonly ledger: Map<string, xdr.LedgerEntryData> = new Map();
  sendStatus: SendResultLike["status"] = "PENDING";
  private sequence = 100n;
  private ledgerSeq = 5_000;

  async getAccount(address: string): Promise<Account> {
    this.sequence += 1n;
    return new Account(address, this.sequence.toString());
  }

  async simulateTransaction(tx: Transaction): Promise<rpc.Api.SimulateTransactionResponse> {
    this.simulated.push(tx);
    const next = this.simulations.shift() ?? { retval: xdr.ScVal.scvVoid() };
    return "error" in next ? simulationError(next.error) : simulationSuccess(next.retval, next.auth ?? []);
  }

  async sendTransaction(tx: Transaction): Promise<SendResultLike> {
    this.sent.push(tx);
    return { status: this.sendStatus, hash: Buffer.from(tx.hash()).toString("hex") };
  }

  async pollTransaction(hash: string): Promise<TxResultLike> {
    this.ledgerSeq += 1;
    const next = this.results.shift() ?? {};
    return {
      status: rpc.Api.GetTransactionStatus.SUCCESS,
      txHash: hash,
      ledger: this.ledgerSeq,
      createdAt: 1_766_000_000 + this.ledgerSeq,
      ...next,
    };
  }

  async getLedgerEntries(...keys: xdr.LedgerKey[]): Promise<rpc.Api.GetLedgerEntriesResponse> {
    const entries: rpc.Api.LedgerEntryResult[] = [];
    for (const key of keys) {
      const val = this.ledger.get(key.toXdr("base64"));
      if (val !== undefined) entries.push({ key, val });
    }
    return { entries, latestLedger: this.ledgerSeq };
  }
}
