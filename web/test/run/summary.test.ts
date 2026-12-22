import { describe, expect, it } from "vitest";
import { DEMO_PARAMS } from "../../../src/desk/params.js";
import { STORY } from "../../../src/demo/story.js";
import { recordFile, summaryOf } from "../../src/run/summary";
import { explorerUrl } from "../../src/ui/format";
import { fakeRecord } from "../support/fake-run";

describe("summaryOf", () => {
  it("reads the result from the run's own record", async () => {
    const { record } = await fakeRecord();
    const summary = summaryOf(record);
    const [a, c] = record.run.exits;
    const refused = record.run.beats.find((beat) => beat.id === "exit-b-refused");
    expect(summary.transactions).toBe(20);
    expect(summary.recordedAt).toBe("2026-12-22T12:00:00.000Z");
    expect(summary.exit).toEqual({ shares: BigInt(a?.shares ?? ""), payout: BigInt(a?.payout ?? ""), nav: BigInt(a?.nav ?? ""), ledger: a?.ledger, url: explorerUrl("tx", a?.txHash ?? "") });
    expect(summary.exit.shares).toBe(STORY.exitA);
    expect(summary.exit.payout).toBe((STORY.exitA * BigInt(10_000 - DEMO_PARAMS.feeBps)) / 10_000n);
    expect(summary.refused).toEqual({ name: "SellerNotAuthorized", code: 4, ledger: refused?.ledger, url: explorerUrl("tx", refused?.txHash ?? "") });
    expect(summary.unaffected.shares).toBe(BigInt(c?.shares ?? ""));
    expect(summary.lp.profit).toBe(BigInt(record.run.lpResult.profit));
    expect(summary.lp.profit > 0n).toBe(true);
    expect(summary.desk.url).toBe(explorerUrl("contract", record.run.contracts.desk));
  });

  it("refuses a record without the refused exit", async () => {
    const { record } = await fakeRecord();
    const beats = record.run.beats.filter((beat) => beat.id !== "exit-b-refused");
    expect(() => summaryOf({ ...record, run: { ...record.run, beats } })).toThrow("browser run: no beat exit-b-refused");
  });
});

describe("recordFile", () => {
  it("offers the record as browser-run-testnet.json, the file the human gate commits", async () => {
    const { record } = await fakeRecord();
    const file = recordFile(record);
    expect(file.name).toBe("browser-run-testnet.json");
    expect(file.type).toBe("application/json");
    expect(JSON.parse(file.text)).toEqual(record);
    expect(file.text.endsWith("}\n")).toBe(true);
  });
});
