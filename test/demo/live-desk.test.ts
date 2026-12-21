import { Asset, rpc, StrKey, xdr } from "@stellar/stellar-sdk";
import { describe, expect, it } from "vitest";
import { loadConfig } from "../../src/chain/config.js";
import { addressVal, i128Val, symbolVal, u64Val } from "../../src/chain/values.js";
import { DeskReader } from "../../src/desk/client.js";
import { DEMO_PARAMS } from "../../src/desk/params.js";
import type { DemoContext } from "../../src/demo/context.js";
import { LiveDesk } from "../../src/demo/live-desk.js";
import { newRoles, type Stack } from "../../src/demo/stack.js";
import { FakeRpc } from "../support/fake-rpc.js";

const contract = (fill: number) => StrKey.encodeContract(new Uint8Array(32).fill(fill));
const DESK = contract(5);

function setup() {
  const fake = new FakeRpc();
  const ctx: DemoContext = { server: fake, fetchFn: async () => ({ ok: true, status: 200, text: async () => "" }), config: loadConfig({}), log: () => undefined, beats: [] };
  const roles = newRoles();
  const assets = {
    fund: new Asset("MOCKFUND", roles.issuer.publicKey()),
    dollar: new Asset("TESTUSD", roles.dollarIssuer.publicKey()),
    fundSac: contract(2),
    dollarSac: contract(3),
  };
  const stack: Stack = {
    deskId: DESK,
    feedId: contract(4),
    wasmHashes: { desk: "a".repeat(64), navFeed: "b".repeat(64) },
    deployedLedger: 1,
    config: { admin: roles.operator.publicKey(), fund: contract(2), dollar: contract(3), navFeed: contract(4), redemptionAgent: roles.issuer.publicKey(), params: DEMO_PARAMS, navDecimals: 7 },
    paramsRoundTrip: true,
  };
  const desk = new LiveDesk(ctx, roles, assets, stack, new DeskReader(fake, ctx.config.networkPassphrase, DESK));
  return { fake, roles, desk };
}

function v4Meta(events: xdr.ContractEvent[]): xdr.TransactionMeta {
  return xdr.TransactionMeta.v4(
    new xdr.TransactionMetaV4({
      ext: xdr.ExtensionPoint.v0(),
      txChangesBefore: [],
      operations: [new xdr.OperationMetaV2({ ext: xdr.ExtensionPoint.v0(), changes: [], events })],
      txChangesAfter: [],
      sorobanMeta: null,
      events: [],
      diagnosticEvents: [],
    }),
  );
}

const struct = (fields: Array<[string, xdr.ScVal]>): xdr.ScVal =>
  xdr.ScVal.scvMap(fields.map(([key, val]) => new xdr.ScMapEntry({ key: symbolVal(key), val })));

describe("LiveDesk", () => {
  it("returns the LP shares a deposit minted", async () => {
    const { fake, desk } = setup();
    fake.results.push({ returnValue: i128Val(250_000_000_000n) });
    const result = await desk.deposit(250_000_000_000n, 250_000_000_000n);
    expect(result.shares).toBe(250_000_000_000n);
    expect(fake.sent).toHaveLength(1);
  });

  it("reads the exit from the desk's own event", async () => {
    const { fake, roles, desk } = setup();
    const event = new xdr.ContractEvent({
      ext: xdr.ExtensionPoint.v0(),
      contractId: new xdr.ContractId(StrKey.decodeContract(DESK)),
      type: xdr.ContractEventType.contract,
      body: xdr.ContractEventBody.v0(
        new xdr.ContractEventV0({
          topics: [symbolVal("exit"), addressVal(roles.holderA.publicKey())],
          data: struct([
            ["nav", i128Val(10_000_000n)],
            ["payout", i128Val(99_900_000_000n)],
            ["shares", i128Val(100_000_000_000n)],
          ]),
        }),
      ),
    });
    fake.results.push({ returnValue: i128Val(99_900_000_000n), resultMetaXdr: v4Meta([event]) });
    const { exit } = await desk.exit("holderA", 100_000_000_000n, 99_900_000_000n);
    expect(exit).toEqual({ seller: roles.holderA.publicKey(), shares: 100_000_000_000n, nav: 10_000_000n, payout: 99_900_000_000n });
    expect(fake.sent[0]?.source).toBe(roles.holderA.publicKey());
  });

  it("pre-signs with 600 s timebounds and decodes the refusal by re-simulation", async () => {
    const { fake, roles, desk } = setup();
    const presigned = await desk.presignExit("holderB", 100_000_000_000n, 99_900_000_000n);
    const bounds = presigned.tx?.timeBounds;
    expect(Number(bounds?.maxTime) - Math.floor(Date.now() / 1000)).toBeGreaterThan(590);
    await desk.freeze("holderB");
    fake.results.push({ status: rpc.Api.GetTransactionStatus.FAILED });
    fake.simulations.push({ error: "HostError: Error(Contract, #4)" });
    const refused = await desk.submitPresigned(presigned);
    expect(refused.outcome.status).toBe("FAILED");
    expect(refused.error).toEqual({ code: 4, source: "resimulation" });
    expect(fake.simulated.at(-1)?.source).toBe(roles.holderB.publicKey());
  });

  it("freezes with a setTrustLineFlags signed by the issuer", async () => {
    const { fake, roles, desk } = setup();
    await desk.freeze("holderB");
    expect(fake.sent[0]?.source).toBe(roles.issuer.publicKey());
    expect(fake.sent[0]?.operations[0]?.type).toBe("setTrustLineFlags");
  });

  it("returns the redemption id", async () => {
    const { fake, desk } = setup();
    fake.results.push({ returnValue: u64Val(1n) });
    expect((await desk.redeemInventory(120_000_000_000n)).id).toBe(1n);
  });

  it("reads the desk's authorization by simulation, without sending anything", async () => {
    const { fake, desk } = setup();
    fake.simulations.push({ retval: xdr.ScVal.scvBool(true) });
    expect(await desk.deskAuthorized()).toBe(true);
    expect(fake.simulated).toHaveLength(1);
    expect(fake.sent).toHaveLength(0);
  });
});
