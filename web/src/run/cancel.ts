import { RunCancelled, RunTimeout } from "./failure";
import type { FetchLike, RpcLike } from "./shared";

/**
 * Cancel and time limits for the browser run (spec section 8.6). The story's code takes no
 * AbortSignal, so the run's network access is wrapped instead: after Cancel every call fails with
 * `RunCancelled`, and a call that hangs fails with `RunTimeout`. `pollTransaction` waits up to 60 s
 * by itself (`src/chain/rpc.ts`), inside the 90 s limit.
 */
export const RPC_TIMEOUT_MS = 90_000;

/** `promise`, unless `signal` aborts first (`RunCancelled`) or `ms` pass (`RunTimeout`). */
export function guarded<T>(promise: Promise<T>, signal: AbortSignal, ms: number, what: string): Promise<T> {
  promise.catch(() => undefined);
  if (signal.aborted) return Promise.reject(new RunCancelled());
  return new Promise<T>((resolve, reject) => {
    const onAbort = (): void => {
      clearTimeout(timer);
      reject(new RunCancelled());
    };
    const timer = setTimeout(() => {
      signal.removeEventListener("abort", onAbort);
      reject(new RunTimeout(what, ms));
    }, ms);
    signal.addEventListener("abort", onAbort, { once: true });
    promise.then(
      (value) => {
        clearTimeout(timer);
        signal.removeEventListener("abort", onAbort);
        resolve(value);
      },
      (error: unknown) => {
        clearTimeout(timer);
        signal.removeEventListener("abort", onAbort);
        reject(error);
      },
    );
  });
}

/** `server` with every call guarded by `signal` and `ms`; a call made after Cancel never reaches the network. */
export function cancellableRpc(server: RpcLike, signal: AbortSignal, ms: number = RPC_TIMEOUT_MS): RpcLike {
  const call = <T>(what: string, start: () => Promise<T>): Promise<T> => (signal.aborted ? Promise.reject(new RunCancelled()) : guarded(start(), signal, ms, what));
  return {
    getAccount: (address) => call("getAccount", () => server.getAccount(address)),
    simulateTransaction: (tx) => call("simulateTransaction", () => server.simulateTransaction(tx)),
    sendTransaction: (tx) => call("sendTransaction", () => server.sendTransaction(tx)),
    pollTransaction: (hash, opts) => call("pollTransaction", () => server.pollTransaction(hash, opts)),
    getLedgerEntries: (...keys) => call("getLedgerEntries", () => server.getLedgerEntries(...keys)),
  };
}

/** The browser's `fetch`, as the run calls it for Friendbot. */
export type BrowserFetch = (url: string, init?: { signal?: AbortSignal }) => Promise<{ ok: boolean; status: number; text(): Promise<string> }>;

/** `fetchFn` with the run's signal passed to every request and the same limits. */
export function cancellableFetch(fetchFn: BrowserFetch, signal: AbortSignal, ms: number = RPC_TIMEOUT_MS): FetchLike {
  return (url) => (signal.aborted ? Promise.reject(new RunCancelled()) : guarded(fetchFn(url, { signal }), signal, ms, "Friendbot"));
}
