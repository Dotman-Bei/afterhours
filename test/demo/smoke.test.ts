import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { StrKey } from "@stellar/stellar-sdk";
import { describe, expect, it } from "vitest";
import { checkSmoke, SMOKE_SCHEMA, type SmokeReport } from "../../src/demo/smoke.js";
import { readWasmSums } from "../../src/demo/files.js";

const SUMS = { desk: "a".repeat(64), navFeed: "b".repeat(64) };
const contract = (fill: number) => StrKey.encodeContract(new Uint8Array(32).fill(fill));
const beat = (id: string) => ({ id, label: id, status: "SUCCESS" as const, txHash: "c".repeat(64), ledger: 10, closedAt: "2026-12-23T10:00:00.000Z" });

function passing(): SmokeReport {
  return {
    schema: SMOKE_SCHEMA,
    network: "testnet",
    ranAt: "2026-12-23T10:00:00.000Z",
    wasm: { ...SUMS },
    contracts: { desk: contract(1), navFeed: contract(2), fundSac: contract(3), dollarSac: contract(4) },
    params: { feeBps: 10, maxNavAge: 345600, maxNavChangeBps: 100, maxSettleDelay: 604800 },
    paramsRoundTrip: true,
    stateAtDeploy: { cash: "0", inventory: "0", receivables: "0", overdue: "0", lpSupply: "0", nextRedemptionId: "1" },
    nav: { price: "10000000", timestamp: 1_766_000_000 },
    deskAuthorized: true,
    quoteOneShare: "9990000",
    beats: ["deploy-nav-feed", "nav-initial", "deploy-desk", "authorize-desk"].map(beat),
  };
}

describe("checkSmoke", () => {
  it("passes a complete report", () => {
    expect(checkSmoke(passing(), SUMS)).toEqual([]);
  });

  it("fails on a params mismatch, a wrong quote or a different wasm", () => {
    const report = { ...passing(), params: { ...passing().params, feeBps: 11 }, quoteOneShare: "9989999" };
    expect(checkSmoke(report, { ...SUMS, desk: "d".repeat(64) })).toEqual([
      "wasm hashes differ from wasm/SHA256SUMS",
      "params differ from the demo params",
      "quote_exit(1 share) is 9989999, expected 9990000",
    ]);
  });

  it("fails when the desk was never authorized or a beat is missing", () => {
    const report = { ...passing(), deskAuthorized: false, beats: passing().beats.slice(0, 3) };
    expect(checkSmoke(report, SUMS)).toEqual(["the desk is not authorized on the fund SAC", "beat authorize-desk is missing or not SUCCESS"]);
  });
});

describe("readWasmSums", () => {
  it("reads sha256sum output", () => {
    const dir = mkdtempSync(join(tmpdir(), "sums-"));
    writeFileSync(join(dir, "SHA256SUMS"), `${SUMS.desk}  afterhours_desk.wasm\n${SUMS.navFeed}  afterhours_nav_feed.wasm\n`);
    expect(readWasmSums(dir)).toEqual(SUMS);
  });
});
