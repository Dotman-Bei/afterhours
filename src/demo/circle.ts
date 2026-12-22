import { mkdirSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";
import { pathToFileURL } from "node:url";
import { Asset, Keypair, StrKey } from "@stellar/stellar-sdk";
import { authorizeOp, issuerFlagOps, paymentOp, trustOp } from "../chain/classic.js";
import { deployAssetContract } from "../chain/deploy.js";
import { explorerLink, formatAmount } from "../chain/format.js";
import { invoke, submitOps } from "../chain/rpc.js";
import { bigintOf } from "../chain/values.js";
import { DeskReader, deskCalls, exitEventsOf, sacBalance } from "../desk/client.js";
import { type Beat, type DemoContext, liveContext, record } from "./context.js";
import { MOCK_BANNER } from "./evidence.js";
import { readWasm, readWasmSums } from "./files.js";
import { deployStack, FUND_CODE, fundRoles, type MockAssets, UNIT } from "./stack.js";

/** Circle's testnet USDC: classic asset and its Stellar Asset Contract. */
export const CIRCLE_USDC = {
  code: "USDC",
  issuer: "GBBD47IF6LWK7P7MDEVSCWR7DPUWV3NY3DTQEVFL4NAT4AQH3ZLLFLA5",
  sac: "CBIELTK6YBZJU5UP2WWQEUCYKLPU6AUNZ2BQ4WWFEIE3USCIHMXQDAMA",
} as const;
export const CIRCLE_SCHEMA = "afterhours.circle-run/v1";
export const CIRCLE_JSON = "deployments/testnet-circle.json";
export const CIRCLE_TRANSCRIPT = "docs/evidence/demo-run-circle.md";
/** The env var naming the burner LP seeded with Circle USDC at preflight. Its value is never printed. */
export const LP_SECRET_VAR = "AFTERHOURS_CIRCLE_LP_SECRET";

export const CIRCLE_STORY = { deposit: 10n * UNIT, holderShares: 10n * UNIT, exit: 5n * UNIT } as const;

export interface CircleRun {
  schema: typeof CIRCLE_SCHEMA;
  network: "testnet";
  recordedAt: string;
  wasm: { desk: string; navFeed: string };
  contracts: { desk: string; navFeed: string; fundSac: string; dollarSac: string };
  lp: string;
  beats: Beat[];
  exit: { seller: string; shares: string; payout: string; nav: string; txHash: string };
}

/** The burner LP from `AFTERHOURS_CIRCLE_LP_SECRET`. */
export function circleLp(env: Record<string, string | undefined> = process.env): Keypair {
  const secret = env[LP_SECRET_VAR]?.trim();
  if (secret === undefined || secret === "" || !StrKey.isValidEd25519SecretSeed(secret)) {
    throw new Error(`${LP_SECRET_VAR} must hold the Stellar secret key of the burner seeded with Circle testnet USDC`);
  }
  return Keypair.fromSecret(secret);
}

/**
 * The shortened story against Circle testnet USDC: mock fund and issuer, a fresh holder, the burner
 * LP deposits 10 USDC, the holder sells 5 MOCKFUND for about 4.995 USDC.
 */
export async function runCircle(ctx: DemoContext, lp: Keypair): Promise<CircleRun> {
  const passphrase = ctx.config.networkPassphrase;
  const operator = Keypair.random();
  const issuer = Keypair.random();
  const holder = Keypair.random();
  await fundRoles(ctx, { operator, issuer, holderA: holder });
  const usdc = new Asset(CIRCLE_USDC.code, CIRCLE_USDC.issuer);
  const held = await sacBalance(ctx.server, passphrase, CIRCLE_USDC.sac, lp.publicKey());
  if (held < CIRCLE_STORY.deposit) {
    throw new Error(`the burner LP ${lp.publicKey()} holds ${formatAmount(held)} USDC; seed at least ${formatAmount(CIRCLE_STORY.deposit)} from the Circle faucet first`);
  }

  const flags = await submitOps(ctx.server, passphrase, issuer, issuerFlagOps(issuer.publicKey()));
  record(ctx, "issuer-flags", "Issuer sets AUTH_REQUIRED, AUTH_REVOCABLE, AUTH_CLAWBACK_ENABLED (mock fund issuer)", flags);
  const fund = new Asset(FUND_CODE, issuer.publicKey());
  const fundSac = await deployAssetContract(ctx.server, passphrase, issuer, fund);
  if (fundSac.outcome !== undefined) record(ctx, "fund-sac", `Stellar Asset Contract for ${FUND_CODE}`, fundSac.outcome);
  const setup = await submitOps(
    ctx.server,
    passphrase,
    issuer,
    [
      trustOp(holder.publicKey(), fund),
      trustOp(holder.publicKey(), usdc),
      authorizeOp(issuer.publicKey(), holder.publicKey(), fund, true),
      paymentOp(issuer.publicKey(), holder.publicKey(), fund, CIRCLE_STORY.holderShares),
    ],
    [holder],
  );
  record(ctx, "holder-funded", "Holder trusts MOCKFUND and Circle USDC, is authorized, and receives 10 MOCKFUND", setup);

  const assets: MockAssets = { fund, dollar: usdc, fundSac: fundSac.contractId, dollarSac: CIRCLE_USDC.sac };
  const stack = await deployStack(ctx, { operator, issuer }, assets, readWasm());

  const deposit = await invoke(ctx.server, passphrase, lp, deskCalls.deposit(stack.deskId, lp.publicKey(), CIRCLE_STORY.deposit, 0n));
  record(ctx, "lp-deposit", `Burner LP deposits ${formatAmount(CIRCLE_STORY.deposit)} Circle USDC`, deposit);
  const quote = await new DeskReader(ctx.server, passphrase, stack.deskId).quoteExit(CIRCLE_STORY.exit);
  const exitTx = await invoke(ctx.server, passphrase, holder, deskCalls.exit(stack.deskId, holder.publicKey(), CIRCLE_STORY.exit, quote));
  const exit = exitEventsOf(exitTx.events, stack.deskId)[0];
  if (exit === undefined) throw new Error(`exit ${exitTx.hash} emitted no exit event`);
  record(ctx, "exit", `Holder sells ${formatAmount(exit.shares)} MOCKFUND for ${formatAmount(exit.payout)} Circle USDC`, exitTx);
  if (exitTx.returnValue !== undefined && bigintOf(exitTx.returnValue) !== exit.payout) throw new Error("exit's return value and event disagree");

  return {
    schema: CIRCLE_SCHEMA,
    network: "testnet",
    recordedAt: new Date().toISOString(),
    wasm: stack.wasmHashes,
    contracts: { desk: stack.deskId, navFeed: stack.feedId, fundSac: assets.fundSac, dollarSac: CIRCLE_USDC.sac },
    lp: lp.publicKey(),
    beats: ctx.beats,
    exit: { seller: exit.seller, shares: exit.shares.toString(), payout: exit.payout.toString(), nav: exit.nav.toString(), txHash: exitTx.hash },
  };
}

export function renderCircleTranscript(run: CircleRun, consoleLines: readonly string[]): string {
  return [
    "# Afterhours reference run against Circle testnet USDC",
    "",
    `> ${MOCK_BANNER} The dollar in this run is Circle's testnet USDC (\`${CIRCLE_USDC.sac}\`); the fund and its issuer are mocks.`,
    "",
    `Recorded ${run.recordedAt}. Desk [${run.contracts.desk}](${explorerLink("contract", run.contracts.desk)}).`,
    "",
    "| # | Beat | Result | Ledger | Transaction |",
    "|---|---|---|---|---|",
    ...run.beats.map((beat, i) => `| ${i + 1} | ${beat.label} | ${beat.status} | ${beat.ledger} | [${beat.txHash}](${explorerLink("tx", beat.txHash)}) |`),
    "",
    "```text",
    ...consoleLines,
    "```",
    "",
  ].join("\n");
}

const HASH = /^[0-9a-f]{64}$/;

export function checkCircle(value: unknown, transcript: string, sums: { desk: string; navFeed: string }): string[] {
  if (typeof value !== "object" || value === null) return ["run is not an object"];
  const run = value as Partial<CircleRun>;
  const problems: string[] = [];
  if (run.schema !== CIRCLE_SCHEMA) problems.push(`schema is ${String(run.schema)}`);
  for (const [name, id] of Object.entries(run.contracts ?? {})) if (!StrKey.isValidContract(id)) problems.push(`contracts.${name} is not a contract ID: ${id}`);
  if (run.contracts?.dollarSac !== CIRCLE_USDC.sac) problems.push("the dollar is not Circle testnet USDC");
  if (run.wasm?.desk !== sums.desk || run.wasm?.navFeed !== sums.navFeed) problems.push("wasm hashes differ from wasm/SHA256SUMS");
  const beats = run.beats ?? [];
  for (const id of ["lp-deposit", "exit"]) if (beats.find((beat) => beat.id === id)?.status !== "SUCCESS") problems.push(`beat ${id} is missing or not SUCCESS`);
  if (!(BigInt(run.exit?.payout ?? "0") > 0n)) problems.push("the exit paid nothing");
  for (const beat of beats) {
    if (!HASH.test(beat.txHash)) problems.push(`malformed tx hash ${beat.txHash}`);
    else if (!transcript.includes(beat.txHash)) problems.push(`the transcript does not name ${beat.txHash}`);
  }
  return problems;
}

async function main(argv: readonly string[]): Promise<void> {
  const lp = circleLp();
  const lines: string[] = [];
  const ctx = liveContext((line) => {
    lines.push(line);
    console.log(line);
  });
  ctx.log(`AFTERHOURS (Circle USDC run): ${MOCK_BANNER}`);
  ctx.log(`  burner LP ${lp.publicKey()}`);
  const run = await runCircle(ctx, lp);
  if (!argv.includes("--record")) {
    ctx.log("\nNot recorded. Run `npm run demo:circle -- --record` to write the evidence files.");
    return;
  }
  const transcript = renderCircleTranscript(run, lines);
  const problems = checkCircle(run, transcript, readWasmSums());
  if (problems.length > 0) {
    for (const problem of problems) console.error(`EVIDENCE FAIL (circle): ${problem}`);
    throw new Error("the Circle run did not pass its evidence gate; nothing was written");
  }
  for (const path of [CIRCLE_JSON, CIRCLE_TRANSCRIPT]) mkdirSync(dirname(path), { recursive: true });
  writeFileSync(CIRCLE_JSON, `${JSON.stringify(run, null, 2)}\n`);
  writeFileSync(CIRCLE_TRANSCRIPT, transcript);
  console.log(`wrote ${CIRCLE_JSON} and ${CIRCLE_TRANSCRIPT}`);
  console.log(`EVIDENCE OK (circle): ${run.beats.length} transactions`);
}

if (process.argv[1] !== undefined && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main(process.argv.slice(2)).catch((error: unknown) => {
    console.error(error instanceof Error ? error.message : error);
    process.exitCode = 1;
  });
}
