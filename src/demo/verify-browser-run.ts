import { readFileSync } from "node:fs";
import { BROWSER_RUN_JSON, type BrowserRun, browserRunOkLine, checkBrowserRun } from "./browser-run.js";
import { readWasmSums } from "./files.js";

/** `npm run evidence:browser:verify`: the offline gate over the committed browser run. */
let problems: string[];
let record: unknown;
try {
  record = JSON.parse(readFileSync(BROWSER_RUN_JSON, "utf8"));
  problems = checkBrowserRun(record, readWasmSums());
} catch (error) {
  problems = [`cannot read ${BROWSER_RUN_JSON} or wasm/SHA256SUMS: ${String(error)}`];
}
if (problems.length === 0) {
  console.log(browserRunOkLine(record as BrowserRun));
} else {
  for (const problem of problems) console.error(`EVIDENCE FAIL: ${problem}`);
  process.exitCode = 1;
}
