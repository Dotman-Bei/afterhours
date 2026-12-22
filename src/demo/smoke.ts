import { mkdirSync, writeFileSync } from "node:fs";
import { pathToFileURL } from "node:url";
import { StrKey } from "@stellar/stellar-sdk";
import { DeskReader, feedLastPrice, sacAuthorized } from "../desk/client.js";
import { DEMO_PARAMS, paramsJson } from "../desk/params.js";
import { type Beat, type DemoContext, liveContext } from "./context.js";
import { readWasm, readWasmSums } from "./files.js";
import { createAssets, deployStack, fundRoles, newRoles, UNIT } from "./stack.js";

export const SMOKE_SCHEMA = "afterhours.deploy-smoke/v1";
export const SMOKE_PATH = "docs/evidence/deploy-smoke.json";
/** What `quote_exit` must return for one share at NAV 1.0 with a 10 bps fee. */
export const SMOKE_QUOTE = 9_990_000n;

export interface SmokeReport {
  schema: typeof SMOKE_SCHEMA;
  network: "testnet";
  ranAt: string;
  wasm: { desk: string; navFeed: string };
  contracts: { desk: string; navFeed: string; fundSac: string; dollarSac: string };
  params: ReturnType<typeof paramsJson>;
  paramsRoundTrip: boolean;
  stateAtDeploy: { cash: string; inventory: string; receivables: string; overdue: string; lpSupply: string; nextRedemptionId: string };
  nav: { price: string; timestamp: number };
  deskAuthorized: boolean;
  quoteOneShare: string;
  beats: Beat[];
}

/**
 * Deploys a feed and a desk on testnet from TypeScript and reads everything back through the same
 * encoders the story uses: `params()`, `config()`, `state()`, the feed's `lastprice`, the SAC's
 * `authorized(desk)` and a `quote_exit`.
 */
export async function runSmoke(ctx: DemoContext): Promise<SmokeReport> {
  const roles = newRoles();
  await fundRoles(ctx, { operator: roles.operator, issuer: roles.issuer, dollarIssuer: roles.dollarIssuer });
  const assets = await createAssets(ctx, roles);
  const stack = await deployStack(ctx, roles, assets, readWasm());
  const passphrase = ctx.config.networkPassphrase;
  const reader = new DeskReader(ctx.server, passphrase, stack.deskId);
  const state = await reader.state();
  const nav = await feedLastPrice(ctx.server, passphrase, stack.feedId, assets.fundSac);
  if (nav === undefined) throw new Error("the feed returned no price after set_nav");
  const deskAuthorized = await sacAuthorized(ctx.server, passphrase, assets.fundSac, stack.deskId);
  const quote = await reader.quoteExit(UNIT);
  return {
    schema: SMOKE_SCHEMA,
    network: "testnet",
    ranAt: new Date().toISOString(),
    wasm: stack.wasmHashes,
    contracts: { desk: stack.deskId, navFeed: stack.feedId, fundSac: assets.fundSac, dollarSac: assets.dollarSac },
    params: paramsJson(stack.config.params),
    paramsRoundTrip: stack.paramsRoundTrip,
    stateAtDeploy: {
      cash: state.cash.toString(),
      inventory: state.inventory.toString(),
      receivables: state.receivables.toString(),
      overdue: state.overdue.toString(),
      lpSupply: state.lpSupply.toString(),
      nextRedemptionId: state.nextRedemptionId.toString(),
    },
    nav: { price: nav.price.toString(), timestamp: Number(nav.timestamp) },
    deskAuthorized,
    quoteOneShare: quote.toString(),
    beats: ctx.beats,
  };
}

const HASH = /^[0-9a-f]{64}$/;

/** Every problem with a smoke report; empty when it passes. `sums` are the committed wasm hashes. */
export function checkSmoke(value: unknown, sums: { desk: string; navFeed: string }): string[] {
  if (typeof value !== "object" || value === null) return ["report is not an object"];
  const report = value as Partial<SmokeReport>;
  const problems: string[] = [];
  if (report.schema !== SMOKE_SCHEMA) problems.push(`schema is ${String(report.schema)}`);
  for (const [name, id] of Object.entries(report.contracts ?? {})) {
    if (!StrKey.isValidContract(id)) problems.push(`contracts.${name} is not a contract ID: ${id}`);
  }
  if (Object.keys(report.contracts ?? {}).length !== 4) problems.push("contracts must list desk, navFeed, fundSac, dollarSac");
  if (report.wasm?.desk !== sums.desk || report.wasm?.navFeed !== sums.navFeed) problems.push("wasm hashes differ from wasm/SHA256SUMS");
  if (report.paramsRoundTrip !== true) problems.push("paramsRoundTrip is not true");
  if (JSON.stringify(report.params) !== JSON.stringify(paramsJson(DEMO_PARAMS))) problems.push("params differ from the demo params");
  const state = report.stateAtDeploy;
  const zeros = state !== undefined && [state.cash, state.inventory, state.receivables, state.overdue, state.lpSupply].every((v) => v === "0");
  if (!zeros || state?.nextRedemptionId !== "1") problems.push("state() at deploy is not the zero state with next_redemption_id 1");
  if (report.nav?.price !== UNIT.toString()) problems.push(`nav price is ${String(report.nav?.price)}, expected ${UNIT}`);
  if (report.deskAuthorized !== true) problems.push("the desk is not authorized on the fund SAC");
  if (report.quoteOneShare !== SMOKE_QUOTE.toString()) problems.push(`quote_exit(1 share) is ${String(report.quoteOneShare)}, expected ${SMOKE_QUOTE}`);
  const beats = report.beats ?? [];
  for (const id of ["deploy-nav-feed", "nav-initial", "deploy-desk", "authorize-desk"]) {
    const beat = beats.find((candidate) => candidate.id === id);
    if (beat === undefined || beat.status !== "SUCCESS" || !HASH.test(beat.txHash)) problems.push(`beat ${id} is missing or not SUCCESS`);
  }
  return problems;
}

async function main(): Promise<void> {
  const ctx = liveContext();
  ctx.log("Afterhours deploy smoke: testnet only, every asset and party is a labelled mock.");
  const report = await runSmoke(ctx);
  const problems = checkSmoke(report, readWasmSums());
  mkdirSync("docs/evidence", { recursive: true });
  writeFileSync(SMOKE_PATH, `${JSON.stringify(report, null, 2)}\n`);
  ctx.log(`wrote ${SMOKE_PATH}`);
  if (problems.length > 0) {
    for (const problem of problems) console.error(`DEPLOY SMOKE FAIL: ${problem}`);
    process.exitCode = 1;
  }
}

if (process.argv[1] !== undefined && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main().catch((error: unknown) => {
    console.error(error);
    process.exitCode = 1;
  });
}
