/** Every asset in this project uses 7 decimals (the Stellar classic-asset precision). */
export const DECIMALS = 7;

const EXPLORER = "https://stellar.expert/explorer/testnet";

/** Formats integer base units as a decimal string, trimming trailing zeros: 120024000000n -> "12002.4". */
export function formatAmount(units: bigint, decimals: number = DECIMALS): string {
  const negative = units < 0n;
  const abs = negative ? -units : units;
  const scale = 10n ** BigInt(decimals);
  const whole = abs / scale;
  const fraction = (abs % scale).toString().padStart(decimals, "0").replace(/0+$/, "");
  const text = fraction.length > 0 ? `${whole}.${fraction}` : `${whole}`;
  return negative ? `-${text}` : text;
}

/** Parses a decimal string into integer base units: "12002.4" -> 120024000000n. */
export function parseAmount(text: string, decimals: number = DECIMALS): bigint {
  const match = /^(-?)(\d+)(?:\.(\d+))?$/.exec(text.trim());
  if (!match) throw new Error(`not a decimal amount: ${JSON.stringify(text)}`);
  const [, sign, whole = "0", fraction = ""] = match;
  if (fraction.length > decimals) throw new Error(`more than ${decimals} decimals: ${text}`);
  const units = BigInt(whole) * 10n ** BigInt(decimals) + BigInt(fraction.padEnd(decimals, "0") || "0");
  return sign === "-" ? -units : units;
}

export type ExplorerKind = "tx" | "contract" | "account";

/** A stellar.expert testnet link for a transaction hash, contract ID or account ID. */
export function explorerLink(kind: ExplorerKind, id: string): string {
  return `${EXPLORER}/${kind}/${id}`;
}

/** First 4 and last 4 characters of a strkey or hash: "GABC…WXYZ". */
export function shortId(id: string): string {
  return id.length <= 10 ? id : `${id.slice(0, 4)}…${id.slice(-4)}`;
}
