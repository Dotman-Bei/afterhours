import { pathToFileURL } from "node:url";
import { explorerLink } from "../chain/format.js";
import { liveContext } from "./context.js";
import { evidenceOkLine, RUN_JSON, RUN_TRANSCRIPT } from "./evidence.js";
import { readWasm, readWasmSums, writeEvidence } from "./files.js";
import { evidenceOf, runDemo } from "./run.js";

/** `npm run demo`: the whole story on testnet. `--record` also writes the evidence files after checking them. */
export async function main(argv: readonly string[]): Promise<void> {
  const recording = argv.includes("--record");
  const lines: string[] = [];
  const ctx = liveContext((line) => {
    lines.push(line);
    console.log(line);
  });
  const run = await runDemo(ctx, readWasm());
  const { stack, assets } = run;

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
  const { reference, transcript, problems } = evidenceOf(ctx, run, lines, readWasmSums());
  if (problems.length > 0) {
    for (const problem of problems) console.error(`EVIDENCE FAIL: ${problem}`);
    throw new Error("the run did not pass the evidence gate; nothing was written");
  }
  writeEvidence(reference, transcript);
  console.log(`wrote ${RUN_JSON} and ${RUN_TRANSCRIPT}`);
  console.log(evidenceOkLine(reference));
}

if (process.argv[1] !== undefined && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main(process.argv.slice(2)).catch((error: unknown) => {
    console.error(error);
    process.exitCode = 1;
  });
}
