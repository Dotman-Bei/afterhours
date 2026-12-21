import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import type { DecodedContractError } from "../chain/contract-errors.js";
import { explorerLink } from "../chain/format.js";

export const PROBE_SCHEMA = "afterhours.sac-probe/v1";
export const PROBE_IDS = ["P1", "P2", "P3", "P4", "P5"] as const;
export type ProbeId = (typeof PROBE_IDS)[number];

/** The claims and expected results, verbatim from the spec's probe table. */
export const PROBE_CLAIMS: Record<ProbeId, { claim: string; expected: string }> = {
  P1: {
    claim: "A contract address's balance of an AUTH_REQUIRED asset",
    expected: "authorized(C) reads false; a mint to C is refused; set_authorized(C, true) creates the entry; a mint then succeeds",
  },
  P2: {
    claim: "Clawback on a contract balance",
    expected: "clawback(C, n) succeeds when the issuer set AUTH_CLAWBACK_ENABLED before the entry was created",
  },
  P3: {
    claim: "A SAC transfer to the issuer is the redemption burn",
    expected: "succeeds; the holder's balance falls by exactly the amount (the issuer holds no trustline to credit)",
  },
  P4: {
    claim: "JS SDK 17.4.0 classic ops",
    expected:
      "three setOptions ops set AUTH_REQUIRED, AUTH_REVOCABLE, AUTH_CLAWBACK_ENABLED (issuer flags read back as 11); setTrustLineFlags({authorized:false}) freezes a holder and SAC authorized then reads false",
  },
  P5: {
    claim: "A pre-signed Soroban tx submitted after a freeze",
    expected:
      "it fails on-chain (status FAILED); the probe records whether the failed tx's diagnostic events carry the contract error",
  },
};

export interface ProbeItem {
  id: ProbeId;
  claim: string;
  expected: string;
  observed: string;
  status: "confirmed" | "contradicted";
  txHashes: string[];
}

export interface ProbeReport {
  schema: typeof PROBE_SCHEMA;
  network: "testnet";
  networkPassphrase: string;
  rpcUrl: string;
  ranAt: string;
  sdk: string;
  asset: { code: string; issuer: string; sac: string };
  /** The random contract address standing in for the desk. */
  standInContract: string;
  p5: { failedTxHash: string; diagnosticsCarryError: boolean; decoded: DecodedContractError | null };
  items: ProbeItem[];
}

const HASH = /^[0-9a-f]{64}$/;

/** Every problem with a probe report; an empty list means it passes. */
export function checkReport(value: unknown): string[] {
  const problems: string[] = [];
  if (typeof value !== "object" || value === null) return ["report is not an object"];
  const report = value as Partial<ProbeReport>;
  if (report.schema !== PROBE_SCHEMA) problems.push(`schema is ${String(report.schema)}, expected ${PROBE_SCHEMA}`);
  if (report.network !== "testnet") problems.push("network is not testnet");
  const items = Array.isArray(report.items) ? report.items : [];
  for (const id of PROBE_IDS) {
    const item = items.find((candidate) => candidate.id === id);
    if (item === undefined) {
      problems.push(`${id} is missing`);
      continue;
    }
    if (item.status !== "confirmed") problems.push(`${id} is ${item.status}: ${item.observed}`);
    if (!Array.isArray(item.txHashes) || item.txHashes.length === 0) problems.push(`${id} records no transaction hash`);
    for (const hash of item.txHashes ?? []) if (!HASH.test(hash)) problems.push(`${id} has a malformed tx hash ${hash}`);
  }
  if (report.p5 === undefined || !HASH.test(report.p5.failedTxHash)) problems.push("p5.failedTxHash is missing or malformed");
  return problems;
}

/** The committed Markdown table. */
export function renderMarkdown(report: ProbeReport): string {
  const lines = [
    "# SAC and SDK testnet probe",
    "",
    `Ran ${report.ranAt} against ${report.rpcUrl} (${report.network}) with ${report.sdk}.`,
    `Probe asset \`${report.asset.code}\` issued by \`${report.asset.issuer}\`, SAC \`${report.asset.sac}\`;`,
    `stand-in desk address \`${report.standInContract}\` (a random contract address with no code).`,
    "",
    "| # | Claim | Expected | Observed | Result | Transactions |",
    "|---|---|---|---|---|---|",
  ];
  for (const item of report.items) {
    const links = item.txHashes.map((hash) => `[${hash.slice(0, 8)}](${explorerLink("tx", hash)})`).join(" ");
    lines.push(`| ${item.id} | ${item.claim} | ${item.expected} | ${item.observed} | ${item.status} | ${links} |`);
  }
  const decoded = report.p5.decoded;
  lines.push(
    "",
    "## P5 detail",
    "",
    `- Failed transaction: [${report.p5.failedTxHash}](${explorerLink("tx", report.p5.failedTxHash)})`,
    `- Diagnostic events carry the contract error: ${report.p5.diagnosticsCarryError ? "yes" : "no"}`,
    `- Decoded: ${decoded === null ? "none" : `Error(Contract, #${decoded.code}) from ${decoded.source}`}`,
    `- Consequence for the demo's refusal beat: decode from ${report.p5.diagnosticsCarryError ? "tx-diagnostics" : "resimulation"}.`,
    "",
  );
  return lines.join("\n");
}

/** Checks the committed JSON and Markdown together; the verifier prints these lines. */
export function verifyProbeFiles(jsonText: string, markdown: string): { ok: boolean; lines: string[] } {
  let parsed: unknown;
  try {
    parsed = JSON.parse(jsonText);
  } catch (error) {
    return { ok: false, lines: [`sac-probe.json is not JSON: ${String(error)}`] };
  }
  const problems = checkReport(parsed);
  if (problems.length === 0) {
    const report = parsed as ProbeReport;
    for (const hash of report.items.flatMap((item) => item.txHashes)) {
      if (!markdown.includes(hash)) problems.push(`sac-probe.md does not mention ${hash}`);
    }
  }
  if (problems.length > 0) return { ok: false, lines: problems.map((problem) => `PROBE FAIL: ${problem}`) };
  return { ok: true, lines: ["PROBE OK: 5/5 confirmed"] };
}

/** Writes `sac-probe.json` and `sac-probe.md` into `dir`. */
export function writeProbeFiles(report: ProbeReport, dir: string): void {
  if (!existsSync(dir)) mkdirSync(dir, { recursive: true });
  writeFileSync(join(dir, "sac-probe.json"), `${JSON.stringify(report, null, 2)}\n`);
  writeFileSync(join(dir, "sac-probe.md"), renderMarkdown(report));
}
