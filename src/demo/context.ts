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
}

/** A context on the configured testnet endpoints, logging to the console. */
export function liveContext(log: (line: string) => void = console.log): DemoContext {
  const config = loadConfig();
  return { server: new rpc.Server(config.rpcUrl), fetchFn: fetch, config, log, beats: [] };
}

/** Records a transaction as a beat and prints its label, hash and explorer link. */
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
  return beat;
}

/** The public keys of a set of keypairs, by name. */
export function publicKeys<K extends string>(keys: Record<K, Keypair>): Record<K, string> {
  const entries = Object.entries(keys) as Array<[K, Keypair]>;
  return Object.fromEntries(entries.map(([name, keypair]) => [name, keypair.publicKey()])) as Record<K, string>;
}
