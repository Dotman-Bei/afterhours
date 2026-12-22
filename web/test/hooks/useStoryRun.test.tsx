// @vitest-environment jsdom
import { readFileSync } from "node:fs";
import { act, cleanup, renderHook } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { type StartRun, useStoryRun } from "../../src/hooks/useStoryRun";
import { FAILURE_TEXT } from "../../src/run/failure";
import { type RunEvent, STEPS } from "../../src/run/machine";
import type { Beat, BrowserRun } from "../../src/run/shared";
import type { RunSummary } from "../../src/run/summary";

afterEach(cleanup);

/** A fake engine the test drives: each start is recorded with its emit and signal. */
function scripted() {
  const runs: Array<{ emit: (event: RunEvent) => void; signal: AbortSignal }> = [];
  const start: StartRun = (emit, signal) =>
    new Promise<void>((resolve) => {
      runs.push({ emit, signal });
      signal.addEventListener("abort", () => resolve());
    });
  return { runs, start };
}

const beat = (id: string, status: Beat["status"] = "SUCCESS"): Beat => ({
  id,
  label: id,
  status,
  txHash: `${id}-hash`,
  ledger: 7,
  closedAt: "2026-12-22T12:00:00.000Z",
  ...(status === "FAILED" ? { contractError: { code: 4, name: "SellerNotAuthorized" as const, source: "tx-diagnostics" as const } } : {}),
});

/** Every step, one transaction each, holder B's refused exit in step 5, then done. */
function wholeRun(emit: (event: RunEvent) => void): void {
  for (const { step, title } of STEPS) {
    emit({ type: "chapter", step, title });
    emit({ type: "beat", beat: step === 5 ? beat("exit-b-refused", "FAILED") : beat(`step-${step}`) });
  }
  emit({ type: "done", record: {} as BrowserRun, summary: {} as RunSummary });
}

describe("useStoryRun", () => {
  it("does nothing until Run, then shows each step as the run goes, and ends done", () => {
    const { runs, start } = scripted();
    const { result } = renderHook(() => useStoryRun(start));
    expect(runs).toHaveLength(0);
    expect(result.current.state.status).toBe("idle");
    expect(result.current.canRun).toBe(true);
    act(() => result.current.run());
    act(() => result.current.run());
    expect(runs).toHaveLength(1);
    expect(result.current).toMatchObject({ canRun: false, canCancel: true, state: { status: "running" } });
    act(() => runs[0]?.emit({ type: "chapter", step: 1, title: "Setup (mocks)" }));
    expect(result.current.state.steps[0]?.state).toBe("running");
    act(() => wholeRun((event) => runs[0]?.emit(event)));
    expect(result.current.state.status).toBe("done");
    expect(result.current.state.steps[4]?.state).toBe("failed-as-expected");
    expect(result.current.canRun).toBe(true);
  });

  it("cancels: aborts the run's signal and ends with the cancelled reason, then runs again from fresh", () => {
    const { runs, start } = scripted();
    const { result } = renderHook(() => useStoryRun(start));
    act(() => result.current.run());
    act(() => runs[0]?.emit({ type: "chapter", step: 1, title: "Setup (mocks)" }));
    act(() => result.current.cancel());
    expect(runs[0]?.signal.aborted).toBe(true);
    expect(result.current).toMatchObject({ canCancel: false, state: { status: "running", cancelling: true } });
    act(() => runs[0]?.emit({ type: "failed", failure: { kind: "cancelled", reason: FAILURE_TEXT.cancelled, detail: "the run was cancelled" } }));
    expect(result.current.state).toMatchObject({ status: "failed", failure: { kind: "cancelled" } });
    act(() => result.current.run());
    expect(runs).toHaveLength(2);
    expect(result.current.state.steps.map((step) => step.state)).toEqual(Array(10).fill("pending"));
  });

  it("cancels the run when the page goes away, and ignores what it emits after", () => {
    const { runs, start } = scripted();
    const { result, unmount } = renderHook(() => useStoryRun(start));
    act(() => result.current.run());
    unmount();
    expect(runs[0]?.signal.aborted).toBe(true);
    expect(() => runs[0]?.emit({ type: "chapter", step: 2, title: "Deploy from the committed wasm" })).not.toThrow();
  });

  it("reports an engine that throws as a failed run", async () => {
    const start: StartRun = async () => Promise.reject(new Error("engine broke"));
    const { result } = renderHook(() => useStoryRun(start));
    await act(async () => result.current.run());
    expect(result.current.state).toMatchObject({ status: "failed", failure: { kind: "story", detail: "engine broke" } });
  });

  it("stores nothing", () => {
    const source = readFileSync("src/hooks/useStoryRun.ts", "utf8");
    expect(/\b(localStorage|sessionStorage|indexedDB|document\.cookie|caches)\b/.test(source)).toBe(false);
  });
});
