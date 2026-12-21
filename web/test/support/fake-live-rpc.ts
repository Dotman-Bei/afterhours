import { Address, rpc, SorobanDataBuilder, type Transaction, xdr } from "@stellar/stellar-sdk";
import type { LiveRpc } from "../../src/data/live";
import type { Snapshot } from "../../src/data/types";

/** An in-memory `LiveRpc`: answers views by method name, events from scripted pages, and records requests. */
export class FakeLiveRpc implements LiveRpc {
  latest: number | Error = 2_000;
  exists = true;
  health = { oldestLedger: 500, latestLedger: 2_000 };
  readonly views = new Map<string, xdr.ScVal | Error>();
  readonly pages: rpc.Api.GetEventsResponse[] = [];
  readonly eventRequests: rpc.Api.GetEventsRequest[] = [];
  /** Methods (view names, or "getEvents") that never answer. */
  readonly hang = new Set<string>();

  async getLatestLedger(): Promise<{ sequence: number }> {
    if (this.latest instanceof Error) throw this.latest;
    return { sequence: this.latest };
  }

  async getHealth(): Promise<{ oldestLedger: number; latestLedger: number }> {
    return this.health;
  }

  async getLedgerEntries(): Promise<{ entries: unknown[] }> {
    return { entries: this.exists ? [{}] : [] };
  }

  simulateTransaction(tx: Transaction): Promise<rpc.Api.SimulateTransactionResponse> {
    const op = tx.operations[0];
    const method = op?.type === "invokeHostFunction" && op.func.type === "hostFunctionTypeInvokeContract" ? op.func.invokeContract.functionName.toString() : "";
    if (this.hang.has(method)) return new Promise(() => undefined);
    const answer = this.views.get(method);
    if (answer instanceof Error) return Promise.reject(answer);
    if (answer === undefined) return Promise.resolve(rpc.parseRawSimulation({ id: "1", latestLedger: 2_000, error: `no view ${method}`, events: [] }));
    return Promise.resolve(
      rpc.parseRawSimulation({
        id: "1",
        latestLedger: 2_000,
        minResourceFee: "100",
        transactionData: new SorobanDataBuilder().build().toXdr("base64"),
        results: [{ auth: [], xdr: answer.toXdr("base64") }],
        events: [],
      }),
    );
  }

  getEvents(request: rpc.Api.GetEventsRequest): Promise<rpc.Api.GetEventsResponse> {
    this.eventRequests.push(request);
    if (this.hang.has("getEvents")) return new Promise(() => undefined);
    return Promise.resolve(this.pages.shift() ?? eventsPage([], "end"));
  }
}

export const sym = (s: string): xdr.ScVal => xdr.ScVal.scvSymbol(s);
export const i128 = (n: bigint): xdr.ScVal => xdr.ScVal.scvI128(new xdr.Int128Parts({ hi: n >> 64n, lo: BigInt.asUintN(64, n) }));
export const u64 = (n: bigint): xdr.ScVal => xdr.ScVal.scvU64(n);
export const u32 = (n: number): xdr.ScVal => xdr.ScVal.scvU32(n);
export const addr = (id: string): xdr.ScVal => new Address(id).toScVal();
export const struct = (fields: Array<[string, xdr.ScVal]>): xdr.ScVal =>
  xdr.ScVal.scvMap(fields.map(([key, val]) => new xdr.ScMapEntry({ key: sym(key), val })));

export function exitEvent(seller: string, shares: bigint, payout: bigint, ledger: number, txHash: string): rpc.Api.EventResponse {
  return {
    id: `${ledger}-${txHash.slice(0, 4)}`,
    type: "contract",
    ledger,
    ledgerClosedAt: "2026-12-28T10:00:00Z",
    transactionIndex: 1,
    operationIndex: 0,
    txHash,
    topic: [sym("exit"), addr(seller)],
    value: struct([
      ["nav", i128(10_000_000n)],
      ["payout", i128(payout)],
      ["shares", i128(shares)],
    ]),
  };
}

export function eventsPage(events: rpc.Api.EventResponse[], cursor: string): rpc.Api.GetEventsResponse {
  return { events, cursor, latestLedger: 2_000, oldestLedger: 500, latestLedgerCloseTime: "0", oldestLedgerCloseTime: "0" };
}

/** Answers the desk's `config`/`state`, the feed's `lastprice` and the SAC's `authorized` like a live reference desk. */
export function withDeskViews(fake: FakeLiveRpc, snapshot: Snapshot): FakeLiveRpc {
  fake.views.set(
    "config",
    struct([
      ["admin", addr(snapshot.assets.fund.issuer)],
      ["dollar", addr(snapshot.contracts.dollarSac)],
      ["fund", addr(snapshot.contracts.fundSac)],
      ["nav_decimals", u32(7)],
      ["nav_feed", addr(snapshot.contracts.navFeed)],
      ["params", struct([["fee_bps", u32(10)], ["max_nav_age", u64(345_600n)], ["max_nav_change_bps", u32(100)], ["max_settle_delay", u64(604_800n)]])],
      ["redemption_agent", addr(snapshot.assets.fund.issuer)],
    ]),
  );
  fake.views.set(
    "state",
    struct([
      ["cash", i128(250_144_000_000n)],
      ["inventory", i128(0n)],
      ["lp_supply", i128(250_000_000_000n)],
      ["next_redemption_id", u64(2n)],
      ["overdue", i128(0n)],
      ["receivables", i128(0n)],
    ]),
  );
  fake.views.set("lastprice", struct([["price", i128(10_002_000n)], ["timestamp", u64(1_798_400_000n)]]));
  fake.views.set("authorized", xdr.ScVal.scvBool(true));
  return fake;
}
