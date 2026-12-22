import { bundledSnapshot } from "./snapshot";
import type { Beat, LpResult, Snapshot } from "./types";

export type ChapterId = "deploy" | "lp-deposit" | "exit" | "freeze" | "unaffected" | "next-day" | "refill" | "settlement" | "lp-result";

/**
 * The story's nine chapters (spec section 7.4, steps 2 to 10) with the headings `npm run demo` prints
 * (`src/demo/main.ts`, `src/demo/story.ts`) and the beat ids each one records. The upload beats appear
 * only when a wasm was not on the ledger yet.
 */
export const CHAPTERS: ReadonlyArray<{ step: number; id: ChapterId; title: string; beats: readonly string[] }> = [
  { step: 2, id: "deploy", title: "Deploy from the committed wasm", beats: ["upload-nav-feed", "upload-desk", "deploy-nav-feed", "nav-initial", "deploy-desk", "authorize-desk"] },
  { step: 3, id: "lp-deposit", title: "The LP funds the desk", beats: ["lp-deposit"] },
  { step: 4, id: "exit", title: "Holder A exits, any day, any hour", beats: ["exit-a"] },
  { step: 5, id: "freeze", title: "The issuer freezes holder B after B signed an exit", beats: ["freeze-b", "exit-b-refused"] },
  { step: 6, id: "unaffected", title: "Everyone else is unaffected", beats: ["exit-c"] },
  { step: 7, id: "next-day", title: "Simulated next business day (labelled)", beats: ["nav-next-day"] },
  { step: 8, id: "refill", title: "The desk refills through the issuer's own redemption rail", beats: ["redeem-inventory"] },
  { step: 9, id: "settlement", title: "Settlement (simulated next business day)", beats: ["settle"] },
  { step: 10, id: "lp-result", title: "The LP's result", beats: ["lp-withdraw"] },
];

/** Step 1, "Setup (mocks)": funding the roles and creating the mock assets. Listed apart from the nine chapters. */
export const SETUP_BEATS: readonly string[] = ["issuer-flags", "fund-sac", "dollar-sac", "holders-funded", "dollars-funded"];

export interface Chapter {
  step: number;
  id: ChapterId;
  title: string;
  /** The chapter's transactions in the order they were recorded. */
  beats: Beat[];
}

/** The Reference run panel's data: always the recorded run, never live. */
export interface ReferenceRun {
  recordedAt: string;
  deployedLedger: number;
  finalLedger: number;
  setup: Beat[];
  chapters: Chapter[];
  /** Every recorded transaction, setup included. */
  transactions: number;
  lpResult: LpResult;
}

/** Groups the snapshot's beats into setup and the nine chapters; an unknown beat or an empty chapter is an error. */
export function referenceRun(snapshot: Snapshot): ReferenceRun {
  for (const beat of snapshot.beats) {
    if (!SETUP_BEATS.includes(beat.id) && !CHAPTERS.some((chapter) => chapter.beats.includes(beat.id))) {
      throw new Error(`reference run: beat ${beat.id} belongs to no chapter`);
    }
  }
  const chapters = CHAPTERS.map((chapter): Chapter => {
    const beats = snapshot.beats.filter((beat) => chapter.beats.includes(beat.id));
    if (beats.length === 0) throw new Error(`reference run: chapter ${chapter.step} (${chapter.title}) has no transactions`);
    return { step: chapter.step, id: chapter.id, title: chapter.title, beats };
  });
  return {
    recordedAt: snapshot.recordedAt,
    deployedLedger: snapshot.deployedLedger,
    finalLedger: snapshot.finalLedger,
    setup: snapshot.beats.filter((beat) => SETUP_BEATS.includes(beat.id)),
    chapters,
    transactions: snapshot.beats.length,
    lpResult: snapshot.lpResult,
  };
}

/** The bundled reference run as the panel's data, or `undefined` before the first recorded run exists. */
export function bundledReferenceRun(): ReferenceRun | undefined {
  const snapshot = bundledSnapshot();
  return snapshot === undefined ? undefined : referenceRun(snapshot);
}
