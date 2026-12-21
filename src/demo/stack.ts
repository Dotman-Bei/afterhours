import { readFileSync } from "node:fs";
import { join } from "node:path";
import { Asset, Keypair } from "@stellar/stellar-sdk";
import { authorizeOp, issuerFlagOps, paymentOp, trustOp } from "../chain/classic.js";
import { deployAssetContract, deployContract, ensureWasm } from "../chain/deploy.js";
import { DECIMALS } from "../chain/format.js";
import { fundAccount } from "../chain/friendbot.js";
import { invoke, submitOps } from "../chain/rpc.js";
import { type DeskConfig, DeskReader, deskConstructorArgs, feedCalls, navFeedConstructorArgs, sacCalls } from "../desk/client.js";
import { DEMO_PARAMS, type DeskParams, sameParams } from "../desk/params.js";
import { type DemoContext, record } from "./context.js";

export const FUND_CODE = "MOCKFUND";
export const DOLLAR_CODE = "TESTUSD";
/** One whole token in base units (7 decimals). */
export const UNIT = 10_000_000n;

export const ROLE_NAMES = ["operator", "issuer", "dollarIssuer", "lp", "holderA", "holderB", "holderC"] as const;
export type RoleName = (typeof ROLE_NAMES)[number];
export type Roles = Record<RoleName, Keypair>;

/** Seven fresh keypairs: every role in the story is a script-generated testnet mock. */
export function newRoles(): Roles {
  return Object.fromEntries(ROLE_NAMES.map((name) => [name, Keypair.random()])) as Roles;
}

export interface MockAssets {
  fund: Asset;
  dollar: Asset;
  fundSac: string;
  dollarSac: string;
}

export interface WasmFiles {
  desk: Uint8Array;
  navFeed: Uint8Array;
}

export interface Stack {
  deskId: string;
  feedId: string;
  wasmHashes: { desk: string; navFeed: string };
  /** Ledger of the desk deployment: the earliest ledger its events can appear in. */
  deployedLedger: number;
  config: DeskConfig;
  paramsRoundTrip: true;
}

/** The committed release wasm. */
export function readWasm(dir = "wasm"): WasmFiles {
  return {
    desk: readFileSync(join(dir, "afterhours_desk.wasm")),
    navFeed: readFileSync(join(dir, "afterhours_nav_feed.wasm")),
  };
}

/** The hashes `wasm/SHA256SUMS` records for the two release builds. */
export function readWasmSums(dir = "wasm"): { desk: string; navFeed: string } {
  const sums = new Map<string, string>();
  for (const line of readFileSync(join(dir, "SHA256SUMS"), "utf8").split("\n")) {
    const match = /^([0-9a-f]{64}) [ *]?(\S+)$/.exec(line.trim());
    if (match?.[1] !== undefined && match[2] !== undefined) sums.set(match[2], match[1]);
  }
  const desk = sums.get("afterhours_desk.wasm");
  const navFeed = sums.get("afterhours_nav_feed.wasm");
  if (desk === undefined || navFeed === undefined) throw new Error(`${join(dir, "SHA256SUMS")} lacks a desk or nav-feed hash`);
  return { desk, navFeed };
}

/** Funds each account through Friendbot. */
export async function fundRoles(ctx: DemoContext, keys: Partial<Record<RoleName, Keypair>>): Promise<void> {
  for (const [name, keypair] of Object.entries(keys)) {
    if (keypair === undefined) continue;
    await fundAccount(ctx.fetchFn, ctx.config.friendbotUrl, keypair.publicKey());
    ctx.log(`  funded ${name} ${keypair.publicKey()}`);
  }
}

/**
 * The issuer sets AUTH_REQUIRED | AUTH_REVOCABLE | AUTH_CLAWBACK_ENABLED before any trustline to
 * MOCKFUND exists, then both mock assets get their Stellar Asset Contracts.
 */
export async function createAssets(ctx: DemoContext, roles: Pick<Roles, "issuer" | "dollarIssuer">): Promise<MockAssets> {
  const passphrase = ctx.config.networkPassphrase;
  const flags = await submitOps(ctx.server, passphrase, roles.issuer, issuerFlagOps(roles.issuer.publicKey()));
  record(ctx, "issuer-flags", "Issuer sets AUTH_REQUIRED, AUTH_REVOCABLE, AUTH_CLAWBACK_ENABLED (mock fund issuer)", flags);
  const fund = new Asset(FUND_CODE, roles.issuer.publicKey());
  const dollar = new Asset(DOLLAR_CODE, roles.dollarIssuer.publicKey());
  const fundSac = await deployAssetContract(ctx.server, passphrase, roles.issuer, fund);
  if (fundSac.outcome !== undefined) record(ctx, "fund-sac", `Stellar Asset Contract for ${FUND_CODE}`, fundSac.outcome);
  const dollarSac = await deployAssetContract(ctx.server, passphrase, roles.dollarIssuer, dollar);
  if (dollarSac.outcome !== undefined) record(ctx, "dollar-sac", `Stellar Asset Contract for ${DOLLAR_CODE}`, dollarSac.outcome);
  return { fund, dollar, fundSac: fundSac.contractId, dollarSac: dollarSac.contractId };
}

/**
 * Trustlines and opening balances: holders A, B and C get 10,000 / 10,000 / 2,000 authorized
 * MOCKFUND; the LP gets 25,000 TESTUSD; the issuer (the redemption agent) gets 20,000 TESTUSD to
 * settle with; every holder can receive TESTUSD.
 */
