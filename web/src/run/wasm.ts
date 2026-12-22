import sumsText from "../../../wasm/SHA256SUMS?raw";
import { parseWasmSums, type WasmFiles, type WasmSums, wasmHashHex } from "./shared";

/**
 * The committed release wasm, for the browser run (spec section 8.6). `scripts/sync-wasm.mjs` copies
 * `wasm/*.wasm` into `public/wasm/` before every dev server and build, after checking them against
 * `wasm/SHA256SUMS`. The page bundles that sums file and checks each fetched file against it again,
 * so the browser deploys exactly the bytes `npm run demo` deploys, or nothing.
 */

/** The hashes in the committed `wasm/SHA256SUMS`, bundled into the page. */
export const BUNDLED_SUMS: WasmSums = parseWasmSums(sumsText);

export const WASM_FILES: Record<keyof WasmSums, string> = { desk: "afterhours_desk.wasm", navFeed: "afterhours_nav_feed.wasm" };

/** A wasm file the page could not fetch, or whose bytes differ from `wasm/SHA256SUMS`. */
export class WasmMismatch extends Error {
  constructor(
    readonly file: string,
    detail: string,
  ) {
    super(`${file}: ${detail}`);
    this.name = "WasmMismatch";
  }
}

/** Where the page serves a wasm file under the Vite base path; the hash in the query keeps a cached older build out. */
export function wasmUrl(file: string, sha256: string, base: string = import.meta.env.BASE_URL): string {
  const root = base.endsWith("/") ? base : `${base}/`;
  return `${root}wasm/${file}?sha256=${sha256}`;
}

/** The `fetch` this module needs; the browser's own satisfies it, tests pass a fake. */
export type WasmFetch = (url: string, init?: { signal?: AbortSignal }) => Promise<{ ok: boolean; status: number; arrayBuffer(): Promise<ArrayBuffer> }>;

/** Fetches both wasm files and checks each against `sums`. Throws `WasmMismatch` for a missing or changed file. */
export async function loadWasm(fetchFn: WasmFetch, sums: WasmSums = BUNDLED_SUMS, base?: string, signal?: AbortSignal): Promise<WasmFiles> {
  const one = async (key: keyof WasmSums): Promise<Uint8Array> => {
    const file = WASM_FILES[key];
    const response = await fetchFn(wasmUrl(file, sums[key], base), signal === undefined ? undefined : { signal });
    if (!response.ok) throw new WasmMismatch(file, `the page could not fetch it (HTTP ${response.status})`);
    const bytes = new Uint8Array(await response.arrayBuffer());
    const hash = wasmHashHex(bytes);
    if (hash !== sums[key]) throw new WasmMismatch(file, `hashes to ${hash}, wasm/SHA256SUMS says ${sums[key]}`);
    return bytes;
  };
  const [desk, navFeed] = await Promise.all([one("desk"), one("navFeed")]);
  return { desk, navFeed };
}
