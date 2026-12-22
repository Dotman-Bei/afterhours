import type { Keypair } from "@stellar/stellar-sdk";
import { DeskReader } from "../desk/client.js";
import { chapter, type DemoContext } from "./context.js";
import { buildReferenceRun, checkEvidence, MOCK_BANNER, type ReferenceRun, renderTranscript } from "./evidence.js";
import { LiveDesk } from "./live-desk.js";
import {
  createAssets,
  deployStack,
  fundRoles,
  type MockAssets,
  newRoles,
  type RoleName,
  type Roles,
  type Stack,
  seedBalances,
  type WasmFiles,
  type WasmSums,
} from "./stack.js";
import { runStory, type StoryDesk, type StoryResult } from "./story.js";

/**
 * The demo's one sequence: steps 1 to 10 of the story (spec section 7.4). `npm run demo` (`main.ts`) and
 * the browser run (`web/src/run/engine.ts`, spec section 8.6) both call `runDemo` and `evidenceOf`, so
 * they run the same story and apply the same checks. Browser-safe.
 */

/** The network-facing steps `runDemo` takes, so a test can run it on a fake network. `LIVE_STEPS` are the real ones. */
export interface DemoSteps {
  newRoles: () => Roles;
  fundRoles: (ctx: DemoContext, keys: Partial<Record<RoleName, Keypair>>) => Promise<void>;
  createAssets: (ctx: DemoContext, roles: Pick<Roles, "issuer" | "dollarIssuer">) => Promise<MockAssets>;
  seedBalances: (ctx: DemoContext, roles: Roles, assets: MockAssets) => Promise<void>;
  deployStack: (ctx: DemoContext, roles: Pick<Roles, "operator" | "issuer">, assets: MockAssets, wasm: WasmFiles) => Promise<Stack>;
  storyDesk: (ctx: DemoContext, roles: Roles, assets: MockAssets, stack: Stack) => StoryDesk;
}

export const LIVE_STEPS: DemoSteps = {
  newRoles,
  fundRoles,
  createAssets,
  seedBalances,
  deployStack: (ctx, roles, assets, wasm) => deployStack(ctx, roles, assets, wasm),
  storyDesk: (ctx, roles, assets, stack) =>
    new LiveDesk(ctx, roles, assets, stack, new DeskReader(ctx.server, ctx.config.networkPassphrase, stack.deskId)),
};

/** A finished run: the throwaway roles, the mock assets, the deployed stack and the story's result. */
export interface DemoRun {
  roles: Roles;
  assets: MockAssets;
  stack: Stack;
  story: StoryResult;
}

/**
 * Prints the mocks banner, then runs setup (step 1), the deployment from the committed wasm (step 2) and
 * the story (steps 3 to 10). Throws at the first failed step or failed check.
 */
export async function runDemo(ctx: DemoContext, wasm: WasmFiles, steps: DemoSteps = LIVE_STEPS): Promise<DemoRun> {
  ctx.log(`AFTERHOURS: ${MOCK_BANNER}`);
  chapter(ctx, 1, "Setup (mocks)");
  const roles = steps.newRoles();
  await steps.fundRoles(ctx, roles);
  const assets = await steps.createAssets(ctx, roles);
  await steps.seedBalances(ctx, roles, assets);

  chapter(ctx, 2, "Deploy from the committed wasm");
  const stack = await steps.deployStack(ctx, roles, assets, wasm);
  const story = await runStory(ctx, steps.storyDesk(ctx, roles, assets, stack));
  return { roles, assets, stack, story };
}

/** A run in its recorded form, its transcript, and every problem the evidence gate finds (empty when it passes). */
export interface RunEvidence {
  reference: ReferenceRun;
  transcript: string;
  problems: string[];
}

/**
 * The check `npm run demo -- --record` applies before writing anything, and the browser run before it
 * shows a success: the recorded run must pass `checkEvidence` against `sums` (the hashes in
 * `wasm/SHA256SUMS`). `lines` is everything the run printed.
 */
export function evidenceOf(ctx: DemoContext, run: DemoRun, lines: readonly string[], sums: WasmSums, recordedAt?: string): RunEvidence {
  const reference = buildReferenceRun(ctx, run.roles, run.assets, run.stack, run.story, recordedAt);
  const transcript = renderTranscript(reference, lines);
  return { reference, transcript, problems: checkEvidence(reference, transcript, sums) };
}
