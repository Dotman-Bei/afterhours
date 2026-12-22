import { checkEvidence, type ReferenceRun } from "./evidence.js";
import type { WasmSums } from "./stack.js";

/**
 * A run of the story made in a browser (spec section 8.6): the same recorded run and transcript that
 * `npm run demo -- --record` writes, plus the page it ran on and the browser's user agent. The run panel
 * offers it as a download once a run has passed the evidence gate; the frontend-run human gate commits
 * the first real one. Browser-safe.
 */

export const BROWSER_RUN_SCHEMA = "afterhours.browser-run/v1";
/** Where the first real browser run is committed. */
export const BROWSER_RUN_JSON = "docs/evidence/browser-run-testnet.json";
/** The file name the run panel offers the record under. */
export const BROWSER_RUN_FILE = "browser-run-testnet.json";

export interface BrowserRun {
  schema: typeof BROWSER_RUN_SCHEMA;
  /** The page the run started from (origin and path, no query or fragment) and the browser's user agent. */
  runner: { page: string; userAgent: string };
  run: ReferenceRun;
  transcript: string;
}

export function browserRun(run: ReferenceRun, transcript: string, page: string, userAgent: string): BrowserRun {
  return { schema: BROWSER_RUN_SCHEMA, runner: { page, userAgent }, run, transcript };
}

const PAGE = /^https?:\/\/[^/?#\s]+\/[^?#\s]*$/;
/** User agents that are not a person's browser: Node, jsdom and headless Chromium. */
const NOT_A_BROWSER = /\b(Node\.js|jsdom|HeadlessChrome)\b/i;

/** Every problem with a browser run record; empty when it passes. The run inside must pass the reference-run evidence gate. */
export function checkBrowserRun(value: unknown, sums: WasmSums): string[] {
  if (typeof value !== "object" || value === null) return ["record is not an object"];
  const record = value as Partial<BrowserRun>;
  const problems: string[] = [];
  if (record.schema !== BROWSER_RUN_SCHEMA) problems.push(`schema is ${String(record.schema)}`);
  const page = record.runner?.page;
  if (typeof page !== "string" || !PAGE.test(page)) problems.push(`runner.page is not a web page URL without query or fragment: ${String(page)}`);
  const userAgent = record.runner?.userAgent;
  if (typeof userAgent !== "string" || userAgent.trim() === "" || NOT_A_BROWSER.test(userAgent)) {
    problems.push(`runner.userAgent does not name a person's browser: ${String(userAgent)}`);
  }
  if (typeof record.transcript !== "string") return [...problems, "transcript is missing"];
  return [...problems, ...checkEvidence(record.run, record.transcript, sums)];
}

export function browserRunOkLine(record: BrowserRun): string {
  return `EVIDENCE OK (browser): ${new Set(record.run.beats.map((beat) => beat.txHash)).size} transactions, SellerNotAuthorized asserted`;
}
