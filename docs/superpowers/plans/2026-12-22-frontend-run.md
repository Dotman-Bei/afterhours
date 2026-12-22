# Frontend run Implementation Plan

**Goal:** "Run the story" in the browser: the exit window at `/app/` runs the demo's nine chapters live on Stellar testnet from the visitor's browser, with throwaway keys held in memory and funded by Friendbot, the same story and the same checks as `npm run demo`, and falls back to the recorded reference run on any failure. With it, the guide's content fixes A1 to A3: two-decimal LP figures with the exact amount as detail, the Reference run panel's ledger range and chapter numbers, and the page's words about transactions once the run ships.
**Architecture:** The root package's demo code becomes browser-safe (its file reads and writes move to the Node-only `src/demo/files.ts`) and gains one sequence, `runDemo` in `src/demo/run.ts`, which `npm run demo` and the browser both call, with chapter and beat hooks. The web package imports it through one bridge module, `web/src/run/shared.ts`; Vite dedupes the Stellar SDK and TypeScript maps it to the web package's copy, so the web package still builds on its own. `web/src/run/` holds the browser parts as data and logic: the committed wasm fetched and checked against `wasm/SHA256SUMS`, failure reasons, the result summary, a pure state machine and the engine; `web/src/hooks/useStoryRun.ts` gives React the state and the Run and Cancel actions, and `web/src/run/console.ts` runs the same engine from the devtools console for the human gate. The content fixes are data and copy (`web/src/data/figures.ts`, `web/src/data/reference-run.ts`, `web/src/landing/content.ts`, `web/src/run/copy.ts`). No markup and no styling: Step 1.5 writes the run panel and the follow-up edits to the done UI tasks (spec section 8.6).
**Tech Stack:** Node >=22.12 (root) and >=22.22.2 (web), @stellar/stellar-sdk 17.4.0 in both packages, TypeScript 5.9.3, vitest 4.1.12 (web data tests in the node environment; React tests opt into jsdom per file), Vite 8.4.5 (`resolve.dedupe`, `?raw` imports, `public/`), React 19.3.1, @testing-library/react 16.3.3. No new dependency.
**Source spec:** docs/superpowers/specs/2026-12-21-afterhours-design.md

**Written:** 2026-12-22 by the architect's second frontend scope amendment (spec section 8.6), with the guide's addenda A1 to A3. Before it was committed, Tasks 1 to 12 were replayed from this text on a fresh worktree of `main`: every failing step failed, every gate passed, every task changed only its declared files, and the full root and web suites then passed.
**Review mode:** checkpoint tasks: none. Every task except Task 13 is autonomous.
**Human-gated tasks (`human_gate: true` in the manifest):** Task 13, the first real run in a browser. It deploys contracts and signs testnet transactions, so the user runs it in their own browser; the gate is the offline check of the committed record.
**Where gates run:** Windows, repo root, PowerShell or Git Bash. No gate touches the network: the tests run the real story on the root package's fake RPC (`test/support/fake-rpc.ts`) and model desk (`test/support/model-desk.ts`).
**CORS (probed 2026-12-22 from origins `https://dotman-bei.github.io` and `http://localhost:5173`):** Friendbot answers `access-control-allow-origin: *` on GET (200 and 400) and on its OPTIONS preflight (allowing `x-client-name`, `x-client-version`); the Soroban RPC echoes the origin on POST and answers the preflight for `content-type`, `x-client-name` and `x-client-version` with `*`. Neither is blocked, so the browser calls both directly. Should either stop sending these headers, the run fails with the `network` or `friendbot` reason and the panel shows the recorded reference run (spec section 8.6).
**Cut rule (spec section 2):** the run is droppable, and nothing outside this plan and Step 1.5's run tasks depends on it. Cutting it removes Tasks 5 to 13 of this plan and the Step 1.5 run tasks from the manifest, with every edge into them; no surviving task lists one of them in `depends_on`. Task 4 (content fixes A1 and A3) stays: it depends on no run task. Tasks 1 to 3 change root code without changing what `npm run demo` prints or checks, so once landed they can stay too. If Task 11 or Task 12 has already landed, revert its commit, since both announce the run.
**Testing note:** vitest runs without globals, so the React test calls `afterEach(cleanup)`. Web tests that run SDK code stay in vitest's node environment, because the SDK's XDR checks reject jsdom's `Uint8Array`.

---

### Task 1: Root: browser-safe chain and demo modules

**Files:**
- Modify: `src/chain/deploy.ts`
- Modify: `src/demo/stack.ts`
- Modify: `src/demo/evidence.ts`
- Create: `src/demo/files.ts`
- Modify: `src/demo/main.ts`
- Modify: `src/demo/smoke.ts`
- Modify: `src/demo/circle.ts`
- Modify: `src/demo/verify-evidence.ts`
- Modify: `src/demo/verify-smoke.ts`
- Modify: `src/demo/verify-circle.ts`
- Test: `test/demo/smoke.test.ts`
- Test: `test/demo/evidence.test.ts`
- Test: `test/demo/browser-safe.test.ts`

**Depends on:** client:6, demo:3, demo:4, demo:8, optionals:6
**Effort:** medium
**Provides:** `bytesToHex(bytes: Uint8Array): string; hexToBytes(hex: string): Uint8Array; wasmHashHex(wasm: Uint8Array): string; randomSalt(): Uint8Array; interface WasmSums { desk; navFeed }; parseWasmSums(text: string, where?: string): WasmSums; src/demo/files.ts (Node only): readWasm(dir?): WasmFiles, readWasmSums(dir?): WasmSums, writeEvidence(run, transcript, jsonPath?, transcriptPath?); every other module under src/chain, src/desk and src/demo is browser-safe (test/demo/browser-safe.test.ts)`
**Requires:** `deployContract(server: RpcLike, networkPassphrase: string, signer: Keypair, wasmHash: string, constructorArgs: xdr.ScVal[], salt?: Uint8Array): Promise<{ contractId: string; outcome: TxOutcome }>`, `deployStack(ctx, roles, assets, wasm): Promise<Stack>; readWasmSums(dir?): { desk: string; navFeed: string }; createAssets, seedBalances, fundRoles, newRoles`, `interface ReferenceRun (schema afterhours.reference-run/v1, deployments/testnet.json); checkEvidence(value: unknown, transcript: string, sums): string[]; npm run demo -- --record; npm run evidence:verify`, `npm run deploy:smoke (writes docs/evidence/deploy-smoke.json); npm run deploy:smoke:verify prints DEPLOY SMOKE OK: DeskParams round-trip`, `npm run demo:circle -- --record (reads AFTERHOURS_CIRCLE_LP_SECRET); npm run evidence:circle:verify prints EVIDENCE OK (circle)`

Upstream interfaces this task uses (provided by the tasks it depends on):

```text
deployContract(server: RpcLike, networkPassphrase: string, signer: Keypair, wasmHash: string, constructorArgs: xdr.ScVal[], salt?: Uint8Array): Promise<{ contractId: string; outcome: TxOutcome }>
deployStack(ctx, roles, assets, wasm): Promise<Stack>; readWasmSums(dir?): { desk: string; navFeed: string }; createAssets, seedBalances, fundRoles, newRoles
interface ReferenceRun (schema afterhours.reference-run/v1, deployments/testnet.json); checkEvidence(value: unknown, transcript: string, sums): string[]; npm run demo -- --record; npm run evidence:verify
npm run deploy:smoke (writes docs/evidence/deploy-smoke.json); npm run deploy:smoke:verify prints DEPLOY SMOKE OK: DeskParams round-trip
npm run demo:circle -- --record (reads AFTERHOURS_CIRCLE_LP_SECRET); npm run evidence:circle:verify prints EVIDENCE OK (circle)
```

Why (spec section 8.6): the browser run must run the same story as `npm run demo`, so the browser imports these modules instead of a copy. Today three things stop a browser bundle: `src/chain/deploy.ts` uses `node:crypto` and `Buffer`, and `src/demo/stack.ts` and `src/demo/evidence.ts` import `node:fs` and `node:path` for `readWasm`, `readWasmSums` and `writeEvidence`. `@stellar/stellar-sdk` 17.4.0 exports `hash(data: Uint8Array | string): Uint8Array` (SHA-256, the same digest `createHash("sha256")` gives) and takes `Uint8Array` for `wasmHash` and `salt`; Node 22 and every browser have `globalThis.crypto.getRandomValues`. The three file functions move unchanged into `src/demo/files.ts`, which only the Node entry points import. Nothing `npm run demo` prints or checks changes.

- [ ] **Step 1: Create `test/demo/browser-safe.test.ts`**

```ts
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
```

- [ ] **Step 2: Run it and watch it fail**

Run: `npx vitest run test/demo/browser-safe.test.ts`
Where: Windows, repo root (PowerShell or Git Bash)
Expected: FAIL: vitest cannot load `src/demo/files.ts`, which Step 6 creates

- [ ] **Step 3: Replace `src/chain/deploy.ts`**

```ts
import { Address, type Asset, hash, type Keypair, Operation, xdr } from "@stellar/stellar-sdk";
import { type RpcLike, submitSoroban, type TxOutcome } from "./rpc.js";

/**
 * Browser-safe (spec section 8.6): this module runs under Node (`npm run demo`) and in the browser run,
 * so it hashes with the SDK's SHA-256 and draws salts from the Web Crypto API that both provide, never
 * Node's own crypto module or byte buffers.
 */

/** Lower-case hex of some bytes. */
export function bytesToHex(bytes: Uint8Array): string {
  return Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join("");
}

/** The bytes of an even-length hex string; anything else is an error. */
export function hexToBytes(hex: string): Uint8Array {
  if (!/^(?:[0-9a-fA-F]{2})*$/.test(hex)) throw new Error(`not a hex byte string: ${JSON.stringify(hex)}`);
  const bytes = new Uint8Array(hex.length / 2);
  for (let i = 0; i < bytes.length; i += 1) bytes[i] = Number.parseInt(hex.slice(2 * i, 2 * i + 2), 16);
  return bytes;
}

/** SHA-256 of a wasm file, hex: the hash the network stores the code under. */
export function wasmHashHex(wasm: Uint8Array): string {
  return bytesToHex(hash(wasm));
}

/** 32 random bytes from the Web Crypto API (`globalThis.crypto`, in Node 22 and every browser). */
export function randomSalt(): Uint8Array {
  return globalThis.crypto.getRandomValues(new Uint8Array(32));
}

/** The ledger key of uploaded contract code. */
export function contractCodeKey(hashHex: string): xdr.LedgerKey {
  return xdr.LedgerKey.contractCode(new xdr.LedgerKeyContractCode({ hash: new xdr.Hash(hexToBytes(hashHex)) }));
}

/** The ledger key of a contract's instance entry (present while the contract exists). */
export function contractInstanceKey(contractId: string): xdr.LedgerKey {
  return xdr.LedgerKey.contractData(
    new xdr.LedgerKeyContractData({
      contract: new Address(contractId).toScAddress(),
      key: xdr.ScVal.scvLedgerKeyContractInstance(),
      durability: xdr.ContractDataDurability.persistent,
    }),
  );
}

export async function ledgerEntryExists(server: Pick<RpcLike, "getLedgerEntries">, key: xdr.LedgerKey): Promise<boolean> {
  return (await server.getLedgerEntries(key)).entries.length > 0;
}

export async function contractExists(server: Pick<RpcLike, "getLedgerEntries">, contractId: string): Promise<boolean> {
  return ledgerEntryExists(server, contractInstanceKey(contractId));
}

/** Uploads `wasm` unless its code is already on the ledger (a testnet reset may have wiped it). */
export async function ensureWasm(
  server: RpcLike,
  networkPassphrase: string,
  signer: Keypair,
  wasm: Uint8Array,
): Promise<{ hash: string; uploaded: boolean; outcome?: TxOutcome }> {
  const hashHex = wasmHashHex(wasm);
  if (await ledgerEntryExists(server, contractCodeKey(hashHex))) return { hash: hashHex, uploaded: false };
  const outcome = await submitSoroban(server, networkPassphrase, signer, Operation.uploadContractWasm({ wasm }), "upload wasm");
  return { hash: hashHex, uploaded: true, outcome };
}

/** Deploys an instance of uploaded code, running its constructor with `constructorArgs`. */
export async function deployContract(
  server: RpcLike,
  networkPassphrase: string,
  signer: Keypair,
  wasmHash: string,
  constructorArgs: xdr.ScVal[],
  salt: Uint8Array = randomSalt(),
): Promise<{ contractId: string; outcome: TxOutcome }> {
  const operation = Operation.createCustomContract({
    address: new Address(signer.publicKey()),
    wasmHash: hexToBytes(wasmHash),
    constructorArgs,
    salt,
  });
  const outcome = await submitSoroban(server, networkPassphrase, signer, operation, "deploy contract");
  if (outcome.returnValue === undefined) throw new Error(`deploy ${outcome.hash} returned no contract address`);
  return { contractId: Address.fromScVal(outcome.returnValue).toString(), outcome };
}

/** Deploys the Stellar Asset Contract for a classic asset unless it already exists. */
export async function deployAssetContract(
  server: RpcLike,
  networkPassphrase: string,
  signer: Keypair,
  asset: Asset,
): Promise<{ contractId: string; outcome?: TxOutcome }> {
  const contractId = asset.contractId(networkPassphrase);
  if (await contractExists(server, contractId)) return { contractId };
  const operation = Operation.createStellarAssetContract({ asset });
  const outcome = await submitSoroban(server, networkPassphrase, signer, operation, `deploy SAC for ${asset.getCode()}`);
  return { contractId, outcome };
}
```

- [ ] **Step 4: Edit `src/demo/stack.ts` (drop its file reads; keep the parsing, which the browser needs)**

Replace:

```ts
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { Asset, Keypair } from "@stellar/stellar-sdk";
```

With:

```ts
import { Asset, Keypair } from "@stellar/stellar-sdk";
```

Replace:

```ts
/** The committed release wasm. */
export function readWasm(dir = "wasm"): WasmFiles {
  return {
    desk: readFileSync(join(dir, "afterhours_desk.wasm")),
    navFeed: readFileSync(join(dir, "afterhours_nav_feed.wasm")),
  };
}

/** The hashes `wasm/SHA256SUMS` records for the two release builds. */
export function readWasmSums(dir = "wasm"): { desk: string; navFeed: string } {
  const sums = new Map<string, string>();
  for (const line of readFileSync(join(dir, "SHA256SUMS"), "utf8").split("\n")) {
    const match = /^([0-9a-f]{64}) [ *]?(\S+)$/.exec(line.trim());
    if (match?.[1] !== undefined && match[2] !== undefined) sums.set(match[2], match[1]);
  }
  const desk = sums.get("afterhours_desk.wasm");
  const navFeed = sums.get("afterhours_nav_feed.wasm");
  if (desk === undefined || navFeed === undefined) throw new Error(`${join(dir, "SHA256SUMS")} lacks a desk or nav-feed hash`);
  return { desk, navFeed };
}
```

With:

```ts
/** The hashes of the two release builds, as `wasm/SHA256SUMS` records them. */
export interface WasmSums {
  desk: string;
  navFeed: string;
}

/** Reads the desk and nav-feed hashes from the text of a `SHA256SUMS` file; `where` names it in the error. */
export function parseWasmSums(text: string, where = "wasm/SHA256SUMS"): WasmSums {
  const sums = new Map<string, string>();
  for (const line of text.split("\n")) {
    const match = /^([0-9a-f]{64}) [ *]?(\S+)$/.exec(line.trim());
    if (match?.[1] !== undefined && match[2] !== undefined) sums.set(match[2], match[1]);
  }
  const desk = sums.get("afterhours_desk.wasm");
  const navFeed = sums.get("afterhours_nav_feed.wasm");
  if (desk === undefined || navFeed === undefined) throw new Error(`${where} lacks a desk or nav-feed hash`);
  return { desk, navFeed };
}
```

- [ ] **Step 5: Edit `src/demo/evidence.ts` (`writeEvidence` moves to `files.ts`)**

Replace:

```ts
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";
import { StrKey } from "@stellar/stellar-sdk";
```

With:

```ts
import { StrKey } from "@stellar/stellar-sdk";
```

Replace:

```ts
  return `EVIDENCE OK: ${new Set(run.beats.map((beat) => beat.txHash)).size} transactions, SellerNotAuthorized asserted`;
}

export function writeEvidence(run: ReferenceRun, transcript: string, jsonPath = RUN_JSON, transcriptPath = RUN_TRANSCRIPT): void {
  for (const path of [jsonPath, transcriptPath]) mkdirSync(dirname(path), { recursive: true });
  writeFileSync(jsonPath, `${JSON.stringify(run, null, 2)}\n`);
  writeFileSync(transcriptPath, transcript);
}
```

With:

```ts
  return `EVIDENCE OK: ${new Set(run.beats.map((beat) => beat.txHash)).size} transactions, SellerNotAuthorized asserted`;
}
```

- [ ] **Step 6: Create `src/demo/files.ts`**

```ts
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
```

- [ ] **Step 7: Edit `src/demo/main.ts` (import the file functions from `files.ts`)**

Replace:

```ts
import { buildReferenceRun, checkEvidence, evidenceOkLine, MOCK_BANNER, RUN_JSON, RUN_TRANSCRIPT, renderTranscript, writeEvidence } from "./evidence.js";
```

With:

```ts
import { buildReferenceRun, checkEvidence, evidenceOkLine, MOCK_BANNER, RUN_JSON, RUN_TRANSCRIPT, renderTranscript } from "./evidence.js";
import { readWasm, readWasmSums, writeEvidence } from "./files.js";
```

Replace:

```ts
import { createAssets, deployStack, fundRoles, newRoles, readWasm, readWasmSums, seedBalances } from "./stack.js";
```

With:

```ts
import { createAssets, deployStack, fundRoles, newRoles, seedBalances } from "./stack.js";
```

- [ ] **Step 8: Edit `src/demo/smoke.ts`**

Replace:

```ts
import { createAssets, deployStack, fundRoles, newRoles, readWasm, readWasmSums, UNIT } from "./stack.js";
```

With:

```ts
import { readWasm, readWasmSums } from "./files.js";
import { createAssets, deployStack, fundRoles, newRoles, UNIT } from "./stack.js";
```

- [ ] **Step 9: Edit `src/demo/circle.ts`**

Replace:

```ts
import { deployStack, FUND_CODE, fundRoles, type MockAssets, readWasm, readWasmSums, UNIT } from "./stack.js";
```

With:

```ts
import { readWasm, readWasmSums } from "./files.js";
import { deployStack, FUND_CODE, fundRoles, type MockAssets, UNIT } from "./stack.js";
```

- [ ] **Step 10: Edit `src/demo/verify-evidence.ts`**

Replace:

```ts
import { readWasmSums } from "./stack.js";
```

With:

```ts
import { readWasmSums } from "./files.js";
```

- [ ] **Step 11: Edit `src/demo/verify-smoke.ts`**

Replace:

```ts
import { readWasmSums } from "./stack.js";
```

With:

```ts
import { readWasmSums } from "./files.js";
```

- [ ] **Step 12: Edit `src/demo/verify-circle.ts`**

Replace:

```ts
import { readWasmSums } from "./stack.js";
```

With:

```ts
import { readWasmSums } from "./files.js";
```

- [ ] **Step 13: Edit `test/demo/smoke.test.ts`**

Replace:

```ts
import { readWasmSums } from "../../src/demo/stack.js";
```

With:

```ts
import { readWasmSums } from "../../src/demo/files.js";
```

- [ ] **Step 14: Edit `test/demo/evidence.test.ts`**

Replace:

```ts
import { buildReferenceRun, checkEvidence, evidenceOkLine, type ReferenceRun, renderTranscript, writeEvidence } from "../../src/demo/evidence.js";
```

With:

```ts
import { buildReferenceRun, checkEvidence, evidenceOkLine, type ReferenceRun, renderTranscript } from "../../src/demo/evidence.js";
import { writeEvidence } from "../../src/demo/files.js";
```

- [ ] **Step 15: Run the gate (the whole root suite: every module these edits touch is covered, and the typecheck test compiles the Node entry points)**

Run: `npx vitest run`
Where: Windows, repo root (PowerShell or Git Bash)
Expected: Test Files  20 passed (20)

- [ ] **Step 16: Commit (orchestrator-performed; no agent runs this)**

The orchestrator re-runs the gate, scope-checks the worktree against `Files:`, and commits exactly those paths with this message.
Message: `refactor(demo): browser-safe chain and demo modules, file access in src/demo/files.ts`

---

### Task 2: Root: one demo sequence for npm run demo and the browser

**Files:**
- Modify: `src/demo/context.ts`
- Modify: `src/demo/story.ts`
- Create: `src/demo/run.ts`
- Modify: `src/demo/main.ts`
- Test: `test/support/demo-network.ts`
- Test: `test/demo/run.test.ts`

**Depends on:** Task 1, demo:6, demo:7
**Effort:** high
**Provides:** `interface DemoContext { server; fetchFn; config; log; beats; onChapter?(step: number, title: string); onBeat?(beat: Beat) }; demoContext(config: ChainConfig, log: (line: string) => void, fetchFn: FetchLike): DemoContext; chapter(ctx: DemoContext, step: number, title: string): void; interface DemoSteps { newRoles; fundRoles; createAssets; seedBalances; deployStack; storyDesk }; LIVE_STEPS: DemoSteps; interface DemoRun { roles; assets; stack; story }; runDemo(ctx: DemoContext, wasm: WasmFiles, steps?: DemoSteps): Promise<DemoRun>; interface RunEvidence { reference; transcript; problems }; evidenceOf(ctx: DemoContext, run: DemoRun, lines: readonly string[], sums: WasmSums, recordedAt?: string): RunEvidence; test/support/demo-network.ts: scriptDemoNetwork(fake: FakeRpc, roles: Roles, passphrase: string): void; FAKE_WASM; FAKE_FEED; FAKE_DESK`
**Requires:** `bytesToHex(bytes: Uint8Array): string; hexToBytes(hex: string): Uint8Array; wasmHashHex(wasm: Uint8Array): string; randomSalt(): Uint8Array; interface WasmSums { desk; navFeed }; parseWasmSums(text: string, where?: string): WasmSums; src/demo/files.ts (Node only): readWasm(dir?): WasmFiles, readWasmSums(dir?): WasmSums, writeEvidence(run, transcript, jsonPath?, transcriptPath?); every other module under src/chain, src/desk and src/demo is browser-safe (test/demo/browser-safe.test.ts)`, `interface StoryDesk; runStory(ctx: DemoContext, desk: StoryDesk): Promise<StoryResult>`, `class LiveDesk implements StoryDesk`

Upstream interfaces this task uses (provided by the tasks it depends on):

```text
bytesToHex(bytes: Uint8Array): string; hexToBytes(hex: string): Uint8Array; wasmHashHex(wasm: Uint8Array): string; randomSalt(): Uint8Array; interface WasmSums { desk; navFeed }; parseWasmSums(text: string, where?: string): WasmSums; src/demo/files.ts (Node only): readWasm(dir?): WasmFiles, readWasmSums(dir?): WasmSums, writeEvidence(run, transcript, jsonPath?, transcriptPath?); every other module under src/chain, src/desk and src/demo is browser-safe (test/demo/browser-safe.test.ts)
interface StoryDesk; runStory(ctx: DemoContext, desk: StoryDesk): Promise<StoryResult>
class LiveDesk implements StoryDesk
```

Why (spec section 8.6): `src/demo/main.ts` holds the run's sequence today (setup, deploy, then `runStory`), so a browser could only copy it. This task moves the sequence into the browser-safe `runDemo` and the evidence check into `evidenceOf`; `main.ts` calls both, so `npm run demo` and the browser run the same steps and the same checks. `chapter()` prints each step's heading exactly as before and also tells an optional `onChapter` observer; `record()` also tells an optional `onBeat`. The browser's step list listens to both; `npm run demo` sets neither, so its output does not change. `DemoSteps` lets a test replace the network-facing steps: `test/support/demo-network.ts` scripts the fake RPC so the real setup and deploy steps succeed, and the model desk plays the story.

The fake RPC (`test/support/fake-rpc.ts`) answers simulations and transaction results from two queues, in call order. `runDemo` simulates 10 times before the story (the two SAC deployments, the two wasm uploads, the feed deployment, `set_nav`, the desk deployment, the `params()` and `config()` reads, `set_authorized`) and polls 11 transactions (the issuer flags, the two SACs, the two seeding payments, then the six deploy transactions), which is what `scriptDemoNetwork` queues.

- [ ] **Step 1: Create `test/support/demo-network.ts`**

