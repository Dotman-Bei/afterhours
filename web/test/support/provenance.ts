import type { Snapshot } from "../../src/data/types";
import type { CircleRun } from "../../src/landing/circle-run";
import { headlineAmount } from "../../src/data/figures";
import { amount, span } from "../../src/landing/content";
import type { Proof } from "../../src/landing/proof";
import { formatUnits, formatUtc } from "../../src/ui/format";

/** Every string in a value, depth first. */
export function stringsIn(value: unknown): string[] {
  if (typeof value === "string") return [value];
  if (Array.isArray(value)) return value.flatMap(stringsIn);
  if (typeof value === "object" && value !== null) return Object.values(value).flatMap(stringsIn);
  return [];
}

/** Every `href` in a value, depth first. */
export function hrefsIn(value: unknown): string[] {
  if (Array.isArray(value)) return value.flatMap(hrefsIn);
  if (typeof value !== "object" || value === null) return [];
  return Object.entries(value).flatMap(([key, child]) => (key === "href" && typeof child === "string" ? [child] : hrefsIn(child)));
}

/** Names whose digits belong to the name, not to a figure. */
const NAMES = ["SEP-40", "Apache-2.0"];

/** The numbers a string shows once links, keys, hashes, the given dates and NAMES are taken out. */
export function numbersIn(text: string, dates: readonly string[]): string[] {
  let rest = text
    .replace(/https?:\/\/\S+/g, " ")
    .replace(/\b[GC][A-Z2-7]{55}\b/g, " ")
    .replace(/\b[0-9a-f]{64}\b/g, " ");
  for (const name of [...dates, ...NAMES]) rest = rest.split(name).join(" ");
  return (rest.match(/\d[\d,.]*/g) ?? []).map((n) => n.replace(/[.,]+$/, ""));
}

/** The run dates the landing shows, as `formatUtc` prints them. */
export function evidenceDates(proof: Proof): string[] {
  return [formatUtc(proof.recordedAt), ...(proof.circle === undefined ? [] : [formatUtc(proof.circle.recordedAt)])];
}

/** Every figure the landing may show for this proof, formatted as the landing formats it. Each one is read from the evidence. */
export function evidenceNumbers(proof: Proof): Set<string> {
  const { exit, refused, unaffected, lp, params, circle } = proof;
  const leading = (text: string): string => text.split(" ")[0] ?? "";
  return new Set([
    amount(exit.shares), amount(exit.payout), formatUnits(exit.nav, 7), String(exit.ledger),
    String(refused.code), String(refused.ledger),
    amount(unaffected.shares), amount(unaffected.payout),
    amount(lp.deposited), amount(lp.withdrawn), amount(lp.profit), amount(lp.shareValueBefore), amount(lp.shareValueAfter),
    headlineAmount(lp.withdrawn), headlineAmount(lp.profit),
    String(proof.transactions), String(proof.deployedLedger), String(proof.finalLedger),
    String(params.feeBps), String(params.maxNavChangeBps), leading(span(params.maxNavAge)), leading(span(params.maxSettleDelay)),
    ...(circle === undefined ? [] : [amount(circle.exit.shares), amount(circle.exit.payout), String(circle.exit.ledger), String(circle.transactions)]),
  ]);
}

/** Transaction hashes and contract IDs in the evidence: the only ids a stellar.expert link may name. */
export function evidenceIds(snapshot: Snapshot, circle: CircleRun | undefined): Set<string> {
  return new Set([
    ...snapshot.beats.map((beat) => beat.txHash),
    ...snapshot.exits.map((exit) => exit.txHash),
    ...Object.values(snapshot.contracts),
    ...(circle === undefined ? [] : [...circle.beats.map((beat) => beat.txHash), circle.exit.txHash, ...Object.values(circle.contracts)]),
  ]);
}
