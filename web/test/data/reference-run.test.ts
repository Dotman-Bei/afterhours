import { describe, expect, it } from "vitest";
import { bundledReferenceRun, CHAPTERS, referenceRun, SETUP_LABEL } from "../../src/data/reference-run";
import { parseSnapshot } from "../../src/data/snapshot";
import story from "../fixtures/story-run.json";

const run = referenceRun(parseSnapshot(story));

describe("parseSnapshot beats and LP result", () => {
  it("reads every beat, the refused beat's contract error and the LP result", () => {
    const snapshot = parseSnapshot(story);
    expect(snapshot.beats).toHaveLength(20);
    expect(snapshot.beats.find((beat) => beat.id === "exit-b-refused")).toMatchObject({
      status: "FAILED",
      ledger: 1014,
      contractError: { code: 4, name: "SellerNotAuthorized", source: "tx-diagnostics" },
    });
    expect(snapshot.beats.find((beat) => beat.id === "exit-a")?.contractError).toBeUndefined();
    expect(snapshot.lpResult).toEqual({
      deposited: 300_000_000_000n,
      withdrawn: 300_345_678_901n,
      profit: 345_678_901n,
      shareValueBefore: 10_000_000n,
      shareValueAfter: 10_011_522n,
    });
  });

  it("rejects an unknown status and a malformed transaction hash", () => {
    const beats = (patch: Record<string, unknown>) => ({ ...story, beats: story.beats.map((beat, i) => (i === 3 ? { ...beat, ...patch } : beat)) });
    expect(() => parseSnapshot(beats({ status: "PENDING" }))).toThrow("snapshot: beats.3.status is PENDING, not SUCCESS or FAILED");
    expect(() => parseSnapshot(beats({ txHash: "abc" }))).toThrow("snapshot: beats.3.txHash is not 64 hex characters");
    expect(() => parseSnapshot({ ...story, lpResult: { ...story.lpResult, profit: "1.5" } })).toThrow("snapshot: lpResult.profit is not an integer string");
  });
});

describe("referenceRun", () => {
  it("puts the beats into setup and the story's nine chapters, in recorded order", () => {
    expect(run.chapters.map((chapter) => chapter.step)).toEqual([2, 3, 4, 5, 6, 7, 8, 9, 10]);
    expect(run.chapters.map((chapter) => chapter.title)).toEqual(CHAPTERS.map((chapter) => chapter.title));
    expect(run.setup.map((beat) => beat.id)).toEqual(["issuer-flags", "fund-sac", "dollar-sac", "holders-funded", "dollars-funded"]);
    expect(run.chapters[0]?.beats.map((beat) => beat.id)).toEqual(["upload-nav-feed", "upload-desk", "deploy-nav-feed", "nav-initial", "deploy-desk", "authorize-desk"]);
    expect(run.chapters[3]?.beats.map((beat) => [beat.id, beat.status])).toEqual([
      ["freeze-b", "SUCCESS"],
      ["exit-b-refused", "FAILED"],
    ]);
    expect(run.transactions).toBe(20);
    expect(run.lpResult.profit).toBe(345_678_901n);
    expect(run).toMatchObject({ recordedAt: "2026-12-27T09:42:00.000Z", deployedLedger: 1009, finalLedger: 1019 });
  });

  it("spans the ledgers of its first and last transactions, setup included, not the deployment", () => {
    expect(run).toMatchObject({ firstLedger: 1000, lastLedger: 1019 });
    expect(run.firstLedger).toBe(Math.min(...run.setup.map((beat) => beat.ledger)));
  });

  it("numbers the nine chapters 1 to 9, after the unnumbered setup", () => {
    expect(run.chapters.map((chapter) => chapter.number)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9]);
    expect(CHAPTERS.map((chapter) => chapter.step - chapter.number)).toEqual(Array(9).fill(1));
    expect(SETUP_LABEL).toBe("Before the story");
  });

  it("keeps a run without the optional upload beats", () => {
    const withoutUploads = parseSnapshot({ ...story, beats: story.beats.filter((beat) => !beat.id.startsWith("upload-")) });
    expect(referenceRun(withoutUploads).chapters[0]?.beats.map((beat) => beat.id)).toEqual(["deploy-nav-feed", "nav-initial", "deploy-desk", "authorize-desk"]);
  });

  it("rejects a beat that belongs to no chapter and a chapter with no transactions", () => {
    const stray = { ...story.beats[0], id: "mystery" };
    expect(() => referenceRun(parseSnapshot({ ...story, beats: [...story.beats, stray] }))).toThrow("reference run: beat mystery belongs to no chapter");
    const noSettle = parseSnapshot({ ...story, beats: story.beats.filter((beat) => beat.id !== "settle") });
    expect(() => referenceRun(noSettle)).toThrow("reference run: chapter 9 (Settlement (simulated next business day)) has no transactions");
  });
});

describe("bundledReferenceRun", () => {
  it("maps every transaction of the committed reference run to setup or a chapter", () => {
    const committed = bundledReferenceRun();
    expect(committed).toBeDefined();
    if (committed === undefined) return;
    expect(committed.chapters).toHaveLength(9);
    const inChapters = committed.chapters.reduce((sum, chapter) => sum + chapter.beats.length, 0);
    expect(committed.setup.length + inChapters).toBe(committed.transactions);
    const refused = committed.chapters.find((chapter) => chapter.id === "freeze")?.beats.find((beat) => beat.status === "FAILED");
    expect(refused?.contractError?.name).toBe("SellerNotAuthorized");
    const ledgers = [...committed.setup, ...committed.chapters.flatMap((chapter) => chapter.beats)].map((beat) => beat.ledger);
    expect([committed.firstLedger, committed.lastLedger]).toEqual([Math.min(...ledgers), Math.max(...ledgers)]);
    expect(committed.firstLedger).toBeLessThan(committed.deployedLedger);
  });
});