```ts
import { Asset, StrKey, xdr } from "@stellar/stellar-sdk";
import { addressVal, symbolVal, u32Val } from "../../src/chain/values.js";
import { DEMO_PARAMS, encodeDeskParams } from "../../src/desk/params.js";
import { DOLLAR_CODE, FUND_CODE, type Roles } from "../../src/demo/stack.js";
import type { FakeRpc } from "./fake-rpc.js";

/** The feed and desk contract IDs the scripted deployment returns. */
export const FAKE_FEED = StrKey.encodeContract(new Uint8Array(32).fill(4));
export const FAKE_DESK = StrKey.encodeContract(new Uint8Array(32).fill(5));
/** Two tiny stand-ins for the release wasm; a test computes their sums with `wasmHashHex`. */
export const FAKE_WASM = { desk: new Uint8Array([0, 97, 115, 109, 1]), navFeed: new Uint8Array([0, 97, 115, 109, 2]) };

const struct = (fields: Array<[string, xdr.ScVal]>): xdr.ScVal =>
  xdr.ScVal.scvMap(fields.map(([key, val]) => new xdr.ScMapEntry({ key: symbolVal(key), val })));

/**
 * Queues the fake's answers so `runDemo`'s real setup and deploy steps succeed for `roles`: ten
 * simulations (two SAC deployments, two wasm uploads, the feed, `set_nav`, the desk, the `params()`
 * and `config()` read-backs, `set_authorized`) and eleven transaction results (five setup
 * transactions, then the six deploy transactions, two of which return the new contract's address).
 */
export function scriptDemoNetwork(fake: FakeRpc, roles: Roles, passphrase: string): void {
  const fundSac = new Asset(FUND_CODE, roles.issuer.publicKey()).contractId(passphrase);
  const dollarSac = new Asset(DOLLAR_CODE, roles.dollarIssuer.publicKey()).contractId(passphrase);
  const config = struct([
    ["admin", addressVal(roles.operator.publicKey())],
    ["dollar", addressVal(dollarSac)],
    ["fund", addressVal(fundSac)],
    ["nav_decimals", u32Val(7)],
    ["nav_feed", addressVal(FAKE_FEED)],
    ["params", encodeDeskParams(DEMO_PARAMS)],
    ["redemption_agent", addressVal(roles.issuer.publicKey())],
  ]);
  const none = { retval: xdr.ScVal.scvVoid() };
  fake.simulations.push(
    none,
    none,
    none,
    none,
    { retval: addressVal(FAKE_FEED) },
    none,
    { retval: addressVal(FAKE_DESK) },
    { retval: encodeDeskParams(DEMO_PARAMS) },
    { retval: config },
    none,
  );
  fake.results.push({}, {}, {}, {}, {}, {}, {}, { returnValue: addressVal(FAKE_FEED) }, {}, { returnValue: addressVal(FAKE_DESK) }, {});
}
```

- [ ] **Step 2: Create `test/demo/run.test.ts`**

```ts
import { rpc } from "@stellar/stellar-sdk";
import { describe, expect, it } from "vitest";
import { loadConfig } from "../../src/chain/config.js";
import { wasmHashHex } from "../../src/chain/deploy.js";
import type { FetchLike } from "../../src/chain/friendbot.js";
import { type Beat, type DemoContext, demoContext } from "../../src/demo/context.js";
import { MOCK_BANNER } from "../../src/demo/evidence.js";
import { type DemoSteps, evidenceOf, LIVE_STEPS, runDemo } from "../../src/demo/run.js";
import { newRoles } from "../../src/demo/stack.js";
import { FAKE_DESK, FAKE_FEED, FAKE_WASM, scriptDemoNetwork } from "../support/demo-network.js";
import { FakeRpc } from "../support/fake-rpc.js";
import { ModelDesk } from "../support/model-desk.js";

const SUMS = { desk: wasmHashHex(FAKE_WASM.desk), navFeed: wasmHashHex(FAKE_WASM.navFeed) };
const fetchOk: FetchLike = async () => ({ ok: true, status: 200, text: async () => "" });

/** A context on the scripted fake network that collects the printed lines, the chapters and the beats. */
function fakeRun(storyDesk: () => ModelDesk = () => new ModelDesk()) {
  const fake = new FakeRpc();
  const roles = newRoles();
  const config = loadConfig({});
  scriptDemoNetwork(fake, roles, config.networkPassphrase);
  const lines: string[] = [];
  const chapters: Array<[number, string]> = [];
  const observed: Beat[] = [];
  const ctx: DemoContext = {
    server: fake,
    fetchFn: fetchOk,
    config,
    log: (line) => lines.push(line),
    beats: [],
    onChapter: (step, title) => chapters.push([step, title]),
    onBeat: (beat) => observed.push(beat),
  };
  const steps: DemoSteps = { ...LIVE_STEPS, newRoles: () => roles, storyDesk };
  return { ctx, lines, chapters, observed, steps };
}

describe("runDemo", () => {
  it("runs setup, deploy and the story's nine chapters, in order, telling the observers", async () => {
    const { ctx, chapters, observed, steps } = fakeRun();
    const run = await runDemo(ctx, FAKE_WASM, steps);
    expect(chapters).toEqual([
      [1, "Setup (mocks)"],
      [2, "Deploy from the committed wasm"],
      [3, "The LP funds the desk"],
      [4, "Holder A exits, any day, any hour"],
      [5, "The issuer freezes holder B after B signed an exit"],
      [6, "Everyone else is unaffected"],
      [7, "Simulated next business day (labelled)"],
      [8, "The desk refills through the issuer's own redemption rail"],
      [9, "Settlement (simulated next business day)"],
      [10, "The LP's result"],
    ]);
    expect(observed).toEqual(ctx.beats);
    expect(observed.map((beat) => beat.id)).toEqual([
      "issuer-flags",
      "fund-sac",
      "dollar-sac",
      "holders-funded",
      "dollars-funded",
      "upload-nav-feed",
      "upload-desk",
      "deploy-nav-feed",
      "nav-initial",
      "deploy-desk",
      "authorize-desk",
      "lp-deposit",
      "exit-a",
      "freeze-b",
      "exit-b-refused",
      "exit-c",
      "nav-next-day",
      "redeem-inventory",
      "settle",
      "lp-withdraw",
    ]);
    expect(run.stack.deskId).toBe(FAKE_DESK);
    expect(run.stack.feedId).toBe(FAKE_FEED);
    expect(run.stack.wasmHashes).toEqual(SUMS);
    expect(BigInt(run.story.lpResult.profit) > 0n).toBe(true);
  });

  it("prints what npm run demo has always printed: the banner, then each step's heading", async () => {
    const { ctx, lines, steps } = fakeRun();
    await runDemo(ctx, FAKE_WASM, steps);
    expect(lines[0]).toBe(`AFTERHOURS: ${MOCK_BANNER}`);
    expect(lines[1]).toBe("\n1. Setup (mocks)");
    expect(lines).toContain("\n2. Deploy from the committed wasm");
    expect(lines).toContain("\n10. The LP's result");
  });

  it("stops at the story's own checks, as npm run demo does", async () => {
    const { ctx, steps } = fakeRun(() => new ModelDesk({ ignoreFreeze: true }));
    await expect(runDemo(ctx, FAKE_WASM, steps)).rejects.toThrow("cleared after the freeze");
  });
});

describe("evidenceOf", () => {
  it("passes a finished run through the gate npm run demo -- --record applies", async () => {
    const { ctx, lines, steps } = fakeRun();
    const run = await runDemo(ctx, FAKE_WASM, steps);
    const evidence = evidenceOf(ctx, run, lines, SUMS, "2026-12-22T12:00:00.000Z");
    expect(evidence.problems).toEqual([]);
    expect(evidence.reference.recordedAt).toBe("2026-12-22T12:00:00.000Z");
    expect(evidence.reference.beats).toHaveLength(20);
    expect(evidence.transcript).toContain("\n1. Setup (mocks)");
  });

  it("reports wasm that differs from the sums", async () => {
    const { ctx, lines, steps } = fakeRun();
    const run = await runDemo(ctx, FAKE_WASM, steps);
    expect(evidenceOf(ctx, run, lines, { ...SUMS, desk: "0".repeat(64) }).problems).toContain("wasm hashes differ from wasm/SHA256SUMS");
  });
});

describe("demoContext", () => {
  it("talks to the configured RPC and reads no environment", () => {
    const ctx = demoContext(loadConfig({}), () => undefined, fetchOk);
    expect(ctx.server).toBeInstanceOf(rpc.Server);
    expect(ctx.config.rpcUrl).toBe("https://soroban-testnet.stellar.org");
    expect(ctx.beats).toEqual([]);
  });
});
```

- [ ] **Step 3: Run it and watch it fail**

Run: `npx vitest run test/demo/run.test.ts`
Where: Windows, repo root (PowerShell or Git Bash)
Expected: FAIL: vitest cannot load `src/demo/run.ts`, which Step 6 creates

- [ ] **Step 4: Replace `src/demo/context.ts`**

```ts
import { type Keypair, rpc } from "@stellar/stellar-sdk";
import { type ChainConfig, loadConfig } from "../chain/config.js";
import type { DecodedContractError } from "../chain/contract-errors.js";
import { explorerLink } from "../chain/format.js";
import type { FetchLike } from "../chain/friendbot.js";
import type { RpcLike, TxOutcome } from "../chain/rpc.js";
import type { DeskErrorName } from "../desk/errors.js";

/** One recorded step of a run: a transaction the network applied. */
export interface Beat {
  id: string;
  label: string;
  status: "SUCCESS" | "FAILED";
  txHash: string;
  ledger: number;
  closedAt: string;
  contractError?: { code: number; name: DeskErrorName | "unknown"; source: DecodedContractError["source"] };
}

export interface DemoContext {
  server: RpcLike;
  fetchFn: FetchLike;
  config: ChainConfig;
  log: (line: string) => void;
  beats: Beat[];
  /** Told when a step of the story starts. The browser run's step list listens; `npm run demo` does not set it. */
  onChapter?: (step: number, title: string) => void;
  /** Told after each beat is recorded. */
  onBeat?: (beat: Beat) => void;
}

/** A context on `config`'s endpoints. Browser-safe: it reads no environment variable. */
export function demoContext(config: ChainConfig, log: (line: string) => void, fetchFn: FetchLike): DemoContext {
  return { server: new rpc.Server(config.rpcUrl), fetchFn, config, log, beats: [] };
}

/** A context on the configured testnet endpoints, logging to the console. Node: `loadConfig()` reads the environment. */
export function liveContext(log: (line: string) => void = console.log): DemoContext {
  return demoContext(loadConfig(), log, fetch);
}

/** Starts step `step` of the story: prints its heading as `npm run demo` always has, then tells `onChapter`. */
export function chapter(ctx: DemoContext, step: number, title: string): void {
  ctx.log(`\n${step}. ${title}`);
  ctx.onChapter?.(step, title);
}

/** Records a transaction as a beat, prints its label, hash and explorer link, then tells `onBeat`. */
export function record(ctx: DemoContext, id: string, label: string, outcome: TxOutcome, contractError?: Beat["contractError"]): Beat {
  const beat: Beat = {
    id,
    label,
    status: outcome.status,
    txHash: outcome.hash,
    ledger: outcome.ledger,
    closedAt: outcome.closedAt,
    ...(contractError === undefined ? {} : { contractError }),
  };
  ctx.beats.push(beat);
  ctx.log(`${outcome.status === "SUCCESS" ? "  ok    " : "  FAILED"} ${label}`);
  ctx.log(`         ${explorerLink("tx", outcome.hash)}`);
  ctx.onBeat?.(beat);
  return beat;
}

/** The public keys of a set of keypairs, by name. */
export function publicKeys<K extends string>(keys: Record<K, Keypair>): Record<K, string> {
  const entries = Object.entries(keys) as Array<[K, Keypair]>;
  return Object.fromEntries(entries.map(([name, keypair]) => [name, keypair.publicKey()])) as Record<K, string>;
}
```

- [ ] **Step 5: Edit `src/demo/story.ts` (each chapter heading goes through `chapter()`; the printed text is unchanged)**

Replace:

```ts
import { type DemoContext, record } from "./context.js";
```

With:

```ts
import { chapter, type DemoContext, record } from "./context.js";
```

Replace:

```ts
  ctx.log("\n3. The LP funds the desk");
```

With:

```ts
  chapter(ctx, 3, "The LP funds the desk");
```

Replace:

```ts
  ctx.log("\n4. Holder A exits, any day, any hour");
```

With:

```ts
  chapter(ctx, 4, "Holder A exits, any day, any hour");
```

Replace:

```ts
  ctx.log("\n5. The issuer freezes holder B after B signed an exit");
```

With:

```ts
  chapter(ctx, 5, "The issuer freezes holder B after B signed an exit");
```

Replace:

```ts
  ctx.log("\n6. Everyone else is unaffected");
```

With:

```ts
  chapter(ctx, 6, "Everyone else is unaffected");
```

Replace:

```ts
  ctx.log("\n7. Simulated next business day (labelled)");
```

With:

```ts
  chapter(ctx, 7, "Simulated next business day (labelled)");
```

Replace:

```ts
  ctx.log("\n8. The desk refills through the issuer's own redemption rail");
```

With:

```ts
  chapter(ctx, 8, "The desk refills through the issuer's own redemption rail");
```

Replace:

```ts
  ctx.log("\n9. Settlement (simulated next business day)");
```

With:

```ts
  chapter(ctx, 9, "Settlement (simulated next business day)");
```

Replace:

```ts
  ctx.log("\n10. The LP's result");
```

With:

```ts
  chapter(ctx, 10, "The LP's result");
```

- [ ] **Step 6: Create `src/demo/run.ts`**

```ts
import type { Keypair } from "@stellar/stellar-sdk";
import { DeskReader } from "../desk/client.js";
import { chapter, type DemoContext } from "./context.js";
import { buildReferenceRun, checkEvidence, MOCK_BANNER, type ReferenceRun, renderTranscript } from "./evidence.js";
import { LiveDesk } from "./live-desk.js";
import {
  createAssets,
  deployStack,
  fundRoles,
  type MockAssets,
  newRoles,
  type RoleName,
  type Roles,
  type Stack,
  seedBalances,
  type WasmFiles,
  type WasmSums,
} from "./stack.js";
import { runStory, type StoryDesk, type StoryResult } from "./story.js";

/**
 * The demo's one sequence: steps 1 to 10 of the story (spec section 7.4). `npm run demo` (`main.ts`) and
 * the browser run (`web/src/run/engine.ts`, spec section 8.6) both call `runDemo` and `evidenceOf`, so
 * they run the same story and apply the same checks. Browser-safe.
 */

/** The network-facing steps `runDemo` takes, so a test can run it on a fake network. `LIVE_STEPS` are the real ones. */
export interface DemoSteps {
  newRoles: () => Roles;
  fundRoles: (ctx: DemoContext, keys: Partial<Record<RoleName, Keypair>>) => Promise<void>;
  createAssets: (ctx: DemoContext, roles: Pick<Roles, "issuer" | "dollarIssuer">) => Promise<MockAssets>;
  seedBalances: (ctx: DemoContext, roles: Roles, assets: MockAssets) => Promise<void>;
  deployStack: (ctx: DemoContext, roles: Pick<Roles, "operator" | "issuer">, assets: MockAssets, wasm: WasmFiles) => Promise<Stack>;
  storyDesk: (ctx: DemoContext, roles: Roles, assets: MockAssets, stack: Stack) => StoryDesk;
}

export const LIVE_STEPS: DemoSteps = {
  newRoles,
  fundRoles,
  createAssets,
  seedBalances,
  deployStack: (ctx, roles, assets, wasm) => deployStack(ctx, roles, assets, wasm),
  storyDesk: (ctx, roles, assets, stack) =>
    new LiveDesk(ctx, roles, assets, stack, new DeskReader(ctx.server, ctx.config.networkPassphrase, stack.deskId)),
};

/** A finished run: the throwaway roles, the mock assets, the deployed stack and the story's result. */
export interface DemoRun {
  roles: Roles;
  assets: MockAssets;
  stack: Stack;
  story: StoryResult;
}

/**
 * Prints the mocks banner, then runs setup (step 1), the deployment from the committed wasm (step 2) and
 * the story (steps 3 to 10). Throws at the first failed step or failed check.
 */
export async function runDemo(ctx: DemoContext, wasm: WasmFiles, steps: DemoSteps = LIVE_STEPS): Promise<DemoRun> {
  ctx.log(`AFTERHOURS: ${MOCK_BANNER}`);
  chapter(ctx, 1, "Setup (mocks)");
  const roles = steps.newRoles();
  await steps.fundRoles(ctx, roles);
  const assets = await steps.createAssets(ctx, roles);
  await steps.seedBalances(ctx, roles, assets);

  chapter(ctx, 2, "Deploy from the committed wasm");
  const stack = await steps.deployStack(ctx, roles, assets, wasm);
  const story = await runStory(ctx, steps.storyDesk(ctx, roles, assets, stack));
  return { roles, assets, stack, story };
}

/** A run in its recorded form, its transcript, and every problem the evidence gate finds (empty when it passes). */
export interface RunEvidence {
  reference: ReferenceRun;
  transcript: string;
  problems: string[];
}

/**
 * The check `npm run demo -- --record` applies before writing anything, and the browser run before it
 * shows a success: the recorded run must pass `checkEvidence` against `sums` (the hashes in
 * `wasm/SHA256SUMS`). `lines` is everything the run printed.
 */
export function evidenceOf(ctx: DemoContext, run: DemoRun, lines: readonly string[], sums: WasmSums, recordedAt?: string): RunEvidence {
  const reference = buildReferenceRun(ctx, run.roles, run.assets, run.stack, run.story, recordedAt);
  const transcript = renderTranscript(reference, lines);
  return { reference, transcript, problems: checkEvidence(reference, transcript, sums) };
}
```

- [ ] **Step 7: Replace `src/demo/main.ts` (the same output, now through `runDemo` and `evidenceOf`)**

```ts
import { pathToFileURL } from "node:url";
import { explorerLink } from "../chain/format.js";
import { liveContext } from "./context.js";
import { evidenceOkLine, RUN_JSON, RUN_TRANSCRIPT } from "./evidence.js";
import { readWasm, readWasmSums, writeEvidence } from "./files.js";
import { evidenceOf, runDemo } from "./run.js";

/** `npm run demo`: the whole story on testnet. `--record` also writes the evidence files after checking them. */
export async function main(argv: readonly string[]): Promise<void> {
  const recording = argv.includes("--record");
  const lines: string[] = [];
  const ctx = liveContext((line) => {
    lines.push(line);
    console.log(line);
  });
  const run = await runDemo(ctx, readWasm());
  const { stack, assets } = run;

  ctx.log("\n11. Summary");
  for (const [name, id] of Object.entries({ desk: stack.deskId, navFeed: stack.feedId, fundSac: assets.fundSac, dollarSac: assets.dollarSac })) {
    ctx.log(`  ${name.padEnd(9)} ${id}  ${explorerLink("contract", id)}`);
  }
  ctx.log(`  ${ctx.beats.length} transactions; every link is above.`);
  ctx.log("  Issuer redemption window: next business day. Afterhours: 1 ledger.");

  if (!recording) {
    ctx.log("\nNot recorded. Run `npm run demo -- --record` to write the evidence files.");
    return;
  }
  const { reference, transcript, problems } = evidenceOf(ctx, run, lines, readWasmSums());
  if (problems.length > 0) {
    for (const problem of problems) console.error(`EVIDENCE FAIL: ${problem}`);
    throw new Error("the run did not pass the evidence gate; nothing was written");
  }
  writeEvidence(reference, transcript);
  console.log(`wrote ${RUN_JSON} and ${RUN_TRANSCRIPT}`);
  console.log(evidenceOkLine(reference));
}

if (process.argv[1] !== undefined && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main(process.argv.slice(2)).catch((error: unknown) => {
    console.error(error);
    process.exitCode = 1;
  });
}
```

- [ ] **Step 8: Run the gate (the whole root suite: the story, stack and evidence tests still hold the printed output and the beats)**

Run: `npx vitest run`
Where: Windows, repo root (PowerShell or Git Bash)
Expected: Test Files  21 passed (21)

- [ ] **Step 9: Commit (orchestrator-performed; no agent runs this)**

The orchestrator re-runs the gate, scope-checks the worktree against `Files:`, and commits exactly those paths with this message.
Message: `feat(demo): one demo sequence, runDemo and evidenceOf, for npm run demo and the browser`

---

### Task 3: Root: the browser run's record and its verifier

**Files:**
- Create: `src/demo/browser-run.ts`
- Create: `src/demo/verify-browser-run.ts`
- Modify: `package.json`
- Test: `test/demo/browser-run.test.ts`

**Depends on:** Task 1, Task 2
**Effort:** medium
**Provides:** `BROWSER_RUN_SCHEMA = "afterhours.browser-run/v1"; BROWSER_RUN_JSON = "docs/evidence/browser-run-testnet.json"; BROWSER_RUN_FILE = "browser-run-testnet.json"; interface BrowserRun { schema; runner: { page; userAgent }; run: ReferenceRun; transcript }; browserRun(run: ReferenceRun, transcript: string, page: string, userAgent: string): BrowserRun; checkBrowserRun(value: unknown, sums: WasmSums): string[]; browserRunOkLine(record: BrowserRun): string; npm run evidence:browser:verify prints EVIDENCE OK (browser)`
**Requires:** `bytesToHex(bytes: Uint8Array): string; hexToBytes(hex: string): Uint8Array; wasmHashHex(wasm: Uint8Array): string; randomSalt(): Uint8Array; interface WasmSums { desk; navFeed }; parseWasmSums(text: string, where?: string): WasmSums; src/demo/files.ts (Node only): readWasm(dir?): WasmFiles, readWasmSums(dir?): WasmSums, writeEvidence(run, transcript, jsonPath?, transcriptPath?); every other module under src/chain, src/desk and src/demo is browser-safe (test/demo/browser-safe.test.ts)`, `interface DemoContext { server; fetchFn; config; log; beats; onChapter?(step: number, title: string); onBeat?(beat: Beat) }; demoContext(config: ChainConfig, log: (line: string) => void, fetchFn: FetchLike): DemoContext; chapter(ctx: DemoContext, step: number, title: string): void; interface DemoSteps { newRoles; fundRoles; createAssets; seedBalances; deployStack; storyDesk }; LIVE_STEPS: DemoSteps; interface DemoRun { roles; assets; stack; story }; runDemo(ctx: DemoContext, wasm: WasmFiles, steps?: DemoSteps): Promise<DemoRun>; interface RunEvidence { reference; transcript; problems }; evidenceOf(ctx: DemoContext, run: DemoRun, lines: readonly string[], sums: WasmSums, recordedAt?: string): RunEvidence; test/support/demo-network.ts: scriptDemoNetwork(fake: FakeRpc, roles: Roles, passphrase: string): void; FAKE_WASM; FAKE_FEED; FAKE_DESK`

Upstream interfaces this task uses (provided by the tasks it depends on):

```text
bytesToHex(bytes: Uint8Array): string; hexToBytes(hex: string): Uint8Array; wasmHashHex(wasm: Uint8Array): string; randomSalt(): Uint8Array; interface WasmSums { desk; navFeed }; parseWasmSums(text: string, where?: string): WasmSums; src/demo/files.ts (Node only): readWasm(dir?): WasmFiles, readWasmSums(dir?): WasmSums, writeEvidence(run, transcript, jsonPath?, transcriptPath?); every other module under src/chain, src/desk and src/demo is browser-safe (test/demo/browser-safe.test.ts)
interface DemoContext { server; fetchFn; config; log; beats; onChapter?(step: number, title: string); onBeat?(beat: Beat) }; demoContext(config: ChainConfig, log: (line: string) => void, fetchFn: FetchLike): DemoContext; chapter(ctx: DemoContext, step: number, title: string): void; interface DemoSteps { newRoles; fundRoles; createAssets; seedBalances; deployStack; storyDesk }; LIVE_STEPS: DemoSteps; interface DemoRun { roles; assets; stack; story }; runDemo(ctx: DemoContext, wasm: WasmFiles, steps?: DemoSteps): Promise<DemoRun>; interface RunEvidence { reference; transcript; problems }; evidenceOf(ctx: DemoContext, run: DemoRun, lines: readonly string[], sums: WasmSums, recordedAt?: string): RunEvidence; test/support/demo-network.ts: scriptDemoNetwork(fake: FakeRpc, roles: Roles, passphrase: string): void; FAKE_WASM; FAKE_FEED; FAKE_DESK
```

Why (spec section 8.6): the human gate (Task 13) commits the first real browser run, and its gate must check it offline like every other recorded run. A browser run's record (`afterhours.browser-run/v1`) wraps exactly what `npm run demo -- --record` writes, the reference run (`afterhours.reference-run/v1`) and its transcript, with the page it ran on and the browser's user agent. `checkBrowserRun` applies `checkEvidence` to it unchanged, and refuses a record whose user agent is Node, jsdom or a headless browser, because the gate's point is a run a person made in a browser. The record holds public keys only: `buildReferenceRun` writes `publicKeys(roles)`, never a secret.

- [ ] **Step 1: Create `test/demo/browser-run.test.ts`**

