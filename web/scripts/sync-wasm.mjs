// Copies the committed release wasm into web/public/wasm/ for the browser run (spec section 8.6),
// after checking each file against wasm/SHA256SUMS. npm runs it before `vite` and `vite build`
// (`predev`, `prebuild`). web/public/wasm/ is ignored by git: wasm/ stays the one committed copy.
// Usage: node scripts/sync-wasm.mjs [--from <dir>] [--to <dir>]   (defaults: ../wasm and public/wasm)
import { createHash } from "node:crypto";
import { copyFileSync, mkdirSync, readFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const FILES = ["afterhours_desk.wasm", "afterhours_nav_feed.wasm"];
const web = fileURLToPath(new URL("..", import.meta.url));
const option = (name, fallback) => {
  const at = process.argv.indexOf(name);
  return at >= 0 && process.argv[at + 1] !== undefined ? resolve(process.argv[at + 1]) : fallback;
};
const from = option("--from", join(web, "..", "wasm"));
const to = option("--to", join(web, "public", "wasm"));

try {
  const sums = new Map();
  for (const line of readFileSync(join(from, "SHA256SUMS"), "utf8").split("\n")) {
    const match = /^([0-9a-f]{64}) [ *]?(\S+)$/.exec(line.trim());
    if (match !== null) sums.set(match[2], match[1]);
  }
  const problems = [];
  for (const file of FILES) {
    const want = sums.get(file);
    const got = createHash("sha256").update(readFileSync(join(from, file))).digest("hex");
    if (want === undefined) problems.push(`${file} is not listed in SHA256SUMS`);
    else if (got !== want) problems.push(`${file} hashes to ${got}, SHA256SUMS says ${want}`);
  }
  if (problems.length > 0) {
    for (const problem of problems) console.error(`WASM SYNC FAIL: ${problem}`);
    process.exit(1);
  }
  mkdirSync(to, { recursive: true });
  for (const file of FILES) copyFileSync(join(from, file), join(to, file));
  console.log(`WASM SYNC OK: ${FILES.length} files match wasm/SHA256SUMS, copied to ${to}`);
} catch (error) {
  console.error(`WASM SYNC FAIL: ${error instanceof Error ? error.message : String(error)}`);
  process.exit(1);
}