export async function seedBalances(ctx: DemoContext, roles: Roles, assets: MockAssets): Promise<void> {
  const passphrase = ctx.config.networkPassphrase;
  const issuer = roles.issuer.publicKey();
  const holders = [roles.holderA, roles.holderB, roles.holderC];
  const shares = [10_000n * UNIT, 10_000n * UNIT, 2_000n * UNIT];
  const fundOps = [
    ...holders.map((holder) => trustOp(holder.publicKey(), assets.fund)),
    ...holders.map((holder) => authorizeOp(issuer, holder.publicKey(), assets.fund, true)),
    ...holders.map((holder, i) => paymentOp(issuer, holder.publicKey(), assets.fund, shares[i] ?? 0n)),
  ];
  const fundTx = await submitOps(ctx.server, passphrase, roles.issuer, fundOps, holders);
  record(ctx, "holders-funded", `Holders A, B, C trust, are authorized for, and receive ${FUND_CODE} (10,000 / 10,000 / 2,000)`, fundTx);

  const dollarIssuer = roles.dollarIssuer.publicKey();
  const dollarHolders = [roles.lp, roles.issuer, ...holders];
  const dollarOps = [
    ...dollarHolders.map((holder) => trustOp(holder.publicKey(), assets.dollar)),
    paymentOp(dollarIssuer, roles.lp.publicKey(), assets.dollar, 25_000n * UNIT),
    paymentOp(dollarIssuer, issuer, assets.dollar, 20_000n * UNIT),
  ];
  const dollarTx = await submitOps(ctx.server, passphrase, roles.dollarIssuer, dollarOps, dollarHolders);
  record(ctx, "dollars-funded", `LP receives 25,000 ${DOLLAR_CODE}; the issuer receives 20,000 ${DOLLAR_CODE} to settle with`, dollarTx);
}

function sameConfig(read: DeskConfig, sent: Omit<DeskConfig, "navDecimals">): boolean {
  return (
    read.admin === sent.admin &&
    read.fund === sent.fund &&
    read.dollar === sent.dollar &&
    read.navFeed === sent.navFeed &&
    read.redemptionAgent === sent.redemptionAgent &&
    sameParams(read.params, sent.params) &&
    read.navDecimals === DECIMALS
  );
}

/**
 * Uploads the wasm if missing, deploys the feed (issuer admin) and publishes the first NAV, deploys
 * the desk (operator admin, issuer as redemption agent), reads `params()` and `config()` back and
 * stops on any mismatch, then the issuer authorizes the desk as a holder of the fund.
 */
export async function deployStack(
  ctx: DemoContext,
  roles: Pick<Roles, "operator" | "issuer">,
  assets: MockAssets,
  wasm: WasmFiles,
  params: DeskParams = DEMO_PARAMS,
  initialNav: bigint = UNIT,
): Promise<Stack> {
  const passphrase = ctx.config.networkPassphrase;
  const feedCode = await ensureWasm(ctx.server, passphrase, roles.operator, wasm.navFeed);
  if (feedCode.outcome !== undefined) record(ctx, "upload-nav-feed", "Upload nav-feed wasm", feedCode.outcome);
  const deskCode = await ensureWasm(ctx.server, passphrase, roles.operator, wasm.desk);
  if (deskCode.outcome !== undefined) record(ctx, "upload-desk", "Upload desk wasm", deskCode.outcome);

  const issuer = roles.issuer.publicKey();
  const feed = await deployContract(ctx.server, passphrase, roles.issuer, feedCode.hash, navFeedConstructorArgs(issuer, assets.fundSac, DECIMALS));
  record(ctx, "deploy-nav-feed", "Deploy the NAV feed (issuer-pushed, SEP-40-shaped subset, 7 decimals)", feed.outcome);
  const nav = await invoke(ctx.server, passphrase, roles.issuer, feedCalls.setNav(feed.contractId, initialNav));
  record(ctx, "nav-initial", "Issuer publishes NAV 1.0000000", nav);

  const sent = {
    admin: roles.operator.publicKey(),
    fund: assets.fundSac,
    dollar: assets.dollarSac,
    navFeed: feed.contractId,
    redemptionAgent: issuer,
    params,
  };
  const desk = await deployContract(ctx.server, passphrase, roles.operator, deskCode.hash, deskConstructorArgs(sent));
  record(ctx, "deploy-desk", "Deploy the desk (fee 10 bps, max NAV age 4 days, max move 100 bps, settle delay 7 days)", desk.outcome);

  const reader = new DeskReader(ctx.server, passphrase, desk.contractId);
  const readParams = await reader.params();
  const config = await reader.config();
  if (!sameParams(readParams, params) || !sameConfig(config, sent)) {
    throw new Error(`DeskParams round-trip failed: sent ${JSON.stringify(sent, (_, v: unknown) => (typeof v === "bigint" ? v.toString() : v))}`);
  }
  ctx.log("  ok     params() and config() read back exactly as sent");

  const authorize = await invoke(ctx.server, passphrase, roles.issuer, sacCalls.setAuthorized(assets.fundSac, desk.contractId, true));
  record(ctx, "authorize-desk", "Issuer authorizes the desk as a holder: set_authorized(desk, true)", authorize);

  return {
    deskId: desk.contractId,
    feedId: feed.contractId,
    wasmHashes: { desk: deskCode.hash, navFeed: feedCode.hash },
    deployedLedger: desk.outcome.ledger,
    config,
    paramsRoundTrip: true,
  };
}
