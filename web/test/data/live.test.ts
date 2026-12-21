import { describe, expect, it } from "vitest";
import { contractExists, readLiveDesk, RpcTimeout, withTimeout } from "../../src/data/live";
import { parseSnapshot } from "../../src/data/snapshot";
import { stellarAssetVal } from "../../src/data/scval";
import fixture from "../fixtures/reference-run.json";
import { FakeLiveRpc, withDeskViews } from "../support/fake-live-rpc";

const snapshot = parseSnapshot(fixture);

describe("readLiveDesk", () => {
  it("reads params, books, the feed's NAV and the desk's authorization", async () => {
    const desk = await readLiveDesk(withDeskViews(new FakeLiveRpc(), snapshot), snapshot);
    expect(desk.params).toEqual({ feeBps: 10, maxNavAge: 345_600, maxNavChangeBps: 100, maxSettleDelay: 604_800 });
    expect(desk.books).toEqual({ cash: 250_144_000_000n, inventory: 0n, receivables: 0n, overdue: 0n, lpSupply: 250_000_000_000n });
    expect(desk.nav).toEqual({ price: 10_002_000n, timestamp: 1_798_400_000 });
    expect(desk.deskAuthorized).toBe(true);
  });

  it("fails when a view fails", async () => {
    const fake = withDeskViews(new FakeLiveRpc(), snapshot);
    fake.views.delete("state");
    await expect(readLiveDesk(fake, snapshot)).rejects.toThrow("state on");
  });
});

describe("contractExists and withTimeout", () => {
  it("reports a missing instance entry", async () => {
    const fake = new FakeLiveRpc();
    expect(await contractExists(fake, snapshot.contracts.desk)).toBe(true);
    fake.exists = false;
    expect(await contractExists(fake, snapshot.contracts.desk)).toBe(false);
  });

  it("rejects a slow promise with RpcTimeout", async () => {
    await expect(withTimeout(new Promise(() => undefined), 20, "slow call")).rejects.toBeInstanceOf(RpcTimeout);
    expect(await withTimeout(Promise.resolve(7), 20, "fast call")).toBe(7);
  });

  it("encodes Asset::Stellar as a symbol and an address", () => {
    const value = stellarAssetVal(snapshot.contracts.fundSac);
    expect(value.type === "scvVec" ? value.vec?.map((item) => item.type) : []).toEqual(["scvSymbol", "scvAddress"]);
  });
});
