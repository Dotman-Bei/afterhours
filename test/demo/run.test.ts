import { rpc } from "@stellar/stellar-sdk";
import { describe, expect, it } from "vitest";
import { loadConfig } from "../../src/chain/config.js";
import { wasmHashHex } from "../../src/chain/deploy.js";
import type { FetchLike } from "../../src/chain/friendbot.js";
import { type Beat, type DemoContext, demoContext } from "../../src/demo/context.js";
import { MOCK_BANNER } from "../../src/demo/evidence.js";
import { type DemoSteps, evidenceOf, LIVE_STEPS, runDemo } from "../../src/demo/run.js";
import { newRoles } from "../../src/demo/stack.js";
import { FAKE_DESK, FAKE_FEED, FAKE_WASM, scriptDemoNetwork } from "../support/demo-network.js";
import { FakeRpc } from "../support/fake-rpc.js";
import { ModelDesk } from "../support/model-desk.js";

const SUMS = { desk: wasmHashHex(FAKE_WASM.desk), navFeed: wasmHashHex(FAKE_WASM.navFeed) };
const fetchOk: FetchLike = async () => ({ ok: true, status: 200, text: async () => "" });

/** A context on the scripted fake network that collects the printed lines, the chapters and the beats. */
function fakeRun(storyDesk: () => ModelDesk = () => new ModelDesk()) {
  const fake = new FakeRpc();
  const roles = newRoles();
  const config = loadConfig({});
  scriptDemoNetwork(fake, roles, config.networkPassphrase);
  const lines: string[] = [];
  const chapters: Array<[number, string]> = [];
  const observed: Beat[] = [];
  const ctx: DemoContext = {
    server: fake,
    fetchFn: fetchOk,
    config,
    log: (line) => lines.push(line),
    beats: [],
    onChapter: (step, title) => chapters.push([step, title]),
    onBeat: (beat) => observed.push(beat),
  };
  const steps: DemoSteps = { ...LIVE_STEPS, newRoles: () => roles, storyDesk };
  return { ctx, lines, chapters, observed, steps };
}

describe("runDemo", () => {
  it("runs setup, deploy and the story's nine chapters, in order, telling the observers", async () => {
    const { ctx, chapters, observed, steps } = fakeRun();
    const run = await runDemo(ctx, FAKE_WASM, steps);
    expect(chapters).toEqual([
      [1, "Setup (mocks)"],
      [2, "Deploy from the committed wasm"],
      [3, "The LP funds the desk"],
      [4, "Holder A exits, any day, any hour"],
      [5, "The issuer freezes holder B after B signed an exit"],
      [6, "Everyone else is unaffected"],
      [7, "Simulated next business day (labelled)"],
      [8, "The desk refills through the issuer's own redemption rail"],
      [9, "Settlement (simulated next business day)"],
      [10, "The LP's result"],
    ]);
    expect(observed).toEqual(ctx.beats);
    expect(observed.map((beat) => beat.id)).toEqual([
      "issuer-flags",
      "fund-sac",
      "dollar-sac",
      "holders-funded",
      "dollars-funded",
      "upload-nav-feed",
      "upload-desk",
      "deploy-nav-feed",
      "nav-initial",
      "deploy-desk",
      "authorize-desk",
      "lp-deposit",
      "exit-a",
      "freeze-b",
      "exit-b-refused",
      "exit-c",
      "nav-next-day",
      "redeem-inventory",
      "settle",
      "lp-withdraw",
    ]);
    expect(run.stack.deskId).toBe(FAKE_DESK);
    expect(run.stack.feedId).toBe(FAKE_FEED);
    expect(run.stack.wasmHashes).toEqual(SUMS);
    expect(BigInt(run.story.lpResult.profit) > 0n).toBe(true);
  });

  it("prints what npm run demo has always printed: the banner, then each step's heading", async () => {
    const { ctx, lines, steps } = fakeRun();
    await runDemo(ctx, FAKE_WASM, steps);
    expect(lines[0]).toBe(`AFTERHOURS: ${MOCK_BANNER}`);
    expect(lines[1]).toBe("\n1. Setup (mocks)");
    expect(lines).toContain("\n2. Deploy from the committed wasm");
    expect(lines).toContain("\n10. The LP's result");
  });

  it("stops at the story's own checks, as npm run demo does", async () => {
    const { ctx, steps } = fakeRun(() => new ModelDesk({ ignoreFreeze: true }));
    await expect(runDemo(ctx, FAKE_WASM, steps)).rejects.toThrow("cleared after the freeze");
  });
});

describe("evidenceOf", () => {
  it("passes a finished run through the gate npm run demo -- --record applies", async () => {
    const { ctx, lines, steps } = fakeRun();
    const run = await runDemo(ctx, FAKE_WASM, steps);
    const evidence = evidenceOf(ctx, run, lines, SUMS, "2026-12-22T12:00:00.000Z");
    expect(evidence.problems).toEqual([]);
    expect(evidence.reference.recordedAt).toBe("2026-12-22T12:00:00.000Z");
    expect(evidence.reference.beats).toHaveLength(20);
    expect(evidence.transcript).toContain("\n1. Setup (mocks)");
  });

  it("reports wasm that differs from the sums", async () => {
    const { ctx, lines, steps } = fakeRun();
    const run = await runDemo(ctx, FAKE_WASM, steps);
    expect(evidenceOf(ctx, run, lines, { ...SUMS, desk: "0".repeat(64) }).problems).toContain("wasm hashes differ from wasm/SHA256SUMS");
  });
});

describe("demoContext", () => {
  it("talks to the configured RPC and reads no environment", () => {
    const ctx = demoContext(loadConfig({}), () => undefined, fetchOk);
    expect(ctx.server).toBeInstanceOf(rpc.Server);
    expect(ctx.config.rpcUrl).toBe("https://soroban-testnet.stellar.org");
    expect(ctx.beats).toEqual([]);
  });
});
