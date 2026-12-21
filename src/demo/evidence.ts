import { mkdirSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";
import { StrKey } from "@stellar/stellar-sdk";
import { explorerLink, formatAmount } from "../chain/format.js";
import { paramsJson } from "../desk/params.js";
import { type Beat, type DemoContext, publicKeys } from "./context.js";
import type { MockAssets, Roles, Stack } from "./stack.js";
import type { StoryResult } from "./story.js";

export const RUN_SCHEMA = "afterhours.reference-run/v1";
export const RUN_JSON = "deployments/testnet.json";
export const RUN_TRANSCRIPT = "docs/evidence/demo-run-testnet.md";
export const MOCK_BANNER =
  "Testnet only. Every fund, issuer, transfer agent, NAV publisher and dollar here is a labelled mock (MOCKFUND, TESTUSD). Not audited, not production-ready.";

export interface ReferenceRun {
  schema: typeof RUN_SCHEMA;
  network: "testnet";
  networkPassphrase: string;
  rpcUrl: string;
  recordedAt: string;
  deployedLedger: number;
  finalLedger: number;
  wasm: { desk: string; navFeed: string };
  contracts: { desk: string; navFeed: string; fundSac: string; dollarSac: string };
  assets: { fund: { code: string; issuer: string }; dollar: { code: string; issuer: string } };
  accounts: Record<keyof Roles, string>;
  params: ReturnType<typeof paramsJson>;
  paramsRoundTrip: boolean;
  beats: Beat[];
  exits: StoryResult["exits"];
  finalState: StoryResult["finalState"];
  lpResult: StoryResult["lpResult"];
}

export function buildReferenceRun(
  ctx: DemoContext,
  roles: Roles,
  assets: MockAssets,
  stack: Stack,
  story: StoryResult,
  recordedAt: string = new Date().toISOString(),
): ReferenceRun {
  return {
    schema: RUN_SCHEMA,
    network: "testnet",
    networkPassphrase: ctx.config.networkPassphrase,
    rpcUrl: ctx.config.rpcUrl,
    recordedAt,
    deployedLedger: stack.deployedLedger,
    finalLedger: Math.max(...ctx.beats.map((beat) => beat.ledger)),
    wasm: stack.wasmHashes,
    contracts: { desk: stack.deskId, navFeed: stack.feedId, fundSac: assets.fundSac, dollarSac: assets.dollarSac },
    assets: {
      fund: { code: assets.fund.getCode(), issuer: roles.issuer.publicKey() },
      dollar: { code: assets.dollar.getCode(), issuer: roles.dollarIssuer.publicKey() },
    },
    accounts: publicKeys(roles),
    params: paramsJson(stack.config.params),
    paramsRoundTrip: stack.paramsRoundTrip,
    beats: ctx.beats,
    exits: story.exits,
    finalState: story.finalState,
    lpResult: story.lpResult,
  };
}

/** The committed transcript: every beat with its tx link, the contracts, the LP result and the console output. */
export function renderTranscript(run: ReferenceRun, consoleLines: readonly string[]): string {
  const lines = [
    "# Afterhours reference run (testnet)",
    "",
    `> ${MOCK_BANNER}`,
    "",
    `Recorded ${run.recordedAt} against ${run.rpcUrl}, ledgers ${run.deployedLedger} to ${run.finalLedger}.`,
    "",
    "## Contracts",
    "",
    "| Contract | ID |",
    "|---|---|",
    ...Object.entries(run.contracts).map(([name, id]) => `| ${name} | [${id}](${explorerLink("contract", id)}) |`),
    "",
    "## Transactions",
    "",
    "| # | Beat | Result | Ledger | Transaction |",
    "|---|---|---|---|---|",
    ...run.beats.map((beat, i) => {
      const result = beat.contractError === undefined ? beat.status : `${beat.status}: ${beat.contractError.name} (#${beat.contractError.code}, ${beat.contractError.source})`;
      return `| ${i + 1} | ${beat.label} | ${result} | ${beat.ledger} | [${beat.txHash}](${explorerLink("tx", beat.txHash)}) |`;
    }),
    "",
    "## LP result",
    "",
    `- Deposited ${formatAmount(BigInt(run.lpResult.deposited))} TESTUSD, withdrew ${formatAmount(BigInt(run.lpResult.withdrawn))} TESTUSD.`,
    `- Profit ${formatAmount(BigInt(run.lpResult.profit))} TESTUSD (exit fees plus one simulated day of NAV accrual).`,
    `- LP share value ${formatAmount(BigInt(run.lpResult.shareValueBefore))} -> ${formatAmount(BigInt(run.lpResult.shareValueAfter))} TESTUSD.`,
    "",
    "Issuer redemption window: next business day. Afterhours: 1 ledger.",
    "",
    "## Console output",
    "",
    "```text",
    ...consoleLines,
    "```",
    "",
  ];
  return lines.join("\n");
}

const HASH = /^[0-9a-f]{64}$/;
const MUST_SUCCEED = ["exit-a", "exit-c", "redeem-inventory", "settle", "lp-withdraw"];

/** Every problem with a recorded run; empty when it passes. */
export function checkEvidence(value: unknown, transcript: string, sums: { desk: string; navFeed: string }): string[] {
  if (typeof value !== "object" || value === null) return ["run is not an object"];
  const run = value as Partial<ReferenceRun>;
  const problems: string[] = [];
  if (run.schema !== RUN_SCHEMA) problems.push(`schema is ${String(run.schema)}`);
  if (run.network !== "testnet") problems.push("network is not testnet");
  const contracts = Object.entries(run.contracts ?? {});
  if (contracts.length !== 4) problems.push("contracts must list desk, navFeed, fundSac, dollarSac");
  for (const [name, id] of contracts) if (!StrKey.isValidContract(id)) problems.push(`contracts.${name} is not a contract ID: ${id}`);
  if (run.wasm?.desk !== sums.desk || run.wasm?.navFeed !== sums.navFeed) problems.push("wasm hashes differ from wasm/SHA256SUMS");
  if (run.paramsRoundTrip !== true) problems.push("paramsRoundTrip is not true");
  const beats = run.beats ?? [];
  const hashes = [...beats.map((beat) => beat.txHash), ...(run.exits ?? []).map((exit) => exit.txHash)];
  for (const hash of hashes) if (!HASH.test(hash)) problems.push(`malformed tx hash ${hash}`);
  const refused = beats.find((beat) => beat.id === "exit-b-refused");
  if (refused === undefined || refused.status !== "FAILED" || refused.contractError?.name !== "SellerNotAuthorized" || refused.contractError.code !== 4) {
    problems.push("beat exit-b-refused must be FAILED with the desk's SellerNotAuthorized (code 4)");
  }
  for (const id of MUST_SUCCEED) {
    if (beats.find((beat) => beat.id === id)?.status !== "SUCCESS") problems.push(`beat ${id} is missing or not SUCCESS`);
  }
  if (!(BigInt(run.lpResult?.profit ?? "0") > 0n)) problems.push("lpResult.profit is not positive");
  for (const hash of new Set(hashes)) if (!transcript.includes(hash)) problems.push(`the transcript does not name ${hash}`);
  return problems;
}

export function evidenceOkLine(run: ReferenceRun): string {
  return `EVIDENCE OK: ${new Set(run.beats.map((beat) => beat.txHash)).size} transactions, SellerNotAuthorized asserted`;
}

export function writeEvidence(run: ReferenceRun, transcript: string, jsonPath = RUN_JSON, transcriptPath = RUN_TRANSCRIPT): void {
  for (const path of [jsonPath, transcriptPath]) mkdirSync(dirname(path), { recursive: true });
  writeFileSync(jsonPath, `${JSON.stringify(run, null, 2)}\n`);
  writeFileSync(transcriptPath, transcript);
}
