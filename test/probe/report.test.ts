import { mkdtempSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import {
  checkReport,
  PROBE_CLAIMS,
  PROBE_IDS,
  PROBE_SCHEMA,
  type ProbeReport,
  renderMarkdown,
  verifyProbeFiles,
  writeProbeFiles,
} from "../../src/probe/report.js";

const hash = (n: number): string => n.toString(16).padStart(64, "0");

function passingReport(): ProbeReport {
  return {
    schema: PROBE_SCHEMA,
    network: "testnet",
    networkPassphrase: "Test SDF Network ; September 2015",
    rpcUrl: "https://soroban-testnet.stellar.org",
    ranAt: "2026-12-22T10:00:00.000Z",
    sdk: "@stellar/stellar-sdk 17.4.0",
    asset: { code: "AHPROBE", issuer: "GISSUER", sac: "CSAC" },
    standInContract: "CSTANDIN",
    p5: { failedTxHash: hash(5), diagnosticsCarryError: true, decoded: { code: 11, source: "tx-diagnostics" } },
    items: PROBE_IDS.map((id, i) => ({ id, ...PROBE_CLAIMS[id], observed: "as expected", status: "confirmed" as const, txHashes: [hash(i + 1)] })),
  };
}

describe("checkReport", () => {
  it("accepts a fully confirmed report", () => {
    expect(checkReport(passingReport())).toEqual([]);
  });

  it("names a contradicted item with its observation", () => {
    const report = passingReport();
    report.items[2] = { ...report.items[2]!, status: "contradicted", observed: "transfer to issuer failed" };
    expect(checkReport(report)).toEqual(["P3 is contradicted: transfer to issuer failed"]);
  });

  it("flags missing items, wrong schema and bad hashes", () => {
    const report = { ...passingReport(), schema: "other", items: passingReport().items.slice(0, 4) };
    report.items[0] = { ...report.items[0]!, txHashes: ["xyz"] };
    const problems = checkReport(report);
    expect(problems).toContain("schema is other, expected afterhours.sac-probe/v1");
    expect(problems).toContain("P5 is missing");
    expect(problems).toContain("P1 has a malformed tx hash xyz");
  });
});

describe("renderMarkdown", () => {
  it("renders one row per item with explorer links and the P5 detail", () => {
    const md = renderMarkdown(passingReport());
    for (const id of PROBE_IDS) expect(md).toContain(`| ${id} |`);
    expect(md).toContain(`https://stellar.expert/explorer/testnet/tx/${hash(1)}`);
    expect(md).toContain("Decoded: Error(Contract, #11) from tx-diagnostics");
  });
});

describe("verifyProbeFiles", () => {
  it("prints PROBE OK for a passing pair of files", () => {
    const report = passingReport();
    expect(verifyProbeFiles(JSON.stringify(report), renderMarkdown(report))).toEqual({ ok: true, lines: ["PROBE OK: 5/5 confirmed"] });
  });

  it("fails when the Markdown omits a hash or the JSON is broken", () => {
    const report = passingReport();
    expect(verifyProbeFiles(JSON.stringify(report), "# empty").ok).toBe(false);
    expect(verifyProbeFiles("{", "").lines[0]).toMatch(/^sac-probe.json is not JSON/);
  });

  it("round-trips through writeProbeFiles", () => {
    const dir = mkdtempSync(join(tmpdir(), "probe-"));
    writeProbeFiles(passingReport(), dir);
    const result = verifyProbeFiles(readFileSync(join(dir, "sac-probe.json"), "utf8"), readFileSync(join(dir, "sac-probe.md"), "utf8"));
    expect(result.ok).toBe(true);
  });
});