```ts
import { describe, expect, it } from "vitest";
import { loadConfig } from "../../src/chain/config.js";
import { wasmHashHex } from "../../src/chain/deploy.js";
import { BROWSER_RUN_FILE, BROWSER_RUN_JSON, BROWSER_RUN_SCHEMA, type BrowserRun, browserRun, browserRunOkLine, checkBrowserRun } from "../../src/demo/browser-run.js";
import type { DemoContext } from "../../src/demo/context.js";
import { evidenceOf, LIVE_STEPS, runDemo } from "../../src/demo/run.js";
import { newRoles } from "../../src/demo/stack.js";
import { FAKE_WASM, scriptDemoNetwork } from "../support/demo-network.js";
import { FakeRpc } from "../support/fake-rpc.js";
import { ModelDesk } from "../support/model-desk.js";

const SUMS = { desk: wasmHashHex(FAKE_WASM.desk), navFeed: wasmHashHex(FAKE_WASM.navFeed) };
const PAGE = "http://localhost:5173/app/";
const CHROME = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36";

/** A browser run record of the whole story on the scripted fake network, and the roles' secrets. */
async function recorded(): Promise<{ record: BrowserRun; secrets: string[] }> {
  const fake = new FakeRpc();
  const roles = newRoles();
  const config = loadConfig({});
  scriptDemoNetwork(fake, roles, config.networkPassphrase);
  const lines: string[] = [];
  const ctx: DemoContext = { server: fake, fetchFn: async () => ({ ok: true, status: 200, text: async () => "" }), config, log: (line) => lines.push(line), beats: [] };
  const run = await runDemo(ctx, FAKE_WASM, { ...LIVE_STEPS, newRoles: () => roles, storyDesk: () => new ModelDesk() });
  const { reference, transcript } = evidenceOf(ctx, run, lines, SUMS);
  return { record: browserRun(reference, transcript, PAGE, CHROME), secrets: Object.values(roles).map((keypair) => keypair.secret()) };
}

describe("browserRun", () => {
  it("wraps the recorded run and its transcript with the page and browser it ran in", async () => {
    const { record } = await recorded();
    expect(record.schema).toBe(BROWSER_RUN_SCHEMA);
    expect(record.runner).toEqual({ page: PAGE, userAgent: CHROME });
    expect(record.run.schema).toBe("afterhours.reference-run/v1");
    expect(record.transcript).toContain("# Afterhours reference run (testnet)");
  });

  it("holds public keys only", async () => {
    const { record, secrets } = await recorded();
    const text = JSON.stringify(record);
    for (const secret of secrets) expect(text.includes(secret)).toBe(false);
  });
});

describe("checkBrowserRun", () => {
  it("passes a run that passes the reference-run evidence gate", async () => {
    const { record } = await recorded();
    expect(checkBrowserRun(record, SUMS)).toEqual([]);
    expect(browserRunOkLine(record)).toBe("EVIDENCE OK (browser): 20 transactions, SellerNotAuthorized asserted");
  });

  it("refuses a record that did not come from a person's browser", async () => {
    const { record } = await recorded();
    const from = (page: string, userAgent: string): BrowserRun => ({ ...record, runner: { page, userAgent } });
    expect(checkBrowserRun(from("file:///C:/app/index.html", CHROME), SUMS)[0]).toContain("runner.page");
    expect(checkBrowserRun(from(`${PAGE}#run`, CHROME), SUMS)[0]).toContain("runner.page");
    expect(checkBrowserRun(from(PAGE, "Node.js/22"), SUMS)[0]).toContain("runner.userAgent");
    expect(checkBrowserRun(from(PAGE, "Mozilla/5.0 (win32) AppleWebKit/537.36 (KHTML, like Gecko) jsdom/31.3.0"), SUMS)[0]).toContain("runner.userAgent");
    expect(checkBrowserRun(from(PAGE, CHROME.replace("Chrome/", "HeadlessChrome/")), SUMS)[0]).toContain("runner.userAgent");
  });

  it("refuses a run that fails the evidence gate", async () => {
    const { record } = await recorded();
    const beats = record.run.beats.map((beat) => (beat.id === "exit-b-refused" ? { ...beat, status: "SUCCESS" as const } : beat));
    expect(checkBrowserRun({ ...record, run: { ...record.run, beats } }, SUMS)).toContain("beat exit-b-refused must be FAILED with the desk's SellerNotAuthorized (code 4)");
    expect(checkBrowserRun(record, { ...SUMS, navFeed: "0".repeat(64) })).toContain("wasm hashes differ from wasm/SHA256SUMS");
    expect(checkBrowserRun({ ...record, schema: "afterhours.reference-run/v1" }, SUMS)[0]).toBe("schema is afterhours.reference-run/v1");
    expect(checkBrowserRun({ ...record, transcript: undefined }, SUMS)).toContain("transcript is missing");
    expect(checkBrowserRun(null, SUMS)).toEqual(["record is not an object"]);
  });

  it("names the committed file and the file the panel offers", () => {
    expect(BROWSER_RUN_JSON).toBe("docs/evidence/browser-run-testnet.json");
    expect(BROWSER_RUN_FILE).toBe("browser-run-testnet.json");
  });
});
```

- [ ] **Step 2: Run it and watch it fail**

Run: `npx vitest run test/demo/browser-run.test.ts`
Where: Windows, repo root (PowerShell or Git Bash)
Expected: FAIL: vitest cannot load `src/demo/browser-run.ts`, which Step 3 creates

- [ ] **Step 3: Create `src/demo/browser-run.ts`**

```ts
import { checkEvidence, type ReferenceRun } from "./evidence.js";
import type { WasmSums } from "./stack.js";

/**
 * A run of the story made in a browser (spec section 8.6): the same recorded run and transcript that
 * `npm run demo -- --record` writes, plus the page it ran on and the browser's user agent. The run panel
 * offers it as a download once a run has passed the evidence gate; the frontend-run human gate commits
 * the first real one. Browser-safe.
 */

export const BROWSER_RUN_SCHEMA = "afterhours.browser-run/v1";
/** Where the first real browser run is committed. */
export const BROWSER_RUN_JSON = "docs/evidence/browser-run-testnet.json";
/** The file name the run panel offers the record under. */
export const BROWSER_RUN_FILE = "browser-run-testnet.json";

export interface BrowserRun {
  schema: typeof BROWSER_RUN_SCHEMA;
  /** The page the run started from (origin and path, no query or fragment) and the browser's user agent. */
  runner: { page: string; userAgent: string };
  run: ReferenceRun;
  transcript: string;
}

export function browserRun(run: ReferenceRun, transcript: string, page: string, userAgent: string): BrowserRun {
  return { schema: BROWSER_RUN_SCHEMA, runner: { page, userAgent }, run, transcript };
}

const PAGE = /^https?:\/\/[^/?#\s]+\/[^?#\s]*$/;
/** User agents that are not a person's browser: Node, jsdom and headless Chromium. */
const NOT_A_BROWSER = /\b(Node\.js|jsdom|HeadlessChrome)\b/i;

/** Every problem with a browser run record; empty when it passes. The run inside must pass the reference-run evidence gate. */
export function checkBrowserRun(value: unknown, sums: WasmSums): string[] {
  if (typeof value !== "object" || value === null) return ["record is not an object"];
  const record = value as Partial<BrowserRun>;
  const problems: string[] = [];
  if (record.schema !== BROWSER_RUN_SCHEMA) problems.push(`schema is ${String(record.schema)}`);
  const page = record.runner?.page;
  if (typeof page !== "string" || !PAGE.test(page)) problems.push(`runner.page is not a web page URL without query or fragment: ${String(page)}`);
  const userAgent = record.runner?.userAgent;
  if (typeof userAgent !== "string" || userAgent.trim() === "" || NOT_A_BROWSER.test(userAgent)) {
    problems.push(`runner.userAgent does not name a person's browser: ${String(userAgent)}`);
  }
  if (typeof record.transcript !== "string") return [...problems, "transcript is missing"];
  return [...problems, ...checkEvidence(record.run, record.transcript, sums)];
}

export function browserRunOkLine(record: BrowserRun): string {
  return `EVIDENCE OK (browser): ${new Set(record.run.beats.map((beat) => beat.txHash)).size} transactions, SellerNotAuthorized asserted`;
}
```

- [ ] **Step 4: Create `src/demo/verify-browser-run.ts`**

```ts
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
```

- [ ] **Step 5: Edit `package.json` (one script; no dependency changes)**

Replace:

```json
    "evidence:circle:verify": "tsx src/demo/verify-circle.ts"
```

With:

```json
    "evidence:circle:verify": "tsx src/demo/verify-circle.ts",
    "evidence:browser:verify": "tsx src/demo/verify-browser-run.ts"
```

- [ ] **Step 6: Run the gate**

Run: `npx vitest run test/demo/browser-run.test.ts test/demo/browser-safe.test.ts test/typecheck.test.ts`
Where: Windows, repo root (PowerShell or Git Bash)
Expected: Test Files  3 passed (3)

- [ ] **Step 7: Commit (orchestrator-performed; no agent runs this)**

The orchestrator re-runs the gate, scope-checks the worktree against `Files:`, and commits exactly those paths with this message.
Message: `feat(demo): browser run record and its offline verifier, npm run evidence:browser:verify`

---

### Task 4: Web: content fixes A1 and A3: two-decimal LP figures, the Reference run's ledger range and chapter numbers

**Files:**
- Create: `web/src/data/figures.ts`
- Modify: `web/src/data/reference-run.ts`
- Modify: `web/src/landing/content.ts`
- Test: `web/test/data/figures.test.ts`
- Test: `web/test/data/reference-run.test.ts`
- Test: `web/test/landing/content.test.ts`
- Test: `web/test/support/provenance.ts`

**Depends on:** frontend-data:7, frontend-landing:4
**Effort:** medium
**Provides:** `headlineAmount(base: bigint): string; exactAmount(base: bigint): string; interface AmountFigure { value; unit; exact }; amountFigure(base: bigint, unit: string): AmountFigure; interface LpFigures; lpFigures(lp: LpResult, unit?: string): LpFigures; ReferenceRun.firstLedger and ReferenceRun.lastLedger (first and last transaction ledgers); Chapter.number and CHAPTERS[].number (1 to 9); SETUP_LABEL = "Before the story"; landing Figure.detail (the exact amounts behind the LP profit headline)`
**Requires:** `class JsonReader(what) { get; has; text; num; bool; amount; list; error }; parseBeats(raw: unknown, reader: JsonReader): Beat[]; Snapshot.beats: Beat[]; Snapshot.lpResult: LpResult; referenceRun(snapshot: Snapshot): ReferenceRun; bundledReferenceRun(): ReferenceRun | undefined; CHAPTERS; SETUP_BEATS`, `landingContent(proof: Proof, base?: string): LandingContent; bundledLandingContent(base?: string): LandingContent | undefined; MOCKS_LINE; amount(base: bigint): string; span(seconds: number): string; REPO_URL; repoFile(path: string): string; repoTag(tag: string): string`

Upstream interfaces this task uses (provided by the tasks it depends on):

```text
class JsonReader(what) { get; has; text; num; bool; amount; list; error }; parseBeats(raw: unknown, reader: JsonReader): Beat[]; Snapshot.beats: Beat[]; Snapshot.lpResult: LpResult; referenceRun(snapshot: Snapshot): ReferenceRun; bundledReferenceRun(): ReferenceRun | undefined; CHAPTERS; SETUP_BEATS
landingContent(proof: Proof, base?: string): LandingContent; bundledLandingContent(base?: string): LandingContent | undefined; MOCKS_LINE; amount(base: bigint): string; span(seconds: number): string; REPO_URL; repoFile(path: string): string; repoTag(tag: string): string
```

Why (spec sections 8.2 and 8.3, guide addenda A1 and A3; this task stays if the run is cut): the committed run's LP profit is `143999999` base units, which the landing proof and the Reference run panel print as `14.3999999` (and the withdrawal as `25,014.3999999`). A1: an amount recorded with more than two decimals shows two as its headline (`14.40`), and the exact recorded amount follows as small detail text; whole amounts such as the exit's `9,990` and counts such as the 19 transactions do not change, and the LP share value stays exact, because it is a price and two decimals would read `1.00 → 1.00`. A3: the panel's headline range used `deployedLedger` to `finalLedger` (6374192 to 6374202), while its rows start at the first setup transaction (6374184); `firstLedger` and `lastLedger` come from the transactions themselves. The setup group is "Before the story", unnumbered, and the nine chapters are numbered 1 to 9 as the spec and the landing count them; `step` keeps the number `npm run demo` prints. This task changes data only: the Reference run panel (frontend-ui:17) and the landing's proof tiles (frontend-ui:15) render the new fields in Step 1.5 (spec section 8.6, "Step 1.5 follow-ups"). Until then they keep their current output, which their tests pin.

- [ ] **Step 1: Create `web/test/data/figures.test.ts`**

```ts
import { describe, expect, it } from "vitest";
import { amountFigure, exactAmount, headlineAmount, lpFigures } from "../../src/data/figures";
import { bundledSnapshot } from "../../src/data/snapshot";

describe("headlineAmount", () => {
  it("rounds an amount with more than two decimals to two, half up, grouped", () => {
    expect(headlineAmount(143_999_999n)).toBe("14.40");
    expect(headlineAmount(250_143_999_999n)).toBe("25,014.40");
    expect(headlineAmount(49_999n)).toBe("0.00");
    expect(headlineAmount(50_000n)).toBe("0.01");
    expect(headlineAmount(-143_999_999n)).toBe("-14.40");
  });

  it("leaves an amount with two decimals or fewer as recorded", () => {
    expect(headlineAmount(99_900_000_000n)).toBe("9,990");
    expect(headlineAmount(250_000_000_000n)).toBe("25,000");
    expect(headlineAmount(123_400_000n)).toBe("12.34");
  });
});

describe("amountFigure", () => {
  it("adds the exact recorded amount as detail text only when the headline is rounded", () => {
    expect(exactAmount(143_999_999n)).toBe("14.3999999");
    expect(amountFigure(143_999_999n, "TESTUSD")).toEqual({ value: "14.40", unit: "TESTUSD", exact: "exactly 14.3999999 TESTUSD" });
    expect(amountFigure(99_900_000_000n, "TESTUSD")).toEqual({ value: "9,990", unit: "TESTUSD", exact: undefined });
  });
});

describe("lpFigures", () => {
  it("rounds the LP's profit and withdrawal with their exact amounts, and keeps the deposit and share value as recorded", () => {
    const figures = lpFigures({ deposited: 250_000_000_000n, withdrawn: 250_143_999_999n, profit: 143_999_999n, shareValueBefore: 10_000_000n, shareValueAfter: 10_005_760n });
    expect(figures.profit).toEqual({ value: "14.40", unit: "TESTUSD", exact: "exactly 14.3999999 TESTUSD" });
    expect(figures.withdrawn).toEqual({ value: "25,014.40", unit: "TESTUSD", exact: "exactly 25,014.3999999 TESTUSD" });
    expect(figures.deposited).toEqual({ value: "25,000", unit: "TESTUSD", exact: undefined });
    expect(figures.shareValue).toEqual({ before: "1", after: "1.000576", unit: "TESTUSD" });
  });

  it("reads the committed run's figures from the record", () => {
    const snapshot = bundledSnapshot();
    expect(snapshot).toBeDefined();
    if (snapshot === undefined) return;
    const { profit } = lpFigures(snapshot.lpResult);
    expect(profit.value).toBe(headlineAmount(snapshot.lpResult.profit));
    expect(profit.value).toMatch(/^\d[\d,]*(\.\d{1,2})?$/);
    if (profit.exact !== undefined) expect(profit.exact).toBe(`exactly ${exactAmount(snapshot.lpResult.profit)} TESTUSD`);
  });
});
```

- [ ] **Step 2: Run it and watch it fail**

Run: `npm --prefix web run test -- test/data/figures.test.ts`
Where: Windows, repo root (PowerShell or Git Bash)
Expected: FAIL: vitest cannot load `src/data/figures.ts`, which Step 3 creates

- [ ] **Step 3: Create `web/src/data/figures.ts`**

```ts
import { formatUnits } from "../ui/format";
import type { LpResult } from "./types";

/**
 * Dollar figures on the page (spec section 8.3): an amount recorded with more than two decimals
 * shows two, rounded, as its headline, and the exact recorded amount follows as small detail text.
 * `14.3999999` reads `14.40`, exactly `14.3999999 TESTUSD`; `9,990` and `25,000` stay as they are.
 * Amounts are 7-decimal base units.
 */

/** The amount exactly as recorded, every decimal kept and trailing zeros dropped: `14.3999999`, `25,000`. */
export function exactAmount(base: bigint): string {
  const text = formatUnits(base, 7);
  return text.includes(".") ? text.replace(/0+$/, "").replace(/\.$/, "") : text;
}

/** The headline: at most two decimals, rounded half up and grouped. `143999999n` is `14.40`, `99900000000n` is `9,990`. */
export function headlineAmount(base: bigint): string {
  if (base % 100_000n === 0n) return exactAmount(base);
  const cent = 100_000n;
  const negative = base < 0n;
  const abs = negative ? -base : base;
  const rounded = ((abs + cent / 2n) / cent) * cent;
  return formatUnits(negative ? -rounded : rounded, 2);
}

export interface AmountFigure {
  /** The headline. */
  value: string;
  unit: string;
  /** The small detail text, `exactly 14.3999999 TESTUSD`, when the headline is rounded; otherwise `undefined`. */
  exact: string | undefined;
}

export function amountFigure(base: bigint, unit: string): AmountFigure {
  const value = headlineAmount(base);
  const exact = exactAmount(base);
  return { value, unit, exact: value === exact ? undefined : `exactly ${exact} ${unit}` };
}

export interface LpFigures {
  deposited: AmountFigure;
  withdrawn: AmountFigure;
  profit: AmountFigure;
  /** A price per LP share, kept exact: two decimals would read 1.00 → 1.00 and hide the accrual. */
  shareValue: { before: string; after: string; unit: string };
}

/** The LP's result as the Reference run panel and the run panel show it. */
export function lpFigures(lp: LpResult, unit = "TESTUSD"): LpFigures {
  return {
    deposited: amountFigure(lp.deposited, unit),
    withdrawn: amountFigure(lp.withdrawn, unit),
    profit: amountFigure(lp.profit, unit),
    shareValue: { before: exactAmount(lp.shareValueBefore), after: exactAmount(lp.shareValueAfter), unit },
  };
}
```

- [ ] **Step 4: Replace `web/src/data/reference-run.ts` (adds `number`, `SETUP_LABEL`, `firstLedger` and `lastLedger`; nothing else changes)**

```ts
import { bundledSnapshot } from "./snapshot";
import type { Beat, LpResult, Snapshot } from "./types";

export type ChapterId = "deploy" | "lp-deposit" | "exit" | "freeze" | "unaffected" | "next-day" | "refill" | "settlement" | "lp-result";

/**
 * The story's nine chapters (spec section 7.4, steps 2 to 10) with the headings `npm run demo` prints
 * (`src/demo/main.ts`, `src/demo/story.ts`) and the beat ids each one records. The upload beats appear
 * only when a wasm was not on the ledger yet. `step` is the number `npm run demo` prints; `number` is
 * the chapter's number on the page, 1 to 9, as the spec and the landing count them (spec section 8.3).
 */
export const CHAPTERS: ReadonlyArray<{ step: number; number: number; id: ChapterId; title: string; beats: readonly string[] }> = [
  { step: 2, number: 1, id: "deploy", title: "Deploy from the committed wasm", beats: ["upload-nav-feed", "upload-desk", "deploy-nav-feed", "nav-initial", "deploy-desk", "authorize-desk"] },
  { step: 3, number: 2, id: "lp-deposit", title: "The LP funds the desk", beats: ["lp-deposit"] },
  { step: 4, number: 3, id: "exit", title: "Holder A exits, any day, any hour", beats: ["exit-a"] },
  { step: 5, number: 4, id: "freeze", title: "The issuer freezes holder B after B signed an exit", beats: ["freeze-b", "exit-b-refused"] },
  { step: 6, number: 5, id: "unaffected", title: "Everyone else is unaffected", beats: ["exit-c"] },
  { step: 7, number: 6, id: "next-day", title: "Simulated next business day (labelled)", beats: ["nav-next-day"] },
  { step: 8, number: 7, id: "refill", title: "The desk refills through the issuer's own redemption rail", beats: ["redeem-inventory"] },
  { step: 9, number: 8, id: "settlement", title: "Settlement (simulated next business day)", beats: ["settle"] },
  { step: 10, number: 9, id: "lp-result", title: "The LP's result", beats: ["lp-withdraw"] },
];

/** Step 1, "Setup (mocks)": funding the roles and creating the mock assets. Listed apart from the nine chapters. */
export const SETUP_BEATS: readonly string[] = ["issuer-flags", "fund-sac", "dollar-sac", "holders-funded", "dollars-funded"];

/** The page's heading for the setup transactions: unnumbered, before chapter 1 (spec section 8.3). */
export const SETUP_LABEL = "Before the story";

export interface Chapter {
  step: number;
  /** 1 to 9: the chapter's number on the page. */
  number: number;
  id: ChapterId;
  title: string;
  /** The chapter's transactions in the order they were recorded. */
  beats: Beat[];
}

/** The Reference run panel's data: always the recorded run, never live. */
export interface ReferenceRun {
  recordedAt: string;
  deployedLedger: number;
  finalLedger: number;
  /** The ledgers of the run's first and last transactions, setup included: the panel's headline range. */
  firstLedger: number;
  lastLedger: number;
  setup: Beat[];
  chapters: Chapter[];
  /** Every recorded transaction, setup included. */
  transactions: number;
  lpResult: LpResult;
}

/** Groups the snapshot's beats into setup and the nine chapters; an unknown beat or an empty chapter is an error. */
export function referenceRun(snapshot: Snapshot): ReferenceRun {
  for (const beat of snapshot.beats) {
    if (!SETUP_BEATS.includes(beat.id) && !CHAPTERS.some((chapter) => chapter.beats.includes(beat.id))) {
      throw new Error(`reference run: beat ${beat.id} belongs to no chapter`);
    }
  }
  const chapters = CHAPTERS.map((chapter): Chapter => {
    const beats = snapshot.beats.filter((beat) => chapter.beats.includes(beat.id));
    if (beats.length === 0) throw new Error(`reference run: chapter ${chapter.step} (${chapter.title}) has no transactions`);
    return { step: chapter.step, number: chapter.number, id: chapter.id, title: chapter.title, beats };
  });
  const ledgers = snapshot.beats.map((beat) => beat.ledger);
  return {
    recordedAt: snapshot.recordedAt,
    deployedLedger: snapshot.deployedLedger,
    finalLedger: snapshot.finalLedger,
    firstLedger: Math.min(...ledgers),
    lastLedger: Math.max(...ledgers),
    setup: snapshot.beats.filter((beat) => SETUP_BEATS.includes(beat.id)),
    chapters,
    transactions: snapshot.beats.length,
    lpResult: snapshot.lpResult,
  };
}

/** The bundled reference run as the panel's data, or `undefined` before the first recorded run exists. */
export function bundledReferenceRun(): ReferenceRun | undefined {
  const snapshot = bundledSnapshot();
  return snapshot === undefined ? undefined : referenceRun(snapshot);
}
```

- [ ] **Step 5: Edit `web/test/data/reference-run.test.ts`**

Replace:

```ts
import { bundledReferenceRun, CHAPTERS, referenceRun } from "../../src/data/reference-run";
```

With:

```ts
import { bundledReferenceRun, CHAPTERS, referenceRun, SETUP_LABEL } from "../../src/data/reference-run";
```

Replace:

```ts
    expect(run).toMatchObject({ recordedAt: "2026-12-27T09:42:00.000Z", deployedLedger: 1009, finalLedger: 1019 });
  });
```

With:

```ts
    expect(run).toMatchObject({ recordedAt: "2026-12-27T09:42:00.000Z", deployedLedger: 1009, finalLedger: 1019 });
  });

  it("spans the ledgers of its first and last transactions, setup included, not the deployment", () => {
    expect(run).toMatchObject({ firstLedger: 1000, lastLedger: 1019 });
    expect(run.firstLedger).toBe(Math.min(...run.setup.map((beat) => beat.ledger)));
  });

  it("numbers the nine chapters 1 to 9, after the unnumbered setup", () => {
    expect(run.chapters.map((chapter) => chapter.number)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9]);
    expect(CHAPTERS.map((chapter) => chapter.step - chapter.number)).toEqual(Array(9).fill(1));
    expect(SETUP_LABEL).toBe("Before the story");
  });
```

Replace:

```ts
    expect(refused?.contractError?.name).toBe("SellerNotAuthorized");
  });
```

With:

```ts
    expect(refused?.contractError?.name).toBe("SellerNotAuthorized");
    const ledgers = [...committed.setup, ...committed.chapters.flatMap((chapter) => chapter.beats)].map((beat) => beat.ledger);
    expect([committed.firstLedger, committed.lastLedger]).toEqual([Math.min(...ledgers), Math.max(...ledgers)]);
    expect(committed.firstLedger).toBeLessThan(committed.deployedLedger);
  });
```

- [ ] **Step 6: Edit `web/src/landing/content.ts` (the LP profit figure: two-decimal headline, exact amounts as its detail)**

Replace:

```ts
import { explorerUrl, formatDuration, formatUnits, formatUtc } from "../ui/format";
```

With:

```ts
import { amountFigure, exactAmount } from "../data/figures";
import { explorerUrl, formatDuration, formatUnits, formatUtc } from "../ui/format";
```

Replace:

```ts
export interface Figure {
  label: string;
  value: string;
  unit: string;
  note: string;
  link: Link;
}
```

With:

```ts
export interface Figure {
  label: string;
  value: string;
  unit: string;
  note: string;
  /** Small detail text under the figure: the exact recorded amounts behind a rounded headline (spec section 8.2). */
  detail?: string;
  link: Link;
}
```

Replace:

```ts
  const recorded = formatUtc(proof.recordedAt);
```

With:

```ts
  const recorded = formatUtc(proof.recordedAt);
  const profit = amountFigure(lp.profit, "TESTUSD");
  const withdrawn = amountFigure(lp.withdrawn, "TESTUSD");
```

Replace:

```ts
          label: "LP profit",
          value: amount(lp.profit),
          unit: "TESTUSD",
          note: `The LP deposited ${amount(lp.deposited)} TESTUSD and, after the issuer settled, withdrew ${amount(lp.withdrawn)} TESTUSD: the exit fees plus one simulated day of NAV accrual. LP share value ${amount(lp.shareValueBefore)} → ${amount(lp.shareValueAfter)} TESTUSD.`,
```

With:

```ts
          label: "LP profit",
          value: profit.value,
          unit: "TESTUSD",
          note: `The LP deposited ${amount(lp.deposited)} TESTUSD and, after the issuer settled, withdrew ${withdrawn.value} TESTUSD: the exit fees plus one simulated day of NAV accrual. LP share value ${amount(lp.shareValueBefore)} → ${amount(lp.shareValueAfter)} TESTUSD.`,
          ...(profit.exact === undefined && withdrawn.exact === undefined
            ? {}
            : { detail: `Exact amounts: profit ${exactAmount(lp.profit)} TESTUSD, withdrawn ${exactAmount(lp.withdrawn)} TESTUSD.` }),
```

- [ ] **Step 7: Edit `web/test/support/provenance.ts` (the rounded headlines are read from the evidence too)**

Replace:

```ts
import { amount, span } from "../../src/landing/content";
```

With:

```ts
import { headlineAmount } from "../../src/data/figures";
import { amount, span } from "../../src/landing/content";
```

Replace:

```ts
    amount(lp.deposited), amount(lp.withdrawn), amount(lp.profit), amount(lp.shareValueBefore), amount(lp.shareValueAfter),
