/**
 * The browser run's one door into the root package (spec section 8.6). The browser runs the modules
 * `npm run demo` runs, imported from `../../../src`, never a copy. Every module re-exported here is
 * browser-safe (`test/demo/browser-safe.test.ts` at the root). `vite.config.ts` and `vitest.config.ts`
 * dedupe `@stellar/stellar-sdk` and `tsconfig.json` maps it to this package's copy, so the root modules
 * use the same SDK as the page and the web package builds and tests with only its own `node_modules`.
 */
export { type ChainConfig, loadConfig } from "../../../src/chain/config.js";
export { wasmHashHex } from "../../../src/chain/deploy.js";
export type { FetchLike } from "../../../src/chain/friendbot.js";
export { type RpcLike, SimulationFailed, SubmitFailed, TxFailed } from "../../../src/chain/rpc.js";
export { BROWSER_RUN_FILE, type BrowserRun, browserRun, checkBrowserRun } from "../../../src/demo/browser-run.js";
export { type Beat, type DemoContext, demoContext } from "../../../src/demo/context.js";
export { type DemoRun, type DemoSteps, evidenceOf, LIVE_STEPS, runDemo } from "../../../src/demo/run.js";
export { parseWasmSums, type WasmFiles, type WasmSums } from "../../../src/demo/stack.js";
