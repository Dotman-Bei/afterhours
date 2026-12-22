import { JsonReader } from "../data/json";
import { parseBeats } from "../data/snapshot";
import type { Beat } from "../data/types";

const SCHEMA = "afterhours.circle-run/v1";
const read = new JsonReader("circle run");

/** The Circle testnet USDC reference run (optional #6, `deployments/testnet-circle.json`). */
export interface CircleRun {
  recordedAt: string;
  contracts: { desk: string; navFeed: string; fundSac: string; dollarSac: string };
  /** The burner LP account that funded the desk with Circle testnet USDC. */
  lp: string;
  beats: Beat[];
  /** The run's one exit, in 7-decimal base units. */
  exit: { seller: string; shares: bigint; payout: bigint; nav: bigint; txHash: string };
}

/** Validates a parsed `deployments/testnet-circle.json` and converts its amounts to bigint. */
export function parseCircleRun(raw: unknown): CircleRun {
  if (read.text(raw, "schema") !== SCHEMA) throw read.error(`schema is not ${SCHEMA}`);
  return {
    recordedAt: read.text(raw, "recordedAt"),
    contracts: {
      desk: read.text(raw, "contracts.desk"),
      navFeed: read.text(raw, "contracts.navFeed"),
      fundSac: read.text(raw, "contracts.fundSac"),
      dollarSac: read.text(raw, "contracts.dollarSac"),
    },
    lp: read.text(raw, "lp"),
    beats: parseBeats(raw, read),
    exit: {
      seller: read.text(raw, "exit.seller"),
      shares: read.amount(raw, "exit.shares"),
      payout: read.amount(raw, "exit.payout"),
      nav: read.amount(raw, "exit.nav"),
      txHash: read.text(raw, "exit.txHash"),
    },
  };
}

/** The Circle run bundled at build time, or `undefined` when the repo has none (optional #6 cut). */
export function bundledCircleRun(): CircleRun | undefined {
  const files = import.meta.glob<unknown>("../../../deployments/testnet-circle.json", { eager: true, import: "default" });
  const raw = Object.values(files)[0];
  return raw === undefined ? undefined : parseCircleRun(raw);
}
