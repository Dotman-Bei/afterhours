import { readFileSync } from "node:fs";
import { checkSmoke, SMOKE_PATH } from "./smoke.js";
import { readWasmSums } from "./files.js";

let problems: string[];
try {
  problems = checkSmoke(JSON.parse(readFileSync(SMOKE_PATH, "utf8")), readWasmSums());
} catch (error) {
  problems = [`cannot read ${SMOKE_PATH} or wasm/SHA256SUMS: ${String(error)}`];
}
if (problems.length === 0) {
  console.log("DEPLOY SMOKE OK: DeskParams round-trip");
} else {
  for (const problem of problems) console.error(`DEPLOY SMOKE FAIL: ${problem}`);
  process.exitCode = 1;
}
