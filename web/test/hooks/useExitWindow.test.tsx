// @vitest-environment jsdom
import { act, renderHook, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { parseSnapshot } from "../../src/data/snapshot";
import { snapshotModel } from "../../src/data/view-model";
import { useExitWindow } from "../../src/hooks/useExitWindow";
import fixture from "../fixtures/reference-run.json";

const model = snapshotModel(parseSnapshot(fixture), "rpc-unreachable");

afterEach(() => {
  vi.useRealTimers();
});

describe("useExitWindow", () => {
  it("starts loading with no model, then exposes the loaded model", async () => {
    const load = vi.fn(async () => model);
    const { result } = renderHook(() => useExitWindow(load));
    expect(result.current.model).toBeUndefined();
    expect(result.current.loading).toBe(true);
    await waitFor(() => expect(result.current.loading).toBe(false));
    expect(result.current.model).toBe(model);
    expect(result.current.lastUpdated).toBeInstanceOf(Date);
  });

  it("reports a failed load without dropping the last model", async () => {
    let fail = false;
    const load = vi.fn(async () => {
      if (fail) throw new Error("boom");
      return model;
    });
    const { result } = renderHook(() => useExitWindow(load));
    await waitFor(() => expect(result.current.model).toBe(model));
    fail = true;
    act(() => result.current.refresh());
    await waitFor(() => expect(result.current.error).toBe("boom"));
    expect(result.current.model).toBe(model);
  });

  it("reloads every interval", async () => {
    vi.useFakeTimers();
    const load = vi.fn(async () => model);
    renderHook(() => useExitWindow(load, 30_000));
    await act(async () => {
      await vi.advanceTimersByTimeAsync(0);
    });
    expect(load).toHaveBeenCalledTimes(1);
    await act(async () => {
      await vi.advanceTimersByTimeAsync(60_000);
    });
    expect(load).toHaveBeenCalledTimes(3);
  });
});
