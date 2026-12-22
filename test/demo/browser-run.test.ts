import { describe, expect, it } from "vitest";
import { loadConfig } from "../../src/chain/config.js";
import { wasmHashHex } from "../../src/chain/deploy.js";
import { BROWSER_RUN_FILE, BROWSER_RUN_JSON, BROWSER_RUN_SCHEMA, type BrowserRun, browserRun, browserRunOkLine, checkBrowserRun } from "../../src/demo/browser-run.js";
import type { DemoContext } from "../../src/demo/context.js";
import { evidenceOf, LIVE_STEPS, runDemo } from "../../src/demo/run.js";
import { newRoles } from "../../src/demo/stack.js";
import { FAKE_WASM, scriptDemoNetwork } from "../support/demo-network.js";
import { FakeRpc } from "../support/fake-rpc.js";
import { ModelDesk } from "../support/model-desk.js";

const SUMS = { desk: wasmHashHex(FAKE_WASM.desk), navFeed: wasmHashHex(FAKE_WASM.navFeed) };
const PAGE = "http://localhost:5173/app/";
const CHROME = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36";

/** A browser run record of the whole story on the scripted fake network, and the roles' secrets. */
async function recorded(): Promise<{ record: BrowserRun; secrets: string[] }> {
  const fake = new FakeRpc();
  const roles = newRoles();
  const config = loadConfig({});
  scriptDemoNetwork(fake, roles, config.networkPassphrase);
  const lines: string[] = [];
  const ctx: DemoContext = { server: fake, fetchFn: async () => ({ ok: true, status: 200, text: async () => "" }), config, log: (line) => lines.push(line), beats: [] };
  const run = await runDemo(ctx, FAKE_WASM, { ...LIVE_STEPS, newRoles: () => roles, storyDesk: () => new ModelDesk() });
  const { reference, transcript } = evidenceOf(ctx, run, lines, SUMS);
  return { record: browserRun(reference, transcript, PAGE, CHROME), secrets: Object.values(roles).map((keypair) => keypair.secret()) };
}

describe("browserRun", () => {
  it("wraps the recorded run and its transcript with the page and browser it ran in", async () => {
    const { record } = await recorded();
    expect(record.schema).toBe(BROWSER_RUN_SCHEMA);
    expect(record.runner).toEqual({ page: PAGE, userAgent: CHROME });
    expect(record.run.schema).toBe("afterhours.reference-run/v1");
    expect(record.transcript).toContain("# Afterhours reference run (testnet)");
  });

  it("holds public keys only", async () => {
    const { record, secrets } = await recorded();
    const text = JSON.stringify(record);
    for (const secret of secrets) expect(text.includes(secret)).toBe(false);
  });
});

describe("checkBrowserRun", () => {
  it("passes a run that passes the reference-run evidence gate", async () => {
    const { record } = await recorded();
    expect(checkBrowserRun(record, SUMS)).toEqual([]);
    expect(browserRunOkLine(record)).toBe("EVIDENCE OK (browser): 20 transactions, SellerNotAuthorized asserted");
  });

  it("refuses a record that did not come from a person's browser", async () => {
    const { record } = await recorded();
    const from = (page: string, userAgent: string): BrowserRun => ({ ...record, runner: { page, userAgent } });
    expect(checkBrowserRun(from("file:///C:/app/index.html", CHROME), SUMS)[0]).toContain("runner.page");
    expect(checkBrowserRun(from(`${PAGE}#run`, CHROME), SUMS)[0]).toContain("runner.page");
    expect(checkBrowserRun(from(PAGE, "Node.js/22"), SUMS)[0]).toContain("runner.userAgent");
    expect(checkBrowserRun(from(PAGE, "Mozilla/5.0 (win32) AppleWebKit/537.36 (KHTML, like Gecko) jsdom/31.3.0"), SUMS)[0]).toContain("runner.userAgent");
    expect(checkBrowserRun(from(PAGE, CHROME.replace("Chrome/", "HeadlessChrome/")), SUMS)[0]).toContain("runner.userAgent");
  });

  it("refuses a run that fails the evidence gate", async () => {
    const { record } = await recorded();
    const beats = record.run.beats.map((beat) => (beat.id === "exit-b-refused" ? { ...beat, status: "SUCCESS" as const } : beat));
    expect(checkBrowserRun({ ...record, run: { ...record.run, beats } }, SUMS)).toContain("beat exit-b-refused must be FAILED with the desk's SellerNotAuthorized (code 4)");
    expect(checkBrowserRun(record, { ...SUMS, navFeed: "0".repeat(64) })).toContain("wasm hashes differ from wasm/SHA256SUMS");
    expect(checkBrowserRun({ ...record, schema: "afterhours.reference-run/v1" }, SUMS)[0]).toBe("schema is afterhours.reference-run/v1");
    expect(checkBrowserRun({ ...record, transcript: undefined }, SUMS)).toContain("transcript is missing");
    expect(checkBrowserRun(null, SUMS)).toEqual(["record is not an object"]);
  });

  it("names the committed file and the file the panel offers", () => {
    expect(BROWSER_RUN_JSON).toBe("docs/evidence/browser-run-testnet.json");
    expect(BROWSER_RUN_FILE).toBe("browser-run-testnet.json");
  });
});
