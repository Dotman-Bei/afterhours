import { describe, expect, it } from "vitest";
import { parseSnapshot } from "../../src/data/snapshot";
import { parseCircleRun } from "../../src/landing/circle-run";
import { bundledProof, proofOf } from "../../src/landing/proof";
import circle from "../fixtures/circle-run.json";
import story from "../fixtures/story-run.json";

const snapshot = parseSnapshot(story);
const withBeats = (beats: typeof story.beats) => parseSnapshot({ ...story, beats });

describe("proofOf", () => {
  it("reads the exit, the refusal, the LP result and the Circle run from the evidence", () => {
    const proof = proofOf(snapshot, parseCircleRun(circle));
    expect(proof.exit).toEqual({ shares: 123_450_000_000n, payout: 123_141_375_000n, nav: 10_000_000n, ledger: 1012, txHash: "13".repeat(32) });
    expect(proof.refused).toEqual({ code: 4, name: "SellerNotAuthorized", source: "tx-diagnostics", ledger: 1014, txHash: "15".repeat(32) });
    expect(proof.unaffected).toMatchObject({ shares: 20_000_000_000n, payout: 19_950_000_000n, ledger: 1015 });
    expect([proof.authorize.id, proof.refill.id, proof.settle.id, proof.withdraw.id]).toEqual(["authorize-desk", "redeem-inventory", "settle", "lp-withdraw"]);
    expect(proof.lp.profit).toBe(345_678_901n);
    expect(proof).toMatchObject({ transactions: 20, deployedLedger: 1009, finalLedger: 1019, params: { feeBps: 25 } });
    expect(proof.circle).toEqual({
      recordedAt: "2026-12-27T11:01:00.000Z",
      desk: "CAEQSCIJBEEQSCIJBEEQSCIJBEEQSCIJBEEQSCIJBEEQSCIJBEEQTD2L",
      dollarSac: "CAGAYDAMBQGAYDAMBQGAYDAMBQGAYDAMBQGAYDAMBQGAYDAMBQGAZTCD",
      transactions: 9,
      exit: { shares: 70_000_000n, payout: 69_825_000n, nav: 10_000_000n, ledger: 2008, txHash: "c9".repeat(32) },
    });
  });

  it("leaves the Circle run out when there is none", () => {
    expect(proofOf(snapshot).circle).toBeUndefined();
  });

  it("refuses evidence with a gap instead of showing a figure it cannot back", () => {
    expect(() => proofOf(withBeats(story.beats.filter((b) => b.id !== "exit-a")))).toThrow("proof: the reference run has no exit-a beat");
    expect(() => proofOf(withBeats(story.beats.map((b) => (b.id === "settle" ? { ...b, status: "FAILED" } : b))))).toThrow("proof: the reference run's settle beat is FAILED");
    expect(() => proofOf(withBeats(story.beats.map((b) => (b.id === "exit-b-refused" ? { ...b, status: "SUCCESS" } : b))))).toThrow("exit-b-refused beat that failed with a contract error");
    expect(() => proofOf(parseSnapshot({ ...story, exits: story.exits.slice(1) }))).toThrow("proof: the reference run has no exit row for its exit-a beat");
    expect(() => proofOf(parseSnapshot({ ...story, lpResult: { ...story.lpResult, profit: "0" } }))).toThrow("proof: the reference run's LP made no profit");
    const mismatched = parseCircleRun({ ...circle, exit: { ...circle.exit, txHash: "c1".repeat(32) } });
    expect(() => proofOf(snapshot, mismatched)).toThrow("proof: the Circle run's exit beat and exit record name different transactions");
  });
});

describe("bundledProof", () => {
  it("reads the committed reference run and Circle run", () => {
    const proof = bundledProof();
    expect(proof).toBeDefined();
    expect(proof?.refused.name).toBe("SellerNotAuthorized");
    expect(proof?.lp.profit).toBeGreaterThan(0n);
    expect(proof?.circle?.exit.payout).toBeGreaterThan(0n);
  });
});
