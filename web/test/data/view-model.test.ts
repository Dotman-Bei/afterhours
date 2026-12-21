import { describe, expect, it } from "vitest";
import { parseSnapshot } from "../../src/data/snapshot";
import { composeModel, exitCapacity, inventoryValue, shareValue, snapshotModel } from "../../src/data/view-model";
import fixture from "../fixtures/reference-run.json";

const snapshot = parseSnapshot(fixture);
const liveDesk = {
  params: snapshot.params,
  books: { cash: 100_000_000_000n, inventory: 50_000_000_000n, receivables: 10_000_000_000n, overdue: 0n, lpSupply: 150_000_000_000n },
  nav: { price: 10_002_000n, timestamp: 1_798_400_000 },
  deskAuthorized: false,
};

describe("derived values", () => {
  it("values inventory, share value and capacity by the spec's formulas", () => {
    expect(inventoryValue(120_000_000_000n, 10_002_000n)).toBe(120_024_000_000n);
    expect(shareValue(250_144_000_000n, 250_000_000_000n)).toBe(10_005_760n);
    expect(shareValue(1n, 0n)).toBeUndefined();
    expect(exitCapacity(150_100_000_000n, 10_000_000n, 10)).toBe(150_250_250_250n);
    expect(exitCapacity(1n, 0n, 10)).toBe(0n);
  });
});

describe("composeModel", () => {
  it("is live when every read succeeded", () => {
    const model = composeModel(snapshot, { ledger: 2_000, now: 1_798_400_100, desk: liveDesk, exits: { rows: [], expired: false } });
    expect(model.status).toBe("live");
    expect(model.reserves.source).toEqual({ kind: "live", ledger: 2_000 });
    expect(model.reserves.data.totalAssets).toBe(100_000_000_000n + 10_000_000_000n + 50_010_000_000n);
    expect(model.authorization.data.authorized).toBe(false);
    expect(model.nav.data).toMatchObject({ ageSeconds: 100, stale: false });
    expect(model.exits.data.rows).toEqual([]);
  });

  it("is partial when only the events are past retention, and flags a stale NAV", () => {
    const model = composeModel(snapshot, { ledger: 2_000, now: 1_798_400_000 + 345_601, desk: liveDesk, exits: { rows: [], expired: true } });
    expect(model.status).toBe("partial");
    expect(model.exits.source).toMatchObject({ kind: "snapshot", reason: "events-expired" });
    expect(model.exits.data.rows).toHaveLength(2);
    expect(model.nav.data.stale).toBe(true);
  });

  it("puts every panel on the snapshot with its reason", () => {
    const model = snapshotModel(snapshot, "contract-missing");
    expect(model.status).toBe("snapshot");
    expect(model.identity.source).toEqual({ kind: "snapshot", recordedAt: "2026-12-27T10:00:00.000Z", finalLedger: 1020, reason: "contract-missing" });
    expect(model.reserves.data.totalAssets).toBe(270_120_000_000n);
    expect(model.shareValue.data.value).toBe(10_804_800n);
    expect(model.authorization.data.authorized).toBe(true);
    expect(model.exits.data.rows.map((row) => row.ledger)).toEqual([1009, 1005]);
  });
});
