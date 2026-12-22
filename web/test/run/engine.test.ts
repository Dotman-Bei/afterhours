import { readdirSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { browserDeps, type EngineDeps, runInBrowser } from "../../src/run/engine";
import { reduce, type RunEvent, type RunState } from "../../src/run/machine";
import { checkBrowserRun, LIVE_STEPS } from "../../src/run/shared";
import { summaryOf } from "../../src/run/summary";
import { BUNDLED_SUMS, WasmMismatch } from "../../src/run/wasm";
import { CHROME, FAKE_SUMS, FAKE_WASM, fakeNetwork, fetchOk, ModelDesk } from "../support/fake-run";

const PAGE = "http://localhost:5173/app/";

/** Engine dependencies on the scripted fake network: the real story, the real checks, no network. */
function fakeDeps(desk?: () => ModelDesk) {
  const network = fakeNetwork(desk);
  const deps: EngineDeps = {
    config: network.config,
    fetchFn: fetchOk,
    server: network.server,
    loadWasm: async () => FAKE_WASM,
    sums: FAKE_SUMS,
    steps: network.steps,
    page: PAGE,
    userAgent: CHROME,
    now: () => new Date("2026-12-22T12:00:00.000Z"),
  };
  return { ...network, deps };
}

/** Runs the engine, folding its events the way the hook does. */
async function play(deps: EngineDeps, onEvent: (event: RunEvent, controller: AbortController) => void = () => undefined) {
  const controller = new AbortController();
  const events: RunEvent[] = [];
  let state: RunState = reduce({ status: "idle", steps: [] }, { type: "start" });
  await runInBrowser(
    (event) => {
      events.push(event);
      state = reduce(state, event);
      onEvent(event, controller);
    },
    controller.signal,
    deps,
  );
  return { events, state, terminal: events.filter((event) => event.type === "done" || event.type === "failed") };
}

const json = (value: unknown): string => JSON.stringify(value, (_key, v: unknown) => (typeof v === "bigint" ? v.toString() : v));

describe("runInBrowser", () => {
  it("runs the story, passes npm run demo's evidence gate and ends done with the record and its summary", async () => {
    const { deps } = fakeDeps();
    const { events, state, terminal } = await play(deps);
    expect(terminal).toHaveLength(1);
    expect(events.filter((event) => event.type === "chapter").map((event) => (event.type === "chapter" ? event.step : 0))).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
    expect(events.filter((event) => event.type === "beat")).toHaveLength(20);
    expect(state.status).toBe("done");
    if (state.status !== "done") return;
    expect(checkBrowserRun(state.record, FAKE_SUMS)).toEqual([]);
    expect(state.record.runner).toEqual({ page: PAGE, userAgent: CHROME });
    expect(state.record.run.recordedAt).toBe("2026-12-22T12:00:00.000Z");
    expect(state.summary).toEqual(summaryOf(state.record));
    expect(state.steps[4]?.state).toBe("failed-as-expected");
  });

  it("keeps the throwaway secrets out of everything it emits", async () => {
    const { deps, roles } = fakeDeps();
    const { events } = await play(deps);
    const emitted = json(events);
    for (const keypair of Object.values(roles)) {
      expect(emitted.includes(keypair.secret())).toBe(false);
      expect(emitted.includes(keypair.publicKey())).toBe(true);
    }
  });

  it("fails a run that does not pass the evidence gate, keeping what each step did", async () => {
    const { deps } = fakeDeps();
    const { state } = await play({ ...deps, sums: { ...FAKE_SUMS, desk: "0".repeat(64) } });
    expect(state.status).toBe("failed");
    if (state.status !== "failed") return;
    expect(state.failure.kind).toBe("evidence");
    expect(state.failure.detail).toContain("wasm hashes differ from wasm/SHA256SUMS");
    expect(state.steps.map((step) => step.state)).not.toContain("failed");
  });

  it("refuses a record from a browser that is not a person's", async () => {
    const { deps } = fakeDeps();
    const { state } = await play({ ...deps, userAgent: CHROME.replace("Chrome/", "HeadlessChrome/") });
    expect(state).toMatchObject({ status: "failed", failure: { kind: "evidence" } });
  });

  it("fails before any step when the wasm does not match", async () => {
    const { deps } = fakeDeps();
    const { events, state } = await play({ ...deps, loadWasm: async () => Promise.reject(new WasmMismatch("afterhours_desk.wasm", "hashes to 00")) });
    expect(events).toHaveLength(1);
    expect(state).toMatchObject({ status: "failed", failure: { kind: "wasm", detail: "afterhours_desk.wasm: hashes to 00" } });
  });

  it("fails with the story's reason when a check of the story fails", async () => {
    const { deps } = fakeDeps(() => new ModelDesk({ ignoreFreeze: true }));
    const { state } = await play(deps);
    expect(state).toMatchObject({ status: "failed", failure: { kind: "story" } });
    if (state.status === "failed") expect(state.failure.detail).toContain("cleared after the freeze");
    expect(state.steps[4]?.state).toBe("failed");
  });

  it("names Friendbot when it refuses to fund, and the network when the RPC is unreachable", async () => {
    const refused = fakeDeps();
    const friendbot = await play({ ...refused.deps, fetchFn: async () => ({ ok: false, status: 400, text: async () => "bad request" }) });
    expect(friendbot.state).toMatchObject({ status: "failed", failure: { kind: "friendbot" } });
    expect(friendbot.state.steps[0]?.state).toBe("failed");

    const offline = fakeDeps();
    offline.server.getAccount = async () => Promise.reject(new TypeError("Failed to fetch"));
    const network = await play(offline.deps);
    expect(network.state).toMatchObject({ status: "failed", failure: { kind: "network", detail: "Failed to fetch" } });
  });

  it("stops at Cancel: one cancelled ending, no event after it, nothing more sent", async () => {
    const { deps, server } = fakeDeps();
    const { events, state, terminal } = await play(deps, (event, controller) => {
      if (event.type === "chapter" && event.step === 2) controller.abort();
    });
    expect(terminal).toHaveLength(1);
    expect(events.at(-1)?.type).toBe("failed");
    expect(events.filter((event) => event.type === "chapter")).toHaveLength(2);
    expect(state).toMatchObject({ status: "failed", failure: { kind: "cancelled" } });
    const sent = server.sent.length;
    await new Promise((resolve) => setTimeout(resolve, 50));
    expect(server.sent.length).toBe(sent);
  });
});

describe("browserDeps", () => {
  it("runs on testnet's defaults with the page's own fetch, the bundled sums and the live steps", async () => {
    const asked: string[] = [];
    const deps = browserDeps({
      location: { origin: "https://dotman-bei.github.io", pathname: "/afterhours/app/" },
      navigator: { userAgent: CHROME },
      fetch: async (url: string) => {
        asked.push(url);
        return { ok: true, status: 200, text: async () => "", arrayBuffer: async () => new ArrayBuffer(0) };
      },
    });
    expect(deps.page).toBe("https://dotman-bei.github.io/afterhours/app/");
    expect(deps.userAgent).toBe(CHROME);
    expect(deps.config).toMatchObject({ rpcUrl: "https://soroban-testnet.stellar.org", friendbotUrl: "https://friendbot.stellar.org" });
    expect(deps.server).toBeUndefined();
    expect(deps.steps).toBe(LIVE_STEPS);
    expect(deps.sums).toBe(BUNDLED_SUMS);
    await deps.fetchFn("https://friendbot.stellar.org?addr=G");
    expect(asked).toEqual(["https://friendbot.stellar.org?addr=G"]);
  });
});

describe("the browser run's modules", () => {
  it("store nothing: no web storage, no IndexedDB, no cookies, no cache", () => {
    const dir = new URL("../../src/run/", import.meta.url);
    for (const name of readdirSync(dir)) {
      const source = readFileSync(new URL(name, dir), "utf8");
      expect(/\b(localStorage|sessionStorage|indexedDB|document\.cookie|caches)\b/.test(source), `src/run/${name}`).toBe(false);
    }
  });
});
