import { mkdtempSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { Asset, StrKey } from "@stellar/stellar-sdk";
import { describe, expect, it } from "vitest";
import { loadConfig } from "../../src/chain/config.js";
import { DEMO_PARAMS } from "../../src/desk/params.js";
import type { DemoContext } from "../../src/demo/context.js";
import { buildReferenceRun, checkEvidence, evidenceOkLine, type ReferenceRun, renderTranscript } from "../../src/demo/evidence.js";
import { writeEvidence } from "../../src/demo/files.js";
import { newRoles, type Stack } from "../../src/demo/stack.js";
import { runStory } from "../../src/demo/story.js";
import { FakeRpc } from "../support/fake-rpc.js";
import { ModelDesk } from "../support/model-desk.js";

const SUMS = { desk: "a".repeat(64), navFeed: "b".repeat(64) };
const contract = (fill: number) => StrKey.encodeContract(new Uint8Array(32).fill(fill));

async function recordedRun(): Promise<{ run: ReferenceRun; transcript: string }> {
  const lines: string[] = [];
  const ctx: DemoContext = {
    server: new FakeRpc(),
    fetchFn: async () => ({ ok: true, status: 200, text: async () => "" }),
    config: loadConfig({}),
    log: (line) => lines.push(line),
    beats: [],
  };
  const roles = newRoles();
  const assets = { fund: new Asset("MOCKFUND", roles.issuer.publicKey()), dollar: new Asset("TESTUSD", roles.dollarIssuer.publicKey()), fundSac: contract(2), dollarSac: contract(3) };
  const stack: Stack = {
    deskId: contract(5),
    feedId: contract(4),
    wasmHashes: { ...SUMS },
    deployedLedger: 900,
    config: { admin: roles.operator.publicKey(), fund: contract(2), dollar: contract(3), navFeed: contract(4), redemptionAgent: roles.issuer.publicKey(), params: DEMO_PARAMS, navDecimals: 7 },
    paramsRoundTrip: true,
  };
  const story = await runStory(ctx, new ModelDesk());
  const run = buildReferenceRun(ctx, roles, assets, stack, story, "2026-12-27T10:00:00.000Z");
  return { run, transcript: renderTranscript(run, lines) };
}

describe("checkEvidence", () => {
  it("passes a complete run and counts its transactions", async () => {
    const { run, transcript } = await recordedRun();
    expect(checkEvidence(run, transcript, SUMS)).toEqual([]);
    expect(evidenceOkLine(run)).toBe("EVIDENCE OK: 9 transactions, SellerNotAuthorized asserted");
    expect(run.finalLedger).toBe(Math.max(...run.beats.map((beat) => beat.ledger)));
    expect(run.params).toEqual({ feeBps: 10, maxNavAge: 345600, maxNavChangeBps: 100, maxSettleDelay: 604800 });
  });

  it("requires the desk-level SellerNotAuthorized, not just a failure", async () => {
    const { run, transcript } = await recordedRun();
    const beats = run.beats.map((beat) =>
      beat.id === "exit-b-refused" ? { ...beat, contractError: { code: 7, name: "NavStale" as const, source: "resimulation" as const } } : beat,
    );
    expect(checkEvidence({ ...run, beats }, transcript, SUMS)).toEqual(["beat exit-b-refused must be FAILED with the desk's SellerNotAuthorized (code 4)"]);
  });

  it("fails on a wasm mismatch, a missing beat, no profit and an incomplete transcript", async () => {
    const { run, transcript } = await recordedRun();
    const broken = { ...run, beats: run.beats.filter((beat) => beat.id !== "settle"), lpResult: { ...run.lpResult, profit: "0" } };
    const problems = checkEvidence(broken, transcript.replaceAll(run.exits[0]?.txHash ?? "", ""), { ...SUMS, desk: "c".repeat(64) });
    expect(problems).toContain("wasm hashes differ from wasm/SHA256SUMS");
    expect(problems).toContain("beat settle is missing or not SUCCESS");
    expect(problems).toContain("lpResult.profit is not positive");
    expect(problems).toContain(`the transcript does not name ${run.exits[0]?.txHash}`);
  });

  it("writes the JSON and the transcript", async () => {
    const { run, transcript } = await recordedRun();
    const dir = mkdtempSync(join(tmpdir(), "evidence-"));
    writeEvidence(run, transcript, join(dir, "deployments", "testnet.json"), join(dir, "docs", "demo.md"));
    const written = JSON.parse(readFileSync(join(dir, "deployments", "testnet.json"), "utf8")) as ReferenceRun;
    expect(checkEvidence(written, readFileSync(join(dir, "docs", "demo.md"), "utf8"), SUMS)).toEqual([]);
    expect(transcript).toContain("| 4 | Holder B's pre-signed exit fails on-chain: SellerNotAuthorized | FAILED: SellerNotAuthorized (#4, tx-diagnostics) |");
  });
});
