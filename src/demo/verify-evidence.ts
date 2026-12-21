import { readFileSync } from "node:fs";
import { checkEvidence, evidenceOkLine, RUN_JSON, RUN_TRANSCRIPT, type ReferenceRun } from "./evidence.js";
import { readWasmSums } from "./stack.js";

let problems: string[];
let run: unknown;
try {
  run = JSON.parse(readFileSync(RUN_JSON, "utf8"));
  problems = checkEvidence(run, readFileSync(RUN_TRANSCRIPT, "utf8"), readWasmSums());
} catch (error) {
  problems = [`cannot read ${RUN_JSON}, ${RUN_TRANSCRIPT} or wasm/SHA256SUMS: ${String(error)}`];
}
if (problems.length === 0) {
  console.log(evidenceOkLine(run as ReferenceRun));
} else {
  for (const problem of problems) console.error(`EVIDENCE FAIL: ${problem}`);
  process.exitCode = 1;
}
