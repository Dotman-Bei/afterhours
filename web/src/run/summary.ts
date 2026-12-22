import { explorerUrl } from "../ui/format";
import { BROWSER_RUN_FILE, type BrowserRun } from "./shared";

/**
 * The result a finished browser run shows (spec section 8.6), read from the run's own record, never
 * typed in: holder A's exit and the ledger that paid it, holder B's pre-signed exit refused on-chain,
 * holder C unaffected, and the LP's result. Amounts are 7-decimal base units.
 */
export interface RunSummary {
  recordedAt: string;
  transactions: number;
  exit: { shares: bigint; payout: bigint; nav: bigint; ledger: number; url: string };
  refused: { name: string; code: number; ledger: number; url: string };
  unaffected: { shares: bigint; payout: bigint; ledger: number; url: string };
  lp: { deposited: bigint; withdrawn: bigint; profit: bigint; shareValueBefore: bigint; shareValueAfter: bigint; url: string };
  desk: { id: string; url: string };
}

/** The summary of a record that passed `checkBrowserRun`. Throws if a part the evidence gate requires is missing. */
export function summaryOf(record: BrowserRun): RunSummary {
  const { run } = record;
  const beat = (id: string) => {
    const found = run.beats.find((row) => row.id === id);
    if (found === undefined) throw new Error(`browser run: no beat ${id}`);
    return found;
  };
  /** The exit row the beat `id` recorded, joined on the transaction hash. */
  const exitOf = (id: string) => {
    const { txHash } = beat(id);
    const exit = run.exits.find((row) => row.txHash === txHash);
    if (exit === undefined) throw new Error(`browser run: no exit row for beat ${id}`);
    return exit;
  };
  const refused = beat("exit-b-refused");
  const a = exitOf("exit-a");
  const c = exitOf("exit-c");
  if (refused.contractError === undefined) throw new Error("browser run: the refused exit carries no contract error");
  const withdraw = beat("lp-withdraw");
  return {
    recordedAt: run.recordedAt,
    transactions: new Set(run.beats.map((row) => row.txHash)).size,
    exit: { shares: BigInt(a.shares), payout: BigInt(a.payout), nav: BigInt(a.nav), ledger: a.ledger, url: explorerUrl("tx", a.txHash) },
    refused: { name: refused.contractError.name, code: refused.contractError.code, ledger: refused.ledger, url: explorerUrl("tx", refused.txHash) },
    unaffected: { shares: BigInt(c.shares), payout: BigInt(c.payout), ledger: c.ledger, url: explorerUrl("tx", c.txHash) },
    lp: {
      deposited: BigInt(run.lpResult.deposited),
      withdrawn: BigInt(run.lpResult.withdrawn),
      profit: BigInt(run.lpResult.profit),
      shareValueBefore: BigInt(run.lpResult.shareValueBefore),
      shareValueAfter: BigInt(run.lpResult.shareValueAfter),
      url: explorerUrl("tx", withdraw.txHash),
    },
    desk: { id: run.contracts.desk, url: explorerUrl("contract", run.contracts.desk) },
  };
}

/** The record as the file the panel offers for download (`browser-run-testnet.json`), the file the human gate commits. */
export function recordFile(record: BrowserRun): { name: string; type: string; text: string } {
  return { name: BROWSER_RUN_FILE, type: "application/json", text: `${JSON.stringify(record, null, 2)}\n` };
}
