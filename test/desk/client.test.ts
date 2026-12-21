import { Keypair, Networks, StrKey, xdr } from "@stellar/stellar-sdk";
import { describe, expect, it } from "vitest";
import { addressVal, i128Val, symbolVal, u64Val } from "../../src/chain/values.js";
import {
  DeskReader,
  decodeDeskState,
  decodeExitEvent,
  deskCalls,
  deskConstructorArgs,
  exitEventsOf,
  feedLastPrice,
  navFeedConstructorArgs,
  stellarAssetVal,
} from "../../src/desk/client.js";
import { DEMO_PARAMS, encodeDeskParams } from "../../src/desk/params.js";
import { FakeRpc } from "../support/fake-rpc.js";

const PASSPHRASE = Networks.TESTNET;
const contract = (fill: number) => StrKey.encodeContract(new Uint8Array(32).fill(fill));
const DESK = contract(1);
const FUND = contract(2);
const DOLLAR = contract(3);
const FEED = contract(4);
const ADMIN = Keypair.random().publicKey();
const AGENT = Keypair.random().publicKey();

const struct = (fields: Array<[string, xdr.ScVal]>): xdr.ScVal =>
  xdr.ScVal.scvMap(fields.map(([key, val]) => new xdr.ScMapEntry({ key: symbolVal(key), val })));

const stateVal = struct([
  ["cash", i128Val(150_099_000_000n)],
  ["inventory", i128Val(120_000_000_000n)],
  ["lp_supply", i128Val(250_000_000_000n)],
  ["next_redemption_id", u64Val(1n)],
  ["overdue", i128Val(0n)],
  ["receivables", i128Val(0n)],
]);

describe("decoders", () => {
  it("decodes DeskState field by field", () => {
    expect(decodeDeskState(stateVal)).toEqual({
      cash: 150_099_000_000n,
      inventory: 120_000_000_000n,
      receivables: 0n,
      overdue: 0n,
      lpSupply: 250_000_000_000n,
      nextRedemptionId: 1n,
    });
  });

  it("decodes an exit event and skips other events", () => {
    const seller = Keypair.random().publicKey();
    const data = struct([
      ["nav", i128Val(10_000_000n)],
      ["payout", i128Val(99_900_000_000n)],
      ["shares", i128Val(100_000_000_000n)],
    ]);
    expect(decodeExitEvent([symbolVal("exit"), addressVal(seller)], data)).toEqual({
      seller,
      shares: 100_000_000_000n,
      nav: 10_000_000n,
      payout: 99_900_000_000n,
    });
    expect(decodeExitEvent([symbolVal("deposit"), addressVal(seller)], data)).toBeUndefined();
  });

  it("keeps only the desk's exit events", () => {
    const seller = Keypair.random().publicKey();
    const data = struct([
      ["nav", i128Val(1n)],
      ["payout", i128Val(2n)],
      ["shares", i128Val(3n)],
    ]);
    const event = (contractId: string, name: string) =>
      new xdr.ContractEvent({
        ext: xdr.ExtensionPoint.v0(),
        contractId: new xdr.ContractId(StrKey.decodeContract(contractId)),
        type: xdr.ContractEventType.contract,
        body: xdr.ContractEventBody.v0(new xdr.ContractEventV0({ topics: [symbolVal(name), addressVal(seller)], data })),
      });
    const exits = exitEventsOf([event(FUND, "exit"), event(DESK, "transfer"), event(DESK, "exit")], DESK);
    expect(exits).toEqual([{ seller, shares: 3n, nav: 1n, payout: 2n }]);
  });
});

describe("encoders", () => {
  it("orders the desk constructor arguments as the contract does", () => {
    const args = deskConstructorArgs({ admin: ADMIN, fund: FUND, dollar: DOLLAR, navFeed: FEED, redemptionAgent: AGENT, params: DEMO_PARAMS });
    expect(args.map((arg) => arg.toXdr("base64"))).toEqual(
      [addressVal(ADMIN), addressVal(FUND), addressVal(DOLLAR), addressVal(FEED), addressVal(AGENT), encodeDeskParams(DEMO_PARAMS)].map((arg) =>
        arg.toXdr("base64"),
      ),
    );
    expect(navFeedConstructorArgs(ADMIN, FUND, 7).map((arg) => arg.type)).toEqual(["scvAddress", "scvAddress", "scvU32"]);
  });

  it("encodes Asset::Stellar as a two-element vec", () => {
    const value = stellarAssetVal(FUND);
    expect(value.type).toBe("scvVec");
    const items = value.type === "scvVec" ? (value.vec ?? []) : [];
    expect(items.map((item) => item.type)).toEqual(["scvSymbol", "scvAddress"]);
  });

  it("builds exit and settle calls with typed arguments", () => {
    const seller = Keypair.random().publicKey();
    const exit = deskCalls.exit(DESK, seller, 5n, 4n);
    expect(exit.method).toBe("exit");
    expect(exit.args.map((arg) => arg.type)).toEqual(["scvAddress", "scvI128", "scvI128"]);
    expect(deskCalls.settle(DESK, 1n).args[0]?.type).toBe("scvU64");
  });
});

describe("DeskReader", () => {
  it("reads state and an absent redemption by simulation", async () => {
    const fake = new FakeRpc();
    fake.simulations.push({ retval: stateVal }, { retval: xdr.ScVal.scvVoid() });
    const reader = new DeskReader(fake, PASSPHRASE, DESK);
    expect((await reader.state()).cash).toBe(150_099_000_000n);
    expect(await reader.redemption(9n)).toBeUndefined();
  });

  it("reads the feed's last price for the fund", async () => {
    const fake = new FakeRpc();
    fake.simulations.push({ retval: struct([["price", i128Val(10_002_000n)], ["timestamp", u64Val(1_700_000_000n)]]) });
    expect(await feedLastPrice(fake, PASSPHRASE, FEED, FUND)).toEqual({ price: 10_002_000n, timestamp: 1_700_000_000n });
    fake.simulations.push({ retval: xdr.ScVal.scvVoid() });
    expect(await feedLastPrice(fake, PASSPHRASE, FEED, FUND)).toBeUndefined();
  });

  it("reads a quote as a bigint", async () => {
    const fake = new FakeRpc();
    fake.simulations.push({ retval: i128Val(99_900_000_000n) });
    expect(await new DeskReader(fake, PASSPHRASE, DESK).quoteExit(100_000_000_000n)).toBe(99_900_000_000n);
    expect(fake.simulated[0]?.operations[0]?.type).toBe("invokeHostFunction");
  });
});
