import { JsonReader } from "./json";
import type { Beat, ExitRow, Snapshot } from "./types";

const SCHEMA = "afterhours.reference-run/v1";
const TX_HASH = /^[0-9a-f]{64}$/;
const read = new JsonReader("snapshot");

/** The `beats` list of a recorded run (`deployments/testnet.json` or `deployments/testnet-circle.json`). */
export function parseBeats(raw: unknown, reader: JsonReader): Beat[] {
  return reader.list(raw, "beats").map((_, i): Beat => {
    const at = `beats.${i}`;
    const status = reader.text(raw, `${at}.status`);
    if (status !== "SUCCESS" && status !== "FAILED") throw reader.error(`${at}.status is ${status}, not SUCCESS or FAILED`);
    const txHash = reader.text(raw, `${at}.txHash`);
    if (!TX_HASH.test(txHash)) throw reader.error(`${at}.txHash is not 64 hex characters`);
    const beat: Beat = {
      id: reader.text(raw, `${at}.id`),
      label: reader.text(raw, `${at}.label`),
      status,
      txHash,
      ledger: reader.num(raw, `${at}.ledger`),
      closedAt: reader.text(raw, `${at}.closedAt`),
    };
    if (!reader.has(raw, `${at}.contractError`)) return beat;
    return {
      ...beat,
      contractError: {
        code: reader.num(raw, `${at}.contractError.code`),
        name: reader.text(raw, `${at}.contractError.name`),
        source: reader.text(raw, `${at}.contractError.source`),
      },
    };
  });
}

/** Validates a parsed `deployments/testnet.json` and converts its amounts to bigint. */
export function parseSnapshot(raw: unknown): Snapshot {
  if (read.text(raw, "schema") !== SCHEMA) throw read.error(`schema is not ${SCHEMA}`);
  const exits: ExitRow[] = read.list(raw, "exits").map((_, i) => ({
    seller: read.text(raw, `exits.${i}.seller`),
    shares: read.amount(raw, `exits.${i}.shares`),
    payout: read.amount(raw, `exits.${i}.payout`),
    nav: read.amount(raw, `exits.${i}.nav`),
    txHash: read.text(raw, `exits.${i}.txHash`),
    ledger: read.num(raw, `exits.${i}.ledger`),
    closedAt: read.text(raw, `exits.${i}.closedAt`),
    source: "snapshot",
  }));
  return {
    recordedAt: read.text(raw, "recordedAt"),
    rpcUrl: read.text(raw, "rpcUrl"),
    networkPassphrase: read.text(raw, "networkPassphrase"),
    deployedLedger: read.num(raw, "deployedLedger"),
    finalLedger: read.num(raw, "finalLedger"),
    contracts: {
      desk: read.text(raw, "contracts.desk"),
      navFeed: read.text(raw, "contracts.navFeed"),
      fundSac: read.text(raw, "contracts.fundSac"),
      dollarSac: read.text(raw, "contracts.dollarSac"),
    },
    assets: {
      fund: { code: read.text(raw, "assets.fund.code"), issuer: read.text(raw, "assets.fund.issuer") },
      dollar: { code: read.text(raw, "assets.dollar.code"), issuer: read.text(raw, "assets.dollar.issuer") },
    },
    params: {
      feeBps: read.num(raw, "params.feeBps"),
      maxNavAge: read.num(raw, "params.maxNavAge"),
      maxNavChangeBps: read.num(raw, "params.maxNavChangeBps"),
      maxSettleDelay: read.num(raw, "params.maxSettleDelay"),
    },
    exits,
    finalState: {
      desk: {
        cash: read.amount(raw, "finalState.cash"),
        inventory: read.amount(raw, "finalState.inventory"),
        receivables: read.amount(raw, "finalState.receivables"),
        overdue: read.amount(raw, "finalState.overdue"),
        lpSupply: read.amount(raw, "finalState.lpSupply"),
      },
      nav: { price: read.amount(raw, "finalState.nav.price"), timestamp: read.num(raw, "finalState.nav.timestamp") },
      deskAuthorized: read.bool(raw, "finalState.deskAuthorized"),
    },
    beats: parseBeats(raw, read),
    lpResult: {
      deposited: read.amount(raw, "lpResult.deposited"),
      withdrawn: read.amount(raw, "lpResult.withdrawn"),
      profit: read.amount(raw, "lpResult.profit"),
      shareValueBefore: read.amount(raw, "lpResult.shareValueBefore"),
      shareValueAfter: read.amount(raw, "lpResult.shareValueAfter"),
    },
  };
}

/** The reference run bundled at build time, or `undefined` before the first recorded run exists. */
export function bundledSnapshot(): Snapshot | undefined {
  const files = import.meta.glob<unknown>("../../../deployments/testnet.json", { eager: true, import: "default" });
  const raw = Object.values(files)[0];
  return raw === undefined ? undefined : parseSnapshot(raw);
}
