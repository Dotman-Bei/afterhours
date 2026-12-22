import { readFileSync } from "node:fs";
import { rpc } from "@stellar/stellar-sdk";
import { describe, expect, it } from "vitest";
import { CHAPTERS, SETUP_BEATS } from "../../src/data/reference-run";
import { browserRun, checkBrowserRun, type DemoContext, demoContext, evidenceOf, loadConfig, parseWasmSums, runDemo } from "../../src/run/shared";
import viteConfig from "../../vite.config";
import vitestConfig from "../../vitest.config";
import { CHROME, FAKE_SUMS, FAKE_WASM, fakeNetwork, fetchOk } from "../support/fake-run";

describe("the shared story", () => {
  it("runs npm run demo's own sequence and passes its evidence gate", async () => {
    const { server, config, steps } = fakeNetwork();
    const lines: string[] = [];
    const chapters: Array<[number, string]> = [];
    const ctx: DemoContext = { server, fetchFn: fetchOk, config, log: (line) => lines.push(line), beats: [], onChapter: (step, title) => chapters.push([step, title]) };
    const run = await runDemo(ctx, FAKE_WASM, steps);
    const { reference, transcript, problems } = evidenceOf(ctx, run, lines, FAKE_SUMS);
    expect(problems).toEqual([]);
    expect(checkBrowserRun(browserRun(reference, transcript, "http://localhost:5173/app/", CHROME), FAKE_SUMS)).toEqual([]);
    expect(chapters[0]).toEqual([1, "Setup (mocks)"]);
    expect(chapters.slice(1)).toEqual(CHAPTERS.map((chapter) => [chapter.step, chapter.title]));
    for (const beat of ctx.beats) expect(SETUP_BEATS.includes(beat.id) || CHAPTERS.some((chapter) => chapter.beats.includes(beat.id)), beat.id).toBe(true);
  });

  it("parses the committed wasm/SHA256SUMS", () => {
    const sums = parseWasmSums(readFileSync(new URL("../../../wasm/SHA256SUMS", import.meta.url), "utf8"));
    expect(sums.desk).toMatch(/^[0-9a-f]{64}$/);
    expect(sums.navFeed).toMatch(/^[0-9a-f]{64}$/);
  });
});

describe("one Stellar SDK", () => {
  it("gives the root modules the page's copy", () => {
    expect(demoContext(loadConfig({}), () => undefined, fetchOk).server).toBeInstanceOf(rpc.Server);
  });

  it("dedupes it in the build and in the tests", () => {
    expect(viteConfig.resolve?.dedupe).toContain("@stellar/stellar-sdk");
    expect(vitestConfig.resolve?.dedupe).toContain("@stellar/stellar-sdk");
  });
});