```

With:

```ts
    amount(lp.deposited), amount(lp.withdrawn), amount(lp.profit), amount(lp.shareValueBefore), amount(lp.shareValueAfter),
    headlineAmount(lp.withdrawn), headlineAmount(lp.profit),
```

- [ ] **Step 8: Edit `web/test/landing/content.test.ts`**

Replace:

```ts
    expect(profit).toMatchObject({ value: "34.5678901", unit: "TESTUSD" });
```

With:

```ts
    expect(profit).toMatchObject({ value: "34.57", unit: "TESTUSD", detail: "Exact amounts: profit 34.5678901 TESTUSD, withdrawn 30,034.5678901 TESTUSD." });
    expect(profit?.note).toContain("withdrew 30,034.57 TESTUSD");
    expect(exit?.detail).toBeUndefined();
```

- [ ] **Step 9: Run the gate (with the Reference run panel's and the landing's own tests, which must still pass on the unchanged UI)**

Run: `npm --prefix web run test -- test/data/figures.test.ts test/data/reference-run.test.ts test/landing/content.test.ts test/ui/reference-panel.test.tsx test/landing/landing.test.tsx test/typecheck.test.ts`
Where: Windows, repo root (PowerShell or Git Bash)
Expected: Test Files  6 passed (6)

- [ ] **Step 10: Commit (orchestrator-performed; no agent runs this)**

The orchestrator re-runs the gate, scope-checks the worktree against `Files:`, and commits exactly those paths with this message.
Message: `fix(web-data): two-decimal LP figures with exact detail, transaction ledger range, chapters numbered 1 to 9`

---

### Task 5: Web: one story, one SDK: the bridge to the root package

**Files:**
- Modify: `web/vite.config.ts`
- Modify: `web/vitest.config.ts`
- Modify: `web/tsconfig.json`
- Create: `web/src/run/shared.ts`
- Test: `web/test/support/fake-run.ts`
- Test: `web/test/run/shared.test.ts`

**Depends on:** Task 1, Task 2, Task 3, frontend-data:1, frontend-data:7
**Effort:** medium
**Provides:** `web/src/run/shared.ts re-exports the root package's runDemo, evidenceOf, LIVE_STEPS, demoContext, loadConfig, browserRun, checkBrowserRun, BROWSER_RUN_FILE, parseWasmSums, wasmHashHex, SubmitFailed, SimulationFailed, TxFailed and their types, on one @stellar/stellar-sdk (resolve.dedupe in vite.config.ts and vitest.config.ts, paths in tsconfig.json); web/test/support/fake-run.ts: fakeNetwork(desk?), fakeRecord(), FAKE_SUMS, FAKE_WASM, fetchOk, CHROME, FakeRpc, ModelDesk`
**Requires:** `bytesToHex(bytes: Uint8Array): string; hexToBytes(hex: string): Uint8Array; wasmHashHex(wasm: Uint8Array): string; randomSalt(): Uint8Array; interface WasmSums { desk; navFeed }; parseWasmSums(text: string, where?: string): WasmSums; src/demo/files.ts (Node only): readWasm(dir?): WasmFiles, readWasmSums(dir?): WasmSums, writeEvidence(run, transcript, jsonPath?, transcriptPath?); every other module under src/chain, src/desk and src/demo is browser-safe (test/demo/browser-safe.test.ts)`, `interface DemoContext { server; fetchFn; config; log; beats; onChapter?(step: number, title: string); onBeat?(beat: Beat) }; demoContext(config: ChainConfig, log: (line: string) => void, fetchFn: FetchLike): DemoContext; chapter(ctx: DemoContext, step: number, title: string): void; interface DemoSteps { newRoles; fundRoles; createAssets; seedBalances; deployStack; storyDesk }; LIVE_STEPS: DemoSteps; interface DemoRun { roles; assets; stack; story }; runDemo(ctx: DemoContext, wasm: WasmFiles, steps?: DemoSteps): Promise<DemoRun>; interface RunEvidence { reference; transcript; problems }; evidenceOf(ctx: DemoContext, run: DemoRun, lines: readonly string[], sums: WasmSums, recordedAt?: string): RunEvidence; test/support/demo-network.ts: scriptDemoNetwork(fake: FakeRpc, roles: Roles, passphrase: string): void; FAKE_WASM; FAKE_FEED; FAKE_DESK`, `BROWSER_RUN_SCHEMA = "afterhours.browser-run/v1"; BROWSER_RUN_JSON = "docs/evidence/browser-run-testnet.json"; BROWSER_RUN_FILE = "browser-run-testnet.json"; interface BrowserRun { schema; runner: { page; userAgent }; run: ReferenceRun; transcript }; browserRun(run: ReferenceRun, transcript: string, page: string, userAgent: string): BrowserRun; checkBrowserRun(value: unknown, sums: WasmSums): string[]; browserRunOkLine(record: BrowserRun): string; npm run evidence:browser:verify prints EVIDENCE OK (browser)`, `web/ package: npm --prefix web run test|build|typecheck; AFTERHOURS_WEB_BASE`, `class JsonReader(what) { get; has; text; num; bool; amount; list; error }; parseBeats(raw: unknown, reader: JsonReader): Beat[]; Snapshot.beats: Beat[]; Snapshot.lpResult: LpResult; referenceRun(snapshot: Snapshot): ReferenceRun; bundledReferenceRun(): ReferenceRun | undefined; CHAPTERS; SETUP_BEATS`

Upstream interfaces this task uses (provided by the tasks it depends on):

```text
bytesToHex(bytes: Uint8Array): string; hexToBytes(hex: string): Uint8Array; wasmHashHex(wasm: Uint8Array): string; randomSalt(): Uint8Array; interface WasmSums { desk; navFeed }; parseWasmSums(text: string, where?: string): WasmSums; src/demo/files.ts (Node only): readWasm(dir?): WasmFiles, readWasmSums(dir?): WasmSums, writeEvidence(run, transcript, jsonPath?, transcriptPath?); every other module under src/chain, src/desk and src/demo is browser-safe (test/demo/browser-safe.test.ts)
interface DemoContext { server; fetchFn; config; log; beats; onChapter?(step: number, title: string); onBeat?(beat: Beat) }; demoContext(config: ChainConfig, log: (line: string) => void, fetchFn: FetchLike): DemoContext; chapter(ctx: DemoContext, step: number, title: string): void; interface DemoSteps { newRoles; fundRoles; createAssets; seedBalances; deployStack; storyDesk }; LIVE_STEPS: DemoSteps; interface DemoRun { roles; assets; stack; story }; runDemo(ctx: DemoContext, wasm: WasmFiles, steps?: DemoSteps): Promise<DemoRun>; interface RunEvidence { reference; transcript; problems }; evidenceOf(ctx: DemoContext, run: DemoRun, lines: readonly string[], sums: WasmSums, recordedAt?: string): RunEvidence; test/support/demo-network.ts: scriptDemoNetwork(fake: FakeRpc, roles: Roles, passphrase: string): void; FAKE_WASM; FAKE_FEED; FAKE_DESK
BROWSER_RUN_SCHEMA = "afterhours.browser-run/v1"; BROWSER_RUN_JSON = "docs/evidence/browser-run-testnet.json"; BROWSER_RUN_FILE = "browser-run-testnet.json"; interface BrowserRun { schema; runner: { page; userAgent }; run: ReferenceRun; transcript }; browserRun(run: ReferenceRun, transcript: string, page: string, userAgent: string): BrowserRun; checkBrowserRun(value: unknown, sums: WasmSums): string[]; browserRunOkLine(record: BrowserRun): string; npm run evidence:browser:verify prints EVIDENCE OK (browser)
web/ package: npm --prefix web run test|build|typecheck; AFTERHOURS_WEB_BASE
class JsonReader(what) { get; has; text; num; bool; amount; list; error }; parseBeats(raw: unknown, reader: JsonReader): Beat[]; Snapshot.beats: Beat[]; Snapshot.lpResult: LpResult; referenceRun(snapshot: Snapshot): ReferenceRun; bundledReferenceRun(): ReferenceRun | undefined; CHAPTERS; SETUP_BEATS
```

Why (spec section 8.6): the browser must run the story `npm run demo` runs, with the same checks, so the web package imports the root modules through one file, `web/src/run/shared.ts`, instead of copying them. Two copies of `@stellar/stellar-sdk` would break that: the root modules would build XDR and `rpc.Server` objects from the root's copy while the page uses its own, and `instanceof` checks between them fail. `resolve.dedupe` makes Vite and vitest resolve every import of the SDK, the root modules' included, to this package's copy, and the `paths` entry does the same for TypeScript, so `npm --prefix web run build` and the web tests need only `web/node_modules`. The tests run the real root story on the root package's own fakes (`test/support/fake-rpc.ts`, `test/support/model-desk.ts`, `test/support/demo-network.ts`), and check that the step titles the story prints are the chapters the panels list.

- [ ] **Step 1: Create `web/test/support/fake-run.ts`**

```ts
import { newRoles } from "../../../src/demo/stack.js";
import { FAKE_WASM, scriptDemoNetwork } from "../../../test/support/demo-network.js";
import { FakeRpc } from "../../../test/support/fake-rpc.js";
import { ModelDesk } from "../../../test/support/model-desk.js";
import {
  type BrowserRun,
  browserRun,
  type DemoContext,
  type DemoSteps,
  evidenceOf,
  type FetchLike,
  LIVE_STEPS,
  loadConfig,
  runDemo,
  type WasmSums,
  wasmHashHex,
} from "../../src/run/shared";

/**
 * The root package's own fakes, which its story tests use: a fake RPC scripted so the real setup and
 * deploy steps succeed, and the model desk playing the contract. Web tests run the shared story on them.
 */
export { FAKE_WASM, FakeRpc, ModelDesk };

/** The sums of `FAKE_WASM`, standing in for `wasm/SHA256SUMS`. */
export const FAKE_SUMS: WasmSums = { desk: wasmHashHex(FAKE_WASM.desk), navFeed: wasmHashHex(FAKE_WASM.navFeed) };

/** A Friendbot that funds every account. */
export const fetchOk: FetchLike = async () => ({ ok: true, status: 200, text: async () => "" });

/** A desktop Chrome user agent, as a person's browser sends it. */
export const CHROME = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36";

/** A scripted fake network on which the whole story passes; `desk` replaces the model desk (for a story that must fail). */
export function fakeNetwork(desk: () => ModelDesk = () => new ModelDesk()) {
  const server = new FakeRpc();
  const roles = newRoles();
  const config = loadConfig({});
  scriptDemoNetwork(server, roles, config.networkPassphrase);
  const steps: DemoSteps = { ...LIVE_STEPS, newRoles: () => roles, storyDesk: desk };
  return { server, roles, config, steps };
}

/** The record of the whole story on the fake network, as a person's browser at `/app/` makes it, and the roles' secrets. */
export async function fakeRecord(): Promise<{ record: BrowserRun; secrets: string[] }> {
  const { server, roles, config, steps } = fakeNetwork();
  const lines: string[] = [];
  const ctx: DemoContext = { server, fetchFn: fetchOk, config, log: (line) => lines.push(line), beats: [] };
  const run = await runDemo(ctx, FAKE_WASM, steps);
  const { reference, transcript } = evidenceOf(ctx, run, lines, FAKE_SUMS, "2026-12-22T12:00:00.000Z");
  return { record: browserRun(reference, transcript, "http://localhost:5173/app/", CHROME), secrets: Object.values(roles).map((keypair) => keypair.secret()) };
}
```

- [ ] **Step 2: Create `web/test/run/shared.test.ts`**

```ts
import { readFileSync } from "node:fs";
import { rpc } from "@stellar/stellar-sdk";
import { describe, expect, it } from "vitest";
import { CHAPTERS, SETUP_BEATS } from "../../src/data/reference-run";
import { browserRun, checkBrowserRun, type DemoContext, demoContext, evidenceOf, loadConfig, parseWasmSums, runDemo } from "../../src/run/shared";
import viteConfig from "../../vite.config";
import vitestConfig from "../../vitest.config";
import { CHROME, FAKE_SUMS, FAKE_WASM, fakeNetwork, fetchOk } from "../support/fake-run";

describe("the shared story", () => {
  it("runs npm run demo's own sequence and passes its evidence gate", async () => {
    const { server, config, steps } = fakeNetwork();
    const lines: string[] = [];
    const chapters: Array<[number, string]> = [];
    const ctx: DemoContext = { server, fetchFn: fetchOk, config, log: (line) => lines.push(line), beats: [], onChapter: (step, title) => chapters.push([step, title]) };
    const run = await runDemo(ctx, FAKE_WASM, steps);
    const { reference, transcript, problems } = evidenceOf(ctx, run, lines, FAKE_SUMS);
    expect(problems).toEqual([]);
    expect(checkBrowserRun(browserRun(reference, transcript, "http://localhost:5173/app/", CHROME), FAKE_SUMS)).toEqual([]);
    expect(chapters[0]).toEqual([1, "Setup (mocks)"]);
    expect(chapters.slice(1)).toEqual(CHAPTERS.map((chapter) => [chapter.step, chapter.title]));
    for (const beat of ctx.beats) expect(SETUP_BEATS.includes(beat.id) || CHAPTERS.some((chapter) => chapter.beats.includes(beat.id)), beat.id).toBe(true);
  });

  it("parses the committed wasm/SHA256SUMS", () => {
    const sums = parseWasmSums(readFileSync(new URL("../../../wasm/SHA256SUMS", import.meta.url), "utf8"));
    expect(sums.desk).toMatch(/^[0-9a-f]{64}$/);
    expect(sums.navFeed).toMatch(/^[0-9a-f]{64}$/);
  });
});

describe("one Stellar SDK", () => {
  it("gives the root modules the page's copy", () => {
    expect(demoContext(loadConfig({}), () => undefined, fetchOk).server).toBeInstanceOf(rpc.Server);
  });

  it("dedupes it in the build and in the tests", () => {
    expect(viteConfig.resolve?.dedupe).toContain("@stellar/stellar-sdk");
    expect(vitestConfig.resolve?.dedupe).toContain("@stellar/stellar-sdk");
  });
});
```

- [ ] **Step 3: Run it and watch it fail**

Run: `npm --prefix web run test -- test/run/shared.test.ts`
Where: Windows, repo root (PowerShell or Git Bash)
Expected: FAIL: vitest cannot load `src/run/shared.ts`, which Step 7 creates

- [ ] **Step 4: Edit `web/vite.config.ts`**

Replace:

```ts
 * pages bundle `../deployments/*.json`, so the dev server may read the repo root.
 */
```

With:

```ts
 * pages bundle `../deployments/*.json`, so the dev server may read the repo root. The browser run
 * (spec section 8.6) imports the root package's demo modules; `dedupe` resolves their
 * `@stellar/stellar-sdk` to this package's copy, so the page bundles one SDK and builds without the
 * root's `node_modules`.
 */
```

Replace:

```ts
  plugins: [react()],
  server: { fs: { allow: [".."] } },
```

With:

```ts
  plugins: [react()],
  resolve: { dedupe: ["@stellar/stellar-sdk"] },
  server: { fs: { allow: [".."] } },
```

- [ ] **Step 5: Edit `web/vitest.config.ts`**

Replace:

```ts
  plugins: [react()],
  test: {
```

With:

```ts
  plugins: [react()],
  // The browser run's tests import the root package's demo modules and fakes: one SDK, as in the build.
  resolve: { dedupe: ["@stellar/stellar-sdk"] },
  test: {
```

- [ ] **Step 6: Edit `web/tsconfig.json`**

Replace:

```json
    "noEmit": true
  },
```

With:

```json
    "noEmit": true,
    "paths": { "@stellar/stellar-sdk": ["./node_modules/@stellar/stellar-sdk"] }
  },
```

- [ ] **Step 7: Create `web/src/run/shared.ts`**

```ts
/**
 * The browser run's one door into the root package (spec section 8.6). The browser runs the modules
 * `npm run demo` runs, imported from `../../../src`, never a copy. Every module re-exported here is
 * browser-safe (`test/demo/browser-safe.test.ts` at the root). `vite.config.ts` and `vitest.config.ts`
 * dedupe `@stellar/stellar-sdk` and `tsconfig.json` maps it to this package's copy, so the root modules
 * use the same SDK as the page and the web package builds and tests with only its own `node_modules`.
 */
export { type ChainConfig, loadConfig } from "../../../src/chain/config.js";
export { wasmHashHex } from "../../../src/chain/deploy.js";
export type { FetchLike } from "../../../src/chain/friendbot.js";
export { type RpcLike, SimulationFailed, SubmitFailed, TxFailed } from "../../../src/chain/rpc.js";
export { BROWSER_RUN_FILE, type BrowserRun, browserRun, checkBrowserRun } from "../../../src/demo/browser-run.js";
export { type Beat, type DemoContext, demoContext } from "../../../src/demo/context.js";
export { type DemoRun, type DemoSteps, evidenceOf, LIVE_STEPS, runDemo } from "../../../src/demo/run.js";
export { parseWasmSums, type WasmFiles, type WasmSums } from "../../../src/demo/stack.js";
```

- [ ] **Step 8: Run the gate**

Run: `npm --prefix web run test -- test/run/shared.test.ts test/typecheck.test.ts`
Where: Windows, repo root (PowerShell or Git Bash)
Expected: Test Files  2 passed (2)

- [ ] **Step 9: Commit (orchestrator-performed; no agent runs this)**

The orchestrator re-runs the gate, scope-checks the worktree against `Files:`, and commits exactly those paths with this message.
Message: `feat(web-run): import the root package's demo story through one bridge, on one Stellar SDK`

---

### Task 6: Web: the committed wasm in the browser

**Files:**
- Create: `web/scripts/sync-wasm.mjs`
- Modify: `web/package.json`
- Modify: `.gitignore`
- Create: `web/src/run/wasm.ts`
- Test: `web/test/run/wasm.test.ts`
- Test: `web/test/run/sync-wasm.test.ts`

**Depends on:** Task 5
**Effort:** medium
**Provides:** `web/scripts/sync-wasm.mjs (npm predev and prebuild: copies wasm/*.wasm into web/public/wasm/, which git ignores, after checking wasm/SHA256SUMS; prints WASM SYNC OK); BUNDLED_SUMS: WasmSums; WASM_FILES; class WasmMismatch; wasmUrl(file: string, sha256: string, base?: string): string; type WasmFetch; loadWasm(fetchFn: WasmFetch, sums?: WasmSums, base?: string, signal?: AbortSignal): Promise<WasmFiles>`
**Requires:** `web/src/run/shared.ts re-exports the root package's runDemo, evidenceOf, LIVE_STEPS, demoContext, loadConfig, browserRun, checkBrowserRun, BROWSER_RUN_FILE, parseWasmSums, wasmHashHex, SubmitFailed, SimulationFailed, TxFailed and their types, on one @stellar/stellar-sdk (resolve.dedupe in vite.config.ts and vitest.config.ts, paths in tsconfig.json); web/test/support/fake-run.ts: fakeNetwork(desk?), fakeRecord(), FAKE_SUMS, FAKE_WASM, fetchOk, CHROME, FakeRpc, ModelDesk`

Upstream interfaces this task uses (provided by the tasks it depends on):

```text
web/src/run/shared.ts re-exports the root package's runDemo, evidenceOf, LIVE_STEPS, demoContext, loadConfig, browserRun, checkBrowserRun, BROWSER_RUN_FILE, parseWasmSums, wasmHashHex, SubmitFailed, SimulationFailed, TxFailed and their types, on one @stellar/stellar-sdk (resolve.dedupe in vite.config.ts and vitest.config.ts, paths in tsconfig.json); web/test/support/fake-run.ts: fakeNetwork(desk?), fakeRecord(), FAKE_SUMS, FAKE_WASM, fetchOk, CHROME, FakeRpc, ModelDesk
```

Why (spec section 8.6): the browser deploys the committed release wasm, the bytes `npm run demo` deploys, so `wasm/` stays the one committed copy. Before every dev server and build, `scripts/sync-wasm.mjs` checks both files against `wasm/SHA256SUMS` and copies them into `web/public/wasm/`, which Vite serves at `<base>wasm/` and copies into `dist/`; git ignores that folder. At run time the page fetches each file, hashes it with the SDK's SHA-256 and compares it with the sums it bundled from `wasm/SHA256SUMS` through a `?raw` import; a missing or changed file stops the run with the `wasm` reason before any transaction. The `?sha256=` query keeps a browser from using a cached older build.

- [ ] **Step 1: Create `web/test/run/wasm.test.ts`**

```ts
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
```

- [ ] **Step 2: Create `web/test/run/sync-wasm.test.ts`**

```ts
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
```

- [ ] **Step 3: Run them and watch them fail**

Run: `npm --prefix web run test -- test/run/wasm.test.ts test/run/sync-wasm.test.ts`
Where: Windows, repo root (PowerShell or Git Bash)
Expected: FAIL: vitest cannot load `src/run/wasm.ts`, and `scripts/sync-wasm.mjs` does not exist yet

- [ ] **Step 4: Create `web/scripts/sync-wasm.mjs`**

```js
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
```

- [ ] **Step 5: Edit `web/package.json` (two scripts; no dependency changes)**

Replace:

```json
    "dev": "vite",
    "build": "tsc -p tsconfig.json && vite build",
```

With:

```json
    "predev": "node scripts/sync-wasm.mjs",
    "dev": "vite",
    "prebuild": "node scripts/sync-wasm.mjs",
    "build": "tsc -p tsconfig.json && vite build",
```

- [ ] **Step 6: Edit `.gitignore`**

Replace:

```text
web/dist/
```

With:

```text
web/dist/
web/public/wasm/
```

- [ ] **Step 7: Create `web/src/run/wasm.ts`**

```ts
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
```

- [ ] **Step 8: Build once and see the wasm synced (the build stays out of git: `web/dist/` and `web/public/wasm/` are ignored)**

Run: `npm --prefix web run build`
Where: Windows, repo root (PowerShell or Git Bash)
Expected: WASM SYNC OK: 2 files match wasm/SHA256SUMS

- [ ] **Step 9: Run the gate**

Run: `npm --prefix web run test -- test/run/wasm.test.ts test/run/sync-wasm.test.ts test/typecheck.test.ts`
Where: Windows, repo root (PowerShell or Git Bash)
Expected: Test Files  3 passed (3)

- [ ] **Step 10: Commit (orchestrator-performed; no agent runs this)**

The orchestrator re-runs the gate, scope-checks the worktree against `Files:`, and commits exactly those paths with this message.
Message: `feat(web-run): serve the committed wasm, checked against wasm/SHA256SUMS at build and in the browser`

---

### Task 7: Web: why a run stopped, and what a finished run shows

**Files:**
- Create: `web/src/run/failure.ts`
- Create: `web/src/run/summary.ts`
- Test: `web/test/run/failure.test.ts`
- Test: `web/test/run/summary.test.ts`

**Depends on:** Task 5, Task 6
**Effort:** medium
**Provides:** `type FailureKind = "wasm" | "friendbot" | "network" | "rejected" | "story" | "evidence" | "cancelled"; interface RunFailure { kind; reason; detail }; FAILURE_TEXT: Record<FailureKind, string>; class RunCancelled; class RunTimeout; class EvidenceFailed; failureOf(error: unknown, aborted: boolean): RunFailure; interface RunSummary { recordedAt; transactions; exit; refused; unaffected; lp; desk }; summaryOf(record: BrowserRun): RunSummary; recordFile(record: BrowserRun): { name; type; text }`
**Requires:** `web/src/run/shared.ts re-exports the root package's runDemo, evidenceOf, LIVE_STEPS, demoContext, loadConfig, browserRun, checkBrowserRun, BROWSER_RUN_FILE, parseWasmSums, wasmHashHex, SubmitFailed, SimulationFailed, TxFailed and their types, on one @stellar/stellar-sdk (resolve.dedupe in vite.config.ts and vitest.config.ts, paths in tsconfig.json); web/test/support/fake-run.ts: fakeNetwork(desk?), fakeRecord(), FAKE_SUMS, FAKE_WASM, fetchOk, CHROME, FakeRpc, ModelDesk`, `web/scripts/sync-wasm.mjs (npm predev and prebuild: copies wasm/*.wasm into web/public/wasm/, which git ignores, after checking wasm/SHA256SUMS; prints WASM SYNC OK); BUNDLED_SUMS: WasmSums; WASM_FILES; class WasmMismatch; wasmUrl(file: string, sha256: string, base?: string): string; type WasmFetch; loadWasm(fetchFn: WasmFetch, sums?: WasmSums, base?: string, signal?: AbortSignal): Promise<WasmFiles>`

Upstream interfaces this task uses (provided by the tasks it depends on):

```text
web/src/run/shared.ts re-exports the root package's runDemo, evidenceOf, LIVE_STEPS, demoContext, loadConfig, browserRun, checkBrowserRun, BROWSER_RUN_FILE, parseWasmSums, wasmHashHex, SubmitFailed, SimulationFailed, TxFailed and their types, on one @stellar/stellar-sdk (resolve.dedupe in vite.config.ts and vitest.config.ts, paths in tsconfig.json); web/test/support/fake-run.ts: fakeNetwork(desk?), fakeRecord(), FAKE_SUMS, FAKE_WASM, fetchOk, CHROME, FakeRpc, ModelDesk
web/scripts/sync-wasm.mjs (npm predev and prebuild: copies wasm/*.wasm into web/public/wasm/, which git ignores, after checking wasm/SHA256SUMS; prints WASM SYNC OK); BUNDLED_SUMS: WasmSums; WASM_FILES; class WasmMismatch; wasmUrl(file: string, sha256: string, base?: string): string; type WasmFetch; loadWasm(fetchFn: WasmFetch, sums?: WasmSums, base?: string, signal?: AbortSignal): Promise<WasmFiles>
```

