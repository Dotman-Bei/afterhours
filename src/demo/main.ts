import { pathToFileURL } from "node:url";
import { explorerLink } from "../chain/format.js";
import { DeskReader } from "../desk/client.js";
import { liveContext } from "./context.js";
import { buildReferenceRun, checkEvidence, evidenceOkLine, MOCK_BANNER, RUN_JSON, RUN_TRANSCRIPT, renderTranscript } from "./evidence.js";
import { readWasm, readWasmSums, writeEvidence } from "./files.js";
import { LiveDesk } from "./live-desk.js";
import { createAssets, deployStack, fundRoles, newRoles, seedBalances } from "./stack.js";
import { runStory } from "./story.js";

/** `npm run demo`: the whole story on testnet. `--record` also writes the evidence files after checking them. */
export async function main(argv: readonly string[]): Promise<void> {
  const recording = argv.includes("--record");
  const lines: string[] = [];
  const ctx = liveContext((line) => {
    lines.push(line);
    console.log(line);
  });
  ctx.log(`AFTERHOURS: ${MOCK_BANNER}`);

  ctx.log("\n1. Setup (mocks)");
  const roles = newRoles();
  await fundRoles(ctx, roles);
  const assets = await createAssets(ctx, roles);
  await seedBalances(ctx, roles, assets);

  ctx.log("\n2. Deploy from the committed wasm");
  const stack = await deployStack(ctx, roles, assets, readWasm());
  const reader = new DeskReader(ctx.server, ctx.config.networkPassphrase, stack.deskId);
  const story = await runStory(ctx, new LiveDesk(ctx, roles, assets, stack, reader));

  ctx.log("\n11. Summary");
  for (const [name, id] of Object.entries({ desk: stack.deskId, navFeed: stack.feedId, fundSac: assets.fundSac, dollarSac: assets.dollarSac })) {
    ctx.log(`  ${name.padEnd(9)} ${id}  ${explorerLink("contract", id)}`);
  }
  ctx.log(`  ${ctx.beats.length} transactions; every link is above.`);
  ctx.log("  Issuer redemption window: next business day. Afterhours: 1 ledger.");

  if (!recording) {
    ctx.log("\nNot recorded. Run `npm run demo -- --record` to write the evidence files.");
    return;
  }
  const run = buildReferenceRun(ctx, roles, assets, stack, story);
  const transcript = renderTranscript(run, lines);
  const problems = checkEvidence(run, transcript, readWasmSums());
  if (problems.length > 0) {
    for (const problem of problems) console.error(`EVIDENCE FAIL: ${problem}`);
    throw new Error("the run did not pass the evidence gate; nothing was written");
  }
  writeEvidence(run, transcript);
  console.log(`wrote ${RUN_JSON} and ${RUN_TRANSCRIPT}`);
  console.log(evidenceOkLine(run));
}

if (process.argv[1] !== undefined && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main(process.argv.slice(2)).catch((error: unknown) => {
    console.error(error);
    process.exitCode = 1;
  });
}
