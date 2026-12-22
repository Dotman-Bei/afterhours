import { type BrowserFetch, cancellableFetch, cancellableRpc } from "./cancel";
import { EvidenceFailed, failureOf, RunCancelled } from "./failure";
import type { RunEvent } from "./machine";
import {
  browserRun,
  type BrowserRun,
  type ChainConfig,
  checkBrowserRun,
  type DemoContext,
  type DemoSteps,
  demoContext,
  evidenceOf,
  LIVE_STEPS,
  loadConfig,
  type RpcLike,
  runDemo,
  type WasmFiles,
  type WasmSums,
} from "./shared";
import { summaryOf } from "./summary";
import { BUNDLED_SUMS, loadWasm } from "./wasm";

/**
 * The browser run (spec section 8.6): `npm run demo`'s own sequence (`runDemo`) on Stellar testnet
 * from the visitor's browser, then `npm run demo -- --record`'s own evidence gate (`evidenceOf`) and
 * the browser-run check (`checkBrowserRun`). The browser is the mock issuer, the holders and the LP:
 * `runDemo` draws throwaway keypairs, which live in this function's memory and nowhere else, and
 * Friendbot funds them. Nothing is stored; the record holds public keys only.
 */
export interface EngineDeps {
  config: ChainConfig;
  /** Friendbot requests go through it. */
  fetchFn: BrowserFetch;
  /** The RPC. Omitted, the run uses `demoContext`'s `rpc.Server` on `config.rpcUrl`. */
  server?: RpcLike;
  /** The committed wasm, fetched and checked against `sums`. */
  loadWasm: (signal: AbortSignal) => Promise<WasmFiles>;
  /** The hashes in `wasm/SHA256SUMS`. */
  sums: WasmSums;
  steps: DemoSteps;
  /** The page the run starts from (origin and path) and the browser's user agent, for the record. */
  page: string;
  userAgent: string;
  now?: () => Date;
}

/** The page's `fetch`, as the run uses it: Friendbot reads text, the wasm loader reads bytes. */
export type PageFetch = (
  url: string,
  init?: { signal?: AbortSignal },
) => Promise<{ ok: boolean; status: number; text(): Promise<string>; arrayBuffer(): Promise<ArrayBuffer> }>;

/** What `browserDeps` reads from the page. */
export interface PageLike {
  location: { origin: string; pathname: string };
  navigator: { userAgent: string };
  fetch: PageFetch;
}

/** The real run's dependencies: testnet defaults (the page reads no environment), the page's `fetch`, the bundled sums. */
export function browserDeps(page: PageLike = globalThis as unknown as PageLike): EngineDeps {
  const fetchFn: PageFetch = (url, init) => page.fetch(url, init);
  return {
    config: loadConfig({}),
    fetchFn,
    loadWasm: (signal) => loadWasm(fetchFn, BUNDLED_SUMS, undefined, signal),
    sums: BUNDLED_SUMS,
    steps: LIVE_STEPS,
    page: `${page.location.origin}${page.location.pathname}`,
    userAgent: page.navigator.userAgent,
  };
}

/** Settles as `work`, or rejects with `RunCancelled` the moment `signal` aborts. */
function untilCancelled<T>(work: Promise<T>, signal: AbortSignal): Promise<T> {
  work.catch(() => undefined);
  if (signal.aborted) return Promise.reject(new RunCancelled());
  return new Promise<T>((resolve, reject) => {
    const onAbort = (): void => reject(new RunCancelled());
    signal.addEventListener("abort", onAbort, { once: true });
    work
      .then(resolve, reject)
      .finally(() => signal.removeEventListener("abort", onAbort));
  });
}

/**
 * Runs the whole story once. Emits `chapter` and `beat` events as the run goes, then exactly one
 * `done` (the record passed every check) or `failed` (with the reason); it never throws.
 */
export async function runInBrowser(emit: (event: RunEvent) => void, signal: AbortSignal, deps: EngineDeps): Promise<void> {
  const lines: string[] = [];
  const base = demoContext(deps.config, (line) => lines.push(line), cancellableFetch(deps.fetchFn, signal));
  const ctx: DemoContext = {
    ...base,
    server: cancellableRpc(deps.server ?? base.server, signal),
    onChapter: (step, title) => {
      if (!signal.aborted) emit({ type: "chapter", step, title });
    },
    onBeat: (beat) => {
      if (!signal.aborted) emit({ type: "beat", beat });
    },
  };
  const work = async (): Promise<BrowserRun> => {
    const wasm = await deps.loadWasm(signal);
    const run = await runDemo(ctx, wasm, deps.steps);
    const recordedAt = (deps.now?.() ?? new Date()).toISOString();
    const { reference, transcript, problems } = evidenceOf(ctx, run, lines, deps.sums, recordedAt);
    if (problems.length > 0) throw new EvidenceFailed(problems);
    const record = browserRun(reference, transcript, deps.page, deps.userAgent);
    const recordProblems = checkBrowserRun(record, deps.sums);
    if (recordProblems.length > 0) throw new EvidenceFailed(recordProblems);
    return record;
  };
  try {
    const record = await untilCancelled(work(), signal);
    emit({ type: "done", record, summary: summaryOf(record) });
  } catch (error) {
    emit({ type: "failed", failure: failureOf(error, signal.aborted) });
  }
}
