import { afterEach, describe, expect, it, vi } from "vitest";
import { CONSOLE_INTRO, consoleLine, runFromConsole } from "../../src/run/console";
import { downloadRecord } from "../../src/run/download";
import type { EngineDeps } from "../../src/run/engine";
import { type BrowserRun, checkBrowserRun } from "../../src/run/shared";
import { explorerUrl } from "../../src/ui/format";
import { CHROME, FAKE_SUMS, FAKE_WASM, fakeNetwork, fakeRecord, fetchOk } from "../support/fake-run";

afterEach(() => {
  vi.useRealTimers();
});

function fakeDeps(sums = FAKE_SUMS): EngineDeps {
  const { server, config, steps } = fakeNetwork();
  return { config, fetchFn: fetchOk, server, loadWasm: async () => FAKE_WASM, sums, steps, page: "http://localhost:5173/app/", userAgent: CHROME };
}

describe("runFromConsole", () => {
  it("prints every step and transaction and saves a record that passes the gate", async () => {
    const lines: string[] = [];
    const saved: BrowserRun[] = [];
    const state = await runFromConsole({ deps: fakeDeps(), log: (line) => lines.push(line), save: (record) => saved.push(record) });
    expect(state.status).toBe("done");
    expect(lines[0]).toBe(CONSOLE_INTRO);
    expect(lines).toContain("1. Setup (mocks)");
    expect(lines).toContain("10. The LP's result");
    expect(lines.filter((line) => line.includes("https://stellar.expert/explorer/testnet/tx/"))).toHaveLength(20);
    expect(lines.at(-1)).toBe("DONE: 20 transactions passed the evidence gate. Downloaded browser-run-testnet.json: commit it as docs/evidence/browser-run-testnet.json.");
    expect(saved).toHaveLength(1);
    expect(checkBrowserRun(saved[0], FAKE_SUMS)).toEqual([]);
  });

  it("saves nothing when the run fails, and says why", async () => {
    const lines: string[] = [];
    const saved: BrowserRun[] = [];
    const state = await runFromConsole({ deps: fakeDeps({ ...FAKE_SUMS, navFeed: "0".repeat(64) }), log: (line) => lines.push(line), save: (record) => saved.push(record) });
    expect(state.status).toBe("failed");
    expect(saved).toEqual([]);
    expect(lines.at(-1)).toMatch(/^FAILED \(evidence\): The finished run did not pass/);
  });

  it("prints a refused transaction as FAILED with its link", () => {
    const beat = { id: "exit-b-refused", label: "Holder B's pre-signed exit fails on-chain: SellerNotAuthorized", status: "FAILED" as const, txHash: "ab", ledger: 1, closedAt: "" };
    expect(consoleLine({ type: "beat", beat })).toBe(`  FAILED ${beat.label}  ${explorerUrl("tx", "ab")}`);
    expect(consoleLine({ type: "cancel" })).toBeUndefined();
  });
});

describe("downloadRecord", () => {
  it("downloads the record as browser-run-testnet.json, then releases the blob", async () => {
    vi.useFakeTimers();
    const { record } = await fakeRecord();
    const link = { href: "", download: "", click: vi.fn() };
    const urls = { createObjectURL: vi.fn((_blob: Blob) => "blob:afterhours"), revokeObjectURL: vi.fn() };
    downloadRecord(record, { createElement: () => link }, urls);
    expect(link).toMatchObject({ href: "blob:afterhours", download: "browser-run-testnet.json" });
    expect(link.click).toHaveBeenCalledOnce();
    const blob = urls.createObjectURL.mock.calls[0]?.[0];
    expect(blob?.type).toBe("application/json");
    expect(JSON.parse((await blob?.text()) ?? "")).toEqual(record);
    expect(urls.revokeObjectURL).not.toHaveBeenCalled();
    vi.advanceTimersByTime(1_000);
    expect(urls.revokeObjectURL).toHaveBeenCalledWith("blob:afterhours");
  });
});
