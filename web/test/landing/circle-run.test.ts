import { describe, expect, it } from "vitest";
import { bundledCircleRun, parseCircleRun } from "../../src/landing/circle-run";
import circle from "../fixtures/circle-run.json";

describe("parseCircleRun", () => {
  it("converts the Circle run to typed values", () => {
    const run = parseCircleRun(circle);
    expect(run.exit).toMatchObject({ shares: 70_000_000n, payout: 69_825_000n, nav: 10_000_000n });
    expect(run.beats).toHaveLength(9);
    expect(run.beats.at(-1)).toMatchObject({ id: "exit", status: "SUCCESS", ledger: 2008 });
    expect(run.contracts.dollarSac).toBe("CAGAYDAMBQGAYDAMBQGAYDAMBQGAYDAMBQGAYDAMBQGAYDAMBQGAZTCD");
  });

  it("rejects another schema, a malformed amount and a missing exit hash", () => {
    expect(() => parseCircleRun({ ...circle, schema: "afterhours.reference-run/v1" })).toThrow("circle run: schema is not afterhours.circle-run/v1");
    expect(() => parseCircleRun({ ...circle, exit: { ...circle.exit, payout: "6.98" } })).toThrow("circle run: exit.payout is not an integer string");
    expect(() => parseCircleRun({ ...circle, exit: { seller: circle.exit.seller, shares: "1", payout: "1", nav: "1" } })).toThrow("circle run: exit.txHash is missing");
  });
});

describe("bundledCircleRun", () => {
  it("parses the committed Circle run, whose last beat is its exit", () => {
    const run = bundledCircleRun();
    expect(run).toBeDefined();
    expect(run?.beats.at(-1)?.txHash).toBe(run?.exit.txHash);
    expect(run?.contracts.dollarSac).toMatch(/^C[A-Z2-7]{55}$/);
  });
});