Why (spec section 8.6): on any failure the panel says why in plain words and offers the recorded reference run instead, so every way a run can stop needs a name. Friendbot's own error (`fundAccount` in `src/chain/friendbot.ts`) carries `HTTP <status>` when Friendbot answered and refused, and the browser's message otherwise (offline, or a CORS refusal, which `fetch` reports as a `TypeError`); the SDK's HTTP client reports a status (`Request failed with status code N`) or a timeout; a JSON-RPC refusal arrives as a plain `{ code, message }` object; the chain helpers throw `SubmitFailed`, `TxFailed` and `SimulationFailed`; the story throws a plain `Error` when one of its own checks fails. A cancelled run reads as cancelled whatever error it ended in. The summary reads every figure from the run's own record (holder A's exit and its ledger, holder B's refused exit with its contract error, holder C, the LP's result), never from typed-in numbers. Exit rows are joined to their beats by transaction hash.

- [ ] **Step 1: Create `web/test/run/failure.test.ts`**

```ts
import { describe, expect, it } from "vitest";
import { EvidenceFailed, FAILURE_TEXT, failureOf, RunCancelled, RunTimeout } from "../../src/run/failure";
import { SimulationFailed, SubmitFailed } from "../../src/run/shared";
import { WasmMismatch } from "../../src/run/wasm";

const kind = (error: unknown, aborted = false) => failureOf(error, aborted).kind;

describe("failureOf", () => {
  it("names each way a run can stop", () => {
    expect(kind(new WasmMismatch("afterhours_desk.wasm", "hashes to 00"))).toBe("wasm");
    expect(kind(new Error("Friendbot could not fund GABC: HTTP 400: bad request"))).toBe("friendbot");
    expect(kind(new Error("Friendbot could not fund GABC: Failed to fetch"))).toBe("network");
    expect(kind(new TypeError("Failed to fetch"))).toBe("network");
    expect(kind(new Error("Request failed with status code 503"))).toBe("network");
    expect(kind(new Error("timeout of 30000ms exceeded"))).toBe("network");
    expect(kind(new RunTimeout("pollTransaction", 90_000))).toBe("network");
    expect(kind(new SubmitFailed("sendTransaction returned ERROR (txBadSeq) for ab", "ab"))).toBe("rejected");
    expect(kind(new SimulationFailed("exit", "HostError: Error(Contract, #4)"))).toBe("rejected");
    expect(kind({ code: -32600, message: "invalid request" })).toBe("rejected");
    expect(kind(new Error("holder B's pre-signed exit cleared after the freeze: ab"))).toBe("story");
    expect(kind(new EvidenceFailed(["wasm hashes differ from wasm/SHA256SUMS"]))).toBe("evidence");
    expect(kind(new RunCancelled())).toBe("cancelled");
  });

  it("reads a cancelled run as cancelled, whatever error it ended in", () => {
    expect(kind(new Error("Friendbot could not fund GABC: the run was cancelled"), true)).toBe("cancelled");
    expect(kind(new TypeError("Failed to fetch"), true)).toBe("cancelled");
  });

  it("gives the panel a plain sentence and keeps the error for its details", () => {
    const failure = failureOf(new EvidenceFailed(["beat exit-b-refused must be FAILED"]), false);
    expect(failure).toEqual({ kind: "evidence", reason: FAILURE_TEXT.evidence, detail: "the run did not pass the evidence gate: beat exit-b-refused must be FAILED" });
    expect(failureOf({ code: -32600, message: "invalid request" }, false).detail).toBe("invalid request");
    for (const text of Object.values(FAILURE_TEXT)) expect(text).toMatch(/^[A-Z].*\.$/);
  });
});
```

- [ ] **Step 2: Create `web/test/run/summary.test.ts`**

```ts
import { describe, expect, it } from "vitest";
import { DEMO_PARAMS } from "../../../src/desk/params.js";
import { STORY } from "../../../src/demo/story.js";
import { recordFile, summaryOf } from "../../src/run/summary";
import { explorerUrl } from "../../src/ui/format";
import { fakeRecord } from "../support/fake-run";

describe("summaryOf", () => {
  it("reads the result from the run's own record", async () => {
    const { record } = await fakeRecord();
    const summary = summaryOf(record);
    const [a, c] = record.run.exits;
    const refused = record.run.beats.find((beat) => beat.id === "exit-b-refused");
    expect(summary.transactions).toBe(20);
    expect(summary.recordedAt).toBe("2026-12-22T12:00:00.000Z");
    expect(summary.exit).toEqual({ shares: BigInt(a?.shares ?? ""), payout: BigInt(a?.payout ?? ""), nav: BigInt(a?.nav ?? ""), ledger: a?.ledger, url: explorerUrl("tx", a?.txHash ?? "") });
    expect(summary.exit.shares).toBe(STORY.exitA);
    expect(summary.exit.payout).toBe((STORY.exitA * BigInt(10_000 - DEMO_PARAMS.feeBps)) / 10_000n);
    expect(summary.refused).toEqual({ name: "SellerNotAuthorized", code: 4, ledger: refused?.ledger, url: explorerUrl("tx", refused?.txHash ?? "") });
    expect(summary.unaffected.shares).toBe(BigInt(c?.shares ?? ""));
    expect(summary.lp.profit).toBe(BigInt(record.run.lpResult.profit));
    expect(summary.lp.profit > 0n).toBe(true);
    expect(summary.desk.url).toBe(explorerUrl("contract", record.run.contracts.desk));
  });

  it("refuses a record without the refused exit", async () => {
    const { record } = await fakeRecord();
    const beats = record.run.beats.filter((beat) => beat.id !== "exit-b-refused");
    expect(() => summaryOf({ ...record, run: { ...record.run, beats } })).toThrow("browser run: no beat exit-b-refused");
  });
});

describe("recordFile", () => {
  it("offers the record as browser-run-testnet.json, the file the human gate commits", async () => {
    const { record } = await fakeRecord();
    const file = recordFile(record);
    expect(file.name).toBe("browser-run-testnet.json");
    expect(file.type).toBe("application/json");
    expect(JSON.parse(file.text)).toEqual(record);
    expect(file.text.endsWith("}\n")).toBe(true);
  });
});
```

- [ ] **Step 3: Run them and watch them fail**

Run: `npm --prefix web run test -- test/run/failure.test.ts test/run/summary.test.ts`
Where: Windows, repo root (PowerShell or Git Bash)
Expected: FAIL: vitest cannot load `src/run/failure.ts` and `src/run/summary.ts`, which Steps 4 and 5 create

- [ ] **Step 4: Create `web/src/run/failure.ts`**

```ts
import { SimulationFailed, SubmitFailed, TxFailed } from "./shared";
import { WasmMismatch } from "./wasm";

/** Why a browser run stopped (spec section 8.6). Every one of them makes the panel offer the recorded reference run instead. */
export type FailureKind = "wasm" | "friendbot" | "network" | "rejected" | "story" | "evidence" | "cancelled";

export interface RunFailure {
  kind: FailureKind;
  /** One sentence for the panel, in plain words. */
  reason: string;
  /** The underlying error's message, for the panel's details. */
  detail: string;
}

export const FAILURE_TEXT: Record<FailureKind, string> = {
  wasm: "The page could not load the committed contract code, or it did not match wasm/SHA256SUMS.",
  friendbot: "Friendbot did not fund the throwaway testnet accounts.",
  network: "The browser could not reach the Stellar testnet RPC or Friendbot in time.",
  rejected: "Stellar testnet refused or failed a transaction the story needs.",
  story: "A step of the story did not turn out as the demo requires.",
  evidence: "The finished run did not pass the demo's evidence checks, so it is not shown as a success.",
  cancelled: "You cancelled the run.",
};

/** The visitor pressed Cancel (or left the page) while the run was going. */
export class RunCancelled extends Error {
  constructor() {
    super("the run was cancelled");
    this.name = "RunCancelled";
  }
}

/** A network call did not answer in time. */
export class RunTimeout extends Error {
  constructor(
    readonly what: string,
    readonly ms: number,
  ) {
    super(`${what} did not answer within ${ms / 1000} s`);
    this.name = "RunTimeout";
  }
}

/** The finished run failed the evidence gate `npm run demo -- --record` applies. */
export class EvidenceFailed extends Error {
  constructor(readonly problems: string[]) {
    super(`the run did not pass the evidence gate: ${problems.join("; ")}`);
    this.name = "EvidenceFailed";
  }
}

const messageOf = (error: unknown): string => {
  if (error instanceof Error) return error.message;
  if (typeof error === "object" && error !== null && typeof (error as { message?: unknown }).message === "string") return (error as { message: string }).message;
  return String(error);
};

/** A JSON-RPC error object, which the SDK throws as is when the RPC refuses a request. */
const isRpcError = (error: unknown): boolean =>
  typeof error === "object" && error !== null && !(error instanceof Error) && typeof (error as { code?: unknown }).code === "number" && typeof (error as { message?: unknown }).message === "string";

function kindOf(error: unknown, aborted: boolean): FailureKind {
  if (aborted || error instanceof RunCancelled) return "cancelled";
  if (error instanceof WasmMismatch) return "wasm";
  if (error instanceof EvidenceFailed) return "evidence";
  const message = messageOf(error);
  // fundAccount's own error: an HTTP answer is Friendbot refusing; anything else is the browser not reaching it (offline, CORS).
  if (message.startsWith("Friendbot could not fund")) return /: HTTP \d{3}:/.test(message) ? "friendbot" : "network";
  if (error instanceof SubmitFailed || error instanceof TxFailed || error instanceof SimulationFailed || isRpcError(error)) return "rejected";
  // fetch's network error (CORS included) is a TypeError; the SDK's HTTP client reports a status or a timeout.
  if (error instanceof RunTimeout || error instanceof TypeError) return "network";
  if (error instanceof Error && (/^Request failed with status code \d{3}$/.test(message) || /^timeout of \d+ms exceeded$/.test(message))) return "network";
  return "story";
}

/** The panel's account of why a run stopped. `aborted` is the run's AbortSignal state: a cancelled run reads as cancelled whatever error it ended in. */
export function failureOf(error: unknown, aborted: boolean): RunFailure {
  const kind = kindOf(error, aborted);
  return { kind, reason: FAILURE_TEXT[kind], detail: messageOf(error) };
}
```

- [ ] **Step 5: Create `web/src/run/summary.ts`**

```ts
import { explorerUrl } from "../ui/format";
import { BROWSER_RUN_FILE, type BrowserRun } from "./shared";

/**
 * The result a finished browser run shows (spec section 8.6), read from the run's own record, never
 * typed in: holder A's exit and the ledger that paid it, holder B's pre-signed exit refused on-chain,
 * holder C unaffected, and the LP's result. Amounts are 7-decimal base units.
 */
export interface RunSummary {
  recordedAt: string;
  transactions: number;
  exit: { shares: bigint; payout: bigint; nav: bigint; ledger: number; url: string };
  refused: { name: string; code: number; ledger: number; url: string };
  unaffected: { shares: bigint; payout: bigint; ledger: number; url: string };
  lp: { deposited: bigint; withdrawn: bigint; profit: bigint; shareValueBefore: bigint; shareValueAfter: bigint; url: string };
  desk: { id: string; url: string };
}

/** The summary of a record that passed `checkBrowserRun`. Throws if a part the evidence gate requires is missing. */
export function summaryOf(record: BrowserRun): RunSummary {
  const { run } = record;
  const beat = (id: string) => {
    const found = run.beats.find((row) => row.id === id);
    if (found === undefined) throw new Error(`browser run: no beat ${id}`);
    return found;
  };
  /** The exit row the beat `id` recorded, joined on the transaction hash. */
  const exitOf = (id: string) => {
    const { txHash } = beat(id);
    const exit = run.exits.find((row) => row.txHash === txHash);
    if (exit === undefined) throw new Error(`browser run: no exit row for beat ${id}`);
    return exit;
  };
  const refused = beat("exit-b-refused");
  const a = exitOf("exit-a");
  const c = exitOf("exit-c");
  if (refused.contractError === undefined) throw new Error("browser run: the refused exit carries no contract error");
  const withdraw = beat("lp-withdraw");
  return {
    recordedAt: run.recordedAt,
    transactions: new Set(run.beats.map((row) => row.txHash)).size,
    exit: { shares: BigInt(a.shares), payout: BigInt(a.payout), nav: BigInt(a.nav), ledger: a.ledger, url: explorerUrl("tx", a.txHash) },
    refused: { name: refused.contractError.name, code: refused.contractError.code, ledger: refused.ledger, url: explorerUrl("tx", refused.txHash) },
    unaffected: { shares: BigInt(c.shares), payout: BigInt(c.payout), ledger: c.ledger, url: explorerUrl("tx", c.txHash) },
    lp: {
      deposited: BigInt(run.lpResult.deposited),
      withdrawn: BigInt(run.lpResult.withdrawn),
      profit: BigInt(run.lpResult.profit),
      shareValueBefore: BigInt(run.lpResult.shareValueBefore),
      shareValueAfter: BigInt(run.lpResult.shareValueAfter),
      url: explorerUrl("tx", withdraw.txHash),
    },
    desk: { id: run.contracts.desk, url: explorerUrl("contract", run.contracts.desk) },
  };
}

/** The record as the file the panel offers for download (`browser-run-testnet.json`), the file the human gate commits. */
export function recordFile(record: BrowserRun): { name: string; type: string; text: string } {
  return { name: BROWSER_RUN_FILE, type: "application/json", text: `${JSON.stringify(record, null, 2)}\n` };
}
```

- [ ] **Step 6: Run the gate**

Run: `npm --prefix web run test -- test/run/failure.test.ts test/run/summary.test.ts test/typecheck.test.ts`
Where: Windows, repo root (PowerShell or Git Bash)
Expected: Test Files  3 passed (3)

- [ ] **Step 7: Commit (orchestrator-performed; no agent runs this)**

The orchestrator re-runs the gate, scope-checks the worktree against `Files:`, and commits exactly those paths with this message.
Message: `feat(web-run): failure reasons and the result summary of a browser run`

---

### Task 8: Web: the run's state machine

**Files:**
- Create: `web/src/run/machine.ts`
- Test: `web/test/run/machine.test.ts`

**Depends on:** Task 4, Task 5, Task 7
**Effort:** high
**Provides:** `type StepState = "pending" | "running" | "success" | "failed-as-expected" | "failed"; interface RunBeat extends Beat { url; expected }; interface RunStep { step; number; title; state; beats }; type RunState (idle | running { cancelling } | done { record; summary } | failed { failure }); type RunEvent (start | chapter | beat | cancel | done | failed | reset); STEPS; freshSteps(): RunStep[]; IDLE: RunState; isExpectedRefusal(beat: Beat): boolean; reduce(state: RunState, event: RunEvent): RunState; canRun(state: RunState): boolean; canCancel(state: RunState): boolean`
**Requires:** `headlineAmount(base: bigint): string; exactAmount(base: bigint): string; interface AmountFigure { value; unit; exact }; amountFigure(base: bigint, unit: string): AmountFigure; interface LpFigures; lpFigures(lp: LpResult, unit?: string): LpFigures; ReferenceRun.firstLedger and ReferenceRun.lastLedger (first and last transaction ledgers); Chapter.number and CHAPTERS[].number (1 to 9); SETUP_LABEL = "Before the story"; landing Figure.detail (the exact amounts behind the LP profit headline)`, `web/src/run/shared.ts re-exports the root package's runDemo, evidenceOf, LIVE_STEPS, demoContext, loadConfig, browserRun, checkBrowserRun, BROWSER_RUN_FILE, parseWasmSums, wasmHashHex, SubmitFailed, SimulationFailed, TxFailed and their types, on one @stellar/stellar-sdk (resolve.dedupe in vite.config.ts and vitest.config.ts, paths in tsconfig.json); web/test/support/fake-run.ts: fakeNetwork(desk?), fakeRecord(), FAKE_SUMS, FAKE_WASM, fetchOk, CHROME, FakeRpc, ModelDesk`, `type FailureKind = "wasm" | "friendbot" | "network" | "rejected" | "story" | "evidence" | "cancelled"; interface RunFailure { kind; reason; detail }; FAILURE_TEXT: Record<FailureKind, string>; class RunCancelled; class RunTimeout; class EvidenceFailed; failureOf(error: unknown, aborted: boolean): RunFailure; interface RunSummary { recordedAt; transactions; exit; refused; unaffected; lp; desk }; summaryOf(record: BrowserRun): RunSummary; recordFile(record: BrowserRun): { name; type; text }`

Upstream interfaces this task uses (provided by the tasks it depends on):

```text
headlineAmount(base: bigint): string; exactAmount(base: bigint): string; interface AmountFigure { value; unit; exact }; amountFigure(base: bigint, unit: string): AmountFigure; interface LpFigures; lpFigures(lp: LpResult, unit?: string): LpFigures; ReferenceRun.firstLedger and ReferenceRun.lastLedger (first and last transaction ledgers); Chapter.number and CHAPTERS[].number (1 to 9); SETUP_LABEL = "Before the story"; landing Figure.detail (the exact amounts behind the LP profit headline)
web/src/run/shared.ts re-exports the root package's runDemo, evidenceOf, LIVE_STEPS, demoContext, loadConfig, browserRun, checkBrowserRun, BROWSER_RUN_FILE, parseWasmSums, wasmHashHex, SubmitFailed, SimulationFailed, TxFailed and their types, on one @stellar/stellar-sdk (resolve.dedupe in vite.config.ts and vitest.config.ts, paths in tsconfig.json); web/test/support/fake-run.ts: fakeNetwork(desk?), fakeRecord(), FAKE_SUMS, FAKE_WASM, fetchOk, CHROME, FakeRpc, ModelDesk
type FailureKind = "wasm" | "friendbot" | "network" | "rejected" | "story" | "evidence" | "cancelled"; interface RunFailure { kind; reason; detail }; FAILURE_TEXT: Record<FailureKind, string>; class RunCancelled; class RunTimeout; class EvidenceFailed; failureOf(error: unknown, aborted: boolean): RunFailure; interface RunSummary { recordedAt; transactions; exit; refused; unaffected; lp; desk }; summaryOf(record: BrowserRun): RunSummary; recordFile(record: BrowserRun): { name; type; text }
```

Why (spec section 8.6): the panel's states (idle, running, done, failed with the reason) and its step list (pending, running, success, failed-as-expected, failed) are a pure reducer, so they are tested without a network or React. The steps are the Reference run panel's groups: "Before the story", unnumbered, then the nine chapters numbered 1 to 9 (Task 4); `step` is the number `npm run demo` prints, which the engine's chapter events carry. Holder B's refused exit is the story's required failure: its step ends `failed-as-expected` only when the beat failed with the desk's SellerNotAuthorized (code 4). The reducer never shows a failed run as a success: `done` needs every step finished and the refused exit present, or the run ends `failed` with the `story` reason. When only the evidence gate failed, the steps keep what each transaction did and the run still ends `failed`. Each transaction carries its stellar.expert link as it is recorded.

- [ ] **Step 1: Create `web/test/run/machine.test.ts`**

```ts
import { describe, expect, it } from "vitest";
import { CHAPTERS, SETUP_BEATS, SETUP_LABEL } from "../../src/data/reference-run";
import { FAILURE_TEXT } from "../../src/run/failure";
import { canCancel, canRun, freshSteps, IDLE, isExpectedRefusal, reduce, type RunEvent, type RunState, STEPS } from "../../src/run/machine";
import type { Beat } from "../../src/run/shared";
import { summaryOf } from "../../src/run/summary";
import { explorerUrl } from "../../src/ui/format";
import { fakeRecord } from "../support/fake-run";

const play = (events: RunEvent[], from: RunState = IDLE): RunState => events.reduce(reduce, from);
const states = (state: RunState) => state.steps.map((step) => step.state);

/** The chapter and beat events of a whole recorded run, in the order the engine emits them. */
function eventsOf(beats: Beat[]): RunEvent[] {
  const events: RunEvent[] = [];
  for (const { step, title } of STEPS) {
    events.push({ type: "chapter", step, title });
    const ids = step === 1 ? SETUP_BEATS : (CHAPTERS.find((chapter) => chapter.step === step)?.beats ?? []);
    for (const beat of beats.filter((row) => ids.includes(row.id))) events.push({ type: "beat", beat });
  }
  return events;
}

describe("the run's steps", () => {
  it("are the setup before the story and the nine chapters numbered 1 to 9, all pending at first", () => {
    expect(STEPS.map((row) => row.title)).toEqual([SETUP_LABEL, ...CHAPTERS.map((chapter) => chapter.title)]);
    expect(STEPS.map((row) => row.number)).toEqual([undefined, 1, 2, 3, 4, 5, 6, 7, 8, 9]);
    expect(STEPS.map((row) => row.step)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
    expect(states(IDLE)).toEqual(Array(10).fill("pending"));
    expect(IDLE.status).toBe("idle");
  });
});

describe("reduce", () => {
  it("runs each step in turn, links each transaction, and marks the refused exit failed-as-expected", async () => {
    const { record } = await fakeRecord();
    const events = eventsOf(record.run.beats);
    const midway = play([{ type: "start" }, ...events.slice(0, events.findIndex((event) => event.type === "chapter" && event.step === 6))]);
    expect(midway.status).toBe("running");
    expect(states(midway)).toEqual(["success", "success", "success", "success", "running", "pending", "pending", "pending", "pending", "pending"]);
    const refused = midway.steps[4]?.beats.find((beat) => beat.id === "exit-b-refused");
    expect(refused?.expected).toBe(true);
    expect(refused?.url).toBe(explorerUrl("tx", refused?.txHash ?? ""));

    const done = play([{ type: "done", record, summary: summaryOf(record) }], play(events, midway));
    expect(done.status).toBe("done");
    expect(states(done)).toEqual(["success", "success", "success", "success", "failed-as-expected", "success", "success", "success", "success", "success"]);
    expect(done.steps.flatMap((step) => step.beats)).toHaveLength(20);
    if (done.status === "done") expect(done.summary.refused.name).toBe("SellerNotAuthorized");
  });

  it("never shows an unfinished run as done", async () => {
    const { record } = await fakeRecord();
    const events = eventsOf(record.run.beats);
    const early = play([{ type: "start" }, ...events.slice(0, 5), { type: "done", record, summary: summaryOf(record) }]);
    expect(early.status).toBe("failed");
    if (early.status === "failed") expect(early.failure).toMatchObject({ kind: "story", reason: FAILURE_TEXT.story, detail: "step 2 (Deploy from the committed wasm) is pending" });
  });

  it("never shows a run whose refused exit cleared as done", async () => {
    const { record } = await fakeRecord();
    const cleared = record.run.beats.map((beat): Beat => (beat.id === "exit-b-refused" ? { id: beat.id, label: beat.label, status: "SUCCESS", txHash: beat.txHash, ledger: beat.ledger, closedAt: beat.closedAt } : beat));
    const end = play([{ type: "start" }, ...eventsOf(cleared), { type: "done", record, summary: summaryOf(record) }]);
    expect(end.status).toBe("failed");
    if (end.status === "failed") expect(end.failure.detail).toBe("the run recorded no refused exit");
  });

  it("marks the running step failed when the run fails, and keeps the reason", () => {
    const failure = { kind: "friendbot" as const, reason: FAILURE_TEXT.friendbot, detail: "Friendbot could not fund G: HTTP 400: no" };
    const end = play([{ type: "start" }, { type: "chapter", step: 1, title: "Setup (mocks)" }, { type: "failed", failure }]);
    expect(end).toEqual({ status: "failed", steps: end.steps, failure });
    expect(states(end)).toEqual(["failed", ...Array(9).fill("pending")]);
  });

  it("marks a step with an unexpected failed transaction failed", () => {
    const beat: Beat = { id: "exit-a", label: "x", status: "FAILED", txHash: "ab", ledger: 1, closedAt: "2026-12-22T00:00:00.000Z" };
    const end = play([{ type: "start" }, { type: "chapter", step: 4, title: "t" }, { type: "beat", beat }, { type: "chapter", step: 5, title: "t" }]);
    expect(end.steps[3]?.state).toBe("failed");
    expect(isExpectedRefusal(beat)).toBe(false);
  });

  it("offers Run, Cancel and Run again at the right moments", () => {
    expect(canRun(IDLE)).toBe(true);
    const running = reduce(IDLE, { type: "start" });
    expect([canRun(running), canCancel(running)]).toEqual([false, true]);
    const cancelling = reduce(running, { type: "cancel" });
    expect(cancelling).toMatchObject({ status: "running", cancelling: true });
    expect(canCancel(cancelling)).toBe(false);
    expect(reduce(cancelling, { type: "start" })).toBe(cancelling);
    const cancelled = reduce(cancelling, { type: "failed", failure: { kind: "cancelled", reason: FAILURE_TEXT.cancelled, detail: "the run was cancelled" } });
    expect(canRun(cancelled)).toBe(true);
    const again = reduce(cancelled, { type: "start" });
    expect(again).toEqual({ status: "running", steps: freshSteps(), cancelling: false });
    expect(reduce(cancelled, { type: "reset" })).toBe(IDLE);
  });

  it("ignores events that do not belong to a running run", () => {
    expect(reduce(IDLE, { type: "chapter", step: 1, title: "Setup (mocks)" })).toBe(IDLE);
    expect(reduce(IDLE, { type: "cancel" })).toBe(IDLE);
    const running = reduce(IDLE, { type: "start" });
    expect(reduce(running, { type: "chapter", step: 11, title: "Summary" })).toBe(running);
  });
});
```

- [ ] **Step 2: Run it and watch it fail**

Run: `npm --prefix web run test -- test/run/machine.test.ts`
Where: Windows, repo root (PowerShell or Git Bash)
Expected: FAIL: vitest cannot load `src/run/machine.ts`, which Step 3 creates

- [ ] **Step 3: Create `web/src/run/machine.ts`**

```ts
import { CHAPTERS, SETUP_LABEL } from "../data/reference-run";
import { explorerUrl } from "../ui/format";
import { FAILURE_TEXT, type RunFailure } from "./failure";
import type { Beat, BrowserRun } from "./shared";
import type { RunSummary } from "./summary";

/**
 * The "Run the story" panel's state (spec section 8.6), as a pure reducer: no network and no React
 * here. The engine emits events and the hook folds them in. A run ends `done` only when the engine
 * reports a record that passed the evidence gate and every step finished; anything else ends `failed`,
 * so a failed run is never shown as a success.
 */

/** `failed-as-expected` is holder B's refused exit: a step whose failure the story requires. */
export type StepState = "pending" | "running" | "success" | "failed-as-expected" | "failed";

/** A recorded transaction with its stellar.expert link; `expected` marks the refusal the story requires. */
export interface RunBeat extends Beat {
  url: string;
  expected: boolean;
}

export interface RunStep {
  /** The step `npm run demo` prints, 1 to 10: how the engine's chapter events name it. */
  step: number;
  /** The chapter's number on the page, 1 to 9; `undefined` for the setup before the story. */
  number: number | undefined;
  title: string;
  state: StepState;
  beats: RunBeat[];
}

export type RunState =
  | { status: "idle"; steps: RunStep[] }
  | { status: "running"; steps: RunStep[]; cancelling: boolean }
  | { status: "done"; steps: RunStep[]; record: BrowserRun; summary: RunSummary }
  | { status: "failed"; steps: RunStep[]; failure: RunFailure };

export type RunEvent =
  | { type: "start" }
  | { type: "chapter"; step: number; title: string }
  | { type: "beat"; beat: Beat }
  | { type: "cancel" }
  | { type: "done"; record: BrowserRun; summary: RunSummary }
  | { type: "failed"; failure: RunFailure }
  | { type: "reset" };

/** The setup ("Before the story", unnumbered), then the nine chapters numbered 1 to 9, as the Reference run panel lists them. */
export const STEPS: ReadonlyArray<{ step: number; number: number | undefined; title: string }> = [
  { step: 1, number: undefined, title: SETUP_LABEL },
  ...CHAPTERS.map(({ step, number, title }) => ({ step, number, title })),
];

export function freshSteps(): RunStep[] {
  return STEPS.map(({ step, number, title }) => ({ step, number, title, state: "pending", beats: [] }));
}

export const IDLE: RunState = { status: "idle", steps: freshSteps() };

/** Holder B's pre-signed exit, refused on-chain by the desk with SellerNotAuthorized (code 4): the failure the story requires. */
export function isExpectedRefusal(beat: Beat): boolean {
  return beat.id === "exit-b-refused" && beat.status === "FAILED" && beat.contractError?.code === 4 && beat.contractError.name === "SellerNotAuthorized";
}

/** A finished step: failed if any transaction failed unexpectedly, failed-as-expected if it holds the required refusal. */
function closed(step: RunStep): RunStep {
  if (step.state !== "running") return step;
  if (step.beats.some((beat) => beat.status === "FAILED" && !beat.expected)) return { ...step, state: "failed" };
  return { ...step, state: step.beats.some((beat) => beat.expected) ? "failed-as-expected" : "success" };
}

const closeRunning = (steps: RunStep[]): RunStep[] => steps.map(closed);

export function reduce(state: RunState, event: RunEvent): RunState {
  switch (event.type) {
    case "start":
      return state.status === "running" ? state : { status: "running", steps: freshSteps(), cancelling: false };
    case "reset":
      return state.status === "running" ? state : IDLE;
    case "cancel":
      return state.status === "running" ? { ...state, cancelling: true } : state;
    case "chapter": {
      if (state.status !== "running" || !STEPS.some((row) => row.step === event.step)) return state;
      const steps = closeRunning(state.steps).map((step) => (step.step === event.step ? { ...step, state: "running" as const, beats: [] } : step));
      return { ...state, steps };
    }
    case "beat": {
      if (state.status !== "running") return state;
      const beat: RunBeat = { ...event.beat, url: explorerUrl("tx", event.beat.txHash), expected: isExpectedRefusal(event.beat) };
      return { ...state, steps: state.steps.map((step) => (step.state === "running" ? { ...step, beats: [...step.beats, beat] } : step)) };
    }
    case "failed": {
      if (state.status !== "running") return state;
      // Every transaction went through when only the evidence gate failed: the steps keep their results, the run still fails.
      const steps =
        event.failure.kind === "evidence"
          ? closeRunning(state.steps)
          : state.steps.map((step) => (step.state === "running" ? { ...step, state: "failed" as const } : step));
      return { status: "failed", steps, failure: event.failure };
    }
    case "done": {
      if (state.status !== "running") return state;
      const steps = closeRunning(state.steps);
      const unfinished = steps.find((step) => step.state === "pending" || step.state === "failed");
      if (unfinished !== undefined || !steps.some((step) => step.state === "failed-as-expected")) {
        const detail = unfinished === undefined ? "the run recorded no refused exit" : `step ${unfinished.step} (${unfinished.title}) is ${unfinished.state}`;
        return { status: "failed", steps, failure: { kind: "story", reason: FAILURE_TEXT.story, detail } };
      }
      return { status: "done", steps, record: event.record, summary: event.summary };
    }
  }
}

/** Run (or Run again) is offered whenever no run is going. */
export const canRun = (state: RunState): boolean => state.status !== "running";
/** Cancel is offered while a run is going and not already cancelling. */
export const canCancel = (state: RunState): boolean => state.status === "running" && !state.cancelling;
```

- [ ] **Step 4: Run the gate**

Run: `npm --prefix web run test -- test/run/machine.test.ts test/typecheck.test.ts`
Where: Windows, repo root (PowerShell or Git Bash)
Expected: Test Files  2 passed (2)

- [ ] **Step 5: Commit (orchestrator-performed; no agent runs this)**

The orchestrator re-runs the gate, scope-checks the worktree against `Files:`, and commits exactly those paths with this message.
Message: `feat(web-run): the run panel's state machine, never showing a failed run as done`

---

### Task 9: Web: the engine, with Cancel and time limits

**Files:**
- Create: `web/src/run/cancel.ts`
- Create: `web/src/run/engine.ts`
- Test: `web/test/run/cancel.test.ts`
- Test: `web/test/run/engine.test.ts`

**Depends on:** Task 5, Task 6, Task 7, Task 8
**Effort:** high
**Model tier:** top
**Provides:** `RPC_TIMEOUT_MS = 90_000; guarded<T>(promise: Promise<T>, signal: AbortSignal, ms: number, what: string): Promise<T>; cancellableRpc(server: RpcLike, signal: AbortSignal, ms?: number): RpcLike; type BrowserFetch; cancellableFetch(fetchFn: BrowserFetch, signal: AbortSignal, ms?: number): FetchLike; interface EngineDeps { config; fetchFn; server?; loadWasm; sums; steps; page; userAgent; now? }; type PageFetch; interface PageLike; browserDeps(page?: PageLike): EngineDeps; runInBrowser(emit: (event: RunEvent) => void, signal: AbortSignal, deps: EngineDeps): Promise<void>`
**Requires:** `web/src/run/shared.ts re-exports the root package's runDemo, evidenceOf, LIVE_STEPS, demoContext, loadConfig, browserRun, checkBrowserRun, BROWSER_RUN_FILE, parseWasmSums, wasmHashHex, SubmitFailed, SimulationFailed, TxFailed and their types, on one @stellar/stellar-sdk (resolve.dedupe in vite.config.ts and vitest.config.ts, paths in tsconfig.json); web/test/support/fake-run.ts: fakeNetwork(desk?), fakeRecord(), FAKE_SUMS, FAKE_WASM, fetchOk, CHROME, FakeRpc, ModelDesk`, `web/scripts/sync-wasm.mjs (npm predev and prebuild: copies wasm/*.wasm into web/public/wasm/, which git ignores, after checking wasm/SHA256SUMS; prints WASM SYNC OK); BUNDLED_SUMS: WasmSums; WASM_FILES; class WasmMismatch; wasmUrl(file: string, sha256: string, base?: string): string; type WasmFetch; loadWasm(fetchFn: WasmFetch, sums?: WasmSums, base?: string, signal?: AbortSignal): Promise<WasmFiles>`, `type FailureKind = "wasm" | "friendbot" | "network" | "rejected" | "story" | "evidence" | "cancelled"; interface RunFailure { kind; reason; detail }; FAILURE_TEXT: Record<FailureKind, string>; class RunCancelled; class RunTimeout; class EvidenceFailed; failureOf(error: unknown, aborted: boolean): RunFailure; interface RunSummary { recordedAt; transactions; exit; refused; unaffected; lp; desk }; summaryOf(record: BrowserRun): RunSummary; recordFile(record: BrowserRun): { name; type; text }`, `type StepState = "pending" | "running" | "success" | "failed-as-expected" | "failed"; interface RunBeat extends Beat { url; expected }; interface RunStep { step; number; title; state; beats }; type RunState (idle | running { cancelling } | done { record; summary } | failed { failure }); type RunEvent (start | chapter | beat | cancel | done | failed | reset); STEPS; freshSteps(): RunStep[]; IDLE: RunState; isExpectedRefusal(beat: Beat): boolean; reduce(state: RunState, event: RunEvent): RunState; canRun(state: RunState): boolean; canCancel(state: RunState): boolean`

Upstream interfaces this task uses (provided by the tasks it depends on):

```text
web/src/run/shared.ts re-exports the root package's runDemo, evidenceOf, LIVE_STEPS, demoContext, loadConfig, browserRun, checkBrowserRun, BROWSER_RUN_FILE, parseWasmSums, wasmHashHex, SubmitFailed, SimulationFailed, TxFailed and their types, on one @stellar/stellar-sdk (resolve.dedupe in vite.config.ts and vitest.config.ts, paths in tsconfig.json); web/test/support/fake-run.ts: fakeNetwork(desk?), fakeRecord(), FAKE_SUMS, FAKE_WASM, fetchOk, CHROME, FakeRpc, ModelDesk
web/scripts/sync-wasm.mjs (npm predev and prebuild: copies wasm/*.wasm into web/public/wasm/, which git ignores, after checking wasm/SHA256SUMS; prints WASM SYNC OK); BUNDLED_SUMS: WasmSums; WASM_FILES; class WasmMismatch; wasmUrl(file: string, sha256: string, base?: string): string; type WasmFetch; loadWasm(fetchFn: WasmFetch, sums?: WasmSums, base?: string, signal?: AbortSignal): Promise<WasmFiles>
type FailureKind = "wasm" | "friendbot" | "network" | "rejected" | "story" | "evidence" | "cancelled"; interface RunFailure { kind; reason; detail }; FAILURE_TEXT: Record<FailureKind, string>; class RunCancelled; class RunTimeout; class EvidenceFailed; failureOf(error: unknown, aborted: boolean): RunFailure; interface RunSummary { recordedAt; transactions; exit; refused; unaffected; lp; desk }; summaryOf(record: BrowserRun): RunSummary; recordFile(record: BrowserRun): { name; type; text }
type StepState = "pending" | "running" | "success" | "failed-as-expected" | "failed"; interface RunBeat extends Beat { url; expected }; interface RunStep { step; number; title; state; beats }; type RunState (idle | running { cancelling } | done { record; summary } | failed { failure }); type RunEvent (start | chapter | beat | cancel | done | failed | reset); STEPS; freshSteps(): RunStep[]; IDLE: RunState; isExpectedRefusal(beat: Beat): boolean; reduce(state: RunState, event: RunEvent): RunState; canRun(state: RunState): boolean; canCancel(state: RunState): boolean
```

Why (spec section 8.6; key safety, hence tier top): `runInBrowser` is the browser run: the committed wasm, then `runDemo` (the sequence `npm run demo` runs), then `evidenceOf` (the gate `npm run demo -- --record` applies) and `checkBrowserRun` (the gate Task 13 applies to the committed record). It emits a `done` event only after all three pass. The browser is the mock issuer, the holders and the LP: `runDemo` draws seven throwaway keypairs, and their secrets stay in that call's memory. No event, record or log line carries one (the test checks every emitted byte), and nothing touches web storage, IndexedDB, cookies or the Cache API. The story's code takes no AbortSignal, so the run's network access is wrapped instead. After Cancel every RPC and Friendbot call fails at once with `RunCancelled`, so the abandoned run stops at its next call. The engine reports the cancellation at once, not after the in-flight call returns. Any call that hangs fails after 90 s with the `network` reason; `pollTransaction` waits up to 60 s by itself. `browserDeps` reads only the page's location, user agent and `fetch`, and the testnet defaults (`loadConfig({})`: the page reads no environment variable). The CORS probe (spec section 8.6) found Friendbot and the Soroban RPC open to both page origins.

- [ ] **Step 1: Create `web/test/run/cancel.test.ts`**

```ts
import { Keypair } from "@stellar/stellar-sdk";
import { describe, expect, it } from "vitest";
import { cancellableFetch, cancellableRpc, guarded, RPC_TIMEOUT_MS } from "../../src/run/cancel";
import { RunCancelled, RunTimeout } from "../../src/run/failure";
import { FakeRpc } from "../support/fake-run";

const never = <T>(): Promise<T> => new Promise<T>(() => undefined);

describe("guarded", () => {
  it("settles as the call when it answers in time", async () => {
    await expect(guarded(Promise.resolve(7), new AbortController().signal, 1_000, "x")).resolves.toBe(7);
    await expect(guarded(Promise.reject(new Error("no")), new AbortController().signal, 1_000, "x")).rejects.toThrow("no");
  });

  it("fails a call that hangs", async () => {
    const hanging = guarded(never(), new AbortController().signal, 10, "pollTransaction");
    await expect(hanging).rejects.toBeInstanceOf(RunTimeout);
    await expect(hanging).rejects.toThrow("pollTransaction did not answer within 0.01 s");
  });

  it("fails a call at once when the run is cancelled", async () => {
    const controller = new AbortController();
    const call = guarded(never(), controller.signal, 60_000, "x");
    controller.abort();
    await expect(call).rejects.toBeInstanceOf(RunCancelled);
    await expect(guarded(Promise.resolve(1), controller.signal, 60_000, "x")).rejects.toBeInstanceOf(RunCancelled);
  });

  it("allows 90 s per call, more than pollTransaction's own 60 s", () => {
    expect(RPC_TIMEOUT_MS).toBe(90_000);
  });
});

describe("cancellableRpc and cancellableFetch", () => {
  it("pass calls through until Cancel, then never reach the network", async () => {
    const fake = new FakeRpc();
    const controller = new AbortController();
    const server = cancellableRpc(fake, controller.signal);
    const key = Keypair.random().publicKey();
    expect((await server.getAccount(key)).accountId()).toBe(key);
    controller.abort();
    await expect(server.getLedgerEntries()).rejects.toBeInstanceOf(RunCancelled);
    await expect(server.pollTransaction("ab")).rejects.toBeInstanceOf(RunCancelled);
  });

  it("hand the run's signal to every request", async () => {
    const controller = new AbortController();
    const seen: Array<AbortSignal | undefined> = [];
    const fetchFn = cancellableFetch(async (_url, init) => {
      seen.push(init?.signal);
      return { ok: true, status: 200, text: async () => "" };
    }, controller.signal);
    await fetchFn("https://friendbot.stellar.org?addr=G");
    expect(seen).toEqual([controller.signal]);
    controller.abort();
    await expect(fetchFn("https://friendbot.stellar.org?addr=G")).rejects.toBeInstanceOf(RunCancelled);
    expect(seen).toHaveLength(1);
  });
});
```

- [ ] **Step 2: Create `web/test/run/engine.test.ts`**

```ts
import { readdirSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { browserDeps, type EngineDeps, runInBrowser } from "../../src/run/engine";
import { reduce, type RunEvent, type RunState } from "../../src/run/machine";
import { checkBrowserRun, LIVE_STEPS } from "../../src/run/shared";
import { summaryOf } from "../../src/run/summary";
import { BUNDLED_SUMS, WasmMismatch } from "../../src/run/wasm";
import { CHROME, FAKE_SUMS, FAKE_WASM, fakeNetwork, fetchOk, ModelDesk } from "../support/fake-run";

const PAGE = "http://localhost:5173/app/";

/** Engine dependencies on the scripted fake network: the real story, the real checks, no network. */
function fakeDeps(desk?: () => ModelDesk) {
  const network = fakeNetwork(desk);
  const deps: EngineDeps = {
    config: network.config,
    fetchFn: fetchOk,
    server: network.server,
    loadWasm: async () => FAKE_WASM,
    sums: FAKE_SUMS,
    steps: network.steps,
    page: PAGE,
    userAgent: CHROME,
    now: () => new Date("2026-12-22T12:00:00.000Z"),
  };
  return { ...network, deps };
}

/** Runs the engine, folding its events the way the hook does. */
async function play(deps: EngineDeps, onEvent: (event: RunEvent, controller: AbortController) => void = () => undefined) {
  const controller = new AbortController();
  const events: RunEvent[] = [];
  let state: RunState = reduce({ status: "idle", steps: [] }, { type: "start" });
  await runInBrowser(
    (event) => {
      events.push(event);
      state = reduce(state, event);
      onEvent(event, controller);
    },
    controller.signal,
    deps,
  );
  return { events, state, terminal: events.filter((event) => event.type === "done" || event.type === "failed") };
}

const json = (value: unknown): string => JSON.stringify(value, (_key, v: unknown) => (typeof v === "bigint" ? v.toString() : v));

describe("runInBrowser", () => {
  it("runs the story, passes npm run demo's evidence gate and ends done with the record and its summary", async () => {
    const { deps } = fakeDeps();
    const { events, state, terminal } = await play(deps);
    expect(terminal).toHaveLength(1);
    expect(events.filter((event) => event.type === "chapter").map((event) => (event.type === "chapter" ? event.step : 0))).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
    expect(events.filter((event) => event.type === "beat")).toHaveLength(20);
    expect(state.status).toBe("done");
    if (state.status !== "done") return;
    expect(checkBrowserRun(state.record, FAKE_SUMS)).toEqual([]);
    expect(state.record.runner).toEqual({ page: PAGE, userAgent: CHROME });
    expect(state.record.run.recordedAt).toBe("2026-12-22T12:00:00.000Z");
    expect(state.summary).toEqual(summaryOf(state.record));
    expect(state.steps[4]?.state).toBe("failed-as-expected");
  });

  it("keeps the throwaway secrets out of everything it emits", async () => {
    const { deps, roles } = fakeDeps();
    const { events } = await play(deps);
    const emitted = json(events);
    for (const keypair of Object.values(roles)) {
      expect(emitted.includes(keypair.secret())).toBe(false);
      expect(emitted.includes(keypair.publicKey())).toBe(true);
    }
  });

  it("fails a run that does not pass the evidence gate, keeping what each step did", async () => {
    const { deps } = fakeDeps();
    const { state } = await play({ ...deps, sums: { ...FAKE_SUMS, desk: "0".repeat(64) } });
    expect(state.status).toBe("failed");
    if (state.status !== "failed") return;
    expect(state.failure.kind).toBe("evidence");
    expect(state.failure.detail).toContain("wasm hashes differ from wasm/SHA256SUMS");
    expect(state.steps.map((step) => step.state)).not.toContain("failed");
  });

  it("refuses a record from a browser that is not a person's", async () => {
    const { deps } = fakeDeps();
    const { state } = await play({ ...deps, userAgent: CHROME.replace("Chrome/", "HeadlessChrome/") });
    expect(state).toMatchObject({ status: "failed", failure: { kind: "evidence" } });
  });

  it("fails before any step when the wasm does not match", async () => {
    const { deps } = fakeDeps();
    const { events, state } = await play({ ...deps, loadWasm: async () => Promise.reject(new WasmMismatch("afterhours_desk.wasm", "hashes to 00")) });
    expect(events).toHaveLength(1);
    expect(state).toMatchObject({ status: "failed", failure: { kind: "wasm", detail: "afterhours_desk.wasm: hashes to 00" } });
  });

  it("fails with the story's reason when a check of the story fails", async () => {
    const { deps } = fakeDeps(() => new ModelDesk({ ignoreFreeze: true }));
    const { state } = await play(deps);
    expect(state).toMatchObject({ status: "failed", failure: { kind: "story" } });
    if (state.status === "failed") expect(state.failure.detail).toContain("cleared after the freeze");
    expect(state.steps[4]?.state).toBe("failed");
  });

  it("names Friendbot when it refuses to fund, and the network when the RPC is unreachable", async () => {
    const refused = fakeDeps();
    const friendbot = await play({ ...refused.deps, fetchFn: async () => ({ ok: false, status: 400, text: async () => "bad request" }) });
    expect(friendbot.state).toMatchObject({ status: "failed", failure: { kind: "friendbot" } });
    expect(friendbot.state.steps[0]?.state).toBe("failed");

    const offline = fakeDeps();
    offline.server.getAccount = async () => Promise.reject(new TypeError("Failed to fetch"));
    const network = await play(offline.deps);
    expect(network.state).toMatchObject({ status: "failed", failure: { kind: "network", detail: "Failed to fetch" } });
  });

  it("stops at Cancel: one cancelled ending, no event after it, nothing more sent", async () => {
    const { deps, server } = fakeDeps();
    const { events, state, terminal } = await play(deps, (event, controller) => {
      if (event.type === "chapter" && event.step === 2) controller.abort();
    });
    expect(terminal).toHaveLength(1);
    expect(events.at(-1)?.type).toBe("failed");
    expect(events.filter((event) => event.type === "chapter")).toHaveLength(2);
    expect(state).toMatchObject({ status: "failed", failure: { kind: "cancelled" } });
    const sent = server.sent.length;
    await new Promise((resolve) => setTimeout(resolve, 50));
    expect(server.sent.length).toBe(sent);
  });
});

describe("browserDeps", () => {
  it("runs on testnet's defaults with the page's own fetch, the bundled sums and the live steps", async () => {
    const asked: string[] = [];
    const deps = browserDeps({
      location: { origin: "https://dotman-bei.github.io", pathname: "/afterhours/app/" },
      navigator: { userAgent: CHROME },
      fetch: async (url: string) => {
        asked.push(url);
        return { ok: true, status: 200, text: async () => "", arrayBuffer: async () => new ArrayBuffer(0) };
      },
    });
    expect(deps.page).toBe("https://dotman-bei.github.io/afterhours/app/");
    expect(deps.userAgent).toBe(CHROME);
    expect(deps.config).toMatchObject({ rpcUrl: "https://soroban-testnet.stellar.org", friendbotUrl: "https://friendbot.stellar.org" });
    expect(deps.server).toBeUndefined();
    expect(deps.steps).toBe(LIVE_STEPS);
    expect(deps.sums).toBe(BUNDLED_SUMS);
    await deps.fetchFn("https://friendbot.stellar.org?addr=G");
    expect(asked).toEqual(["https://friendbot.stellar.org?addr=G"]);
  });
});

describe("the browser run's modules", () => {
  it("store nothing: no web storage, no IndexedDB, no cookies, no cache", () => {
    const dir = new URL("../../src/run/", import.meta.url);
    for (const name of readdirSync(dir)) {
      const source = readFileSync(new URL(name, dir), "utf8");
      expect(/\b(localStorage|sessionStorage|indexedDB|document\.cookie|caches)\b/.test(source), `src/run/${name}`).toBe(false);
    }
  });
});
```

- [ ] **Step 3: Run them and watch them fail**

Run: `npm --prefix web run test -- test/run/cancel.test.ts test/run/engine.test.ts`
Where: Windows, repo root (PowerShell or Git Bash)
Expected: FAIL: vitest cannot load `src/run/cancel.ts` and `src/run/engine.ts`, which Steps 4 and 5 create

- [ ] **Step 4: Create `web/src/run/cancel.ts`**

```ts
import { RunCancelled, RunTimeout } from "./failure";
import type { FetchLike, RpcLike } from "./shared";

/**
 * Cancel and time limits for the browser run (spec section 8.6). The story's code takes no
 * AbortSignal, so the run's network access is wrapped instead: after Cancel every call fails with
 * `RunCancelled`, and a call that hangs fails with `RunTimeout`. `pollTransaction` waits up to 60 s
 * by itself (`src/chain/rpc.ts`), inside the 90 s limit.
 */
export const RPC_TIMEOUT_MS = 90_000;

/** `promise`, unless `signal` aborts first (`RunCancelled`) or `ms` pass (`RunTimeout`). */
export function guarded<T>(promise: Promise<T>, signal: AbortSignal, ms: number, what: string): Promise<T> {
  promise.catch(() => undefined);
  if (signal.aborted) return Promise.reject(new RunCancelled());
  return new Promise<T>((resolve, reject) => {
    const onAbort = (): void => {
      clearTimeout(timer);
      reject(new RunCancelled());
    };
    const timer = setTimeout(() => {
      signal.removeEventListener("abort", onAbort);
      reject(new RunTimeout(what, ms));
    }, ms);
    signal.addEventListener("abort", onAbort, { once: true });
    promise.then(
      (value) => {
        clearTimeout(timer);
        signal.removeEventListener("abort", onAbort);
        resolve(value);
      },
      (error: unknown) => {
        clearTimeout(timer);
        signal.removeEventListener("abort", onAbort);
        reject(error);
      },
    );
  });
}

/** `server` with every call guarded by `signal` and `ms`; a call made after Cancel never reaches the network. */
export function cancellableRpc(server: RpcLike, signal: AbortSignal, ms: number = RPC_TIMEOUT_MS): RpcLike {
  const call = <T>(what: string, start: () => Promise<T>): Promise<T> => (signal.aborted ? Promise.reject(new RunCancelled()) : guarded(start(), signal, ms, what));
  return {
    getAccount: (address) => call("getAccount", () => server.getAccount(address)),
    simulateTransaction: (tx) => call("simulateTransaction", () => server.simulateTransaction(tx)),
    sendTransaction: (tx) => call("sendTransaction", () => server.sendTransaction(tx)),
    pollTransaction: (hash, opts) => call("pollTransaction", () => server.pollTransaction(hash, opts)),
    getLedgerEntries: (...keys) => call("getLedgerEntries", () => server.getLedgerEntries(...keys)),
  };
}

/** The browser's `fetch`, as the run calls it for Friendbot. */
export type BrowserFetch = (url: string, init?: { signal?: AbortSignal }) => Promise<{ ok: boolean; status: number; text(): Promise<string> }>;

/** `fetchFn` with the run's signal passed to every request and the same limits. */
export function cancellableFetch(fetchFn: BrowserFetch, signal: AbortSignal, ms: number = RPC_TIMEOUT_MS): FetchLike {
  return (url) => (signal.aborted ? Promise.reject(new RunCancelled()) : guarded(fetchFn(url, { signal }), signal, ms, "Friendbot"));
}
```

- [ ] **Step 5: Create `web/src/run/engine.ts`**

```ts
import { type BrowserFetch, cancellableFetch, cancellableRpc } from "./cancel";
import { EvidenceFailed, failureOf, RunCancelled } from "./failure";
import type { RunEvent } from "./machine";
import {
  browserRun,
  type BrowserRun,
  type ChainConfig,
  checkBrowserRun,
  type DemoContext,
  type DemoSteps,
  demoContext,
  evidenceOf,
  LIVE_STEPS,
  loadConfig,
  type RpcLike,
  runDemo,
  type WasmFiles,
  type WasmSums,
} from "./shared";
import { summaryOf } from "./summary";
import { BUNDLED_SUMS, loadWasm } from "./wasm";

/**
 * The browser run (spec section 8.6): `npm run demo`'s own sequence (`runDemo`) on Stellar testnet
 * from the visitor's browser, then `npm run demo -- --record`'s own evidence gate (`evidenceOf`) and
 * the browser-run check (`checkBrowserRun`). The browser is the mock issuer, the holders and the LP:
 * `runDemo` draws throwaway keypairs, which live in this function's memory and nowhere else, and
 * Friendbot funds them. Nothing is stored; the record holds public keys only.
 */
export interface EngineDeps {
  config: ChainConfig;
  /** Friendbot requests go through it. */
  fetchFn: BrowserFetch;
  /** The RPC. Omitted, the run uses `demoContext`'s `rpc.Server` on `config.rpcUrl`. */
  server?: RpcLike;
  /** The committed wasm, fetched and checked against `sums`. */
  loadWasm: (signal: AbortSignal) => Promise<WasmFiles>;
  /** The hashes in `wasm/SHA256SUMS`. */
  sums: WasmSums;
  steps: DemoSteps;
  /** The page the run starts from (origin and path) and the browser's user agent, for the record. */
  page: string;
  userAgent: string;
  now?: () => Date;
}

/** The page's `fetch`, as the run uses it: Friendbot reads text, the wasm loader reads bytes. */
export type PageFetch = (
  url: string,
  init?: { signal?: AbortSignal },
) => Promise<{ ok: boolean; status: number; text(): Promise<string>; arrayBuffer(): Promise<ArrayBuffer> }>;

/** What `browserDeps` reads from the page. */
export interface PageLike {
  location: { origin: string; pathname: string };
  navigator: { userAgent: string };
  fetch: PageFetch;
}

/** The real run's dependencies: testnet defaults (the page reads no environment), the page's `fetch`, the bundled sums. */
export function browserDeps(page: PageLike = globalThis as unknown as PageLike): EngineDeps {
  const fetchFn: PageFetch = (url, init) => page.fetch(url, init);
  return {
    config: loadConfig({}),
    fetchFn,
    loadWasm: (signal) => loadWasm(fetchFn, BUNDLED_SUMS, undefined, signal),
    sums: BUNDLED_SUMS,
    steps: LIVE_STEPS,
    page: `${page.location.origin}${page.location.pathname}`,
    userAgent: page.navigator.userAgent,
  };
}

/** Settles as `work`, or rejects with `RunCancelled` the moment `signal` aborts. */
function untilCancelled<T>(work: Promise<T>, signal: AbortSignal): Promise<T> {
  work.catch(() => undefined);
  if (signal.aborted) return Promise.reject(new RunCancelled());
  return new Promise<T>((resolve, reject) => {
    const onAbort = (): void => reject(new RunCancelled());
    signal.addEventListener("abort", onAbort, { once: true });
    work
      .then(resolve, reject)
      .finally(() => signal.removeEventListener("abort", onAbort));
  });
}

/**
 * Runs the whole story once. Emits `chapter` and `beat` events as the run goes, then exactly one
 * `done` (the record passed every check) or `failed` (with the reason); it never throws.
 */
export async function runInBrowser(emit: (event: RunEvent) => void, signal: AbortSignal, deps: EngineDeps): Promise<void> {
  const lines: string[] = [];
  const base = demoContext(deps.config, (line) => lines.push(line), cancellableFetch(deps.fetchFn, signal));
  const ctx: DemoContext = {
    ...base,
    server: cancellableRpc(deps.server ?? base.server, signal),
    onChapter: (step, title) => {
      if (!signal.aborted) emit({ type: "chapter", step, title });
    },
    onBeat: (beat) => {
      if (!signal.aborted) emit({ type: "beat", beat });
    },
  };
  const work = async (): Promise<BrowserRun> => {
    const wasm = await deps.loadWasm(signal);
    const run = await runDemo(ctx, wasm, deps.steps);
    const recordedAt = (deps.now?.() ?? new Date()).toISOString();
    const { reference, transcript, problems } = evidenceOf(ctx, run, lines, deps.sums, recordedAt);
    if (problems.length > 0) throw new EvidenceFailed(problems);
    const record = browserRun(reference, transcript, deps.page, deps.userAgent);
    const recordProblems = checkBrowserRun(record, deps.sums);
    if (recordProblems.length > 0) throw new EvidenceFailed(recordProblems);
    return record;
  };
  try {
    const record = await untilCancelled(work(), signal);
    emit({ type: "done", record, summary: summaryOf(record) });
  } catch (error) {
    emit({ type: "failed", failure: failureOf(error, signal.aborted) });
  }
}
```

- [ ] **Step 6: Run the gate**

Run: `npm --prefix web run test -- test/run/cancel.test.ts test/run/engine.test.ts test/typecheck.test.ts`
Where: Windows, repo root (PowerShell or Git Bash)
Expected: Test Files  3 passed (3)

- [ ] **Step 7: Commit (orchestrator-performed; no agent runs this)**

The orchestrator re-runs the gate, scope-checks the worktree against `Files:`, and commits exactly those paths with this message.
Message: `feat(web-run): the in-browser engine: npm run demo's story and checks, cancellable, with time limits`

---

### Task 10: Web: the run's ways in: useStoryRun for the panel, the console for the human gate, the record download

**Files:**
- Create: `web/src/hooks/useStoryRun.ts`
- Create: `web/src/run/download.ts`
- Create: `web/src/run/console.ts`
- Test: `web/test/hooks/useStoryRun.test.tsx`
- Test: `web/test/run/console.test.ts`

**Depends on:** Task 7, Task 8, Task 9
**Effort:** medium
**Provides:** `type StartRun = (emit, signal) => Promise<void>; startInBrowser: StartRun; interface StoryRun { state; run; cancel; canRun; canCancel }; useStoryRun(start?: StartRun): StoryRun; downloadRecord(record: BrowserRun, doc?: DocumentLike, urls?: UrlLike): void; CONSOLE_INTRO; consoleLine(event: RunEvent): string | undefined; runFromConsole(options?: ConsoleOptions): Promise<RunState> (on the dev server: (await import("/src/run/console.ts")).runFromConsole())`
**Requires:** `type FailureKind = "wasm" | "friendbot" | "network" | "rejected" | "story" | "evidence" | "cancelled"; interface RunFailure { kind; reason; detail }; FAILURE_TEXT: Record<FailureKind, string>; class RunCancelled; class RunTimeout; class EvidenceFailed; failureOf(error: unknown, aborted: boolean): RunFailure; interface RunSummary { recordedAt; transactions; exit; refused; unaffected; lp; desk }; summaryOf(record: BrowserRun): RunSummary; recordFile(record: BrowserRun): { name; type; text }`, `type StepState = "pending" | "running" | "success" | "failed-as-expected" | "failed"; interface RunBeat extends Beat { url; expected }; interface RunStep { step; number; title; state; beats }; type RunState (idle | running { cancelling } | done { record; summary } | failed { failure }); type RunEvent (start | chapter | beat | cancel | done | failed | reset); STEPS; freshSteps(): RunStep[]; IDLE: RunState; isExpectedRefusal(beat: Beat): boolean; reduce(state: RunState, event: RunEvent): RunState; canRun(state: RunState): boolean; canCancel(state: RunState): boolean`, `RPC_TIMEOUT_MS = 90_000; guarded<T>(promise: Promise<T>, signal: AbortSignal, ms: number, what: string): Promise<T>; cancellableRpc(server: RpcLike, signal: AbortSignal, ms?: number): RpcLike; type BrowserFetch; cancellableFetch(fetchFn: BrowserFetch, signal: AbortSignal, ms?: number): FetchLike; interface EngineDeps { config; fetchFn; server?; loadWasm; sums; steps; page; userAgent; now? }; type PageFetch; interface PageLike; browserDeps(page?: PageLike): EngineDeps; runInBrowser(emit: (event: RunEvent) => void, signal: AbortSignal, deps: EngineDeps): Promise<void>`

Upstream interfaces this task uses (provided by the tasks it depends on):

```text
type FailureKind = "wasm" | "friendbot" | "network" | "rejected" | "story" | "evidence" | "cancelled"; interface RunFailure { kind; reason; detail }; FAILURE_TEXT: Record<FailureKind, string>; class RunCancelled; class RunTimeout; class EvidenceFailed; failureOf(error: unknown, aborted: boolean): RunFailure; interface RunSummary { recordedAt; transactions; exit; refused; unaffected; lp; desk }; summaryOf(record: BrowserRun): RunSummary; recordFile(record: BrowserRun): { name; type; text }
type StepState = "pending" | "running" | "success" | "failed-as-expected" | "failed"; interface RunBeat extends Beat { url; expected }; interface RunStep { step; number; title; state; beats }; type RunState (idle | running { cancelling } | done { record; summary } | failed { failure }); type RunEvent (start | chapter | beat | cancel | done | failed | reset); STEPS; freshSteps(): RunStep[]; IDLE: RunState; isExpectedRefusal(beat: Beat): boolean; reduce(state: RunState, event: RunEvent): RunState; canRun(state: RunState): boolean; canCancel(state: RunState): boolean
RPC_TIMEOUT_MS = 90_000; guarded<T>(promise: Promise<T>, signal: AbortSignal, ms: number, what: string): Promise<T>; cancellableRpc(server: RpcLike, signal: AbortSignal, ms?: number): RpcLike; type BrowserFetch; cancellableFetch(fetchFn: BrowserFetch, signal: AbortSignal, ms?: number): FetchLike; interface EngineDeps { config; fetchFn; server?; loadWasm; sums; steps; page; userAgent; now? }; type PageFetch; interface PageLike; browserDeps(page?: PageLike): EngineDeps; runInBrowser(emit: (event: RunEvent) => void, signal: AbortSignal, deps: EngineDeps): Promise<void>
```

Why (spec section 8.6): the Step 1.5 run panel needs state and actions, not an engine. `useStoryRun` gives it the reducer's state, `run` (Run, and Run again once a run has ended), `cancel`, and whether each is offered. Nothing runs until `run()`, and leaving the page cancels a run. The human gate (Task 13) needs a real run in a person's browser before the panel exists. `runFromConsole` runs the same engine from the devtools console of the dev server's `/app/`, prints each step and transaction with its link, and downloads the record when the run passes the gate. `downloadRecord` is the panel's download control too: it saves `browser-run-testnet.json` only when asked, and the page itself stores nothing. The hook test is a React test (jsdom) on a fake engine. The console test runs the real engine on the fake network in Node, because the SDK's XDR checks reject jsdom's `Uint8Array`.

- [ ] **Step 1: Create `web/test/hooks/useStoryRun.test.tsx`**

```tsx
// @vitest-environment jsdom
import { readFileSync } from "node:fs";
import { act, cleanup, renderHook } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { type StartRun, useStoryRun } from "../../src/hooks/useStoryRun";
import { FAILURE_TEXT } from "../../src/run/failure";
import { type RunEvent, STEPS } from "../../src/run/machine";
import type { Beat, BrowserRun } from "../../src/run/shared";
import type { RunSummary } from "../../src/run/summary";

afterEach(cleanup);

/** A fake engine the test drives: each start is recorded with its emit and signal. */
function scripted() {
  const runs: Array<{ emit: (event: RunEvent) => void; signal: AbortSignal }> = [];
  const start: StartRun = (emit, signal) =>
    new Promise<void>((resolve) => {
      runs.push({ emit, signal });
      signal.addEventListener("abort", () => resolve());
    });
  return { runs, start };
}

const beat = (id: string, status: Beat["status"] = "SUCCESS"): Beat => ({
  id,
  label: id,
  status,
  txHash: `${id}-hash`,
  ledger: 7,
  closedAt: "2026-12-22T12:00:00.000Z",
  ...(status === "FAILED" ? { contractError: { code: 4, name: "SellerNotAuthorized" as const, source: "tx-diagnostics" as const } } : {}),
});

/** Every step, one transaction each, holder B's refused exit in step 5, then done. */
function wholeRun(emit: (event: RunEvent) => void): void {
  for (const { step, title } of STEPS) {
    emit({ type: "chapter", step, title });
    emit({ type: "beat", beat: step === 5 ? beat("exit-b-refused", "FAILED") : beat(`step-${step}`) });
  }
  emit({ type: "done", record: {} as BrowserRun, summary: {} as RunSummary });
}

describe("useStoryRun", () => {
  it("does nothing until Run, then shows each step as the run goes, and ends done", () => {
    const { runs, start } = scripted();
    const { result } = renderHook(() => useStoryRun(start));
    expect(runs).toHaveLength(0);
    expect(result.current.state.status).toBe("idle");
    expect(result.current.canRun).toBe(true);
    act(() => result.current.run());
    act(() => result.current.run());
    expect(runs).toHaveLength(1);
    expect(result.current).toMatchObject({ canRun: false, canCancel: true, state: { status: "running" } });
    act(() => runs[0]?.emit({ type: "chapter", step: 1, title: "Setup (mocks)" }));
    expect(result.current.state.steps[0]?.state).toBe("running");
    act(() => wholeRun((event) => runs[0]?.emit(event)));
    expect(result.current.state.status).toBe("done");
    expect(result.current.state.steps[4]?.state).toBe("failed-as-expected");
    expect(result.current.canRun).toBe(true);
  });

  it("cancels: aborts the run's signal and ends with the cancelled reason, then runs again from fresh", () => {
    const { runs, start } = scripted();
    const { result } = renderHook(() => useStoryRun(start));
    act(() => result.current.run());
    act(() => runs[0]?.emit({ type: "chapter", step: 1, title: "Setup (mocks)" }));
    act(() => result.current.cancel());
    expect(runs[0]?.signal.aborted).toBe(true);
    expect(result.current).toMatchObject({ canCancel: false, state: { status: "running", cancelling: true } });
    act(() => runs[0]?.emit({ type: "failed", failure: { kind: "cancelled", reason: FAILURE_TEXT.cancelled, detail: "the run was cancelled" } }));
    expect(result.current.state).toMatchObject({ status: "failed", failure: { kind: "cancelled" } });
    act(() => result.current.run());
    expect(runs).toHaveLength(2);
    expect(result.current.state.steps.map((step) => step.state)).toEqual(Array(10).fill("pending"));
  });

  it("cancels the run when the page goes away, and ignores what it emits after", () => {
    const { runs, start } = scripted();
    const { result, unmount } = renderHook(() => useStoryRun(start));
    act(() => result.current.run());
    unmount();
    expect(runs[0]?.signal.aborted).toBe(true);
    expect(() => runs[0]?.emit({ type: "chapter", step: 2, title: "Deploy from the committed wasm" })).not.toThrow();
  });

  it("reports an engine that throws as a failed run", async () => {
    const start: StartRun = async () => Promise.reject(new Error("engine broke"));
    const { result } = renderHook(() => useStoryRun(start));
    await act(async () => result.current.run());
    expect(result.current.state).toMatchObject({ status: "failed", failure: { kind: "story", detail: "engine broke" } });
  });

  it("stores nothing", () => {
    const source = readFileSync("src/hooks/useStoryRun.ts", "utf8");
    expect(/\b(localStorage|sessionStorage|indexedDB|document\.cookie|caches)\b/.test(source)).toBe(false);
  });
});
```

- [ ] **Step 2: Create `web/test/run/console.test.ts`**

```ts
import { afterEach, describe, expect, it, vi } from "vitest";
import { CONSOLE_INTRO, consoleLine, runFromConsole } from "../../src/run/console";
import { downloadRecord } from "../../src/run/download";
import type { EngineDeps } from "../../src/run/engine";
import { type BrowserRun, checkBrowserRun } from "../../src/run/shared";
import { explorerUrl } from "../../src/ui/format";
import { CHROME, FAKE_SUMS, FAKE_WASM, fakeNetwork, fakeRecord, fetchOk } from "../support/fake-run";

afterEach(() => {
  vi.useRealTimers();
});

function fakeDeps(sums = FAKE_SUMS): EngineDeps {
  const { server, config, steps } = fakeNetwork();
  return { config, fetchFn: fetchOk, server, loadWasm: async () => FAKE_WASM, sums, steps, page: "http://localhost:5173/app/", userAgent: CHROME };
}

describe("runFromConsole", () => {
  it("prints every step and transaction and saves a record that passes the gate", async () => {
    const lines: string[] = [];
    const saved: BrowserRun[] = [];
    const state = await runFromConsole({ deps: fakeDeps(), log: (line) => lines.push(line), save: (record) => saved.push(record) });
    expect(state.status).toBe("done");
    expect(lines[0]).toBe(CONSOLE_INTRO);
    expect(lines).toContain("1. Setup (mocks)");
    expect(lines).toContain("10. The LP's result");
    expect(lines.filter((line) => line.includes("https://stellar.expert/explorer/testnet/tx/"))).toHaveLength(20);
    expect(lines.at(-1)).toBe("DONE: 20 transactions passed the evidence gate. Downloaded browser-run-testnet.json: commit it as docs/evidence/browser-run-testnet.json.");
    expect(saved).toHaveLength(1);
    expect(checkBrowserRun(saved[0], FAKE_SUMS)).toEqual([]);
  });

  it("saves nothing when the run fails, and says why", async () => {
    const lines: string[] = [];
    const saved: BrowserRun[] = [];
    const state = await runFromConsole({ deps: fakeDeps({ ...FAKE_SUMS, navFeed: "0".repeat(64) }), log: (line) => lines.push(line), save: (record) => saved.push(record) });
    expect(state.status).toBe("failed");
    expect(saved).toEqual([]);
    expect(lines.at(-1)).toMatch(/^FAILED \(evidence\): The finished run did not pass/);
  });

  it("prints a refused transaction as FAILED with its link", () => {
    const beat = { id: "exit-b-refused", label: "Holder B's pre-signed exit fails on-chain: SellerNotAuthorized", status: "FAILED" as const, txHash: "ab", ledger: 1, closedAt: "" };
    expect(consoleLine({ type: "beat", beat })).toBe(`  FAILED ${beat.label}  ${explorerUrl("tx", "ab")}`);
    expect(consoleLine({ type: "cancel" })).toBeUndefined();
  });
});

describe("downloadRecord", () => {
  it("downloads the record as browser-run-testnet.json, then releases the blob", async () => {
    vi.useFakeTimers();
    const { record } = await fakeRecord();
    const link = { href: "", download: "", click: vi.fn() };
    const urls = { createObjectURL: vi.fn((_blob: Blob) => "blob:afterhours"), revokeObjectURL: vi.fn() };
    downloadRecord(record, { createElement: () => link }, urls);
    expect(link).toMatchObject({ href: "blob:afterhours", download: "browser-run-testnet.json" });
    expect(link.click).toHaveBeenCalledOnce();
    const blob = urls.createObjectURL.mock.calls[0]?.[0];
    expect(blob?.type).toBe("application/json");
    expect(JSON.parse((await blob?.text()) ?? "")).toEqual(record);
    expect(urls.revokeObjectURL).not.toHaveBeenCalled();
    vi.advanceTimersByTime(1_000);
    expect(urls.revokeObjectURL).toHaveBeenCalledWith("blob:afterhours");
  });
});
```

- [ ] **Step 3: Run them and watch them fail**

Run: `npm --prefix web run test -- test/hooks/useStoryRun.test.tsx test/run/console.test.ts`
Where: Windows, repo root (PowerShell or Git Bash)
Expected: FAIL: vitest cannot load `src/hooks/useStoryRun.ts` and `src/run/console.ts`, which Steps 4 to 6 create

- [ ] **Step 4: Create `web/src/run/download.ts`**

```ts
import type { BrowserRun } from "./shared";
import { recordFile } from "./summary";

/** The parts of `document` and `URL` a download needs; tests pass fakes. */
export interface DocumentLike {
  createElement(tag: "a"): { href: string; download: string; click(): void };
}
export interface UrlLike {
  createObjectURL(blob: Blob): string;
  revokeObjectURL(url: string): void;
}

/**
 * Saves a finished run's record through the browser's own download, as `browser-run-testnet.json`.
 * Only when the visitor asks: the page itself stores nothing (spec section 8.6).
 */
export function downloadRecord(record: BrowserRun, doc: DocumentLike = document, urls: UrlLike = URL): void {
  const file = recordFile(record);
  const href = urls.createObjectURL(new Blob([file.text], { type: file.type }));
  const link = doc.createElement("a");
  link.href = href;
  link.download = file.name;
  link.click();
  setTimeout(() => urls.revokeObjectURL(href), 1_000);
}
```

- [ ] **Step 5: Create `web/src/run/console.ts`**

```ts
import { explorerUrl } from "../ui/format";
import { downloadRecord } from "./download";
import { browserDeps, type EngineDeps, runInBrowser } from "./engine";
import { IDLE, reduce, type RunEvent, type RunState } from "./machine";
import type { BrowserRun } from "./shared";

/**
 * The browser run from the devtools console: the frontend-run human gate's way in, before and
 * besides the run panel. On the dev server's `/app/`, run
 * `(await import("/src/run/console.ts")).runFromConsole()`. It prints each step and transaction as
 * the run goes and, when the run passes the evidence gate, downloads `browser-run-testnet.json`.
 */
export interface ConsoleOptions {
  deps?: EngineDeps;
  log?: (line: string) => void;
  save?: (record: BrowserRun) => void;
  signal?: AbortSignal;
}

export const CONSOLE_INTRO =
  "Afterhours: running the story on Stellar testnet from this browser. It creates a fresh mock fund and desk; the throwaway keys stay in this page's memory and nothing is stored.";

/** A console line for a step or a transaction; other events print nothing. */
export function consoleLine(event: RunEvent): string | undefined {
  if (event.type === "chapter") return `${event.step}. ${event.title}`;
  if (event.type === "beat") return `  ${event.beat.status === "SUCCESS" ? "ok    " : "FAILED"} ${event.beat.label}  ${explorerUrl("tx", event.beat.txHash)}`;
  return undefined;
}

/** Runs the story once and returns how it ended. */
export async function runFromConsole(options: ConsoleOptions = {}): Promise<RunState> {
  const log = options.log ?? ((line: string) => console.log(line));
  const save = options.save ?? ((record: BrowserRun) => downloadRecord(record));
  let state = reduce(IDLE, { type: "start" });
  log(CONSOLE_INTRO);
  await runInBrowser(
    (event) => {
      state = reduce(state, event);
      const line = consoleLine(event);
      if (line !== undefined) log(line);
    },
    options.signal ?? new AbortController().signal,
    options.deps ?? browserDeps(),
  );
  if (state.status === "done") {
    save(state.record);
    log(`DONE: ${state.summary.transactions} transactions passed the evidence gate. Downloaded browser-run-testnet.json: commit it as docs/evidence/browser-run-testnet.json.`);
  } else if (state.status === "failed") {
    log(`FAILED (${state.failure.kind}): ${state.failure.reason} ${state.failure.detail}`);
  }
  return state;
}
```

- [ ] **Step 6: Create `web/src/hooks/useStoryRun.ts`**

```ts
import { useCallback, useEffect, useReducer, useRef } from "react";
import { browserDeps, runInBrowser } from "../run/engine";
import { failureOf } from "../run/failure";
import { canCancel, canRun, IDLE, reduce, type RunEvent, type RunState } from "../run/machine";

/** Starts one run: emits its events and settles once it has ended. The real one is the engine on testnet. */
export type StartRun = (emit: (event: RunEvent) => void, signal: AbortSignal) => Promise<void>;

export const startInBrowser: StartRun = (emit, signal) => runInBrowser(emit, signal, browserDeps());

export interface StoryRun {
  state: RunState;
  /** Run, or Run again once a run has ended. Ignored while a run is going. */
  run: () => void;
  /** Cancels the run that is going. */
  cancel: () => void;
  canRun: boolean;
  canCancel: boolean;
}

/**
 * The "Run the story" panel's state and actions (spec section 8.6). Nothing runs until `run()`: the
 * panel sends transactions only when the visitor presses Run. Leaving the page cancels a run.
 */
export function useStoryRun(start: StartRun = startInBrowser): StoryRun {
  const [state, dispatch] = useReducer(reduce, IDLE);
  const current = useRef<AbortController | undefined>(undefined);

  const run = useCallback(() => {
    if (current.current !== undefined) return;
    const controller = new AbortController();
    current.current = controller;
    dispatch({ type: "start" });
    const emit = (event: RunEvent): void => {
      if (current.current !== controller) return;
      dispatch(event);
      if (event.type === "done" || event.type === "failed") current.current = undefined;
    };
    start(emit, controller.signal).catch((error: unknown) => emit({ type: "failed", failure: failureOf(error, controller.signal.aborted) }));
  }, [start]);

  const cancel = useCallback(() => {
    const controller = current.current;
    if (controller === undefined || controller.signal.aborted) return;
    dispatch({ type: "cancel" });
    controller.abort();
  }, []);

  useEffect(
    () => () => {
      current.current?.abort();
      current.current = undefined;
    },
    [],
  );

  return { state, run, cancel, canRun: canRun(state), canCancel: canCancel(state) };
}
```

- [ ] **Step 7: Run the gate (the engine test's store-nothing check now also reads `download.ts` and `console.ts`)**

Run: `npm --prefix web run test -- test/hooks/useStoryRun.test.tsx test/run/console.test.ts test/run/engine.test.ts test/typecheck.test.ts`
Where: Windows, repo root (PowerShell or Git Bash)
Expected: Test Files  4 passed (4)

- [ ] **Step 8: Commit (orchestrator-performed; no agent runs this)**

The orchestrator re-runs the gate, scope-checks the worktree against `Files:`, and commits exactly those paths with this message.
Message: `feat(web-run): useStoryRun for the run panel, the console entry for the human gate, the record download`

---

### Task 11: Web: the landing's "Run it in your browser" action

**Files:**
- Modify: `web/src/routes.ts`
- Modify: `web/src/landing/content.ts`
- Test: `web/test/routes.test.ts`
- Test: `web/test/landing/content.test.ts`

**Depends on:** Task 4, frontend-landing:1, frontend-landing:4
**Effort:** low
**Provides:** `RUN_ANCHOR = "run"; runHref(base?: string): string (the exit window with #run); LandingContent.hero.run and LandingContent.closing.run: { label: "Run it in your browser", href: runHref(base) }`
**Requires:** `headlineAmount(base: bigint): string; exactAmount(base: bigint): string; interface AmountFigure { value; unit; exact }; amountFigure(base: bigint, unit: string): AmountFigure; interface LpFigures; lpFigures(lp: LpResult, unit?: string): LpFigures; ReferenceRun.firstLedger and ReferenceRun.lastLedger (first and last transaction ledgers); Chapter.number and CHAPTERS[].number (1 to 9); SETUP_LABEL = "Before the story"; landing Figure.detail (the exact amounts behind the LP profit headline)`, `routeHref(route: Route, base?: string): string; type Route = "landing" | "app"; mount(page: ReactNode): void; static pages web/index.html (/) and web/app/index.html (/app/); Landing() placeholder`, `landingContent(proof: Proof, base?: string): LandingContent; bundledLandingContent(base?: string): LandingContent | undefined; MOCKS_LINE; amount(base: bigint): string; span(seconds: number): string; REPO_URL; repoFile(path: string): string; repoTag(tag: string): string`

Upstream interfaces this task uses (provided by the tasks it depends on):

```text
headlineAmount(base: bigint): string; exactAmount(base: bigint): string; interface AmountFigure { value; unit; exact }; amountFigure(base: bigint, unit: string): AmountFigure; interface LpFigures; lpFigures(lp: LpResult, unit?: string): LpFigures; ReferenceRun.firstLedger and ReferenceRun.lastLedger (first and last transaction ledgers); Chapter.number and CHAPTERS[].number (1 to 9); SETUP_LABEL = "Before the story"; landing Figure.detail (the exact amounts behind the LP profit headline)
routeHref(route: Route, base?: string): string; type Route = "landing" | "app"; mount(page: ReactNode): void; static pages web/index.html (/) and web/app/index.html (/app/); Landing() placeholder
landingContent(proof: Proof, base?: string): LandingContent; bundledLandingContent(base?: string): LandingContent | undefined; MOCKS_LINE; amount(base: bigint): string; span(seconds: number): string; REPO_URL; repoFile(path: string): string; repoTag(tag: string): string
```

Why (spec sections 8.2 and 8.6): the landing's hero and closing gain a "Run it in your browser" action that opens the run panel at `/app/#run`. `runHref` builds it under the base path like every other route link, and content rule 3 now counts `/app/#run` among the two routes' links. The closing line says the story can also run in the browser. The landing UI renders `hero.run` and `closing.run` in Step 1.5 (frontend-ui:14 and frontend-ui:15 follow-ups). This task changes only the words and the link, so the landing keeps rendering what it renders today.

- [ ] **Step 1: Edit `web/test/routes.test.ts`**

Replace:

```ts
import { routeHref } from "../src/routes";
```

With:

```ts
import { RUN_ANCHOR, routeHref, runHref } from "../src/routes";
```

Replace:

```ts
  it("defaults to Vite's BASE_URL", () => {
    expect(routeHref("app")).toBe(`${import.meta.env.BASE_URL}app/`);
  });
});
```

With:

```ts
  it("defaults to Vite's BASE_URL", () => {
    expect(routeHref("app")).toBe(`${import.meta.env.BASE_URL}app/`);
  });
});

describe("runHref", () => {
  it("points at the run panel on the exit window, under the base path", () => {
    expect(RUN_ANCHOR).toBe("run");
    expect(runHref("/")).toBe("/app/#run");
    expect(runHref("/afterhours/")).toBe("/afterhours/app/#run");
    expect(runHref()).toBe(`${import.meta.env.BASE_URL}app/#run`);
  });
});
```

- [ ] **Step 2: Edit `web/test/landing/content.test.ts`**

Replace:

```ts
import { routeHref } from "../../src/routes";
```

With:

```ts
import { routeHref, runHref } from "../../src/routes";
```

Replace:

```ts
  const routes = [routeHref("landing", base), routeHref("app", base)];
