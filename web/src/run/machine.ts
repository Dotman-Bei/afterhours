import { CHAPTERS, SETUP_LABEL } from "../data/reference-run";
import { explorerUrl } from "../ui/format";
import { FAILURE_TEXT, type RunFailure } from "./failure";
import type { Beat, BrowserRun } from "./shared";
import type { RunSummary } from "./summary";

/**
 * The "Run the story" panel's state (spec section 8.6), as a pure reducer: no network and no React
 * here. The engine emits events and the hook folds them in. A run ends `done` only when the engine
 * reports a record that passed the evidence gate and every step finished; anything else ends `failed`,
 * so a failed run is never shown as a success.
 */

/** `failed-as-expected` is holder B's refused exit: a step whose failure the story requires. */
export type StepState = "pending" | "running" | "success" | "failed-as-expected" | "failed";

/** A recorded transaction with its stellar.expert link; `expected` marks the refusal the story requires. */
export interface RunBeat extends Beat {
  url: string;
  expected: boolean;
}

export interface RunStep {
  /** The step `npm run demo` prints, 1 to 10: how the engine's chapter events name it. */
  step: number;
  /** The chapter's number on the page, 1 to 9; `undefined` for the setup before the story. */
  number: number | undefined;
  title: string;
  state: StepState;
  beats: RunBeat[];
}

export type RunState =
  | { status: "idle"; steps: RunStep[] }
  | { status: "running"; steps: RunStep[]; cancelling: boolean }
  | { status: "done"; steps: RunStep[]; record: BrowserRun; summary: RunSummary }
  | { status: "failed"; steps: RunStep[]; failure: RunFailure };

export type RunEvent =
  | { type: "start" }
  | { type: "chapter"; step: number; title: string }
  | { type: "beat"; beat: Beat }
  | { type: "cancel" }
  | { type: "done"; record: BrowserRun; summary: RunSummary }
  | { type: "failed"; failure: RunFailure }
  | { type: "reset" };

/** The setup ("Before the story", unnumbered), then the nine chapters numbered 1 to 9, as the Reference run panel lists them. */
export const STEPS: ReadonlyArray<{ step: number; number: number | undefined; title: string }> = [
  { step: 1, number: undefined, title: SETUP_LABEL },
  ...CHAPTERS.map(({ step, number, title }) => ({ step, number, title })),
];

export function freshSteps(): RunStep[] {
  return STEPS.map(({ step, number, title }) => ({ step, number, title, state: "pending", beats: [] }));
}

export const IDLE: RunState = { status: "idle", steps: freshSteps() };

/** Holder B's pre-signed exit, refused on-chain by the desk with SellerNotAuthorized (code 4): the failure the story requires. */
export function isExpectedRefusal(beat: Beat): boolean {
  return beat.id === "exit-b-refused" && beat.status === "FAILED" && beat.contractError?.code === 4 && beat.contractError.name === "SellerNotAuthorized";
}

/** A finished step: failed if any transaction failed unexpectedly, failed-as-expected if it holds the required refusal. */
function closed(step: RunStep): RunStep {
  if (step.state !== "running") return step;
  if (step.beats.some((beat) => beat.status === "FAILED" && !beat.expected)) return { ...step, state: "failed" };
  return { ...step, state: step.beats.some((beat) => beat.expected) ? "failed-as-expected" : "success" };
}

const closeRunning = (steps: RunStep[]): RunStep[] => steps.map(closed);

export function reduce(state: RunState, event: RunEvent): RunState {
  switch (event.type) {
    case "start":
      return state.status === "running" ? state : { status: "running", steps: freshSteps(), cancelling: false };
    case "reset":
      return state.status === "running" ? state : IDLE;
    case "cancel":
      return state.status === "running" ? { ...state, cancelling: true } : state;
    case "chapter": {
      if (state.status !== "running" || !STEPS.some((row) => row.step === event.step)) return state;
      const steps = closeRunning(state.steps).map((step) => (step.step === event.step ? { ...step, state: "running" as const, beats: [] } : step));
      return { ...state, steps };
    }
    case "beat": {
      if (state.status !== "running") return state;
      const beat: RunBeat = { ...event.beat, url: explorerUrl("tx", event.beat.txHash), expected: isExpectedRefusal(event.beat) };
      return { ...state, steps: state.steps.map((step) => (step.state === "running" ? { ...step, beats: [...step.beats, beat] } : step)) };
    }
    case "failed": {
      if (state.status !== "running") return state;
      // Every transaction went through when only the evidence gate failed: the steps keep their results, the run still fails.
      const steps =
        event.failure.kind === "evidence"
          ? closeRunning(state.steps)
          : state.steps.map((step) => (step.state === "running" ? { ...step, state: "failed" as const } : step));
      return { status: "failed", steps, failure: event.failure };
    }
    case "done": {
      if (state.status !== "running") return state;
      const steps = closeRunning(state.steps);
      const unfinished = steps.find((step) => step.state === "pending" || step.state === "failed");
      if (unfinished !== undefined || !steps.some((step) => step.state === "failed-as-expected")) {
        const detail = unfinished === undefined ? "the run recorded no refused exit" : `step ${unfinished.step} (${unfinished.title}) is ${unfinished.state}`;
        return { status: "failed", steps, failure: { kind: "story", reason: FAILURE_TEXT.story, detail } };
      }
      return { status: "done", steps, record: event.record, summary: event.summary };
    }
  }
}

/** Run (or Run again) is offered whenever no run is going. */
export const canRun = (state: RunState): boolean => state.status !== "running";
/** Cancel is offered while a run is going and not already cancelling. */
export const canCancel = (state: RunState): boolean => state.status === "running" && !state.cancelling;
