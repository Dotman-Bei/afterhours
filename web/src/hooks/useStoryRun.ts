import { useCallback, useEffect, useReducer, useRef } from "react";
import { browserDeps, runInBrowser } from "../run/engine";
import { failureOf } from "../run/failure";
import { canCancel, canRun, IDLE, reduce, type RunEvent, type RunState } from "../run/machine";

/** Starts one run: emits its events and settles once it has ended. The real one is the engine on testnet. */
export type StartRun = (emit: (event: RunEvent) => void, signal: AbortSignal) => Promise<void>;

export const startInBrowser: StartRun = (emit, signal) => runInBrowser(emit, signal, browserDeps());

export interface StoryRun {
  state: RunState;
  /** Run, or Run again once a run has ended. Ignored while a run is going. */
  run: () => void;
  /** Cancels the run that is going. */
  cancel: () => void;
  canRun: boolean;
  canCancel: boolean;
}

/**
 * The "Run the story" panel's state and actions (spec section 8.6). Nothing runs until `run()`: the
 * panel sends transactions only when the visitor presses Run. Leaving the page cancels a run.
 */
export function useStoryRun(start: StartRun = startInBrowser): StoryRun {
  const [state, dispatch] = useReducer(reduce, IDLE);
  const current = useRef<AbortController | undefined>(undefined);

  const run = useCallback(() => {
    if (current.current !== undefined) return;
    const controller = new AbortController();
    current.current = controller;
    dispatch({ type: "start" });
    const emit = (event: RunEvent): void => {
      if (current.current !== controller) return;
      dispatch(event);
      if (event.type === "done" || event.type === "failed") current.current = undefined;
    };
    start(emit, controller.signal).catch((error: unknown) => emit({ type: "failed", failure: failureOf(error, controller.signal.aborted) }));
  }, [start]);

  const cancel = useCallback(() => {
    const controller = current.current;
    if (controller === undefined || controller.signal.aborted) return;
    dispatch({ type: "cancel" });
    controller.abort();
  }, []);

  useEffect(
    () => () => {
      current.current?.abort();
      current.current = undefined;
    },
    [],
  );

  return { state, run, cancel, canRun: canRun(state), canCancel: canCancel(state) };
}
