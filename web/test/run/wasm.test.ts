import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { parseWasmSums } from "../../src/run/shared";
import { BUNDLED_SUMS, loadWasm, WASM_FILES, type WasmFetch, WasmMismatch, wasmUrl } from "../../src/run/wasm";

const committed = (path: string): Uint8Array => new Uint8Array(readFileSync(new URL(`../../../wasm/${path}`, import.meta.url)));

/** Serves the committed wasm as the page does, or `overrides` by file name (bytes, or an HTTP status). Records each URL asked for. */
function serving(overrides: Record<string, Uint8Array | number> = {}) {
  const asked: string[] = [];
  const fetchFn: WasmFetch = async (url) => {
    asked.push(url);
    const file = url.slice(url.lastIndexOf("/") + 1).split("?")[0] ?? "";
    const body = overrides[file] ?? committed(file);
    if (typeof body === "number") return { ok: false, status: body, arrayBuffer: async () => new ArrayBuffer(0) };
    return { ok: true, status: 200, arrayBuffer: async () => new Uint8Array(body).buffer };
  };
  return { asked, fetchFn };
}

describe("the committed wasm in the browser", () => {
  it("bundles the hashes of wasm/SHA256SUMS", () => {
    expect(BUNDLED_SUMS).toEqual(parseWasmSums(readFileSync(new URL("../../../wasm/SHA256SUMS", import.meta.url), "utf8")));
  });

  it("fetches both files under the base path and returns their bytes", async () => {
    const { asked, fetchFn } = serving();
    const wasm = await loadWasm(fetchFn, BUNDLED_SUMS, "/afterhours/");
    expect(wasm.desk).toEqual(committed(WASM_FILES.desk));
    expect(wasm.navFeed).toEqual(committed(WASM_FILES.navFeed));
    expect(asked).toContain(`/afterhours/wasm/afterhours_desk.wasm?sha256=${BUNDLED_SUMS.desk}`);
    expect(asked).toContain(`/afterhours/wasm/afterhours_nav_feed.wasm?sha256=${BUNDLED_SUMS.navFeed}`);
  });

  it("refuses a file whose bytes differ from wasm/SHA256SUMS", async () => {
    const { fetchFn } = serving({ [WASM_FILES.desk]: committed(WASM_FILES.navFeed) });
    const loading = loadWasm(fetchFn);
    await expect(loading).rejects.toBeInstanceOf(WasmMismatch);
    await expect(loading).rejects.toThrow(`afterhours_desk.wasm: hashes to ${BUNDLED_SUMS.navFeed}, wasm/SHA256SUMS says ${BUNDLED_SUMS.desk}`);
  });

  it("refuses a file the page cannot fetch", async () => {
    const { fetchFn } = serving({ [WASM_FILES.navFeed]: 404 });
    await expect(loadWasm(fetchFn)).rejects.toThrow("afterhours_nav_feed.wasm: the page could not fetch it (HTTP 404)");
  });

  it("defaults to Vite's BASE_URL", () => {
    expect(wasmUrl("x.wasm", "ab")).toBe(`${import.meta.env.BASE_URL}wasm/x.wasm?sha256=ab`);
    expect(wasmUrl("x.wasm", "ab", "/afterhours")).toBe("/afterhours/wasm/x.wasm?sha256=ab");
  });
});
