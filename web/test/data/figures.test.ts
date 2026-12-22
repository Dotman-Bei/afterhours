import { describe, expect, it } from "vitest";
import { amountFigure, exactAmount, headlineAmount, lpFigures } from "../../src/data/figures";
import { bundledSnapshot } from "../../src/data/snapshot";

describe("headlineAmount", () => {
  it("rounds an amount with more than two decimals to two, half up, grouped", () => {
    expect(headlineAmount(143_999_999n)).toBe("14.40");
    expect(headlineAmount(250_143_999_999n)).toBe("25,014.40");
    expect(headlineAmount(49_999n)).toBe("0.00");
    expect(headlineAmount(50_000n)).toBe("0.01");
    expect(headlineAmount(-143_999_999n)).toBe("-14.40");
  });

  it("leaves an amount with two decimals or fewer as recorded", () => {
    expect(headlineAmount(99_900_000_000n)).toBe("9,990");
    expect(headlineAmount(250_000_000_000n)).toBe("25,000");
    expect(headlineAmount(123_400_000n)).toBe("12.34");
  });
});

describe("amountFigure", () => {
  it("adds the exact recorded amount as detail text only when the headline is rounded", () => {
    expect(exactAmount(143_999_999n)).toBe("14.3999999");
    expect(amountFigure(143_999_999n, "TESTUSD")).toEqual({ value: "14.40", unit: "TESTUSD", exact: "exactly 14.3999999 TESTUSD" });
    expect(amountFigure(99_900_000_000n, "TESTUSD")).toEqual({ value: "9,990", unit: "TESTUSD", exact: undefined });
  });
});

describe("lpFigures", () => {
  it("rounds the LP's profit and withdrawal with their exact amounts, and keeps the deposit and share value as recorded", () => {
    const figures = lpFigures({ deposited: 250_000_000_000n, withdrawn: 250_143_999_999n, profit: 143_999_999n, shareValueBefore: 10_000_000n, shareValueAfter: 10_005_760n });
    expect(figures.profit).toEqual({ value: "14.40", unit: "TESTUSD", exact: "exactly 14.3999999 TESTUSD" });
    expect(figures.withdrawn).toEqual({ value: "25,014.40", unit: "TESTUSD", exact: "exactly 25,014.3999999 TESTUSD" });
    expect(figures.deposited).toEqual({ value: "25,000", unit: "TESTUSD", exact: undefined });
    expect(figures.shareValue).toEqual({ before: "1", after: "1.000576", unit: "TESTUSD" });
  });

  it("reads the committed run's figures from the record", () => {
    const snapshot = bundledSnapshot();
    expect(snapshot).toBeDefined();
    if (snapshot === undefined) return;
    const { profit } = lpFigures(snapshot.lpResult);
    expect(profit.value).toBe(headlineAmount(snapshot.lpResult.profit));
    expect(profit.value).toMatch(/^\d[\d,]*(\.\d{1,2})?$/);
    if (profit.exact !== undefined) expect(profit.exact).toBe(`exactly ${exactAmount(snapshot.lpResult.profit)} TESTUSD`);
  });
});
