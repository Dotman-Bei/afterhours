import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { RUN_JSON, RUN_TRANSCRIPT, type ReferenceRun } from "./evidence.js";
import { parseWasmSums, type WasmFiles, type WasmSums } from "./stack.js";

/**
 * The demo's file reads and writes: Node only. Every module the story needs also runs in the browser
 * (spec section 8.6); this module and the Node entry points (`main.ts`, `smoke.ts`, `circle.ts`,
 * `verify-*.ts`) are the only ones that touch the disk, and `test/demo/browser-safe.test.ts` keeps it so.
 */

/** The committed release wasm. */
export function readWasm(dir = "wasm"): WasmFiles {
  return {
    desk: readFileSync(join(dir, "afterhours_desk.wasm")),
    navFeed: readFileSync(join(dir, "afterhours_nav_feed.wasm")),
  };
}

/** The hashes `wasm/SHA256SUMS` records for the two release builds. */
export function readWasmSums(dir = "wasm"): WasmSums {
  const path = join(dir, "SHA256SUMS");
  return parseWasmSums(readFileSync(path, "utf8"), path);
}

/** Writes the reference run and its transcript (`npm run demo -- --record`, after the evidence gate passed). */
export function writeEvidence(run: ReferenceRun, transcript: string, jsonPath = RUN_JSON, transcriptPath = RUN_TRANSCRIPT): void {
  for (const path of [jsonPath, transcriptPath]) mkdirSync(dirname(path), { recursive: true });
  writeFileSync(jsonPath, `${JSON.stringify(run, null, 2)}\n`);
  writeFileSync(transcriptPath, transcript);
}
