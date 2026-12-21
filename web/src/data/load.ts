import { rpc } from "@stellar/stellar-sdk";
import { readLiveExits } from "./exits";
import { contractExists, type LiveRpc, readLiveDesk, withTimeout } from "./live";
import type { ExitWindowModel, Snapshot } from "./types";
import { composeModel, snapshotModel } from "./view-model";

/** RPC requests give up after 8 s and the panel falls back to the snapshot. */
export const RPC_TIMEOUT_MS = 8_000;

export interface LoadDeps {
  server: LiveRpc;
  snapshot: Snapshot;
  /** Unix seconds. */
  now: () => number;
  timeoutMs?: number;
}

/** One refresh: live reads where they succeed, the bundled snapshot (with its reason) where they do not. */
export async function loadExitWindow(deps: LoadDeps): Promise<ExitWindowModel> {
  const { server, snapshot } = deps;
  const ms = deps.timeoutMs ?? RPC_TIMEOUT_MS;
  let ledger: number;
  try {
    ledger = (await withTimeout(server.getLatestLedger(), ms, "getLatestLedger")).sequence;
  } catch {
    return snapshotModel(snapshot, "rpc-unreachable");
  }
  try {
    if (!(await withTimeout(contractExists(server, snapshot.contracts.desk), ms, "getLedgerEntries"))) {
      return snapshotModel(snapshot, "contract-missing");
    }
  } catch {
    return snapshotModel(snapshot, "rpc-unreachable");
  }
  const [desk, exits] = await Promise.allSettled([
    withTimeout(readLiveDesk(server, snapshot), ms, "desk views"),
    withTimeout(readLiveExits(server, snapshot), ms, "getEvents"),
  ]);
  return composeModel(snapshot, {
    ledger,
    now: deps.now(),
    desk: desk.status === "fulfilled" ? desk.value : { failed: "rpc-unreachable" },
    exits: exits.status === "fulfilled" ? exits.value : { failed: "rpc-unreachable" },
  });
}

/** A loader on the snapshot's RPC endpoint. */
export function liveLoader(snapshot: Snapshot): () => Promise<ExitWindowModel> {
  const server = new rpc.Server(snapshot.rpcUrl);
  return () => loadExitWindow({ server, snapshot, now: () => Math.floor(Date.now() / 1000) });
}
