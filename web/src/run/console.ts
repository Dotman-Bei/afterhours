import { explorerUrl } from "../ui/format";
import { downloadRecord } from "./download";
import { browserDeps, type EngineDeps, runInBrowser } from "./engine";
import { IDLE, reduce, type RunEvent, type RunState } from "./machine";
import type { BrowserRun } from "./shared";

/**
 * The browser run from the devtools console: the frontend-run human gate's way in, before and
 * besides the run panel. On the dev server's `/app/`, run
 * `(await import("/src/run/console.ts")).runFromConsole()`. It prints each step and transaction as
 * the run goes and, when the run passes the evidence gate, downloads `browser-run-testnet.json`.
 */
export interface ConsoleOptions {
  deps?: EngineDeps;
  log?: (line: string) => void;
  save?: (record: BrowserRun) => void;
  signal?: AbortSignal;
}

export const CONSOLE_INTRO =
  "Afterhours: running the story on Stellar testnet from this browser. It creates a fresh mock fund and desk; the throwaway keys stay in this page's memory and nothing is stored.";

/** A console line for a step or a transaction; other events print nothing. */
export function consoleLine(event: RunEvent): string | undefined {
  if (event.type === "chapter") return `${event.step}. ${event.title}`;
  if (event.type === "beat") return `  ${event.beat.status === "SUCCESS" ? "ok    " : "FAILED"} ${event.beat.label}  ${explorerUrl("tx", event.beat.txHash)}`;
  return undefined;
}

/** Runs the story once and returns how it ended. */
export async function runFromConsole(options: ConsoleOptions = {}): Promise<RunState> {
  const log = options.log ?? ((line: string) => console.log(line));
  const save = options.save ?? ((record: BrowserRun) => downloadRecord(record));
  let state = reduce(IDLE, { type: "start" });
  log(CONSOLE_INTRO);
  await runInBrowser(
    (event) => {
      state = reduce(state, event);
      const line = consoleLine(event);
      if (line !== undefined) log(line);
    },
    options.signal ?? new AbortController().signal,
    options.deps ?? browserDeps(),
  );
  if (state.status === "done") {
    save(state.record);
    log(`DONE: ${state.summary.transactions} transactions passed the evidence gate. Downloaded browser-run-testnet.json: commit it as docs/evidence/browser-run-testnet.json.`);
  } else if (state.status === "failed") {
    log(`FAILED (${state.failure.kind}): ${state.failure.reason} ${state.failure.detail}`);
  }
  return state;
}
