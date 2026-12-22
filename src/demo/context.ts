import { type Keypair, rpc } from "@stellar/stellar-sdk";
import { type ChainConfig, loadConfig } from "../chain/config.js";
import type { DecodedContractError } from "../chain/contract-errors.js";
import { explorerLink } from "../chain/format.js";
import type { FetchLike } from "../chain/friendbot.js";
import type { RpcLike, TxOutcome } from "../chain/rpc.js";
import type { DeskErrorName } from "../desk/errors.js";

/** One recorded step of a run: a transaction the network applied. */
export interface Beat {
  id: string;
  label: string;
  status: "SUCCESS" | "FAILED";
  txHash: string;
  ledger: number;
  closedAt: string;
  contractError?: { code: number; name: DeskErrorName | "unknown"; source: DecodedContractError["source"] };
}

export interface DemoContext {
  server: RpcLike;
  fetchFn: FetchLike;
  config: ChainConfig;
  log: (line: string) => void;
  beats: Beat[];
  /** Told when a step of the story starts. The browser run's step list listens; `npm run demo` does not set it. */
  onChapter?: (step: number, title: string) => void;
  /** Told after each beat is recorded. */
  onBeat?: (beat: Beat) => void;
}

/** A context on `config`'s endpoints. Browser-safe: it reads no environment variable. */
export function demoContext(config: ChainConfig, log: (line: string) => void, fetchFn: FetchLike): DemoContext {
  return { server: new rpc.Server(config.rpcUrl), fetchFn, config, log, beats: [] };
}

/** A context on the configured testnet endpoints, logging to the console. Node: `loadConfig()` reads the environment. */
export function liveContext(log: (line: string) => void = console.log): DemoContext {
  return demoContext(loadConfig(), log, fetch);
}

/** Starts step `step` of the story: prints its heading as `npm run demo` always has, then tells `onChapter`. */
export function chapter(ctx: DemoContext, step: number, title: string): void {
  ctx.log(`\n${step}. ${title}`);
  ctx.onChapter?.(step, title);
}

/** Records a transaction as a beat, prints its label, hash and explorer link, then tells `onBeat`. */
export function record(ctx: DemoContext, id: string, label: string, outcome: TxOutcome, contractError?: Beat["contractError"]): Beat {
  const beat: Beat = {
    id,
    label,
    status: outcome.status,
    txHash: outcome.hash,
    ledger: outcome.ledger,
    closedAt: outcome.closedAt,
    ...(contractError === undefined ? {} : { contractError }),
  };
  ctx.beats.push(beat);
  ctx.log(`${outcome.status === "SUCCESS" ? "  ok    " : "  FAILED"} ${label}`);
  ctx.log(`         ${explorerLink("tx", outcome.hash)}`);
  ctx.onBeat?.(beat);
  return beat;
}

/** The public keys of a set of keypairs, by name. */
export function publicKeys<K extends string>(keys: Record<K, Keypair>): Record<K, string> {
  const entries = Object.entries(keys) as Array<[K, Keypair]>;
  return Object.fromEntries(entries.map(([name, keypair]) => [name, keypair.publicKey()])) as Record<K, string>;
}