```

With:

```ts
  const routes = [routeHref("landing", base), routeHref("app", base), runHref(base)];
```

Replace:

```ts
    expect(pages.hero.launch.href).toBe("/afterhours/app/");
    expectOnlyEvidenceLinks(pages, snapshot, circle, "/afterhours/");
  });
```

With:

```ts
    expect(pages.hero.launch.href).toBe("/afterhours/app/");
    expectOnlyEvidenceLinks(pages, snapshot, circle, "/afterhours/");
  });

  it("offers the story's run in the browser from the hero and the closing", () => {
    const run = { label: "Run it in your browser", href: "/app/#run" };
    expect(content.hero.run).toEqual(run);
    expect(content.closing.run).toEqual(run);
    expect(content.closing.line).toContain("run the whole story on testnet from your browser");
    expect(landingContent(proof, "/afterhours/").closing.run.href).toBe("/afterhours/app/#run");
  });
```

- [ ] **Step 3: Run them and watch them fail**

Run: `npm --prefix web run test -- test/routes.test.ts test/landing/content.test.ts`
Where: Windows, repo root (PowerShell or Git Bash)
Expected: FAIL: `src/routes.ts` exports no `runHref` and `hero.run` is undefined

- [ ] **Step 4: Edit `web/src/routes.ts`**

Replace:

```ts
export function routeHref(route: Route, base: string = import.meta.env.BASE_URL): string {
  const root = base.endsWith("/") ? base : `${base}/`;
  return `${root}${PATHS[route]}`;
}
```

With:

```ts
export function routeHref(route: Route, base: string = import.meta.env.BASE_URL): string {
  const root = base.endsWith("/") ? base : `${base}/`;
  return `${root}${PATHS[route]}`;
}

