import { useCallback, useEffect, useRef, useState } from "react";
import type { ExitWindowModel } from "../data/types";

export const REFRESH_MS = 30_000;

export interface ExitWindowState {
  /** `undefined` until the first load finishes: the snapshot is never shown as live while loading. */
  model: ExitWindowModel | undefined;
  loading: boolean;
  error: string | undefined;
  lastUpdated: Date | undefined;
  refresh: () => void;
}

/** Loads the exit window now, every `intervalMs`, and on `refresh()`. Overlapping loads are skipped. */
export function useExitWindow(load: () => Promise<ExitWindowModel>, intervalMs: number = REFRESH_MS): ExitWindowState {
  const [model, setModel] = useState<ExitWindowModel | undefined>(undefined);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | undefined>(undefined);
  const [lastUpdated, setLastUpdated] = useState<Date | undefined>(undefined);
  const inFlight = useRef(false);
  const mounted = useRef(true);

  const run = useCallback(() => {
    if (inFlight.current) return;
    inFlight.current = true;
    setLoading(true);
    load().then(
      (next) => {
        if (!mounted.current) return;
        setModel(next);
        setError(undefined);
        setLastUpdated(new Date());
      },
      (reason: unknown) => {
        if (mounted.current) setError(reason instanceof Error ? reason.message : String(reason));
      },
    ).finally(() => {
      inFlight.current = false;
      if (mounted.current) setLoading(false);
    });
  }, [load]);

  useEffect(() => {
    mounted.current = true;
    run();
    const timer = setInterval(run, intervalMs);
    return () => {
      mounted.current = false;
      clearInterval(timer);
    };
  }, [run, intervalMs]);

  return { model, loading, error, lastUpdated, refresh: run };
}
