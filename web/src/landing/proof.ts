import { bundledSnapshot } from "../data/snapshot";
import type { Beat, LpResult, Params, Snapshot } from "../data/types";
import { bundledCircleRun, type CircleRun } from "./circle-run";

/** One sale to the desk: fund shares in, dollars out, in one transaction. Amounts in 7-decimal base units. */
export interface Sale {
  shares: bigint;
  payout: bigint;
  nav: bigint;
  ledger: number;
  txHash: string;
}

/** What the Circle testnet USDC run shows (optional #6). */
export interface CircleProof {
  recordedAt: string;
  desk: string;
  /** Circle's testnet USDC Stellar Asset Contract, the run's dollar. */
  dollarSac: string;
  transactions: number;
  exit: Sale;
}

/** Everything the landing page claims about the product's runs, read from the committed evidence and never typed in. */
export interface Proof {
  recordedAt: string;
  deployedLedger: number;
  finalLedger: number;
  /** Every recorded transaction of the reference run, setup included. */
  transactions: number;
  params: Params;
  contracts: Snapshot["contracts"];
  /** Holder A's exit (beat `exit-a`). */
  exit: Sale;
  /** Holder B's exit, signed before the freeze, that failed on-chain (beat `exit-b-refused`). */
  refused: { code: number; name: string; source: string; ledger: number; txHash: string };
  /** Holder C's exit right after the refusal (beat `exit-c`). */
  unaffected: Sale;
  authorize: Beat;
  refill: Beat;
  settle: Beat;
  withdraw: Beat;
  lp: LpResult;
  /** `undefined` when no Circle run is bundled. */
  circle: CircleProof | undefined;
}

function beat(beats: readonly Beat[], id: string, run: string): Beat {
  const found = beats.find((candidate) => candidate.id === id);
  if (found === undefined) throw new Error(`proof: ${run} has no ${id} beat`);
  if (found.status !== "SUCCESS") throw new Error(`proof: ${run}'s ${id} beat is ${found.status}`);
  return found;
}

function sale(snapshot: Snapshot, id: string): Sale {
  const recorded = beat(snapshot.beats, id, "the reference run");
  const row = snapshot.exits.find((exit) => exit.txHash === recorded.txHash);
  if (row === undefined) throw new Error(`proof: the reference run has no exit row for its ${id} beat`);
  return { shares: row.shares, payout: row.payout, nav: row.nav, ledger: row.ledger, txHash: row.txHash };
}

function circleProof(circle: CircleRun): CircleProof {
  const recorded = beat(circle.beats, "exit", "the Circle run");
  if (recorded.txHash !== circle.exit.txHash) throw new Error("proof: the Circle run's exit beat and exit record name different transactions");
  const { shares, payout, nav, txHash } = circle.exit;
  return {
    recordedAt: circle.recordedAt,
    desk: circle.contracts.desk,
    dollarSac: circle.contracts.dollarSac,
    transactions: circle.beats.length,
    exit: { shares, payout, nav, txHash, ledger: recorded.ledger },
  };
}

/** Reads the landing page's figures from a reference run (and the Circle run when there is one); a gap in the evidence is an error. */
export function proofOf(snapshot: Snapshot, circle?: CircleRun): Proof {
  const refused = snapshot.beats.find((candidate) => candidate.id === "exit-b-refused");
  if (refused === undefined || refused.status !== "FAILED" || refused.contractError === undefined) {
    throw new Error("proof: the reference run has no exit-b-refused beat that failed with a contract error");
  }
  if (snapshot.lpResult.profit <= 0n) throw new Error("proof: the reference run's LP made no profit");
  return {
    recordedAt: snapshot.recordedAt,
    deployedLedger: snapshot.deployedLedger,
    finalLedger: snapshot.finalLedger,
    transactions: snapshot.beats.length,
    params: snapshot.params,
    contracts: snapshot.contracts,
    exit: sale(snapshot, "exit-a"),
    refused: { ...refused.contractError, ledger: refused.ledger, txHash: refused.txHash },
    unaffected: sale(snapshot, "exit-c"),
    authorize: beat(snapshot.beats, "authorize-desk", "the reference run"),
    refill: beat(snapshot.beats, "redeem-inventory", "the reference run"),
    settle: beat(snapshot.beats, "settle", "the reference run"),
    withdraw: beat(snapshot.beats, "lp-withdraw", "the reference run"),
    lp: snapshot.lpResult,
    circle: circle === undefined ? undefined : circleProof(circle),
  };
}

/** The proof from the bundled runs, or `undefined` before the first reference run is recorded. */
export function bundledProof(): Proof | undefined {
  const snapshot = bundledSnapshot();
  return snapshot === undefined ? undefined : proofOf(snapshot, bundledCircleRun());
}
