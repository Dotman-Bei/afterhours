import { describe, expect, it } from "vitest";
import { CHAPTERS, SETUP_BEATS, SETUP_LABEL } from "../../src/data/reference-run";
import { FAILURE_TEXT } from "../../src/run/failure";
import { canCancel, canRun, freshSteps, IDLE, isExpectedRefusal, reduce, type RunEvent, type RunState, STEPS } from "../../src/run/machine";
import type { Beat } from "../../src/run/shared";
import { summaryOf } from "../../src/run/summary";
import { explorerUrl } from "../../src/ui/format";
import { fakeRecord } from "../support/fake-run";

const play = (events: RunEvent[], from: RunState = IDLE): RunState => events.reduce(reduce, from);
const states = (state: RunState) => state.steps.map((step) => step.state);

/** The chapter and beat events of a whole recorded run, in the order the engine emits them. */
function eventsOf(beats: Beat[]): RunEvent[] {
  const events: RunEvent[] = [];
  for (const { step, title } of STEPS) {
    events.push({ type: "chapter", step, title });
    const ids = step === 1 ? SETUP_BEATS : (CHAPTERS.find((chapter) => chapter.step === step)?.beats ?? []);
    for (const beat of beats.filter((row) => ids.includes(row.id))) events.push({ type: "beat", beat });
  }
  return events;
}

describe("the run's steps", () => {
  it("are the setup before the story and the nine chapters numbered 1 to 9, all pending at first", () => {
    expect(STEPS.map((row) => row.title)).toEqual([SETUP_LABEL, ...CHAPTERS.map((chapter) => chapter.title)]);
    expect(STEPS.map((row) => row.number)).toEqual([undefined, 1, 2, 3, 4, 5, 6, 7, 8, 9]);
    expect(STEPS.map((row) => row.step)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
    expect(states(IDLE)).toEqual(Array(10).fill("pending"));
    expect(IDLE.status).toBe("idle");
  });
});

describe("reduce", () => {
  it("runs each step in turn, links each transaction, and marks the refused exit failed-as-expected", async () => {
    const { record } = await fakeRecord();
    const events = eventsOf(record.run.beats);
    const midway = play([{ type: "start" }, ...events.slice(0, events.findIndex((event) => event.type === "chapter" && event.step === 6))]);
    expect(midway.status).toBe("running");
    expect(states(midway)).toEqual(["success", "success", "success", "success", "running", "pending", "pending", "pending", "pending", "pending"]);
    const refused = midway.steps[4]?.beats.find((beat) => beat.id === "exit-b-refused");
    expect(refused?.expected).toBe(true);
    expect(refused?.url).toBe(explorerUrl("tx", refused?.txHash ?? ""));

    const done = play([{ type: "done", record, summary: summaryOf(record) }], play(events, midway));
    expect(done.status).toBe("done");
    expect(states(done)).toEqual(["success", "success", "success", "success", "failed-as-expected", "success", "success", "success", "success", "success"]);
    expect(done.steps.flatMap((step) => step.beats)).toHaveLength(20);
    if (done.status === "done") expect(done.summary.refused.name).toBe("SellerNotAuthorized");
  });

  it("never shows an unfinished run as done", async () => {
    const { record } = await fakeRecord();
    const events = eventsOf(record.run.beats);
    const early = play([{ type: "start" }, ...events.slice(0, 5), { type: "done", record, summary: summaryOf(record) }]);
    expect(early.status).toBe("failed");
    if (early.status === "failed") expect(early.failure).toMatchObject({ kind: "story", reason: FAILURE_TEXT.story, detail: "step 2 (Deploy from the committed wasm) is pending" });
  });

  it("never shows a run whose refused exit cleared as done", async () => {
    const { record } = await fakeRecord();
    const cleared = record.run.beats.map((beat): Beat => (beat.id === "exit-b-refused" ? { id: beat.id, label: beat.label, status: "SUCCESS", txHash: beat.txHash, ledger: beat.ledger, closedAt: beat.closedAt } : beat));
    const end = play([{ type: "start" }, ...eventsOf(cleared), { type: "done", record, summary: summaryOf(record) }]);
    expect(end.status).toBe("failed");
    if (end.status === "failed") expect(end.failure.detail).toBe("the run recorded no refused exit");
  });

  it("marks the running step failed when the run fails, and keeps the reason", () => {
    const failure = { kind: "friendbot" as const, reason: FAILURE_TEXT.friendbot, detail: "Friendbot could not fund G: HTTP 400: no" };
    const end = play([{ type: "start" }, { type: "chapter", step: 1, title: "Setup (mocks)" }, { type: "failed", failure }]);
    expect(end).toEqual({ status: "failed", steps: end.steps, failure });
    expect(states(end)).toEqual(["failed", ...Array(9).fill("pending")]);
  });

  it("marks a step with an unexpected failed transaction failed", () => {
    const beat: Beat = { id: "exit-a", label: "x", status: "FAILED", txHash: "ab", ledger: 1, closedAt: "2026-12-22T00:00:00.000Z" };
    const end = play([{ type: "start" }, { type: "chapter", step: 4, title: "t" }, { type: "beat", beat }, { type: "chapter", step: 5, title: "t" }]);
    expect(end.steps[3]?.state).toBe("failed");
    expect(isExpectedRefusal(beat)).toBe(false);
  });

  it("offers Run, Cancel and Run again at the right moments", () => {
    expect(canRun(IDLE)).toBe(true);
    const running = reduce(IDLE, { type: "start" });
    expect([canRun(running), canCancel(running)]).toEqual([false, true]);
    const cancelling = reduce(running, { type: "cancel" });
    expect(cancelling).toMatchObject({ status: "running", cancelling: true });
    expect(canCancel(cancelling)).toBe(false);
    expect(reduce(cancelling, { type: "start" })).toBe(cancelling);
    const cancelled = reduce(cancelling, { type: "failed", failure: { kind: "cancelled", reason: FAILURE_TEXT.cancelled, detail: "the run was cancelled" } });
    expect(canRun(cancelled)).toBe(true);
    const again = reduce(cancelled, { type: "start" });
    expect(again).toEqual({ status: "running", steps: freshSteps(), cancelling: false });
    expect(reduce(cancelled, { type: "reset" })).toBe(IDLE);
  });

  it("ignores events that do not belong to a running run", () => {
    expect(reduce(IDLE, { type: "chapter", step: 1, title: "Setup (mocks)" })).toBe(IDLE);
    expect(reduce(IDLE, { type: "cancel" })).toBe(IDLE);
    const running = reduce(IDLE, { type: "start" });
    expect(reduce(running, { type: "chapter", step: 11, title: "Summary" })).toBe(running);
  });
});
