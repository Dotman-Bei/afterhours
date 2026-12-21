import { xdr } from "@stellar/stellar-sdk";
import type { LiveRpc } from "./live";
import { addressOf, bigintOf, field, structOf, symbolOf } from "./scval";
import type { ExitRow, Snapshot } from "./types";

export const EXIT_ROWS = 20;
const PAGE_LIMIT = 100;
const MAX_PAGES = 20;

/** An `exit` event (topics `["exit", seller]`, data `{ nav, payout, shares }`) as a row; `undefined` for any other event. */
export function exitRowOf(event: { topic: xdr.ScVal[]; value: xdr.ScVal; txHash: string; ledger: number; ledgerClosedAt: string }): ExitRow | undefined {
  const [name, seller] = event.topic;
  if (name === undefined || seller === undefined || name.type !== "scvSymbol" || symbolOf(name) !== "exit") return undefined;
  const data = structOf(event.value);
  return {
    seller: addressOf(seller),
    shares: bigintOf(field(data, "shares")),
    payout: bigintOf(field(data, "payout")),
    nav: bigintOf(field(data, "nav")),
    txHash: event.txHash,
    ledger: event.ledger,
    closedAt: event.ledgerClosedAt,
    source: "live",
  };
}

export interface LiveExits {
  rows: ExitRow[];
  /** True when the RPC no longer holds events from the desk's deployment ledger. */
  expired: boolean;
}

/** Every `exit` event the RPC still holds for the desk, oldest first. */
export async function readLiveExits(server: Pick<LiveRpc, "getHealth" | "getEvents">, snapshot: Snapshot): Promise<LiveExits> {
  const health = await server.getHealth();
  const expired = health.oldestLedger > snapshot.deployedLedger;
  const filters = [{ type: "contract" as const, contractIds: [snapshot.contracts.desk], topics: [[xdr.ScVal.scvSymbol("exit").toXdr("base64"), "*"]] }];
  const rows: ExitRow[] = [];
  let page = await server.getEvents({ filters, startLedger: Math.max(snapshot.deployedLedger, health.oldestLedger), limit: PAGE_LIMIT });
  for (let n = 1; ; n += 1) {
    for (const event of page.events) {
      const row = exitRowOf(event);
      if (row !== undefined) rows.push(row);
    }
    if (page.events.length < PAGE_LIMIT || n >= MAX_PAGES) break;
    page = await server.getEvents({ filters, cursor: page.cursor, limit: PAGE_LIMIT });
  }
  return { rows, expired };
}

/** The newest `EXIT_ROWS` rows, newest first, one per transaction. */
export function latestExits(rows: readonly ExitRow[]): ExitRow[] {
  const byHash = new Map<string, ExitRow>();
  for (const row of rows) if (!byHash.has(row.txHash) || row.source === "live") byHash.set(row.txHash, row);
  return [...byHash.values()].sort((a, b) => b.ledger - a.ledger).slice(0, EXIT_ROWS);
}

/**
 * Rows for the exits panel when events past retention are gone: the snapshot's exits plus any live
 * exit newer than the snapshot's final ledger.
 */
export function mergeExpired(snapshot: Snapshot, live: readonly ExitRow[]): ExitRow[] {
  return latestExits([...snapshot.exits, ...live.filter((row) => row.ledger > snapshot.finalLedger)]);
}
