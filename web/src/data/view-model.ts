import { latestExits, mergeExpired } from "./exits";
import type { LiveDesk } from "./live";
import type { DeskBooks, ExitRow, ExitWindowModel, FallbackReason, Nav, Panel, PanelSource, Params, Snapshot } from "./types";

const SCALE = 10_000_000n;
const BPS = 10_000n;

/** `floor(inventory × nav)`, in dollar base units. */
export function inventoryValue(inventory: bigint, price: bigint): bigint {
  return (inventory * price) / SCALE;
}

/** Dollars per whole LP share in base units; `undefined` when there are no LP shares. */
export function shareValue(totalAssets: bigint, lpSupply: bigint): bigint | undefined {
  return lpSupply === 0n ? undefined : (totalAssets * SCALE) / lpSupply;
}

/** `floor(cash ÷ (nav × (1 − fee)))`: the most fund shares (base units) the desk can buy now. */
export function exitCapacity(cash: bigint, price: bigint, feeBps: number): bigint {
  const denominator = price * (BPS - BigInt(feeBps));
  return denominator <= 0n ? 0n : (cash * SCALE * BPS) / denominator;
}

export interface LiveInputs {
  ledger: number;
  /** Unix seconds, for the NAV age. */
  now: number;
  desk: LiveDesk | { failed: FallbackReason };
  exits: { rows: ExitRow[]; expired: boolean } | { failed: FallbackReason };
}

function snapshotSource(snapshot: Snapshot, reason: FallbackReason): PanelSource {
  return { kind: "snapshot", recordedAt: snapshot.recordedAt, finalLedger: snapshot.finalLedger, reason };
}

/** Builds every panel, each from live data when its read succeeded and from the snapshot otherwise. */
export function composeModel(snapshot: Snapshot, live: LiveInputs): ExitWindowModel {
  const deskLive = "failed" in live.desk ? undefined : live.desk;
  const deskSource: PanelSource = deskLive === undefined && "failed" in live.desk ? snapshotSource(snapshot, live.desk.failed) : { kind: "live", ledger: live.ledger };
  const params: Params = deskLive?.params ?? snapshot.params;
  const books: DeskBooks = deskLive?.books ?? snapshot.finalState.desk;
  const navSource: PanelSource = deskLive !== undefined && deskLive.nav === undefined ? snapshotSource(snapshot, "contract-missing") : deskSource;
  const nav: Nav = deskLive?.nav ?? snapshot.finalState.nav;
  const now = deskLive === undefined ? Math.floor(Date.parse(snapshot.recordedAt) / 1000) : live.now;
  const value = inventoryValue(books.inventory, nav.price);
  const totalAssets = books.cash + books.receivables + value;

  let exits: Panel<{ rows: ExitRow[] }>;
  if ("failed" in live.exits) {
    exits = { source: snapshotSource(snapshot, live.exits.failed), data: { rows: latestExits(snapshot.exits) } };
  } else if (live.exits.expired) {
    exits = { source: snapshotSource(snapshot, "events-expired"), data: { rows: mergeExpired(snapshot, live.exits.rows) } };
  } else {
    exits = { source: { kind: "live", ledger: live.ledger }, data: { rows: latestExits(live.exits.rows) } };
  }

  const panel = <T,>(data: T, source: PanelSource = deskSource): Panel<T> => ({ source, data });
  const sources = [deskSource, navSource, exits.source];
  const liveCount = sources.filter((source) => source.kind === "live").length;
  return {
    status: liveCount === sources.length ? "live" : liveCount === 0 ? "snapshot" : "partial",
    identity: panel({
      desk: snapshot.contracts.desk,
      network: "testnet",
      fund: { ...snapshot.assets.fund, sac: snapshot.contracts.fundSac },
      dollar: { ...snapshot.assets.dollar, sac: snapshot.contracts.dollarSac },
      params,
    }),
    authorization: panel({ authorized: deskLive?.deskAuthorized ?? snapshot.finalState.deskAuthorized }),
    reserves: panel({ ...books, inventoryValue: value, totalAssets }),
    nav: panel({ ...nav, ageSeconds: Math.max(0, now - nav.timestamp), stale: now - nav.timestamp > params.maxNavAge, maxNavAge: params.maxNavAge }, navSource),
    shareValue: panel({ value: shareValue(totalAssets, books.lpSupply) }),
    capacity: panel({ shares: exitCapacity(books.cash, nav.price, params.feeBps) }),
    exits,
  };
}

/** Every panel on the snapshot, for when nothing live could be read. */
export function snapshotModel(snapshot: Snapshot, reason: FallbackReason): ExitWindowModel {
  return composeModel(snapshot, { ledger: snapshot.finalLedger, now: 0, desk: { failed: reason }, exits: { failed: reason } });
}
