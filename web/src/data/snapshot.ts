import type { ExitRow, Snapshot } from "./types";

const SCHEMA = "afterhours.reference-run/v1";

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function get(value: unknown, path: string): unknown {
  let current: unknown = value;
  for (const key of path.split(".")) {
    if (!isRecord(current)) throw new Error(`snapshot: ${path} is missing`);
    current = current[key];
  }
  if (current === undefined) throw new Error(`snapshot: ${path} is missing`);
  return current;
}

function text(value: unknown, path: string): string {
  const found = get(value, path);
  if (typeof found !== "string") throw new Error(`snapshot: ${path} is not a string`);
  return found;
}

function num(value: unknown, path: string): number {
  const found = get(value, path);
  if (typeof found !== "number") throw new Error(`snapshot: ${path} is not a number`);
  return found;
}

function amount(value: unknown, path: string): bigint {
  const found = text(value, path);
  if (!/^-?\d+$/.test(found)) throw new Error(`snapshot: ${path} is not an integer string`);
  return BigInt(found);
}

/** Validates a parsed `deployments/testnet.json` and converts its amounts to bigint. */
export function parseSnapshot(raw: unknown): Snapshot {
  if (text(raw, "schema") !== SCHEMA) throw new Error(`snapshot: schema is not ${SCHEMA}`);
  const exitsRaw = get(raw, "exits");
  if (!Array.isArray(exitsRaw)) throw new Error("snapshot: exits is not a list");
  const exits: ExitRow[] = exitsRaw.map((row: unknown) => ({
    seller: text(row, "seller"),
    shares: amount(row, "shares"),
    payout: amount(row, "payout"),
    nav: amount(row, "nav"),
    txHash: text(row, "txHash"),
    ledger: num(row, "ledger"),
    closedAt: text(row, "closedAt"),
    source: "snapshot",
  }));
  const deskAuthorized = get(raw, "finalState.deskAuthorized");
  if (typeof deskAuthorized !== "boolean") throw new Error("snapshot: finalState.deskAuthorized is not a boolean");
  return {
    recordedAt: text(raw, "recordedAt"),
    rpcUrl: text(raw, "rpcUrl"),
    networkPassphrase: text(raw, "networkPassphrase"),
    deployedLedger: num(raw, "deployedLedger"),
    finalLedger: num(raw, "finalLedger"),
    contracts: {
      desk: text(raw, "contracts.desk"),
      navFeed: text(raw, "contracts.navFeed"),
      fundSac: text(raw, "contracts.fundSac"),
      dollarSac: text(raw, "contracts.dollarSac"),
    },
    assets: {
      fund: { code: text(raw, "assets.fund.code"), issuer: text(raw, "assets.fund.issuer") },
      dollar: { code: text(raw, "assets.dollar.code"), issuer: text(raw, "assets.dollar.issuer") },
    },
    params: {
      feeBps: num(raw, "params.feeBps"),
      maxNavAge: num(raw, "params.maxNavAge"),
      maxNavChangeBps: num(raw, "params.maxNavChangeBps"),
      maxSettleDelay: num(raw, "params.maxSettleDelay"),
    },
    exits,
    finalState: {
      desk: {
        cash: amount(raw, "finalState.cash"),
        inventory: amount(raw, "finalState.inventory"),
        receivables: amount(raw, "finalState.receivables"),
        overdue: amount(raw, "finalState.overdue"),
        lpSupply: amount(raw, "finalState.lpSupply"),
      },
      nav: { price: amount(raw, "finalState.nav.price"), timestamp: num(raw, "finalState.nav.timestamp") },
      deskAuthorized,
    },
  };
}

/** The reference run bundled at build time, or `undefined` before the first recorded run exists. */
export function bundledSnapshot(): Snapshot | undefined {
  const files = import.meta.glob<unknown>("../../../deployments/testnet.json", { eager: true, import: "default" });
  const raw = Object.values(files)[0];
  return raw === undefined ? undefined : parseSnapshot(raw);
}