/** The id of the "Run the story" panel on `/app/` (spec section 8.6). */
export const RUN_ANCHOR = "run";

/** The run panel's href: the exit window with the `#run` anchor. The landing's "Run it in your browser" links here. */
export function runHref(base: string = import.meta.env.BASE_URL): string {
  return `${routeHref("app", base)}#${RUN_ANCHOR}`;
}
```

- [ ] **Step 5: Edit `web/src/landing/content.ts`**

Replace:

```ts
import { routeHref } from "../routes";
```

With:

```ts
import { routeHref, runHref } from "../routes";
```

Replace:

```ts
  hero: { eyebrow: string; promise: string; summary: string; mocks: string; launch: Link; source: Link };
```

With:

```ts
  /** `run` opens the "Run the story" panel on `/app/` (spec section 8.6). */
  hero: { eyebrow: string; promise: string; summary: string; mocks: string; launch: Link; run: Link; source: Link };
```

Replace:

```ts
  closing: { title: string; line: string; launch: Link; source: Link };
```

With:

```ts
  closing: { title: string; line: string; launch: Link; run: Link; source: Link };
```

Replace:

```ts
  const launch: Link = { label: "Launch app", href: routeHref("app", base) };
```

With:

```ts
  const launch: Link = { label: "Launch app", href: routeHref("app", base) };
  const run: Link = { label: "Run it in your browser", href: runHref(base) };
