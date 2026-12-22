import { newRoles } from "../../../src/demo/stack.js";
import { FAKE_WASM, scriptDemoNetwork } from "../../../test/support/demo-network.js";
import { FakeRpc } from "../../../test/support/fake-rpc.js";
import { ModelDesk } from "../../../test/support/model-desk.js";
import {
  type BrowserRun,
  browserRun,
  type DemoContext,
  type DemoSteps,
  evidenceOf,
  type FetchLike,
  LIVE_STEPS,
  loadConfig,
  runDemo,
  type WasmSums,
  wasmHashHex,
} from "../../src/run/shared";

/**
 * The root package's own fakes, which its story tests use: a fake RPC scripted so the real setup and
 * deploy steps succeed, and the model desk playing the contract. Web tests run the shared story on them.
 */
export { FAKE_WASM, FakeRpc, ModelDesk };

/** The sums of `FAKE_WASM`, standing in for `wasm/SHA256SUMS`. */
export const FAKE_SUMS: WasmSums = { desk: wasmHashHex(FAKE_WASM.desk), navFeed: wasmHashHex(FAKE_WASM.navFeed) };

/** A Friendbot that funds every account. */
export const fetchOk: FetchLike = async () => ({ ok: true, status: 200, text: async () => "" });

/** A desktop Chrome user agent, as a person's browser sends it. */
export const CHROME = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36";

/** A scripted fake network on which the whole story passes; `desk` replaces the model desk (for a story that must fail). */
export function fakeNetwork(desk: () => ModelDesk = () => new ModelDesk()) {
  const server = new FakeRpc();
  const roles = newRoles();
  const config = loadConfig({});
  scriptDemoNetwork(server, roles, config.networkPassphrase);
  const steps: DemoSteps = { ...LIVE_STEPS, newRoles: () => roles, storyDesk: desk };
  return { server, roles, config, steps };
}

/** The record of the whole story on the fake network, as a person's browser at `/app/` makes it, and the roles' secrets. */
export async function fakeRecord(): Promise<{ record: BrowserRun; secrets: string[] }> {
  const { server, roles, config, steps } = fakeNetwork();
  const lines: string[] = [];
  const ctx: DemoContext = { server, fetchFn: fetchOk, config, log: (line) => lines.push(line), beats: [] };
  const run = await runDemo(ctx, FAKE_WASM, steps);
  const { reference, transcript } = evidenceOf(ctx, run, lines, FAKE_SUMS, "2026-12-22T12:00:00.000Z");
  return { record: browserRun(reference, transcript, "http://localhost:5173/app/", CHROME), secrets: Object.values(roles).map((keypair) => keypair.secret()) };
}
