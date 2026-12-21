import { Asset, Keypair, StrKey, xdr } from "@stellar/stellar-sdk";
import { describe, expect, it } from "vitest";
import { loadConfig } from "../../src/chain/config.js";
import type { FetchLike } from "../../src/chain/friendbot.js";
import { addressVal, symbolVal, u32Val } from "../../src/chain/values.js";
import { DEMO_PARAMS, type DeskParams, encodeDeskParams } from "../../src/desk/params.js";
import type { DemoContext } from "../../src/demo/context.js";
import { createAssets, deployStack, newRoles, ROLE_NAMES, seedBalances } from "../../src/demo/stack.js";
import { FakeRpc } from "../support/fake-rpc.js";

const fetchOk: FetchLike = async () => ({ ok: true, status: 200, text: async () => "" });
const contract = (fill: number) => StrKey.encodeContract(new Uint8Array(32).fill(fill));
const FEED = contract(4);
const DESK = contract(5);
const WASM = { desk: new Uint8Array([0, 97, 115, 109, 1]), navFeed: new Uint8Array([0, 97, 115, 109, 2]) };

function context(fake: FakeRpc): DemoContext {
  return { server: fake, fetchFn: fetchOk, config: loadConfig({}), log: () => undefined, beats: [] };
}

const struct = (fields: Array<[string, xdr.ScVal]>): xdr.ScVal =>
  xdr.ScVal.scvMap(fields.map(([key, val]) => new xdr.ScMapEntry({ key: symbolVal(key), val })));

function configVal(admin: string, fund: string, dollar: string, agent: string, params: DeskParams): xdr.ScVal {
  return struct([
    ["admin", addressVal(admin)],
    ["dollar", addressVal(dollar)],
    ["fund", addressVal(fund)],
    ["nav_decimals", u32Val(7)],
    ["nav_feed", addressVal(FEED)],
    ["params", encodeDeskParams(params)],
    ["redemption_agent", addressVal(agent)],
  ]);
}

/** Scripts the fake for deployStack: two uploads, the feed, set_nav, the desk, two reads, set_authorized. */
function scriptDeploy(fake: FakeRpc, config: xdr.ScVal): void {
  fake.simulations.push(
    { retval: xdr.ScVal.scvVoid() },
    { retval: xdr.ScVal.scvVoid() },
    { retval: addressVal(FEED) },
    { retval: xdr.ScVal.scvVoid() },
    { retval: addressVal(DESK) },
    { retval: encodeDeskParams(DEMO_PARAMS) },
    { retval: config },
    { retval: xdr.ScVal.scvVoid() },
  );
  fake.results.push({}, {}, { returnValue: addressVal(FEED) }, {}, { returnValue: addressVal(DESK) }, {});
}

describe("newRoles", () => {
  it("makes seven distinct fresh keypairs", () => {
    const roles = newRoles();
    expect(Object.keys(roles)).toEqual([...ROLE_NAMES]);
    expect(new Set(Object.values(roles).map((k) => k.publicKey())).size).toBe(7);
  });
});

describe("createAssets and seedBalances", () => {
  it("sets the issuer flags before any trustline exists", async () => {
    const fake = new FakeRpc();
    const ctx = context(fake);
    const roles = newRoles();
    const assets = await createAssets(ctx, roles);
    await seedBalances(ctx, roles, assets);
    const types = fake.sent.map((tx) => tx.operations.map((op) => op.type));
    const firstFlags = types.findIndex((ops) => ops.includes("setOptions"));
    const firstTrust = types.findIndex((ops) => ops.includes("changeTrust"));
    expect(firstFlags).toBe(0);
    expect(firstTrust).toBeGreaterThan(firstFlags);
    expect(assets.fundSac).toBe(assets.fund.contractId(ctx.config.networkPassphrase));
    expect(ctx.beats.map((beat) => beat.id)).toEqual(["issuer-flags", "fund-sac", "dollar-sac", "holders-funded", "dollars-funded"]);
  });

  it("has every new trustline signed by its holder", async () => {
    const fake = new FakeRpc();
    const ctx = context(fake);
    const roles = newRoles();
    await seedBalances(ctx, roles, await createAssets(ctx, roles));
    const [holdersTx, dollarsTx] = fake.sent.slice(-2);
    expect(holdersTx?.signatures).toHaveLength(4);
    expect(dollarsTx?.signatures).toHaveLength(6);
  });
});

describe("deployStack", () => {
  it("deploys, reads the params back and authorizes the desk last", async () => {
    const fake = new FakeRpc();
    const ctx = context(fake);
    const roles = newRoles();
    const fundSac = contract(2);
    const dollarSac = contract(3);
    const assets = { fund: new Asset("MOCKFUND", roles.issuer.publicKey()), dollar: new Asset("TESTUSD", roles.dollarIssuer.publicKey()), fundSac, dollarSac };
    scriptDeploy(fake, configVal(roles.operator.publicKey(), fundSac, dollarSac, roles.issuer.publicKey(), DEMO_PARAMS));
    const stack = await deployStack(ctx, roles, assets, WASM);
    expect(stack.deskId).toBe(DESK);
    expect(stack.feedId).toBe(FEED);
    expect(stack.paramsRoundTrip).toBe(true);
    expect(ctx.beats.map((beat) => beat.id)).toEqual(["upload-nav-feed", "upload-desk", "deploy-nav-feed", "nav-initial", "deploy-desk", "authorize-desk"]);
    expect(fake.sent.at(-1)?.source).toBe(roles.issuer.publicKey());
  });

  it("stops when the desk reads back different params", async () => {
    const fake = new FakeRpc();
    const roles = newRoles();
    const assets = { fund: new Asset("MOCKFUND", roles.issuer.publicKey()), dollar: new Asset("TESTUSD", roles.dollarIssuer.publicKey()), fundSac: contract(2), dollarSac: contract(3) };
    const wrong = configVal(roles.operator.publicKey(), contract(2), contract(3), Keypair.random().publicKey(), DEMO_PARAMS);
    scriptDeploy(fake, wrong);
    await expect(deployStack(context(fake), roles, assets, WASM)).rejects.toThrow("DeskParams round-trip failed");
  });
});
