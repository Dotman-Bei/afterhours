import { readdirSync, readFileSync } from "node:fs";
import { posix } from "node:path";
import { describe, expect, it } from "vitest";
import { bytesToHex, hexToBytes, randomSalt, wasmHashHex } from "../../src/chain/deploy.js";
import { readWasm, readWasmSums } from "../../src/demo/files.js";
import { parseWasmSums } from "../../src/demo/stack.js";

/** The Node entry points and the one module that touches the disk. Every other module below also runs in the browser (spec section 8.6). */
const NODE_ONLY = /^src\/demo\/(files|main|smoke|circle|verify-[a-z-]+)\.ts$/;
/** `loadConfig()`'s default argument reads `process.env`; the browser passes its config explicitly. */
const MAY_READ_PROCESS = new Set(["src/chain/config.ts"]);

function modules(): string[] {
  return ["src/chain", "src/desk", "src/demo"].flatMap((dir) =>
    readdirSync(dir)
      .filter((name) => name.endsWith(".ts"))
      .map((name) => `${dir}/${name}`),
  );
}

/** The repo paths of a module's relative imports (`./x.js` resolves to `x.ts`). */
function relativeImports(path: string, source: string): string[] {
  const dir = posix.dirname(path);
  return [...source.matchAll(/from "(\.{1,2}\/[^"]+)"/g)].map((match) => posix.normalize(posix.join(dir, match[1] ?? "")).replace(/\.js$/, ".ts"));
}

const shared = modules().filter((path) => !NODE_ONLY.test(path));

describe("browser-safe modules", () => {
  it("covers the chain helpers, the desk client and the story", () => {
    for (const path of ["src/chain/deploy.ts", "src/demo/stack.ts", "src/demo/story.ts", "src/demo/live-desk.ts", "src/demo/evidence.ts"]) {
      expect(shared).toContain(path);
    }
  });

  it("uses no Node built-in, no Buffer and no process outside loadConfig", () => {
    for (const path of shared) {
      const source = readFileSync(path, "utf8");
      expect(/from "node:/.test(source), `${path} imports a Node built-in`).toBe(false);
      expect(/\bBuffer\b/.test(source), `${path} uses Buffer`).toBe(false);
      if (!MAY_READ_PROCESS.has(path)) expect(/\bprocess\./.test(source), `${path} reads process`).toBe(false);
    }
  });

  it("never imports a Node-only module", () => {
    for (const path of shared) {
      for (const target of relativeImports(path, readFileSync(path, "utf8"))) {
        expect(NODE_ONLY.test(target), `${path} imports ${target}`).toBe(false);
      }
    }
  });
});

describe("bytes and hashes without Node", () => {
  it("round-trips hex and rejects anything that is not whole bytes", () => {
    expect(bytesToHex(hexToBytes("00ff10a7"))).toBe("00ff10a7");
    expect(Array.from(hexToBytes("0aFF"))).toEqual([10, 255]);
    expect(() => hexToBytes("abc")).toThrow("not a hex byte string");
    expect(() => hexToBytes("zz")).toThrow("not a hex byte string");
  });

  it("hashes the committed wasm to what wasm/SHA256SUMS records", () => {
    const wasm = readWasm();
    const sums = readWasmSums();
    expect(wasmHashHex(wasm.desk)).toBe(sums.desk);
    expect(wasmHashHex(wasm.navFeed)).toBe(sums.navFeed);
    expect(parseWasmSums(readFileSync("wasm/SHA256SUMS", "utf8"))).toEqual(sums);
  });

  it("names the sums file when a hash is missing", () => {
    expect(() => parseWasmSums("", "somewhere/SHA256SUMS")).toThrow("somewhere/SHA256SUMS lacks a desk or nav-feed hash");
  });

  it("draws a fresh 32-byte salt each time", () => {
    const [a, b] = [randomSalt(), randomSalt()];
    expect(a).toHaveLength(32);
    expect(bytesToHex(a)).not.toBe(bytesToHex(b));
  });
});