```

Replace:

```ts
      mocks: MOCKS_LINE,
      launch,
      source,
    },
```

With:

```ts
      mocks: MOCKS_LINE,
      launch,
      run,
      source,
    },
```

Replace:

```ts
      line: "Every number on this page comes from a recorded testnet run. Open the exit window to read the reference desk, or run the whole story yourself with npm run demo.",
      launch,
      source,
```

With:

```ts
      line: "Every number on this page comes from a recorded testnet run. Open the exit window to read the reference desk, run the whole story on testnet from your browser, or run it yourself with npm run demo.",
      launch,
      run,
      source,
```

- [ ] **Step 6: Run the gate (with the landing's own render tests, which must still pass)**

Run: `npm --prefix web run test -- test/routes.test.ts test/landing/content.test.ts test/landing/landing.test.tsx test/landing/top.test.tsx test/typecheck.test.ts`
Where: Windows, repo root (PowerShell or Git Bash)
Expected: Test Files  5 passed (5)

- [ ] **Step 7: Commit (orchestrator-performed; no agent runs this)**

The orchestrator re-runs the gate, scope-checks the worktree against `Files:`, and commits exactly those paths with this message.
Message: `feat(web-landing): "Run it in your browser" from the hero and the closing, to /app/#run`

---

### Task 12: Web: content fix A2: what the page says about transactions once the run ships

**Files:**
- Create: `web/src/run/copy.ts`
- Modify: `web/package.json`
- Test: `web/test/run/copy.test.tsx`

**Depends on:** Task 7, Task 10, frontend-ui:8, frontend-ui:16
**Effort:** low
**Provides:** `APP_LEDE; PAGE_NOTE; RUN_TITLE; RUN_DISCLOSURE; RUN_LABEL; RUN_ACTIONS { run; cancel; again; download; reference }; fallbackOffer(reason: string): string; web/test/run/copy.test.tsx: once a page component uses useStoryRun, no file in web/ says the page sends no transactions and Masthead and Disclosure render APP_LEDE and PAGE_NOTE`
**Requires:** `type FailureKind = "wasm" | "friendbot" | "network" | "rejected" | "story" | "evidence" | "cancelled"; interface RunFailure { kind; reason; detail }; FAILURE_TEXT: Record<FailureKind, string>; class RunCancelled; class RunTimeout; class EvidenceFailed; failureOf(error: unknown, aborted: boolean): RunFailure; interface RunSummary { recordedAt; transactions; exit; refused; unaffected; lp; desk }; summaryOf(record: BrowserRun): RunSummary; recordFile(record: BrowserRun): { name; type; text }`, `type StartRun = (emit, signal) => Promise<void>; startInBrowser: StartRun; interface StoryRun { state; run; cancel; canRun; canCancel }; useStoryRun(start?: StartRun): StoryRun; downloadRecord(record: BrowserRun, doc?: DocumentLike, urls?: UrlLike): void; CONSOLE_INTRO; consoleLine(event: RunEvent): string | undefined; runFromConsole(options?: ConsoleOptions): Promise<RunState> (on the dev server: (await import("/src/run/console.ts")).runFromConsole())`, `App({ load }: { load?: () => Promise<ExitWindowModel> }); Disclosure(); MOCKS_DISCLOSURE`, `Masthead({ onRefresh, refreshing }) in the shared header and hero, linking home through routeHref("landing"); AuthorizationPanel({ model }) over RingArt`

Upstream interfaces this task uses (provided by the tasks it depends on):

```text
type FailureKind = "wasm" | "friendbot" | "network" | "rejected" | "story" | "evidence" | "cancelled"; interface RunFailure { kind; reason; detail }; FAILURE_TEXT: Record<FailureKind, string>; class RunCancelled; class RunTimeout; class EvidenceFailed; failureOf(error: unknown, aborted: boolean): RunFailure; interface RunSummary { recordedAt; transactions; exit; refused; unaffected; lp; desk }; summaryOf(record: BrowserRun): RunSummary; recordFile(record: BrowserRun): { name; type; text }
type StartRun = (emit, signal) => Promise<void>; startInBrowser: StartRun; interface StoryRun { state; run; cancel; canRun; canCancel }; useStoryRun(start?: StartRun): StoryRun; downloadRecord(record: BrowserRun, doc?: DocumentLike, urls?: UrlLike): void; CONSOLE_INTRO; consoleLine(event: RunEvent): string | undefined; runFromConsole(options?: ConsoleOptions): Promise<RunState> (on the dev server: (await import("/src/run/console.ts")).runFromConsole())
App({ load }: { load?: () => Promise<ExitWindowModel> }); Disclosure(); MOCKS_DISCLOSURE
Masthead({ onRefresh, refreshing }) in the shared header and hero, linking home through routeHref("landing"); AuthorizationPanel({ model }) over RingArt
```

Why (spec sections 8 and 8.6, guide addendum A2): the exit window's hero says "A read-only view of the reference exit desk", and the mocks footer says "Read-only: this page holds no wallet and sends no transactions". Both are true today and false once the run panel ships. The exact replacement copy lives here: the existing panels are read-only views of the reference desk, and the run panel sends real testnet transactions from throwaway keys held in memory in the visitor's browser, and only when the visitor presses Run. No wallet is connected and nothing is stored; the mocks and testnet wording stays. `Masthead` (frontend-ui:4 and frontend-ui:16) and `Disclosure` (frontend-ui:8) render the copy in Step 1.5, in the same task that adds the run panel. `copy.test.tsx` holds the page to this in every state. From the moment a page component uses `useStoryRun`, "sends no transactions" may appear nowhere in the web source and the hero and footer must render the new copy, so the panel's task cannot pass without the edit. Until then, the run's copy must not be on the page. The package description drops "Read-only", which is false once the run ships.

- [ ] **Step 1: Create `web/test/run/copy.test.tsx`**

```tsx
// @vitest-environment jsdom
import { readdirSync, readFileSync } from "node:fs";
import { cleanup, render } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { FAILURE_TEXT } from "../../src/run/failure";
import { APP_LEDE, fallbackOffer, PAGE_NOTE, RUN_ACTIONS, RUN_DISCLOSURE, RUN_LABEL, RUN_TITLE } from "../../src/run/copy";
import { Disclosure } from "../../src/ui/Disclosure";
import { Masthead } from "../../src/ui/Masthead";

afterEach(cleanup);

/** The web source, as paths from web/ (where the tests run). */
const SOURCES = [
  ...readdirSync("src", { recursive: true, encoding: "utf8" })
    .map((path) => `src/${path.replaceAll("\\", "/")}`)
    .filter((path) => /\.(ts|tsx|css)$/.test(path)),
  "index.html",
  "app/index.html",
  "package.json",
];
const read = (path: string): string => readFileSync(path, "utf8");
const OLD_CLAIMS = [/sends no transactions/i, /A read-only view of the reference exit desk/, /Read-only exit window/];
/** The run ships once a page component uses the run hook: the Step 1.5 run panel (spec section 8.6). */
const runShips = SOURCES.some((path) => path.endsWith(".tsx") && !path.startsWith("src/run/") && /\buseStoryRun\b/.test(read(path)));

describe("the run's copy", () => {
  it("says the panels only read and the run panel sends real testnet transactions only on Run", () => {
    expect(APP_LEDE).toContain("Read-only views of the reference exit desk on Stellar testnet");
    expect(APP_LEDE).toContain("only when you press Run");
    expect(PAGE_NOTE).toContain("are read-only views of the reference desk");
    expect(PAGE_NOTE).toContain("Only when you press Run does the Run the story panel send real testnet transactions");
    expect(PAGE_NOTE).toContain("from throwaway keys held in memory in your own browser");
    expect(PAGE_NOTE).toContain("No wallet is connected and nothing is stored");
    expect(RUN_DISCLOSURE).toBe("Creates a fresh mock fund and desk on testnet in your browser. Throwaway keys are held in memory only; nothing is stored.");
    expect(RUN_LABEL).toContain("testnet");
    expect(RUN_LABEL).toContain("mocks");
    expect(fallbackOffer(FAILURE_TEXT.network)).toBe(`${FAILURE_TEXT.network} The recorded reference run of the same story is shown instead; it is not this run.`);
  });

  it("carries no number of its own and none of the old claims", () => {
    const copy = [APP_LEDE, PAGE_NOTE, RUN_TITLE, RUN_DISCLOSURE, RUN_LABEL, ...Object.values(RUN_ACTIONS), fallbackOffer("")];
    for (const text of copy) {
      expect(/\d/.test(text), text).toBe(false);
      for (const claim of OLD_CLAIMS) expect(claim.test(text), text).toBe(false);
    }
  });
});

describe("the page's claims about transactions", () => {
  it("names the web package without calling it read-only", () => {
    expect(read("package.json")).not.toMatch(/Read-only/i);
  });

  it.runIf(runShips)("once the run ships: no file in web/ says the page sends no transactions, and the hero and footer say what the run does", () => {
    for (const path of SOURCES) for (const claim of OLD_CLAIMS) expect(claim.test(read(path)), `${path} matches ${claim}`).toBe(false);
    expect(render(<Masthead />).container.textContent).toContain(APP_LEDE);
    cleanup();
    expect(render(<Disclosure />).container.textContent).toContain(PAGE_NOTE);
  });

  it.runIf(!runShips)("until the run ships: the page keeps its read-only wording and shows none of the run's copy", () => {
    for (const path of SOURCES.filter((source) => !source.startsWith("src/run/"))) {
      expect(/\b(APP_LEDE|PAGE_NOTE)\b/.test(read(path)), path).toBe(false);
    }
    expect(render(<Disclosure />).container.textContent).toContain("sends no transactions");
  });
});
```

- [ ] **Step 2: Run it and watch it fail**

Run: `npm --prefix web run test -- test/run/copy.test.tsx`
Where: Windows, repo root (PowerShell or Git Bash)
Expected: FAIL: vitest cannot load `src/run/copy.ts`, which Step 3 creates

- [ ] **Step 3: Create `web/src/run/copy.ts`**

```ts
/**
 * The exit window's words about what the page does on the network (spec sections 8 and 8.6). The
 * desk, exits and Reference run panels only read; the "Run the story" panel sends real testnet
 * transactions, and only when the visitor presses Run. Step 1.5 renders these strings and adds no
 * claims of its own; `test/run/copy.test.tsx` holds the page to them from the moment the run ships.
 */

/** The exit window's hero line, once the run panel ships (`Masthead`). */
export const APP_LEDE =
  "Read-only views of the reference exit desk on Stellar testnet: LP cash buys tokenized-fund shares at the published NAV, at any hour, while the fund's issuer authorizes the desk. Only the Run the story panel sends transactions, and only when you press Run.";

/** The mocks footer's line under the mocks disclosure, once the run panel ships (`Disclosure`). */
export const PAGE_NOTE =
  "The desk, exits and reference-run panels are read-only views of the reference desk. Only when you press Run does the Run the story panel send real testnet transactions, from throwaway keys held in memory in your own browser. No wallet is connected and nothing is stored. Each panel says whether it shows live testnet data or a recorded run.";

export const RUN_TITLE = "Run the story";

/** The run panel's disclosure, shown before Run. */
export const RUN_DISCLOSURE = "Creates a fresh mock fund and desk on testnet in your browser. Throwaway keys are held in memory only; nothing is stored.";

/** The run panel's label: testnet, and every party a labelled mock. */
export const RUN_LABEL = "Stellar testnet · labelled mocks";

export const RUN_ACTIONS = {
  run: "Run",
  cancel: "Cancel",
  again: "Run again",
  download: "Download the record",
  reference: "Show the recorded reference run",
} as const;

/** What the panel says when a run stops (`RunFailure.reason`), then why it shows the recorded run instead. */
export function fallbackOffer(reason: string): string {
  return `${reason} The recorded reference run of the same story is shown instead; it is not this run.`;
}
```

- [ ] **Step 4: Edit `web/package.json`**

Replace:

```json
  "description": "Read-only exit window for the Afterhours reference desk on Stellar testnet.",
```

With:

```json
  "description": "Exit window for the Afterhours reference desk on Stellar testnet.",
```

- [ ] **Step 5: Run the gate**

Run: `npm --prefix web run test -- test/run/copy.test.tsx test/typecheck.test.ts`
Where: Windows, repo root (PowerShell or Git Bash)
Expected: Test Files  2 passed (2)

- [ ] **Step 6: Commit (orchestrator-performed; no agent runs this)**

The orchestrator re-runs the gate, scope-checks the worktree against `Files:`, and commits exactly those paths with this message.
Message: `feat(web-run): the page's words about transactions once the run ships, and the test that holds them`

---

### Task 13: First in-browser run of the story on testnet (human gate)

**Files:**
- Create: `docs/evidence/browser-run-testnet.json`

**Depends on:** Task 3, Task 6, Task 9, Task 10
**Effort:** medium
**Model tier:** top
**Provides:** `docs/evidence/browser-run-testnet.json (the first in-browser run of the story on testnet, afterhours.browser-run/v1)`
**Requires:** `BROWSER_RUN_SCHEMA = "afterhours.browser-run/v1"; BROWSER_RUN_JSON = "docs/evidence/browser-run-testnet.json"; BROWSER_RUN_FILE = "browser-run-testnet.json"; interface BrowserRun { schema; runner: { page; userAgent }; run: ReferenceRun; transcript }; browserRun(run: ReferenceRun, transcript: string, page: string, userAgent: string): BrowserRun; checkBrowserRun(value: unknown, sums: WasmSums): string[]; browserRunOkLine(record: BrowserRun): string; npm run evidence:browser:verify prints EVIDENCE OK (browser)`, `type StartRun = (emit, signal) => Promise<void>; startInBrowser: StartRun; interface StoryRun { state; run; cancel; canRun; canCancel }; useStoryRun(start?: StartRun): StoryRun; downloadRecord(record: BrowserRun, doc?: DocumentLike, urls?: UrlLike): void; CONSOLE_INTRO; consoleLine(event: RunEvent): string | undefined; runFromConsole(options?: ConsoleOptions): Promise<RunState> (on the dev server: (await import("/src/run/console.ts")).runFromConsole())`

Upstream interfaces this task uses (provided by the tasks it depends on):

```text
BROWSER_RUN_SCHEMA = "afterhours.browser-run/v1"; BROWSER_RUN_JSON = "docs/evidence/browser-run-testnet.json"; BROWSER_RUN_FILE = "browser-run-testnet.json"; interface BrowserRun { schema; runner: { page; userAgent }; run: ReferenceRun; transcript }; browserRun(run: ReferenceRun, transcript: string, page: string, userAgent: string): BrowserRun; checkBrowserRun(value: unknown, sums: WasmSums): string[]; browserRunOkLine(record: BrowserRun): string; npm run evidence:browser:verify prints EVIDENCE OK (browser)
type StartRun = (emit, signal) => Promise<void>; startInBrowser: StartRun; interface StoryRun { state; run; cancel; canRun; canCancel }; useStoryRun(start?: StartRun): StoryRun; downloadRecord(record: BrowserRun, doc?: DocumentLike, urls?: UrlLike): void; CONSOLE_INTRO; consoleLine(event: RunEvent): string | undefined; runFromConsole(options?: ConsoleOptions): Promise<RunState> (on the dev server: (await import("/src/run/console.ts")).runFromConsole())
```

Why (spec sections 8.6 and 9): every test so far ran the browser path on fakes. This task is the first real run: the user's own browser deploys a fresh mock desk and signs about twenty testnet transactions with throwaway keys, from Friendbot funding to the LP's withdrawal. That proves the path a judge takes: CORS, the SDK in a browser, the served wasm. It is human-gated because it deploys contracts and signs testnet transactions. It runs from the devtools console, so it does not wait for Step 1.5's panel; the panel uses the same engine. The committed record holds public keys only, and the gate checks it offline, like every other recorded run: `checkBrowserRun` applies the reference-run evidence gate and refuses a record made by Node, jsdom or a headless browser. The count can be 18 or 19 instead of 20 when a wasm is already on the ledger and its upload is skipped.

- [ ] **Step 1: Start the dev server (the user, in a terminal of its own, from the repo root; stop it with Ctrl+C after Step 3)**

Command: `npm --prefix web run dev`
It prints `WASM SYNC OK: 2 files match wasm/SHA256SUMS, ...`, then Vite's `Local: http://localhost:5173/`.

- [ ] **Step 2: Run the story in your own browser (the user; Chrome, Edge, Firefox or Safari, not headless and not automated)**

Open `http://localhost:5173/app/`, open the developer console (F12), and enter:

```js
(await import("/src/run/console.ts")).runFromConsole()
```

Chrome asks you to type `allow pasting` before it accepts a paste. The run takes a few minutes; each step and transaction prints with its stellar.expert link. It ends with `DONE: N transactions passed the evidence gate. Downloaded browser-run-testnet.json ...` and the browser saves `browser-run-testnet.json`. If it ends with `FAILED (friendbot)` or `FAILED (network)`, run the line again; any other `FAILED (...)` line goes back to the architect as it is.

- [ ] **Step 3: Move the downloaded file into the repo (the user)**

Move `browser-run-testnet.json` from your downloads folder to `docs/evidence/browser-run-testnet.json`.

- [ ] **Step 4: Run the gate**

Run: `npm run evidence:browser:verify`
Where: Windows, repo root (PowerShell or Git Bash)
Expected: EVIDENCE OK (browser):

- [ ] **Step 5: Commit (orchestrator-performed; no agent runs this)**

The orchestrator re-runs the gate, scope-checks the worktree against `Files:`, and commits exactly those paths with this message.
Message: `docs(evidence): first in-browser run of the story on testnet`
