import { readFileSync } from "node:fs";
import { verifyProbeFiles } from "./report.js";

const dir = process.argv[2] ?? "docs/probe";
let result: { ok: boolean; lines: string[] };
try {
  result = verifyProbeFiles(readFileSync(`${dir}/sac-probe.json`, "utf8"), readFileSync(`${dir}/sac-probe.md`, "utf8"));
} catch (error) {
  result = { ok: false, lines: [`PROBE FAIL: cannot read the probe output in ${dir}: ${String(error)}`] };
}
for (const line of result.lines) (result.ok ? console.log : console.error)(line);
process.exitCode = result.ok ? 0 : 1;
