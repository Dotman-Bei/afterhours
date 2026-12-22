import { spawnSync } from "node:child_process";
import { copyFileSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import pkg from "../../package.json";

const wasmDir = new URL("../../../wasm/", import.meta.url);
const FILES = ["afterhours_desk.wasm", "afterhours_nav_feed.wasm"];
const made: string[] = [];
const scratch = (): string => {
  const dir = mkdtempSync(join(tmpdir(), "afterhours-wasm-"));
  made.push(dir);
  return dir;
};
const sync = (...args: string[]) => spawnSync(process.execPath, ["scripts/sync-wasm.mjs", ...args], { encoding: "utf8" });

afterEach(() => {
  for (const dir of made.splice(0)) rmSync(dir, { recursive: true, force: true });
});

describe("scripts/sync-wasm.mjs", () => {
  it("copies the committed wasm after checking it against wasm/SHA256SUMS", () => {
    const to = scratch();
    const result = sync("--to", to);
    expect(result.status).toBe(0);
    expect(result.stdout).toContain("WASM SYNC OK: 2 files match wasm/SHA256SUMS");
    for (const file of FILES) expect(readFileSync(join(to, file))).toEqual(readFileSync(new URL(file, wasmDir)));
  });

  it("copies nothing when a file differs from its hash", () => {
    const from = scratch();
    const to = join(scratch(), "out");
    for (const file of [...FILES, "SHA256SUMS"]) copyFileSync(new URL(file, wasmDir), join(from, file));
    writeFileSync(join(from, "afterhours_desk.wasm"), "not the release build");
    const result = sync("--from", from, "--to", to);
    expect(result.status).toBe(1);
    expect(result.stderr).toContain("WASM SYNC FAIL: afterhours_desk.wasm hashes to");
    expect(() => readFileSync(join(to, "afterhours_nav_feed.wasm"))).toThrow();
  });

  it("runs before the dev server and the build, into a folder git ignores", () => {
    expect(pkg.scripts.predev).toBe("node scripts/sync-wasm.mjs");
    expect(pkg.scripts.prebuild).toBe("node scripts/sync-wasm.mjs");
    expect(readFileSync(new URL("../../../.gitignore", import.meta.url), "utf8").split(/\r?\n/)).toContain("web/public/wasm/");
  });
});
