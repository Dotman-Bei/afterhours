import { describe, expect, it } from "vitest";
import { parseSnapshot } from "../../src/data/snapshot";
import { snapshotModel } from "../../src/data/view-model";
import {
  addressUrl,
  explorerUrl,
  formatBps,
  formatDuration,
  formatTime,
  formatUnits,
  formatUtc,
  REASON_TEXT,
  shortKey,
  sourceLine,
  sourceTag,
} from "../../src/ui/format";
import fixture from "../fixtures/reference-run.json";

describe("formatUnits", () => {
  it("groups thousands and truncates 7-decimal amounts, never rounding up", () => {
    expect(formatUnits(150_120_000_000n, 2)).toBe("15,012.00");
    expect(formatUnits(10_002_000n, 4)).toBe("1.0002");
    expect(formatUnits(150_270_270_270n, 2)).toBe("15,027.02");
    expect(formatUnits(12_345_678_900_000n, 0)).toBe("1,234,567");
    expect(formatUnits(-5n, 7)).toBe("-0.0000005");
  });
});

describe("keys and explorer links", () => {
  it("shortens keys and hashes to the first and last four characters", () => {
    expect(shortKey("GADQOBYHA4DQOBYHA4DQOBYHA4DQOBYHA4DQOBYHA4DQOBYHA4DQOZPI")).toBe("GADQ…OZPI");
    expect(shortKey("testnet")).toBe("testnet");
  });

  it("builds stellar.expert testnet links, contract or account by the address's first letter", () => {
    expect(explorerUrl("tx", "abc")).toBe("https://stellar.expert/explorer/testnet/tx/abc");
    expect(addressUrl("CAAQ")).toBe("https://stellar.expert/explorer/testnet/contract/CAAQ");
    expect(addressUrl("GADQ")).toBe("https://stellar.expert/explorer/testnet/account/GADQ");
  });
});

describe("times and parameters", () => {
  it("prints UTC times from ISO strings, Unix seconds and dates", () => {
    expect(formatUtc("2026-12-27T10:00:00.000Z")).toBe("2026-12-27 10:00 UTC");
    expect(formatUtc(1_798_365_000)).toBe("2026-12-27 09:50 UTC");
    expect(formatUtc("not a date")).toBe("not a date");
    expect(formatTime(new Date("2026-12-28T10:00:05Z"))).toBe("10:00:05 UTC");
  });

  it("prints durations in the largest two units and basis points with a percentage", () => {
    expect(formatDuration(45)).toBe("45 s");
    expect(formatDuration(720)).toBe("12 m");
    expect(formatDuration(7_200)).toBe("2 h");
    expect(formatDuration(11_100)).toBe("3 h 5 m");
    expect(formatDuration(90_000)).toBe("1 d 1 h");
    expect(formatDuration(345_600)).toBe("4 d");
    expect(formatDuration(-3)).toBe("0 s");
    expect(formatBps(10)).toBe("10 bps (0.10 %)");
    expect(formatBps(100)).toBe("100 bps (1.00 %)");
  });
});

describe("source labels (spec section 8)", () => {
  it("says Live with the ledger, or Snapshot with the recorded time and the reason", () => {
    expect(sourceLine({ kind: "live", ledger: 2_000 })).toBe("Live · testnet · ledger 2000");
    const snap = snapshotModel(parseSnapshot(fixture), "events-expired");
    expect(sourceLine(snap.exits.source)).toBe("Snapshot · reference run of 2026-12-27 10:00 UTC · events-expired");
    expect(sourceTag(undefined)).toBe("Loading");
    expect(sourceTag({ kind: "live", ledger: 1 })).toBe("Live");
    expect(sourceTag(snap.exits.source)).toBe("Snapshot");
    expect(Object.keys(REASON_TEXT).sort()).toEqual(["contract-missing", "events-expired", "rpc-unreachable"]);
  });
});
