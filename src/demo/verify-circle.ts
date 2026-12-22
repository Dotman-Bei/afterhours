import { readFileSync } from "node:fs";
import { CIRCLE_JSON, CIRCLE_TRANSCRIPT, type CircleRun, checkCircle } from "./circle.js";
import { readWasmSums } from "./files.js";

let problems: string[];
let run: unknown;
try {
  run = JSON.parse(readFileSync(CIRCLE_JSON, "utf8"));
  problems = checkCircle(run, readFileSync(CIRCLE_TRANSCRIPT, "utf8"), readWasmSums());
} catch (error) {
  problems = [`cannot read ${CIRCLE_JSON}, ${CIRCLE_TRANSCRIPT} or wasm/SHA256SUMS: ${String(error)}`];
}
if (problems.length === 0) {
  console.log(`EVIDENCE OK (circle): ${(run as CircleRun).beats.length} transactions`);
} else {
  for (const problem of problems) console.error(`EVIDENCE FAIL (circle): ${problem}`);
  process.exitCode = 1;
}
