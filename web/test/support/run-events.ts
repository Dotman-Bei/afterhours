import { CHAPTERS, SETUP_BEATS } from "../../src/data/reference-run";
import { type RunEvent, STEPS } from "../../src/run/machine";
import type { BrowserRun } from "../../src/run/shared";
import { summaryOf } from "../../src/run/summary";

/** The step `npm run demo` prints for a recorded beat: 1 for the setup, otherwise its chapter's. */
export function stepOf(id: string): number {
  if (SETUP_BEATS.includes(id)) return 1;
  const chapter = CHAPTERS.find((row) => row.beats.includes(id));
  if (chapter === undefined) throw new Error(`no chapter records the beat ${id}`);
  return chapter.step;
}

/**
 * The events the engine emits while it records `record`'s transactions: each chapter as it opens, each
 * transaction as it confirms, then `done` with the record and its summary. With `until`, the events stop
 * after that beat, as if the run were still going. Tests and the visual check drive the panel with them.
 */
export function recordedEvents(record: BrowserRun, until?: string): RunEvent[] {
  const events: RunEvent[] = [];
  let step = 0;
  for (const beat of record.run.beats) {
    const next = stepOf(beat.id);
    while (step < next) {
      step += 1;
      events.push({ type: "chapter", step, title: STEPS.find((row) => row.step === step)?.title ?? "" });
    }
    events.push({ type: "beat", beat });
    if (beat.id === until) return events;
  }
  events.push({ type: "done", record, summary: summaryOf(record) });
  return events;
}
