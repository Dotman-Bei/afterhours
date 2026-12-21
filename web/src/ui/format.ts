import type { FallbackReason, PanelSource } from "../data/types";

/** Every on-chain amount here (dollars, fund shares, NAV, LP shares) is 7-decimal fixed point. */
const DECIMALS = 7;
const EXPLORER = "https://stellar.expert/explorer/testnet";

/** A 7-decimal base-unit amount as a grouped decimal string, truncated to `places` (never rounded up). */
export function formatUnits(base: bigint, places: number): string {
  const negative = base < 0n;
  const abs = negative ? -base : base;
  const scale = 10n ** BigInt(DECIMALS);
  const whole = (abs / scale).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  const fraction = (abs % scale).toString().padStart(DECIMALS, "0").slice(0, places);
  return `${negative ? "-" : ""}${whole}${places > 0 ? `.${fraction}` : ""}`;
}

/** `GADQ…OZPI`: the first and last four characters of a key, contract ID or hash. */
export function shortKey(id: string): string {
  return id.length <= 12 ? id : `${id.slice(0, 4)}…${id.slice(-4)}`;
}

export type ExplorerKind = "tx" | "contract" | "account";

/** A stellar.expert testnet page (spec section 7: `https://stellar.expert/explorer/testnet/{tx|contract|account}/<id>`). */
export function explorerUrl(kind: ExplorerKind, id: string): string {
  return `${EXPLORER}/${kind}/${id}`;
}

/** An address's explorer page: a `C…` address is a contract, any other an account. */
export function addressUrl(id: string): string {
  return explorerUrl(id.startsWith("C") ? "contract" : "account", id);
}

/** `2026-12-27 10:00 UTC`, from an ISO string or Unix seconds; an unparseable string is returned as is. */
export function formatUtc(at: string | number): string {
  const date = typeof at === "number" ? new Date(at * 1000) : new Date(at);
  if (Number.isNaN(date.getTime())) return String(at);
  return `${date.toISOString().slice(0, 16).replace("T", " ")} UTC`;
}

/** `10:00:05 UTC`. */
export function formatTime(at: Date): string {
  return `${at.toISOString().slice(11, 19)} UTC`;
}

/** `45 s`, `12 m`, `3 h 5 m`, `4 d`: the largest two units, rounded down. */
export function formatDuration(seconds: number): string {
  const s = Math.max(0, Math.floor(seconds));
  if (s < 60) return `${s} s`;
  if (s < 3_600) return `${Math.floor(s / 60)} m`;
  if (s < 86_400) {
    const hours = Math.floor(s / 3_600);
    const minutes = Math.floor((s % 3_600) / 60);
    return minutes === 0 ? `${hours} h` : `${hours} h ${minutes} m`;
  }
  const days = Math.floor(s / 86_400);
  const hours = Math.floor((s % 86_400) / 3_600);
  return hours === 0 ? `${days} d` : `${days} d ${hours} h`;
}

/** `10 bps (0.10 %)`. */
export function formatBps(bps: number): string {
  return `${bps} bps (${(bps / 100).toFixed(2)} %)`;
}

/** What each fallback reason means, for the Source banner. */
export const REASON_TEXT: Record<FallbackReason, string> = {
  "rpc-unreachable": "The RPC request failed or timed out (8 s).",
  "contract-missing": "The desk is not on testnet any more (a testnet reset).",
  "events-expired": "Older exits are past the RPC's event retention.",
};

/** The spec's per-panel label: `Live · testnet · ledger N` or `Snapshot · reference run of <recordedAt> · <reason>`. */
export function sourceLine(source: PanelSource): string {
  return source.kind === "live"
    ? `Live · testnet · ledger ${source.ledger}`
    : `Snapshot · reference run of ${formatUtc(source.recordedAt)} · ${source.reason}`;
}

/** The short corner tag: `Loading` until the first read finishes, then `Live` or `Snapshot`. */
export function sourceTag(source: PanelSource | undefined): "Loading" | "Live" | "Snapshot" {
  if (source === undefined) return "Loading";
  return source.kind === "live" ? "Live" : "Snapshot";
}
