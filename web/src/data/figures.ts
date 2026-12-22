import { formatUnits } from "../ui/format";
import type { LpResult } from "./types";

/**
 * Dollar figures on the page (spec section 8.3): an amount recorded with more than two decimals
 * shows two, rounded, as its headline, and the exact recorded amount follows as small detail text.
 * `14.3999999` reads `14.40`, exactly `14.3999999 TESTUSD`; `9,990` and `25,000` stay as they are.
 * Amounts are 7-decimal base units.
 */

/** The amount exactly as recorded, every decimal kept and trailing zeros dropped: `14.3999999`, `25,000`. */
export function exactAmount(base: bigint): string {
  const text = formatUnits(base, 7);
  return text.includes(".") ? text.replace(/0+$/, "").replace(/\.$/, "") : text;
}

/** The headline: at most two decimals, rounded half up and grouped. `143999999n` is `14.40`, `99900000000n` is `9,990`. */
export function headlineAmount(base: bigint): string {
  if (base % 100_000n === 0n) return exactAmount(base);
  const cent = 100_000n;
  const negative = base < 0n;
  const abs = negative ? -base : base;
  const rounded = ((abs + cent / 2n) / cent) * cent;
  return formatUnits(negative ? -rounded : rounded, 2);
}

export interface AmountFigure {
  /** The headline. */
  value: string;
  unit: string;
  /** The small detail text, `exactly 14.3999999 TESTUSD`, when the headline is rounded; otherwise `undefined`. */
  exact: string | undefined;
}

export function amountFigure(base: bigint, unit: string): AmountFigure {
  const value = headlineAmount(base);
  const exact = exactAmount(base);
  return { value, unit, exact: value === exact ? undefined : `exactly ${exact} ${unit}` };
}

export interface LpFigures {
  deposited: AmountFigure;
  withdrawn: AmountFigure;
  profit: AmountFigure;
  /** A price per LP share, kept exact: two decimals would read 1.00 → 1.00 and hide the accrual. */
  shareValue: { before: string; after: string; unit: string };
}

/** The LP's result as the Reference run panel and the run panel show it. */
export function lpFigures(lp: LpResult, unit = "TESTUSD"): LpFigures {
  return {
    deposited: amountFigure(lp.deposited, unit),
    withdrawn: amountFigure(lp.withdrawn, unit),
    profit: amountFigure(lp.profit, unit),
    shareValue: { before: exactAmount(lp.shareValueBefore), after: exactAmount(lp.shareValueAfter), unit },
  };
}
