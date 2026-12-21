import { describe, expect, it } from "vitest";
import { loadConfig } from "../../src/chain/config.js";
import type { DemoContext } from "../../src/demo/context.js";
import { runStory, shareValue } from "../../src/demo/story.js";
import { FakeRpc } from "../support/fake-rpc.js";
import { ModelDesk } from "../support/model-desk.js";

function context(): DemoContext & { lines: string[] } {
  const lines: string[] = [];
  return { server: new FakeRpc(), fetchFn: async () => ({ ok: true, status: 200, text: async () => "" }), config: loadConfig({}), log: (line) => lines.push(line), beats: [], lines };
}

describe("runStory", () => {
  it("runs beats 3 to 10 in order with the demo's numbers", async () => {
    const ctx = context();
    const desk = new ModelDesk();
    const result = await runStory(ctx, desk);
    expect(ctx.beats.map((beat) => beat.id)).toEqual([
      "lp-deposit",
      "exit-a",
      "freeze-b",
      "exit-b-refused",
      "exit-c",
      "nav-next-day",
      "redeem-inventory",
      "settle",
      "lp-withdraw",
    ]);
    expect(result.exits.map((exit) => [exit.shares, exit.payout, exit.nav])).toEqual([
      ["100000000000", "99900000000", "10000000"],
      ["20000000000", "19980000000", "10000000"],
    ]);
    expect(result.exits[0]?.seller).toBe(desk.sellers.holderA);
    expect(result.lpResult).toEqual({
      deposited: "250000000000",
      withdrawn: "250143999999",
      profit: "143999999",
      shareValueBefore: "10000000",
      shareValueAfter: "10005760",
    });
    expect(result.finalState.nav.price).toBe("10002000");
    expect(result.finalState.inventory).toBe("0");
  });

  it("records the refusal with its decoded desk error", async () => {
    const ctx = context();
    await runStory(ctx, new ModelDesk());
    const refused = ctx.beats.find((beat) => beat.id === "exit-b-refused");
    expect(refused?.status).toBe("FAILED");
    expect(refused?.contractError).toEqual({ code: 4, name: "SellerNotAuthorized", source: "tx-diagnostics" });
    expect(ctx.lines).toContain("         Issuer redemption window: next business day");
    expect(ctx.lines.some((line) => line.includes("12002.4 TESTUSD due"))).toBe(true);
  });

  it("stops when the frozen holder's exit clears", async () => {
    await expect(runStory(context(), new ModelDesk({ ignoreFreeze: true }))).rejects.toThrow("cleared after the freeze");
  });

  it("stops when the refusal is not SellerNotAuthorized", async () => {
    await expect(runStory(context(), new ModelDesk({ refusalCode: 7 }))).rejects.toThrow("without SellerNotAuthorized");
  });
});

describe("shareValue", () => {
  it("is dollars per whole LP share, zero for an empty desk", () => {
    expect(shareValue(250_144_000_000n, 250_000_000_000n)).toBe(10_005_760n);
    expect(shareValue(5n, 0n)).toBe(0n);
  });
});
