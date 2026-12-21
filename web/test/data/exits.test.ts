import { describe, expect, it } from "vitest";
import { EXIT_ROWS, exitRowOf, latestExits, mergeExpired, readLiveExits } from "../../src/data/exits";
import { parseSnapshot } from "../../src/data/snapshot";
import type { ExitRow } from "../../src/data/types";
import fixture from "../fixtures/reference-run.json";
import { eventsPage, exitEvent, FakeLiveRpc, i128, struct, sym, addr } from "../support/fake-live-rpc";

const snapshot = parseSnapshot(fixture);
const SELLER = fixture.exits[0]!.seller;
const hash = (n: number) => n.toString(16).padStart(64, "0");

describe("exitRowOf", () => {
  it("decodes an exit event and ignores other events", () => {
    expect(exitRowOf(exitEvent(SELLER, 5n, 4n, 1500, hash(1)))).toMatchObject({ seller: SELLER, shares: 5n, payout: 4n, nav: 10_000_000n, ledger: 1500, source: "live" });
    const deposit = { ...exitEvent(SELLER, 5n, 4n, 1500, hash(1)), topic: [sym("deposit"), addr(SELLER)], value: struct([["amount", i128(1n)]]) };
    expect(exitRowOf(deposit)).toBeUndefined();
  });
});

describe("readLiveExits", () => {
  it("starts at the deployment ledger and follows the cursor", async () => {
    const fake = new FakeLiveRpc();
    fake.pages.push(eventsPage(Array.from({ length: 100 }, (_, i) => exitEvent(SELLER, 1n, 1n, 1001 + i, hash(i + 10))), "c1"), eventsPage([exitEvent(SELLER, 2n, 2n, 1200, hash(5))], "c2"));
    const result = await readLiveExits(fake, snapshot);
    expect(result.expired).toBe(false);
    expect(result.rows).toHaveLength(101);
    expect(fake.eventRequests[0]).toMatchObject({ startLedger: 1000, limit: 100 });
    expect(fake.eventRequests[1]).toMatchObject({ cursor: "c1" });
    expect(fake.eventRequests[0]?.filters[0]?.contractIds).toEqual([snapshot.contracts.desk]);
  });

  it("reports expiry and starts at the oldest ledger the RPC holds", async () => {
    const fake = new FakeLiveRpc();
    fake.health = { oldestLedger: 1_500, latestLedger: 2_000 };
    const result = await readLiveExits(fake, snapshot);
    expect(result.expired).toBe(true);
    expect(fake.eventRequests[0]).toMatchObject({ startLedger: 1_500 });
  });
});

describe("latestExits and mergeExpired", () => {
  const row = (ledger: number, n: number, source: ExitRow["source"] = "live"): ExitRow => ({
    seller: SELLER, shares: 1n, payout: 1n, nav: 1n, txHash: hash(n), ledger, closedAt: "x", source,
  });

  it("keeps the newest rows first, one per transaction, at most 20", () => {
    const rows = Array.from({ length: 30 }, (_, i) => row(1000 + i, i));
    const latest = latestExits([...rows, row(1029, 29, "snapshot")]);
    expect(latest).toHaveLength(EXIT_ROWS);
    expect(latest[0]?.ledger).toBe(1029);
    expect(latest[0]?.source).toBe("live");
  });

  it("adds only live exits newer than the snapshot's final ledger", () => {
    const merged = mergeExpired(snapshot, [row(1010, 90), row(1500, 91)]);
    expect(merged.map((r) => [r.ledger, r.source])).toEqual([
      [1500, "live"],
      [1009, "snapshot"],
      [1005, "snapshot"],
    ]);
  });
});
