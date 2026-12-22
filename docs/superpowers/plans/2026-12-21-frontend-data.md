# Frontend data Implementation Plan

**Goal:** The data layer of the wanted read-only exit window: the committed reference run as a labelled fallback snapshot, live contract views and exit events over Soroban RPC, and a view model plus refreshing hook that say, per panel, whether they show live data or the snapshot and why; and the Reference run panel's data, the recorded run's transactions in the story's nine chapters (Task 7).
**Architecture:** A separate Vite 8 + React 19 package in `web/` (its own lockfile and tests). It bundles `deployments/testnet.json` at build time, reads the desk and feed by simulation only (never a signed transaction), pages `getEvents` within the RPC's retention window, and falls back to the snapshot on an unreachable RPC, a missing contract (testnet reset) or expired events. This plan holds WHAT the page shows; the visual design and components are the `frontend-ui` plan that Step 1.5 (frontend-taste) writes.
**Tech Stack:** Node >=22.22.2 (jsdom 31.3.0), Vite 8.4.5, React 19.3.1, TypeScript 5.9.3, vitest 4.1.12 (node environment; React tests opt into jsdom per file), @testing-library/react 16.3.3, @stellar/stellar-sdk 17.4.0.
**Source spec:** docs/superpowers/specs/2026-12-21-afterhours-design.md

**Amended:** 2026-12-22 by the architect's frontend scope amendment (spec section 8): Task 7 added. Tasks 1 to 6 are unchanged and done.
**Review mode:** checkpoint tasks: none. Every other task in this plan is autonomous.
**Human-gated tasks (`human_gate: true` in the manifest):** none.
**Where gates run:** Windows, repo root. `npm --prefix web run test` gates run in PowerShell or Git Bash; Task 1's gate is PowerShell because Git Bash rewrites `/afterhours/` into a Windows path.
**Wanted, cut last:** this plan is the web window the user wants; it is cut only after every optional, and only if the must-haves are still not green by 2026-12-26 20:00 WAT.

---

### Task 1: Web scaffold: Vite + React with a configurable base path

**Files:**
- Create: `web/.npmrc`
- Create: `web/package.json`
- Create: `web/package-lock.json`
- Create: `web/tsconfig.json`
- Create: `web/vite.config.ts`
- Create: `web/vitest.config.ts`
- Create: `web/index.html`
- Create: `web/src/main.tsx`
- Create: `web/src/App.tsx`
- Test: `web/test/scaffold.test.tsx`
- Test: `web/test/typecheck.test.ts`

**Depends on:** client:1
**Effort:** low
**Model tier:** fast
**Provides:** `web/ package: npm --prefix web run test|build|typecheck; AFTERHOURS_WEB_BASE`

- [ ] **Step 1: Create `web/.npmrc`**

```text
legacy-peer-deps=true
```

- [ ] **Step 2: Create `web/package.json` (engines `>=22.22.2`: jsdom 31.3.0 requires it)**

```json
{
  "name": "afterhours-web",
  "version": "0.1.0",
  "private": true,
  "description": "Read-only exit window for the Afterhours reference desk on Stellar testnet.",
  "license": "Apache-2.0",
  "type": "module",
  "engines": {
    "node": ">=22.22.2"
  },
  "scripts": {
    "dev": "vite",
    "build": "tsc -p tsconfig.json && vite build",
    "preview": "vite preview",
    "test": "vitest run",
    "typecheck": "tsc -p tsconfig.json"
  },
  "dependencies": {
    "@stellar/stellar-sdk": "17.4.0",
    "react": "19.3.1",
    "react-dom": "19.3.1"
  },
  "devDependencies": {
    "@testing-library/dom": "10.4.2",
    "@testing-library/react": "16.3.3",
    "@types/node": "22.20.8",
    "@types/react": "19.3.4",
    "@types/react-dom": "19.3.0",
    "@vitejs/plugin-react": "6.3.1",
    "jsdom": "31.3.0",
    "typescript": "5.9.3",
    "vite": "8.4.5",
    "vitest": "4.1.12"
  }
}
```

- [ ] **Step 3: Install the web dependencies**

Run: `npm --prefix web install`
Where: Windows, repo root (PowerShell or Git Bash)
Expected: `added <n> packages` with no `npm ERR!` line; `web/package-lock.json` now exists

- [ ] **Step 4: Create `web/tsconfig.json`**

```json
{
  "compilerOptions": {
    "target": "ES2023",
    "lib": ["ES2023", "DOM", "DOM.Iterable"],
    "module": "ESNext",
    "moduleResolution": "Bundler",
    "jsx": "react-jsx",
    "types": ["vite/client", "node"],
    "strict": true,
    "noUncheckedIndexedAccess": true,
    "isolatedModules": true,
    "esModuleInterop": true,
    "skipLibCheck": true,
    "resolveJsonModule": true,
    "forceConsistentCasingInFileNames": true,
    "noEmit": true
  },
  "include": ["src", "test", "vite.config.ts", "vitest.config.ts"]
}
```

- [ ] **Step 5: Create `web/vite.config.ts` (`AFTERHOURS_WEB_BASE` sets `base` (default `/`; `/afterhours/` for a GitHub Pages project site))**

```ts
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

/**
 * `AFTERHOURS_WEB_BASE` sets the public base path at build time: `/` by default, `/afterhours/`
 * for a GitHub Pages project site. The page bundles `../deployments/testnet.json`, so the dev
 * server may read the repo root.
 */
export default defineConfig({
  base: process.env.AFTERHOURS_WEB_BASE?.trim() || "/",
  plugins: [react()],
  server: { fs: { allow: [".."] } },
});
```

- [ ] **Step 6: Create `web/vitest.config.ts`**

```ts
import react from "@vitejs/plugin-react";
import { defineConfig } from "vitest/config";

export default defineConfig({
  plugins: [react()],
  test: {
    include: ["test/**/*.test.ts", "test/**/*.test.tsx"],
    // Data tests run in Node: jsdom's Uint8Array is another realm's and the SDK's XDR checks reject it.
    // React tests opt into jsdom with a `// @vitest-environment jsdom` first line.
    environment: "node",
    testTimeout: 30_000,
  },
});
```

- [ ] **Step 7: Create `web/index.html`**

```html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Afterhours exit window (testnet)</title>
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.tsx"></script>
  </body>
</html>
```

- [ ] **Step 8: Create `web/src/main.tsx`**

```tsx
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { App } from "./App";

const root = document.getElementById("root");
if (root === null) throw new Error("index.html has no #root element");
createRoot(root).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
```

- [ ] **Step 9: Create `web/src/App.tsx` (a placeholder: the visual design and components come from the `frontend-ui` plan that Step 1.5 writes)**

```tsx
/** Placeholder until the frontend-ui plan (Step 1.5) replaces it with the exit window. */
export function App() {
  return (
    <main>
      <h1>Afterhours exit window</h1>
      <p>Testnet only. Every fund, issuer and dollar here is a labelled mock. Not audited.</p>
    </main>
  );
}
```

- [ ] **Step 10: Create `web/test/scaffold.test.tsx`**

```tsx
// @vitest-environment jsdom
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { App } from "../src/App";

describe("web scaffold", () => {
  it("renders the placeholder with the mocks disclosure", () => {
    render(<App />);
    expect(screen.getByRole("heading", { level: 1 }).textContent).toBe("Afterhours exit window");
    expect(screen.getByText(/labelled mock/)).toBeTruthy();
  });
});
```

- [ ] **Step 11: Create `web/test/typecheck.test.ts`**

```ts
import { execFileSync } from "node:child_process";
import { describe, expect, it } from "vitest";

describe("web typecheck", () => {
  it("tsc reports no errors", () => {
    const output = execFileSync(process.execPath, ["node_modules/typescript/bin/tsc", "-p", "tsconfig.json"], { encoding: "utf8" });
    expect(output).toBe("");
  });
});
```

- [ ] **Step 12: Run the gate**

Run: `npm --prefix web run test -- test/scaffold.test.tsx test/typecheck.test.ts; if ($?) { $env:AFTERHOURS_WEB_BASE = '/afterhours/'; npm --prefix web run build *> $null; Select-String -Path web/dist/index.html -Pattern '/afterhours/assets/' -SimpleMatch -Quiet }`
Where: Windows, repo root, PowerShell
Expected: True

- [ ] **Step 13: Commit (orchestrator-performed; no agent runs this)**

The orchestrator re-runs the gate, scope-checks the worktree against `Files:`, and commits exactly those paths with this message.
Message: `chore(web): Vite 8 + React 19 scaffold with AFTERHOURS_WEB_BASE base path`

### Task 2: Snapshot: the committed reference run as the page's fallback

**Files:**
- Create: `web/src/data/types.ts`
- Create: `web/src/data/snapshot.ts`
- Test: `web/test/fixtures/reference-run.json`
- Test: `web/test/data/snapshot.test.ts`

**Depends on:** Task 1, demo:8
**Effort:** medium
**Provides:** `parseSnapshot(raw: unknown): Snapshot; bundledSnapshot(): Snapshot | undefined`
**Requires:** `interface ReferenceRun (schema afterhours.reference-run/v1, deployments/testnet.json); checkEvidence(value: unknown, transcript: string, sums): string[]; npm run demo -- --record; npm run evidence:verify`

Upstream interfaces this task uses (provided by the tasks it depends on):

```text
interface ReferenceRun (schema afterhours.reference-run/v1, deployments/testnet.json); checkEvidence(value: unknown, transcript: string, sums): string[]; npm run demo -- --record; npm run evidence:verify
```

- [ ] **Step 1: Create `web/test/fixtures/reference-run.json` (same schema as `deployments/testnet.json` (`afterhours.reference-run/v1`); valid strkeys)**

```json
{
  "schema": "afterhours.reference-run/v1",
  "network": "testnet",
  "networkPassphrase": "Test SDF Network ; September 2015",
  "rpcUrl": "https://soroban-testnet.stellar.org",
  "recordedAt": "2026-12-27T10:00:00.000Z",
  "deployedLedger": 1000,
  "finalLedger": 1020,
  "wasm": { "desk": "aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa", "navFeed": "bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb" },
  "contracts": {
    "desk": "CAAQCAIBAEAQCAIBAEAQCAIBAEAQCAIBAEAQCAIBAEAQCAIBAEAQC526",
    "navFeed": "CABAEAQCAIBAEAQCAIBAEAQCAIBAEAQCAIBAEAQCAIBAEAQCAIBAFNSZ",
    "fundSac": "CABQGAYDAMBQGAYDAMBQGAYDAMBQGAYDAMBQGAYDAMBQGAYDAMBQGCK3",
    "dollarSac": "CACAIBAEAQCAIBAEAQCAIBAEAQCAIBAEAQCAIBAEAQCAIBAEAQCAINCW"
  },
  "assets": {
    "fund": { "code": "MOCKFUND", "issuer": "GACQKBIFAUCQKBIFAUCQKBIFAUCQKBIFAUCQKBIFAUCQKBIFAUCQKG7N" },
    "dollar": { "code": "TESTUSD", "issuer": "GADAMBQGAYDAMBQGAYDAMBQGAYDAMBQGAYDAMBQGAYDAMBQGAYDANWXK" }
  },
  "accounts": {},
  "params": { "feeBps": 10, "maxNavAge": 345600, "maxNavChangeBps": 100, "maxSettleDelay": 604800 },
  "paramsRoundTrip": true,
  "beats": [],
  "exits": [
    { "seller": "GADQOBYHA4DQOBYHA4DQOBYHA4DQOBYHA4DQOBYHA4DQOBYHA4DQOZPI", "shares": "100000000000", "payout": "99900000000", "nav": "10000000", "txHash": "1111111111111111111111111111111111111111111111111111111111111111", "ledger": 1005, "closedAt": "2026-12-27T09:50:00.000Z" },
    { "seller": "GAEAQCAIBAEAQCAIBAEAQCAIBAEAQCAIBAEAQCAIBAEAQCAIBAEARIHQ", "shares": "20000000000", "payout": "19980000000", "nav": "10000000", "txHash": "2222222222222222222222222222222222222222222222222222222222222222", "ledger": 1009, "closedAt": "2026-12-27T09:52:00.000Z" }
  ],
  "finalState": {
    "cash": "150120000000", "inventory": "120000000000", "receivables": "0", "overdue": "0", "lpSupply": "250000000000",
    "totalAssets": "270120000000", "nav": { "price": "10000000", "timestamp": 1798365000 }, "deskAuthorized": true
  },
  "lpResult": { "deposited": "250000000000", "withdrawn": "0", "profit": "0", "shareValueBefore": "10000000", "shareValueAfter": "10000000" }
}
```

- [ ] **Step 2: Create `web/test/data/snapshot.test.ts`**

```ts
import { describe, expect, it } from "vitest";
import { bundledSnapshot, parseSnapshot } from "../../src/data/snapshot";
import fixture from "../fixtures/reference-run.json";

describe("parseSnapshot", () => {
  it("converts the reference run to typed values", () => {
    const snapshot = parseSnapshot(fixture);
    expect(snapshot.finalState.desk.cash).toBe(150_120_000_000n);
    expect(snapshot.finalState.nav).toEqual({ price: 10_000_000n, timestamp: 1_798_365_000 });
    expect(snapshot.exits[0]).toMatchObject({ shares: 100_000_000_000n, payout: 99_900_000_000n, ledger: 1005, source: "snapshot" });
    expect(snapshot.params.maxNavAge).toBe(345_600);
  });

  it("rejects another schema and malformed amounts", () => {
    expect(() => parseSnapshot({ ...fixture, schema: "other" })).toThrow("schema is not afterhours.reference-run/v1");
    expect(() => parseSnapshot({ ...fixture, finalState: { ...fixture.finalState, cash: "1.5" } })).toThrow("finalState.cash is not an integer string");
    expect(() => parseSnapshot({ ...fixture, contracts: { desk: "C" } })).toThrow("contracts.navFeed is missing");
  });
});

describe("bundledSnapshot", () => {
  it("returns the committed reference run, or undefined before one is recorded", () => {
    const snapshot = bundledSnapshot();
    if (snapshot !== undefined) expect(snapshot.contracts.desk).toMatch(/^C[A-Z2-7]{55}$/);
  });
});
```

- [ ] **Step 3: Run it and watch it fail**

Run: `npm --prefix web run test -- test/data/snapshot.test.ts`
Where: Windows, repo root (PowerShell or Git Bash)
Expected: FAIL: vitest cannot load `src/data/snapshot.ts`, which the next steps create

- [ ] **Step 4: Create `web/src/data/types.ts` (the frontend contract (spec section 8) as types: every panel says whether it shows live data or the snapshot, and why)**

```ts
/** The reference-run snapshot the page bundles (`deployments/testnet.json`, schema afterhours.reference-run/v1). */
export interface Snapshot {
  recordedAt: string;
  rpcUrl: string;
  networkPassphrase: string;
  deployedLedger: number;
  finalLedger: number;
  contracts: { desk: string; navFeed: string; fundSac: string; dollarSac: string };
  assets: { fund: AssetInfo; dollar: AssetInfo };
  params: Params;
  exits: ExitRow[];
  finalState: { desk: DeskBooks; nav: Nav; deskAuthorized: boolean };
}

export interface AssetInfo {
  code: string;
  issuer: string;
}

export interface Params {
  feeBps: number;
  /** Seconds. */
  maxNavAge: number;
  maxNavChangeBps: number;
  /** Seconds. */
  maxSettleDelay: number;
}

/** The desk's internal books, in 7-decimal base units. */
export interface DeskBooks {
  cash: bigint;
  inventory: bigint;
  receivables: bigint;
  overdue: bigint;
  lpSupply: bigint;
}

export interface Nav {
  /** 7-decimal fixed point: 10000000n is 1.0. */
  price: bigint;
  /** Unix seconds. */
  timestamp: number;
}

export type RowSource = "live" | "snapshot";

export interface ExitRow {
  seller: string;
  shares: bigint;
  payout: bigint;
  nav: bigint;
  txHash: string;
  ledger: number;
  closedAt: string;
  source: RowSource;
}

/** Why a panel shows the snapshot instead of live data. */
export type FallbackReason = "rpc-unreachable" | "contract-missing" | "events-expired";

export type PanelSource = { kind: "live"; ledger: number } | { kind: "snapshot"; recordedAt: string; finalLedger: number; reason: FallbackReason };

export interface Panel<T> {
  source: PanelSource;
  data: T;
}

export interface ExitWindowModel {
  /** live: every panel live; partial: some on the snapshot; snapshot: all on the snapshot. */
  status: "live" | "partial" | "snapshot";
  identity: Panel<{ desk: string; network: "testnet"; fund: AssetInfo & { sac: string }; dollar: AssetInfo & { sac: string }; params: Params }>;
  authorization: Panel<{ authorized: boolean }>;
  reserves: Panel<DeskBooks & { inventoryValue: bigint; totalAssets: bigint }>;
  nav: Panel<Nav & { ageSeconds: number; stale: boolean; maxNavAge: number }>;
  /** Dollars per whole LP share in base units; `undefined` when the LP supply is 0 (shown as "–"). */
  shareValue: Panel<{ value: bigint | undefined }>;
  /** The most fund shares (base units) the desk can buy right now. */
  capacity: Panel<{ shares: bigint }>;
  /** The last 20 exits, newest first; each row carries its own source. */
  exits: Panel<{ rows: ExitRow[] }>;
}
```

- [ ] **Step 5: Create `web/src/data/snapshot.ts` (`import.meta.glob` with `eager: true` bundles `deployments/testnet.json` when it exists and yields nothing when it does not)**

```ts
import type { ExitRow, Snapshot } from "./types";

const SCHEMA = "afterhours.reference-run/v1";

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function get(value: unknown, path: string): unknown {
  let current: unknown = value;
  for (const key of path.split(".")) {
    if (!isRecord(current)) throw new Error(`snapshot: ${path} is missing`);
    current = current[key];
  }
  if (current === undefined) throw new Error(`snapshot: ${path} is missing`);
  return current;
}

function text(value: unknown, path: string): string {
  const found = get(value, path);
  if (typeof found !== "string") throw new Error(`snapshot: ${path} is not a string`);
  return found;
}

function num(value: unknown, path: string): number {
  const found = get(value, path);
  if (typeof found !== "number") throw new Error(`snapshot: ${path} is not a number`);
  return found;
}

function amount(value: unknown, path: string): bigint {
  const found = text(value, path);
  if (!/^-?\d+$/.test(found)) throw new Error(`snapshot: ${path} is not an integer string`);
  return BigInt(found);
}

/** Validates a parsed `deployments/testnet.json` and converts its amounts to bigint. */
export function parseSnapshot(raw: unknown): Snapshot {
  if (text(raw, "schema") !== SCHEMA) throw new Error(`snapshot: schema is not ${SCHEMA}`);
  const exitsRaw = get(raw, "exits");
  if (!Array.isArray(exitsRaw)) throw new Error("snapshot: exits is not a list");
  const exits: ExitRow[] = exitsRaw.map((row: unknown) => ({
    seller: text(row, "seller"),
    shares: amount(row, "shares"),
    payout: amount(row, "payout"),
    nav: amount(row, "nav"),
    txHash: text(row, "txHash"),
    ledger: num(row, "ledger"),
    closedAt: text(row, "closedAt"),
    source: "snapshot",
  }));
  const deskAuthorized = get(raw, "finalState.deskAuthorized");
  if (typeof deskAuthorized !== "boolean") throw new Error("snapshot: finalState.deskAuthorized is not a boolean");
  return {
    recordedAt: text(raw, "recordedAt"),
    rpcUrl: text(raw, "rpcUrl"),
    networkPassphrase: text(raw, "networkPassphrase"),
    deployedLedger: num(raw, "deployedLedger"),
    finalLedger: num(raw, "finalLedger"),
    contracts: {
      desk: text(raw, "contracts.desk"),
      navFeed: text(raw, "contracts.navFeed"),
      fundSac: text(raw, "contracts.fundSac"),
      dollarSac: text(raw, "contracts.dollarSac"),
    },
    assets: {
      fund: { code: text(raw, "assets.fund.code"), issuer: text(raw, "assets.fund.issuer") },
      dollar: { code: text(raw, "assets.dollar.code"), issuer: text(raw, "assets.dollar.issuer") },
    },
    params: {
      feeBps: num(raw, "params.feeBps"),
      maxNavAge: num(raw, "params.maxNavAge"),
      maxNavChangeBps: num(raw, "params.maxNavChangeBps"),
      maxSettleDelay: num(raw, "params.maxSettleDelay"),
    },
    exits,
    finalState: {
      desk: {
        cash: amount(raw, "finalState.cash"),
        inventory: amount(raw, "finalState.inventory"),
        receivables: amount(raw, "finalState.receivables"),
        overdue: amount(raw, "finalState.overdue"),
        lpSupply: amount(raw, "finalState.lpSupply"),
      },
      nav: { price: amount(raw, "finalState.nav.price"), timestamp: num(raw, "finalState.nav.timestamp") },
      deskAuthorized,
    },
  };
}

/** The reference run bundled at build time, or `undefined` before the first recorded run exists. */
export function bundledSnapshot(): Snapshot | undefined {
  const files = import.meta.glob<unknown>("../../../deployments/testnet.json", { eager: true, import: "default" });
  const raw = Object.values(files)[0];
  return raw === undefined ? undefined : parseSnapshot(raw);
}
```

- [ ] **Step 6: Run the gate**

Run: `npm --prefix web run test -- test/data/snapshot.test.ts test/typecheck.test.ts`
Where: Windows, repo root (PowerShell or Git Bash)
Expected: Test Files  2 passed (2)

- [ ] **Step 7: Commit (orchestrator-performed; no agent runs this)**

The orchestrator re-runs the gate, scope-checks the worktree against `Files:`, and commits exactly those paths with this message.
Message: `feat(web-data): parse and bundle the committed reference run as the fallback snapshot`

### Task 3: Live contract views with timeouts

**Files:**
- Create: `web/src/data/scval.ts`
- Create: `web/src/data/live.ts`
- Create: `web/test/support/fake-live-rpc.ts`
- Test: `web/test/data/live.test.ts`

**Depends on:** Task 2, contracts:2, contracts:3, contracts:6
**Effort:** high
**Provides:** `interface LiveRpc; readLiveDesk(server: LiveRpc, snapshot: Snapshot): Promise<LiveDesk>; withTimeout<T>(promise: Promise<T>, ms: number, what: string): Promise<T>`
**Requires:** `parseSnapshot(raw: unknown): Snapshot; bundledSnapshot(): Snapshot | undefined`, `Desk::config() -> DeskConfig; Desk::params() -> DeskParams; Desk::state() -> DeskState; Desk::lp_balance(lp: Address) -> i128; Desk::redemption(id: u64) -> Option<Redemption>`, `Desk::accept_nav() -> Result<PriceData, DeskError>; Desk::nav_anchor() -> Option<PriceData>; Desk::quote_exit(shares: i128) -> Result<i128, DeskError>; Desk::total_assets() -> Result<i128, DeskError>`, `NavFeed::lastprice(asset: Asset) -> Option<PriceData>`

Upstream interfaces this task uses (provided by the tasks it depends on):

```text
parseSnapshot(raw: unknown): Snapshot; bundledSnapshot(): Snapshot | undefined
Desk::config() -> DeskConfig; Desk::params() -> DeskParams; Desk::state() -> DeskState; Desk::lp_balance(lp: Address) -> i128; Desk::redemption(id: u64) -> Option<Redemption>
Desk::accept_nav() -> Result<PriceData, DeskError>; Desk::nav_anchor() -> Option<PriceData>; Desk::quote_exit(shares: i128) -> Result<i128, DeskError>; Desk::total_assets() -> Result<i128, DeskError>
NavFeed::lastprice(asset: Asset) -> Option<PriceData>
```

- [ ] **Step 1: Create `web/test/support/fake-live-rpc.ts`**

```ts
import { Address, rpc, SorobanDataBuilder, type Transaction, xdr } from "@stellar/stellar-sdk";
import type { LiveRpc } from "../../src/data/live";
import type { Snapshot } from "../../src/data/types";

/** An in-memory `LiveRpc`: answers views by method name, events from scripted pages, and records requests. */
export class FakeLiveRpc implements LiveRpc {
  latest: number | Error = 2_000;
  exists = true;
  health = { oldestLedger: 500, latestLedger: 2_000 };
  readonly views = new Map<string, xdr.ScVal | Error>();
  readonly pages: rpc.Api.GetEventsResponse[] = [];
  readonly eventRequests: rpc.Api.GetEventsRequest[] = [];
  /** Methods (view names, or "getEvents") that never answer. */
  readonly hang = new Set<string>();

  async getLatestLedger(): Promise<{ sequence: number }> {
    if (this.latest instanceof Error) throw this.latest;
    return { sequence: this.latest };
  }

  async getHealth(): Promise<{ oldestLedger: number; latestLedger: number }> {
    return this.health;
  }

  async getLedgerEntries(): Promise<{ entries: unknown[] }> {
    return { entries: this.exists ? [{}] : [] };
  }

  simulateTransaction(tx: Transaction): Promise<rpc.Api.SimulateTransactionResponse> {
    const op = tx.operations[0];
    const method = op?.type === "invokeHostFunction" && op.func.type === "hostFunctionTypeInvokeContract" ? op.func.invokeContract.functionName.toString() : "";
    if (this.hang.has(method)) return new Promise(() => undefined);
    const answer = this.views.get(method);
    if (answer instanceof Error) return Promise.reject(answer);
    if (answer === undefined) return Promise.resolve(rpc.parseRawSimulation({ id: "1", latestLedger: 2_000, error: `no view ${method}`, events: [] }));
    return Promise.resolve(
      rpc.parseRawSimulation({
        id: "1",
        latestLedger: 2_000,
        minResourceFee: "100",
        transactionData: new SorobanDataBuilder().build().toXdr("base64"),
        results: [{ auth: [], xdr: answer.toXdr("base64") }],
        events: [],
      }),
    );
  }

  getEvents(request: rpc.Api.GetEventsRequest): Promise<rpc.Api.GetEventsResponse> {
    this.eventRequests.push(request);
    if (this.hang.has("getEvents")) return new Promise(() => undefined);
    return Promise.resolve(this.pages.shift() ?? eventsPage([], "end"));
  }
}

export const sym = (s: string): xdr.ScVal => xdr.ScVal.scvSymbol(s);
export const i128 = (n: bigint): xdr.ScVal => xdr.ScVal.scvI128(new xdr.Int128Parts({ hi: n >> 64n, lo: BigInt.asUintN(64, n) }));
export const u64 = (n: bigint): xdr.ScVal => xdr.ScVal.scvU64(n);
export const u32 = (n: number): xdr.ScVal => xdr.ScVal.scvU32(n);
export const addr = (id: string): xdr.ScVal => new Address(id).toScVal();
export const struct = (fields: Array<[string, xdr.ScVal]>): xdr.ScVal =>
  xdr.ScVal.scvMap(fields.map(([key, val]) => new xdr.ScMapEntry({ key: sym(key), val })));

export function exitEvent(seller: string, shares: bigint, payout: bigint, ledger: number, txHash: string): rpc.Api.EventResponse {
  return {
    id: `${ledger}-${txHash.slice(0, 4)}`,
    type: "contract",
    ledger,
    ledgerClosedAt: "2026-12-28T10:00:00Z",
    transactionIndex: 1,
    operationIndex: 0,
    txHash,
    topic: [sym("exit"), addr(seller)],
    value: struct([
      ["nav", i128(10_000_000n)],
      ["payout", i128(payout)],
      ["shares", i128(shares)],
    ]),
  };
}

export function eventsPage(events: rpc.Api.EventResponse[], cursor: string): rpc.Api.GetEventsResponse {
  return { events, cursor, latestLedger: 2_000, oldestLedger: 500, latestLedgerCloseTime: "0", oldestLedgerCloseTime: "0" };
}

/** Answers the desk's `config`/`state`, the feed's `lastprice` and the SAC's `authorized` like a live reference desk. */
export function withDeskViews(fake: FakeLiveRpc, snapshot: Snapshot): FakeLiveRpc {
  fake.views.set(
    "config",
    struct([
      ["admin", addr(snapshot.assets.fund.issuer)],
      ["dollar", addr(snapshot.contracts.dollarSac)],
      ["fund", addr(snapshot.contracts.fundSac)],
      ["nav_decimals", u32(7)],
      ["nav_feed", addr(snapshot.contracts.navFeed)],
      ["params", struct([["fee_bps", u32(10)], ["max_nav_age", u64(345_600n)], ["max_nav_change_bps", u32(100)], ["max_settle_delay", u64(604_800n)]])],
      ["redemption_agent", addr(snapshot.assets.fund.issuer)],
    ]),
  );
  fake.views.set(
    "state",
    struct([
      ["cash", i128(250_144_000_000n)],
      ["inventory", i128(0n)],
      ["lp_supply", i128(250_000_000_000n)],
      ["next_redemption_id", u64(2n)],
      ["overdue", i128(0n)],
      ["receivables", i128(0n)],
    ]),
  );
  fake.views.set("lastprice", struct([["price", i128(10_002_000n)], ["timestamp", u64(1_798_400_000n)]]));
  fake.views.set("authorized", xdr.ScVal.scvBool(true));
  return fake;
}
```

- [ ] **Step 2: Create `web/test/data/live.test.ts`**

```ts
import { describe, expect, it } from "vitest";
import { contractExists, readLiveDesk, RpcTimeout, withTimeout } from "../../src/data/live";
import { parseSnapshot } from "../../src/data/snapshot";
import { stellarAssetVal } from "../../src/data/scval";
import fixture from "../fixtures/reference-run.json";
import { FakeLiveRpc, withDeskViews } from "../support/fake-live-rpc";

const snapshot = parseSnapshot(fixture);

describe("readLiveDesk", () => {
  it("reads params, books, the feed's NAV and the desk's authorization", async () => {
    const desk = await readLiveDesk(withDeskViews(new FakeLiveRpc(), snapshot), snapshot);
    expect(desk.params).toEqual({ feeBps: 10, maxNavAge: 345_600, maxNavChangeBps: 100, maxSettleDelay: 604_800 });
    expect(desk.books).toEqual({ cash: 250_144_000_000n, inventory: 0n, receivables: 0n, overdue: 0n, lpSupply: 250_000_000_000n });
    expect(desk.nav).toEqual({ price: 10_002_000n, timestamp: 1_798_400_000 });
    expect(desk.deskAuthorized).toBe(true);
  });

  it("fails when a view fails", async () => {
    const fake = withDeskViews(new FakeLiveRpc(), snapshot);
    fake.views.delete("state");
    await expect(readLiveDesk(fake, snapshot)).rejects.toThrow("state on");
  });
});

describe("contractExists and withTimeout", () => {
  it("reports a missing instance entry", async () => {
    const fake = new FakeLiveRpc();
    expect(await contractExists(fake, snapshot.contracts.desk)).toBe(true);
    fake.exists = false;
    expect(await contractExists(fake, snapshot.contracts.desk)).toBe(false);
  });

  it("rejects a slow promise with RpcTimeout", async () => {
    await expect(withTimeout(new Promise(() => undefined), 20, "slow call")).rejects.toBeInstanceOf(RpcTimeout);
    expect(await withTimeout(Promise.resolve(7), 20, "fast call")).toBe(7);
  });

  it("encodes Asset::Stellar as a symbol and an address", () => {
    const value = stellarAssetVal(snapshot.contracts.fundSac);
    expect(value.type === "scvVec" ? value.vec?.map((item) => item.type) : []).toEqual(["scvSymbol", "scvAddress"]);
  });
});
```

- [ ] **Step 3: Run it and watch it fail**

Run: `npm --prefix web run test -- test/data/live.test.ts`
Where: Windows, repo root (PowerShell or Git Bash)
Expected: FAIL: vitest cannot load `src/data/live.ts`, which the next steps create

- [ ] **Step 4: Create `web/src/data/scval.ts`**

```ts
import { Address, xdr } from "@stellar/stellar-sdk";

/** Typed readers for the few `ScVal` shapes the exit window decodes. */

export function bigintOf(value: xdr.ScVal): bigint {
  switch (value.type) {
    case "scvU32":
      return BigInt(value.u32);
    case "scvU64":
      return value.u64;
    case "scvI128":
      return (value.i128.hi << 64n) + value.i128.lo;
    default:
      throw new TypeError(`expected an integer ScVal, got ${value.type}`);
  }
}

export function numberOf(value: xdr.ScVal): number {
  return Number(bigintOf(value));
}

export function boolOf(value: xdr.ScVal): boolean {
  if (value.type !== "scvBool") throw new TypeError(`expected a bool ScVal, got ${value.type}`);
  return value.b;
}

export function addressOf(value: xdr.ScVal): string {
  if (value.type !== "scvAddress") throw new TypeError(`expected an address ScVal, got ${value.type}`);
  return Address.fromScVal(value).toString();
}

export function symbolOf(value: xdr.ScVal): string {
  if (value.type !== "scvSymbol") throw new TypeError(`expected a symbol ScVal, got ${value.type}`);
  return value.sym.toString();
}

/** A `#[contracttype]` struct as a field lookup; `field` throws when a field is missing. */
export function structOf(value: xdr.ScVal): Map<string, xdr.ScVal> {
  if (value.type !== "scvMap" || value.map === null) throw new TypeError(`expected a struct map ScVal, got ${value.type}`);
  return new Map(value.map.map((entry) => [symbolOf(entry.key), entry.val]));
}

export function field(fields: Map<string, xdr.ScVal>, name: string): xdr.ScVal {
  const value = fields.get(name);
  if (value === undefined) throw new TypeError(`struct has no field ${name}`);
  return value;
}

export function optionOf(value: xdr.ScVal): xdr.ScVal | undefined {
  return value.type === "scvVoid" ? undefined : value;
}

/** The SEP-40-shaped `Asset::Stellar(address)` argument. */
export function stellarAssetVal(contractId: string): xdr.ScVal {
  return xdr.ScVal.scvVec([xdr.ScVal.scvSymbol("Stellar"), new Address(contractId).toScVal()]);
}
```

- [ ] **Step 5: Create `web/src/data/live.ts` (read-only: simulation only, never a signed transaction; a missing contract (testnet reset) is reported, not thrown)**

```ts
import { Account, Address, BASE_FEE, Contract, rpc, TransactionBuilder, type Transaction, xdr } from "@stellar/stellar-sdk";
import { addressOf, bigintOf, boolOf, field, numberOf, optionOf, stellarAssetVal, structOf } from "./scval";
import type { DeskBooks, Nav, Params, Snapshot } from "./types";

/** The RPC methods the exit window calls; `rpc.Server` satisfies it and tests pass a fake. */
export interface LiveRpc {
  getLatestLedger(): Promise<{ sequence: number }>;
  getHealth(): Promise<{ oldestLedger: number; latestLedger: number }>;
  simulateTransaction(tx: Transaction): Promise<rpc.Api.SimulateTransactionResponse>;
  getLedgerEntries(...keys: xdr.LedgerKey[]): Promise<{ entries: unknown[] }>;
  getEvents(request: rpc.Api.GetEventsRequest): Promise<rpc.Api.GetEventsResponse>;
}

/** An unfunded account: simulations need a source but never a real one. */
const NULL_ACCOUNT = "GAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAWHF";

export class RpcTimeout extends Error {
  constructor(what: string, ms: number) {
    super(`${what} timed out after ${ms} ms`);
    this.name = "RpcTimeout";
  }
}

/** Rejects with `RpcTimeout` when `promise` takes longer than `ms`. */
export function withTimeout<T>(promise: Promise<T>, ms: number, what: string): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    const timer = setTimeout(() => reject(new RpcTimeout(what, ms)), ms);
    promise.then(
      (value) => {
        clearTimeout(timer);
        resolve(value);
      },
      (error: unknown) => {
        clearTimeout(timer);
        reject(error);
      },
    );
  });
}

/** Simulates a read-only contract call and returns its value. */
export async function readContract(server: Pick<LiveRpc, "simulateTransaction">, passphrase: string, contractId: string, method: string, args: xdr.ScVal[] = []): Promise<xdr.ScVal> {
  const tx = new TransactionBuilder(new Account(NULL_ACCOUNT, "0"), { fee: BASE_FEE, networkPassphrase: passphrase })
    .addOperation(new Contract(contractId).call(method, ...args))
    .setTimeout(60)
    .build();
  const simulation = await server.simulateTransaction(tx);
  if (rpc.Api.isSimulationError(simulation)) throw new Error(`${method} on ${contractId} failed: ${simulation.error}`);
  if (simulation.result === undefined) throw new Error(`${method} on ${contractId} returned nothing`);
  return simulation.result.retval;
}

/** Whether the contract's instance entry exists (false after a testnet reset). */
export async function contractExists(server: Pick<LiveRpc, "getLedgerEntries">, contractId: string): Promise<boolean> {
  const key = xdr.LedgerKey.contractData(
    new xdr.LedgerKeyContractData({
      contract: new Address(contractId).toScAddress(),
      key: xdr.ScVal.scvLedgerKeyContractInstance(),
      durability: xdr.ContractDataDurability.persistent,
    }),
  );
  return (await server.getLedgerEntries(key)).entries.length > 0;
}

export interface LiveDesk {
  params: Params;
  books: DeskBooks;
  nav: Nav | undefined;
  deskAuthorized: boolean;
}

function decodeParams(value: xdr.ScVal): Params {
  const fields = structOf(value);
  return {
    feeBps: numberOf(field(fields, "fee_bps")),
    maxNavAge: numberOf(field(fields, "max_nav_age")),
    maxNavChangeBps: numberOf(field(fields, "max_nav_change_bps")),
    maxSettleDelay: numberOf(field(fields, "max_settle_delay")),
  };
}

function decodeBooks(value: xdr.ScVal): DeskBooks {
  const fields = structOf(value);
  return {
    cash: bigintOf(field(fields, "cash")),
    inventory: bigintOf(field(fields, "inventory")),
    receivables: bigintOf(field(fields, "receivables")),
    overdue: bigintOf(field(fields, "overdue")),
    lpSupply: bigintOf(field(fields, "lp_supply")),
  };
}

/** Reads the desk's config, books, the feed's NAV and the issuer's authorization of the desk. */
export async function readLiveDesk(server: LiveRpc, snapshot: Snapshot): Promise<LiveDesk> {
  const pass = snapshot.networkPassphrase;
  const { desk, fundSac } = snapshot.contracts;
  const config = structOf(await readContract(server, pass, desk, "config"));
  const feed = addressOf(field(config, "nav_feed"));
  const [state, price, authorized] = await Promise.all([
    readContract(server, pass, desk, "state"),
    readContract(server, pass, feed, "lastprice", [stellarAssetVal(fundSac)]),
    readContract(server, pass, fundSac, "authorized", [new Address(desk).toScVal()]),
  ]);
  const priceData = optionOf(price);
  const priceFields = priceData === undefined ? undefined : structOf(priceData);
  return {
    params: decodeParams(field(config, "params")),
    books: decodeBooks(state),
    nav: priceFields === undefined ? undefined : { price: bigintOf(field(priceFields, "price")), timestamp: numberOf(field(priceFields, "timestamp")) },
    deskAuthorized: boolOf(authorized),
  };
}
```

- [ ] **Step 6: Run the gate**

Run: `npm --prefix web run test -- test/data/live.test.ts test/typecheck.test.ts`
Where: Windows, repo root (PowerShell or Git Bash)
Expected: Test Files  2 passed (2)

- [ ] **Step 7: Commit (orchestrator-performed; no agent runs this)**

The orchestrator re-runs the gate, scope-checks the worktree against `Files:`, and commits exactly those paths with this message.
Message: `feat(web-data): read-only live desk and feed views over Soroban RPC with timeouts`

### Task 4: Recent exits from RPC events, merged with the snapshot past retention

**Files:**
- Create: `web/src/data/exits.ts`
- Test: `web/test/data/exits.test.ts`

**Depends on:** Task 3, contracts:8
**Effort:** high
**Provides:** `readLiveExits(server, snapshot: Snapshot): Promise<LiveExits>; latestExits(rows); mergeExpired(snapshot, live)`
**Requires:** `interface LiveRpc; readLiveDesk(server: LiveRpc, snapshot: Snapshot): Promise<LiveDesk>; withTimeout<T>(promise: Promise<T>, ms: number, what: string): Promise<T>`, `event Exit { #[topic] seller: Address, shares: i128, nav: i128, payout: i128 } (topics: ["exit", seller])`

Upstream interfaces this task uses (provided by the tasks it depends on):

```text
interface LiveRpc; readLiveDesk(server: LiveRpc, snapshot: Snapshot): Promise<LiveDesk>; withTimeout<T>(promise: Promise<T>, ms: number, what: string): Promise<T>
event Exit { #[topic] seller: Address, shares: i128, nav: i128, payout: i128 } (topics: ["exit", seller])
```

- [ ] **Step 1: Create `web/test/data/exits.test.ts`**

```ts
import { describe, expect, it } from "vitest";
import { EXIT_ROWS, exitRowOf, latestExits, mergeExpired, readLiveExits } from "../../src/data/exits";
import { parseSnapshot } from "../../src/data/snapshot";
import type { ExitRow } from "../../src/data/types";
import fixture from "../fixtures/reference-run.json";
import { eventsPage, exitEvent, FakeLiveRpc, i128, struct, sym, addr } from "../support/fake-live-rpc";

const snapshot = parseSnapshot(fixture);
const SELLER = fixture.exits[0]!.seller;
const hash = (n: number) => n.toString(16).padStart(64, "0");

describe("exitRowOf", () => {
  it("decodes an exit event and ignores other events", () => {
    expect(exitRowOf(exitEvent(SELLER, 5n, 4n, 1500, hash(1)))).toMatchObject({ seller: SELLER, shares: 5n, payout: 4n, nav: 10_000_000n, ledger: 1500, source: "live" });
    const deposit = { ...exitEvent(SELLER, 5n, 4n, 1500, hash(1)), topic: [sym("deposit"), addr(SELLER)], value: struct([["amount", i128(1n)]]) };
    expect(exitRowOf(deposit)).toBeUndefined();
  });
});

describe("readLiveExits", () => {
  it("starts at the deployment ledger and follows the cursor", async () => {
    const fake = new FakeLiveRpc();
    fake.pages.push(eventsPage(Array.from({ length: 100 }, (_, i) => exitEvent(SELLER, 1n, 1n, 1001 + i, hash(i + 10))), "c1"), eventsPage([exitEvent(SELLER, 2n, 2n, 1200, hash(5))], "c2"));
    const result = await readLiveExits(fake, snapshot);
    expect(result.expired).toBe(false);
    expect(result.rows).toHaveLength(101);
    expect(fake.eventRequests[0]).toMatchObject({ startLedger: 1000, limit: 100 });
    expect(fake.eventRequests[1]).toMatchObject({ cursor: "c1" });
    expect(fake.eventRequests[0]?.filters[0]?.contractIds).toEqual([snapshot.contracts.desk]);
  });

  it("reports expiry and starts at the oldest ledger the RPC holds", async () => {
    const fake = new FakeLiveRpc();
    fake.health = { oldestLedger: 1_500, latestLedger: 2_000 };
    const result = await readLiveExits(fake, snapshot);
    expect(result.expired).toBe(true);
    expect(fake.eventRequests[0]).toMatchObject({ startLedger: 1_500 });
  });
});

describe("latestExits and mergeExpired", () => {
  const row = (ledger: number, n: number, source: ExitRow["source"] = "live"): ExitRow => ({
    seller: SELLER, shares: 1n, payout: 1n, nav: 1n, txHash: hash(n), ledger, closedAt: "x", source,
  });

  it("keeps the newest rows first, one per transaction, at most 20", () => {
    const rows = Array.from({ length: 30 }, (_, i) => row(1000 + i, i));
    const latest = latestExits([...rows, row(1029, 29, "snapshot")]);
    expect(latest).toHaveLength(EXIT_ROWS);
    expect(latest[0]?.ledger).toBe(1029);
    expect(latest[0]?.source).toBe("live");
  });

  it("adds only live exits newer than the snapshot's final ledger", () => {
    const merged = mergeExpired(snapshot, [row(1010, 90), row(1500, 91)]);
    expect(merged.map((r) => [r.ledger, r.source])).toEqual([
      [1500, "live"],
      [1009, "snapshot"],
      [1005, "snapshot"],
    ]);
  });
});
```

- [ ] **Step 2: Run it and watch it fail**

Run: `npm --prefix web run test -- test/data/exits.test.ts`
Where: Windows, repo root (PowerShell or Git Bash)
Expected: FAIL: vitest cannot load `src/data/exits.ts`, which the next steps create

- [ ] **Step 3: Create `web/src/data/exits.ts` (pages `getEvents` from the oldest retained ledger with a cursor; exits older than the RPC's retention window come from the snapshot, labelled as such)**

```ts
import { xdr } from "@stellar/stellar-sdk";
import type { LiveRpc } from "./live";
import { addressOf, bigintOf, field, structOf, symbolOf } from "./scval";
import type { ExitRow, Snapshot } from "./types";

export const EXIT_ROWS = 20;
const PAGE_LIMIT = 100;
const MAX_PAGES = 20;

/** An `exit` event (topics `["exit", seller]`, data `{ nav, payout, shares }`) as a row; `undefined` for any other event. */
export function exitRowOf(event: { topic: xdr.ScVal[]; value: xdr.ScVal; txHash: string; ledger: number; ledgerClosedAt: string }): ExitRow | undefined {
  const [name, seller] = event.topic;
  if (name === undefined || seller === undefined || name.type !== "scvSymbol" || symbolOf(name) !== "exit") return undefined;
  const data = structOf(event.value);
  return {
    seller: addressOf(seller),
    shares: bigintOf(field(data, "shares")),
    payout: bigintOf(field(data, "payout")),
    nav: bigintOf(field(data, "nav")),
    txHash: event.txHash,
    ledger: event.ledger,
    closedAt: event.ledgerClosedAt,
    source: "live",
  };
}

export interface LiveExits {
  rows: ExitRow[];
  /** True when the RPC no longer holds events from the desk's deployment ledger. */
  expired: boolean;
}

/** Every `exit` event the RPC still holds for the desk, oldest first. */
export async function readLiveExits(server: Pick<LiveRpc, "getHealth" | "getEvents">, snapshot: Snapshot): Promise<LiveExits> {
  const health = await server.getHealth();
  const expired = health.oldestLedger > snapshot.deployedLedger;
  const filters = [{ type: "contract" as const, contractIds: [snapshot.contracts.desk], topics: [[xdr.ScVal.scvSymbol("exit").toXdr("base64"), "*"]] }];
  const rows: ExitRow[] = [];
  let page = await server.getEvents({ filters, startLedger: Math.max(snapshot.deployedLedger, health.oldestLedger), limit: PAGE_LIMIT });
  for (let n = 1; ; n += 1) {
    for (const event of page.events) {
      const row = exitRowOf(event);
      if (row !== undefined) rows.push(row);
    }
    if (page.events.length < PAGE_LIMIT || n >= MAX_PAGES) break;
    page = await server.getEvents({ filters, cursor: page.cursor, limit: PAGE_LIMIT });
  }
  return { rows, expired };
}

/** The newest `EXIT_ROWS` rows, newest first, one per transaction. */
export function latestExits(rows: readonly ExitRow[]): ExitRow[] {
  const byHash = new Map<string, ExitRow>();
  for (const row of rows) if (!byHash.has(row.txHash) || row.source === "live") byHash.set(row.txHash, row);
  return [...byHash.values()].sort((a, b) => b.ledger - a.ledger).slice(0, EXIT_ROWS);
}

/**
 * Rows for the exits panel when events past retention are gone: the snapshot's exits plus any live
 * exit newer than the snapshot's final ledger.
 */
export function mergeExpired(snapshot: Snapshot, live: readonly ExitRow[]): ExitRow[] {
  return latestExits([...snapshot.exits, ...live.filter((row) => row.ledger > snapshot.finalLedger)]);
}
```

- [ ] **Step 4: Run the gate**

Run: `npm --prefix web run test -- test/data/exits.test.ts test/typecheck.test.ts`
Where: Windows, repo root (PowerShell or Git Bash)
Expected: Test Files  2 passed (2)

- [ ] **Step 5: Commit (orchestrator-performed; no agent runs this)**

The orchestrator re-runs the gate, scope-checks the worktree against `Files:`, and commits exactly those paths with this message.
Message: `feat(web-data): exit rows from RPC events with snapshot fill past event retention`

### Task 5: View model: inventory value, LP share value, exit capacity

**Files:**
- Create: `web/src/data/view-model.ts`
- Test: `web/test/data/view-model.test.ts`

**Depends on:** Task 4
**Effort:** medium
**Provides:** `composeModel(snapshot: Snapshot, live: LiveInputs): ExitWindowModel; snapshotModel(snapshot: Snapshot, reason: FallbackReason): ExitWindowModel`
**Requires:** `readLiveExits(server, snapshot: Snapshot): Promise<LiveExits>; latestExits(rows); mergeExpired(snapshot, live)`

Upstream interfaces this task uses (provided by the tasks it depends on):

```text
readLiveExits(server, snapshot: Snapshot): Promise<LiveExits>; latestExits(rows); mergeExpired(snapshot, live)
```

- [ ] **Step 1: Create `web/test/data/view-model.test.ts`**

```ts
import { describe, expect, it } from "vitest";
import { parseSnapshot } from "../../src/data/snapshot";
import { composeModel, exitCapacity, inventoryValue, shareValue, snapshotModel } from "../../src/data/view-model";
import fixture from "../fixtures/reference-run.json";

const snapshot = parseSnapshot(fixture);
const liveDesk = {
  params: snapshot.params,
  books: { cash: 100_000_000_000n, inventory: 50_000_000_000n, receivables: 10_000_000_000n, overdue: 0n, lpSupply: 150_000_000_000n },
  nav: { price: 10_002_000n, timestamp: 1_798_400_000 },
  deskAuthorized: false,
};

describe("derived values", () => {
  it("values inventory, share value and capacity by the spec's formulas", () => {
    expect(inventoryValue(120_000_000_000n, 10_002_000n)).toBe(120_024_000_000n);
    expect(shareValue(250_144_000_000n, 250_000_000_000n)).toBe(10_005_760n);
    expect(shareValue(1n, 0n)).toBeUndefined();
    expect(exitCapacity(150_100_000_000n, 10_000_000n, 10)).toBe(150_250_250_250n);
    expect(exitCapacity(1n, 0n, 10)).toBe(0n);
  });
});

describe("composeModel", () => {
  it("is live when every read succeeded", () => {
    const model = composeModel(snapshot, { ledger: 2_000, now: 1_798_400_100, desk: liveDesk, exits: { rows: [], expired: false } });
    expect(model.status).toBe("live");
    expect(model.reserves.source).toEqual({ kind: "live", ledger: 2_000 });
    expect(model.reserves.data.totalAssets).toBe(100_000_000_000n + 10_000_000_000n + 50_010_000_000n);
    expect(model.authorization.data.authorized).toBe(false);
    expect(model.nav.data).toMatchObject({ ageSeconds: 100, stale: false });
    expect(model.exits.data.rows).toEqual([]);
  });

  it("is partial when only the events are past retention, and flags a stale NAV", () => {
    const model = composeModel(snapshot, { ledger: 2_000, now: 1_798_400_000 + 345_601, desk: liveDesk, exits: { rows: [], expired: true } });
    expect(model.status).toBe("partial");
    expect(model.exits.source).toMatchObject({ kind: "snapshot", reason: "events-expired" });
    expect(model.exits.data.rows).toHaveLength(2);
    expect(model.nav.data.stale).toBe(true);
  });

  it("puts every panel on the snapshot with its reason", () => {
    const model = snapshotModel(snapshot, "contract-missing");
    expect(model.status).toBe("snapshot");
    expect(model.identity.source).toEqual({ kind: "snapshot", recordedAt: "2026-12-27T10:00:00.000Z", finalLedger: 1020, reason: "contract-missing" });
    expect(model.reserves.data.totalAssets).toBe(270_120_000_000n);
    expect(model.shareValue.data.value).toBe(10_804_800n);
    expect(model.authorization.data.authorized).toBe(true);
    expect(model.exits.data.rows.map((row) => row.ledger)).toEqual([1009, 1005]);
  });
});
```

- [ ] **Step 2: Run it and watch it fail**

Run: `npm --prefix web run test -- test/data/view-model.test.ts`
Where: Windows, repo root (PowerShell or Git Bash)
Expected: FAIL: vitest cannot load `src/data/view-model.ts`, which the next steps create

- [ ] **Step 3: Create `web/src/data/view-model.ts`**

```ts
import { latestExits, mergeExpired } from "./exits";
import type { LiveDesk } from "./live";
import type { DeskBooks, ExitRow, ExitWindowModel, FallbackReason, Nav, Panel, PanelSource, Params, Snapshot } from "./types";

const SCALE = 10_000_000n;
const BPS = 10_000n;

/** `floor(inventory × nav)`, in dollar base units. */
export function inventoryValue(inventory: bigint, price: bigint): bigint {
  return (inventory * price) / SCALE;
}

/** Dollars per whole LP share in base units; `undefined` when there are no LP shares. */
export function shareValue(totalAssets: bigint, lpSupply: bigint): bigint | undefined {
  return lpSupply === 0n ? undefined : (totalAssets * SCALE) / lpSupply;
}

/** `floor(cash ÷ (nav × (1 − fee)))`: the most fund shares (base units) the desk can buy now. */
export function exitCapacity(cash: bigint, price: bigint, feeBps: number): bigint {
  const denominator = price * (BPS - BigInt(feeBps));
  return denominator <= 0n ? 0n : (cash * SCALE * BPS) / denominator;
}

export interface LiveInputs {
  ledger: number;
  /** Unix seconds, for the NAV age. */
  now: number;
  desk: LiveDesk | { failed: FallbackReason };
  exits: { rows: ExitRow[]; expired: boolean } | { failed: FallbackReason };
}

function snapshotSource(snapshot: Snapshot, reason: FallbackReason): PanelSource {
  return { kind: "snapshot", recordedAt: snapshot.recordedAt, finalLedger: snapshot.finalLedger, reason };
}

/** Builds every panel, each from live data when its read succeeded and from the snapshot otherwise. */
export function composeModel(snapshot: Snapshot, live: LiveInputs): ExitWindowModel {
  const deskLive = "failed" in live.desk ? undefined : live.desk;
  const deskSource: PanelSource = deskLive === undefined && "failed" in live.desk ? snapshotSource(snapshot, live.desk.failed) : { kind: "live", ledger: live.ledger };
  const params: Params = deskLive?.params ?? snapshot.params;
  const books: DeskBooks = deskLive?.books ?? snapshot.finalState.desk;
  const navSource: PanelSource = deskLive !== undefined && deskLive.nav === undefined ? snapshotSource(snapshot, "contract-missing") : deskSource;
  const nav: Nav = deskLive?.nav ?? snapshot.finalState.nav;
  const now = deskLive === undefined ? Math.floor(Date.parse(snapshot.recordedAt) / 1000) : live.now;
  const value = inventoryValue(books.inventory, nav.price);
  const totalAssets = books.cash + books.receivables + value;

  let exits: Panel<{ rows: ExitRow[] }>;
  if ("failed" in live.exits) {
    exits = { source: snapshotSource(snapshot, live.exits.failed), data: { rows: latestExits(snapshot.exits) } };
  } else if (live.exits.expired) {
    exits = { source: snapshotSource(snapshot, "events-expired"), data: { rows: mergeExpired(snapshot, live.exits.rows) } };
  } else {
    exits = { source: { kind: "live", ledger: live.ledger }, data: { rows: latestExits(live.exits.rows) } };
  }

  const panel = <T,>(data: T, source: PanelSource = deskSource): Panel<T> => ({ source, data });
  const sources = [deskSource, navSource, exits.source];
  const liveCount = sources.filter((source) => source.kind === "live").length;
  return {
    status: liveCount === sources.length ? "live" : liveCount === 0 ? "snapshot" : "partial",
    identity: panel({
      desk: snapshot.contracts.desk,
      network: "testnet",
      fund: { ...snapshot.assets.fund, sac: snapshot.contracts.fundSac },
      dollar: { ...snapshot.assets.dollar, sac: snapshot.contracts.dollarSac },
      params,
    }),
    authorization: panel({ authorized: deskLive?.deskAuthorized ?? snapshot.finalState.deskAuthorized }),
    reserves: panel({ ...books, inventoryValue: value, totalAssets }),
    nav: panel({ ...nav, ageSeconds: Math.max(0, now - nav.timestamp), stale: now - nav.timestamp > params.maxNavAge, maxNavAge: params.maxNavAge }, navSource),
    shareValue: panel({ value: shareValue(totalAssets, books.lpSupply) }),
    capacity: panel({ shares: exitCapacity(books.cash, nav.price, params.feeBps) }),
    exits,
  };
}

/** Every panel on the snapshot, for when nothing live could be read. */
export function snapshotModel(snapshot: Snapshot, reason: FallbackReason): ExitWindowModel {
  return composeModel(snapshot, { ledger: snapshot.finalLedger, now: 0, desk: { failed: reason }, exits: { failed: reason } });
}
```

- [ ] **Step 4: Run the gate**

Run: `npm --prefix web run test -- test/data/view-model.test.ts test/typecheck.test.ts`
Where: Windows, repo root (PowerShell or Git Bash)
Expected: Test Files  2 passed (2)

- [ ] **Step 5: Commit (orchestrator-performed; no agent runs this)**

The orchestrator re-runs the gate, scope-checks the worktree against `Files:`, and commits exactly those paths with this message.
Message: `feat(web-data): exit-window view model with per-panel live/snapshot source`

### Task 6: Loader and the useExitWindow hook

**Files:**
- Create: `web/src/data/load.ts`
- Create: `web/src/hooks/useExitWindow.ts`
- Test: `web/test/data/load.test.ts`
- Test: `web/test/hooks/useExitWindow.test.tsx`

**Depends on:** Task 5
**Effort:** medium
**Provides:** `loadExitWindow(deps: LoadDeps): Promise<ExitWindowModel>; liveLoader(snapshot: Snapshot): () => Promise<ExitWindowModel>; useExitWindow(load, intervalMs?): ExitWindowState`
**Requires:** `composeModel(snapshot: Snapshot, live: LiveInputs): ExitWindowModel; snapshotModel(snapshot: Snapshot, reason: FallbackReason): ExitWindowModel`

Upstream interfaces this task uses (provided by the tasks it depends on):

```text
composeModel(snapshot: Snapshot, live: LiveInputs): ExitWindowModel; snapshotModel(snapshot: Snapshot, reason: FallbackReason): ExitWindowModel
```

- [ ] **Step 1: Create `web/test/data/load.test.ts`**

```ts
import { describe, expect, it } from "vitest";
import { loadExitWindow } from "../../src/data/load";
import { parseSnapshot } from "../../src/data/snapshot";
import fixture from "../fixtures/reference-run.json";
import { FakeLiveRpc, withDeskViews } from "../support/fake-live-rpc";

const snapshot = parseSnapshot(fixture);

function liveFake(): FakeLiveRpc {
  return withDeskViews(new FakeLiveRpc(), snapshot);
}

const now = () => 1_798_400_060;

describe("loadExitWindow", () => {
  it("reads everything live", async () => {
    const model = await loadExitWindow({ server: liveFake(), snapshot, now });
    expect(model.status).toBe("live");
    expect(model.reserves.data.cash).toBe(250_144_000_000n);
    expect(model.nav.data).toMatchObject({ price: 10_002_000n, ageSeconds: 60 });
    expect(model.identity.data.params.feeBps).toBe(10);
  });

  it("falls back to the snapshot when the RPC is unreachable", async () => {
    const fake = liveFake();
    fake.latest = new Error("network down");
    const model = await loadExitWindow({ server: fake, snapshot, now });
    expect(model.status).toBe("snapshot");
    expect(model.reserves.source).toMatchObject({ kind: "snapshot", reason: "rpc-unreachable" });
  });

  it("falls back to the snapshot when the desk no longer exists", async () => {
    const fake = liveFake();
    fake.exists = false;
    expect((await loadExitWindow({ server: fake, snapshot, now })).identity.source).toMatchObject({ reason: "contract-missing" });
  });

  it("times out a hanging read and keeps the other panels live", async () => {
    const fake = liveFake();
    fake.hang.add("getEvents");
    const model = await loadExitWindow({ server: fake, snapshot, now, timeoutMs: 50 });
    expect(model.status).toBe("partial");
    expect(model.exits.source).toMatchObject({ kind: "snapshot", reason: "rpc-unreachable" });
    expect(model.reserves.source.kind).toBe("live");
  });
});
```

- [ ] **Step 2: Create `web/test/hooks/useExitWindow.test.tsx`**

```tsx
// @vitest-environment jsdom
import { act, renderHook, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { parseSnapshot } from "../../src/data/snapshot";
import { snapshotModel } from "../../src/data/view-model";
import { useExitWindow } from "../../src/hooks/useExitWindow";
import fixture from "../fixtures/reference-run.json";

const model = snapshotModel(parseSnapshot(fixture), "rpc-unreachable");

afterEach(() => {
  vi.useRealTimers();
});

describe("useExitWindow", () => {
  it("starts loading with no model, then exposes the loaded model", async () => {
    const load = vi.fn(async () => model);
    const { result } = renderHook(() => useExitWindow(load));
    expect(result.current.model).toBeUndefined();
    expect(result.current.loading).toBe(true);
    await waitFor(() => expect(result.current.loading).toBe(false));
    expect(result.current.model).toBe(model);
    expect(result.current.lastUpdated).toBeInstanceOf(Date);
  });

  it("reports a failed load without dropping the last model", async () => {
    let fail = false;
    const load = vi.fn(async () => {
      if (fail) throw new Error("boom");
      return model;
    });
    const { result } = renderHook(() => useExitWindow(load));
    await waitFor(() => expect(result.current.model).toBe(model));
    fail = true;
    act(() => result.current.refresh());
    await waitFor(() => expect(result.current.error).toBe("boom"));
    expect(result.current.model).toBe(model);
  });

  it("reloads every interval", async () => {
    vi.useFakeTimers();
    const load = vi.fn(async () => model);
    renderHook(() => useExitWindow(load, 30_000));
    await act(async () => {
      await vi.advanceTimersByTimeAsync(0);
    });
    expect(load).toHaveBeenCalledTimes(1);
    await act(async () => {
      await vi.advanceTimersByTimeAsync(60_000);
    });
    expect(load).toHaveBeenCalledTimes(3);
  });
});
```

- [ ] **Step 3: Run it and watch it fail**

Run: `npm --prefix web run test -- test/data/load.test.ts test/hooks/useExitWindow.test.tsx`
Where: Windows, repo root (PowerShell or Git Bash)
Expected: FAIL: vitest cannot load `src/data/load.ts`, which the next steps create

- [ ] **Step 4: Create `web/src/data/load.ts` (falls back to the snapshot on an unreachable RPC (8 s timeout), a missing contract, or expired events, and says which)**

```ts
import { rpc } from "@stellar/stellar-sdk";
import { readLiveExits } from "./exits";
import { contractExists, type LiveRpc, readLiveDesk, withTimeout } from "./live";
import type { ExitWindowModel, Snapshot } from "./types";
import { composeModel, snapshotModel } from "./view-model";

/** RPC requests give up after 8 s and the panel falls back to the snapshot. */
export const RPC_TIMEOUT_MS = 8_000;

export interface LoadDeps {
  server: LiveRpc;
  snapshot: Snapshot;
  /** Unix seconds. */
  now: () => number;
  timeoutMs?: number;
}

/** One refresh: live reads where they succeed, the bundled snapshot (with its reason) where they do not. */
export async function loadExitWindow(deps: LoadDeps): Promise<ExitWindowModel> {
  const { server, snapshot } = deps;
  const ms = deps.timeoutMs ?? RPC_TIMEOUT_MS;
  let ledger: number;
  try {
    ledger = (await withTimeout(server.getLatestLedger(), ms, "getLatestLedger")).sequence;
  } catch {
    return snapshotModel(snapshot, "rpc-unreachable");
  }
  try {
    if (!(await withTimeout(contractExists(server, snapshot.contracts.desk), ms, "getLedgerEntries"))) {
      return snapshotModel(snapshot, "contract-missing");
    }
  } catch {
    return snapshotModel(snapshot, "rpc-unreachable");
  }
  const [desk, exits] = await Promise.allSettled([
    withTimeout(readLiveDesk(server, snapshot), ms, "desk views"),
    withTimeout(readLiveExits(server, snapshot), ms, "getEvents"),
  ]);
  return composeModel(snapshot, {
    ledger,
    now: deps.now(),
    desk: desk.status === "fulfilled" ? desk.value : { failed: "rpc-unreachable" },
    exits: exits.status === "fulfilled" ? exits.value : { failed: "rpc-unreachable" },
  });
}

/** A loader on the snapshot's RPC endpoint. */
export function liveLoader(snapshot: Snapshot): () => Promise<ExitWindowModel> {
  const server = new rpc.Server(snapshot.rpcUrl);
  return () => loadExitWindow({ server, snapshot, now: () => Math.floor(Date.now() / 1000) });
}
```

- [ ] **Step 5: Create `web/src/hooks/useExitWindow.ts` (refreshes every 30 s; the `frontend-ui` plan renders from it)**

```ts
import { useCallback, useEffect, useRef, useState } from "react";
import type { ExitWindowModel } from "../data/types";

export const REFRESH_MS = 30_000;

export interface ExitWindowState {
  /** `undefined` until the first load finishes: the snapshot is never shown as live while loading. */
  model: ExitWindowModel | undefined;
  loading: boolean;
  error: string | undefined;
  lastUpdated: Date | undefined;
  refresh: () => void;
}

/** Loads the exit window now, every `intervalMs`, and on `refresh()`. Overlapping loads are skipped. */
export function useExitWindow(load: () => Promise<ExitWindowModel>, intervalMs: number = REFRESH_MS): ExitWindowState {
  const [model, setModel] = useState<ExitWindowModel | undefined>(undefined);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | undefined>(undefined);
  const [lastUpdated, setLastUpdated] = useState<Date | undefined>(undefined);
  const inFlight = useRef(false);
  const mounted = useRef(true);

  const run = useCallback(() => {
    if (inFlight.current) return;
    inFlight.current = true;
    setLoading(true);
    load().then(
      (next) => {
        if (!mounted.current) return;
        setModel(next);
        setError(undefined);
        setLastUpdated(new Date());
      },
      (reason: unknown) => {
        if (mounted.current) setError(reason instanceof Error ? reason.message : String(reason));
      },
    ).finally(() => {
      inFlight.current = false;
      if (mounted.current) setLoading(false);
    });
  }, [load]);

  useEffect(() => {
    mounted.current = true;
    run();
    const timer = setInterval(run, intervalMs);
    return () => {
      mounted.current = false;
      clearInterval(timer);
    };
  }, [run, intervalMs]);

  return { model, loading, error, lastUpdated, refresh: run };
}
```

- [ ] **Step 6: Run the gate**

Run: `npm --prefix web run test -- test/data/load.test.ts test/hooks/useExitWindow.test.tsx test/typecheck.test.ts`
Where: Windows, repo root (PowerShell or Git Bash)
Expected: Test Files  3 passed (3)

- [ ] **Step 7: Commit (orchestrator-performed; no agent runs this)**

The orchestrator re-runs the gate, scope-checks the worktree against `Files:`, and commits exactly those paths with this message.
Message: `feat(web-data): exit-window loader with labelled snapshot fallback and refreshing hook`

### Task 7: Reference run: the recorded transactions and the story's nine chapters

**Files:**
- Create: `web/src/data/json.ts`
- Create: `web/src/data/reference-run.ts`
- Modify: `web/src/data/types.ts`
- Modify: `web/src/data/snapshot.ts`
- Test: `web/test/fixtures/story-run.json`
- Test: `web/test/data/reference-run.test.ts`

**Depends on:** Task 2, Task 6, optionals:4
**Effort:** medium
**Provides:** `class JsonReader(what) { get; has; text; num; bool; amount; list; error }; parseBeats(raw: unknown, reader: JsonReader): Beat[]; Snapshot.beats: Beat[]; Snapshot.lpResult: LpResult; referenceRun(snapshot: Snapshot): ReferenceRun; bundledReferenceRun(): ReferenceRun | undefined; CHAPTERS; SETUP_BEATS`
**Requires:** `parseSnapshot(raw: unknown): Snapshot; bundledSnapshot(): Snapshot | undefined`, `deployments/testnet.json and docs/evidence/demo-run-testnet.md re-recorded with the final wasm`

Upstream interfaces this task uses (provided by the tasks it depends on):

```text
parseSnapshot(raw: unknown): Snapshot; bundledSnapshot(): Snapshot | undefined
deployments/testnet.json and docs/evidence/demo-run-testnet.md re-recorded with the final wasm
```

Added by the frontend scope amendment (spec section 8.4). The exit window's Reference run panel (spec section 8.3) and the landing's proof (the `frontend-landing` plan) need the run's transactions and the LP's result, which `parseSnapshot` did not read. This task adds them to `Snapshot` without changing any field Tasks 3 to 6 use, and moves the snapshot's typed JSON reads into `JsonReader` so the landing's Circle run parser reads its file the same way. It depends on Task 6 because its gate re-runs Tasks 2 to 6's tests against the rewritten `snapshot.ts`, and on `optionals:4` because its last test reads the committed run recorded with the final wasm. The chapters are the nine story steps that `npm run demo` prints (`src/demo/main.ts`, `src/demo/story.ts`); the setup beats are listed apart.

- [ ] **Step 1: Create `web/test/fixtures/story-run.json` (same schema as `deployments/testnet.json` (`afterhours.reference-run/v1`), every beat present, numbers deliberately unlike the committed run's)**

```json
{
  "schema": "afterhours.reference-run/v1",
  "network": "testnet",
  "networkPassphrase": "Test SDF Network ; September 2015",
  "rpcUrl": "https://soroban-testnet.stellar.org",
  "recordedAt": "2026-12-27T09:42:00.000Z",
  "deployedLedger": 1009,
  "finalLedger": 1019,
  "wasm": {
    "desk": "aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa",
    "navFeed": "bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb"
  },
  "contracts": {
    "desk": "CAAQCAIBAEAQCAIBAEAQCAIBAEAQCAIBAEAQCAIBAEAQCAIBAEAQC526",
    "navFeed": "CABAEAQCAIBAEAQCAIBAEAQCAIBAEAQCAIBAEAQCAIBAEAQCAIBAFNSZ",
    "fundSac": "CABQGAYDAMBQGAYDAMBQGAYDAMBQGAYDAMBQGAYDAMBQGAYDAMBQGCK3",
    "dollarSac": "CACAIBAEAQCAIBAEAQCAIBAEAQCAIBAEAQCAIBAEAQCAIBAEAQCAINCW"
  },
  "assets": {
    "fund": { "code": "MOCKFUND", "issuer": "GACQKBIFAUCQKBIFAUCQKBIFAUCQKBIFAUCQKBIFAUCQKBIFAUCQKG7N" },
    "dollar": { "code": "TESTUSD", "issuer": "GADAMBQGAYDAMBQGAYDAMBQGAYDAMBQGAYDAMBQGAYDAMBQGAYDANWXK" }
  },
  "accounts": {},
  "params": { "feeBps": 25, "maxNavAge": 172800, "maxNavChangeBps": 150, "maxSettleDelay": 259200 },
  "paramsRoundTrip": true,
  "beats": [
    { "id": "issuer-flags", "label": "Issuer sets AUTH_REQUIRED, AUTH_REVOCABLE, AUTH_CLAWBACK_ENABLED (mock fund issuer)", "status": "SUCCESS", "txHash": "0101010101010101010101010101010101010101010101010101010101010101", "ledger": 1000, "closedAt": "2026-12-27T09:40:00.000Z" },
    { "id": "fund-sac", "label": "Stellar Asset Contract for MOCKFUND", "status": "SUCCESS", "txHash": "0202020202020202020202020202020202020202020202020202020202020202", "ledger": 1001, "closedAt": "2026-12-27T09:40:05.000Z" },
    { "id": "dollar-sac", "label": "Stellar Asset Contract for TESTUSD", "status": "SUCCESS", "txHash": "0303030303030303030303030303030303030303030303030303030303030303", "ledger": 1002, "closedAt": "2026-12-27T09:40:10.000Z" },
    { "id": "holders-funded", "label": "Holders A, B, C trust, are authorized for, and receive MOCKFUND", "status": "SUCCESS", "txHash": "0404040404040404040404040404040404040404040404040404040404040404", "ledger": 1003, "closedAt": "2026-12-27T09:40:15.000Z" },
    { "id": "dollars-funded", "label": "LP and issuer receive TESTUSD", "status": "SUCCESS", "txHash": "0505050505050505050505050505050505050505050505050505050505050505", "ledger": 1004, "closedAt": "2026-12-27T09:40:20.000Z" },
    { "id": "upload-nav-feed", "label": "Upload nav-feed wasm", "status": "SUCCESS", "txHash": "0606060606060606060606060606060606060606060606060606060606060606", "ledger": 1005, "closedAt": "2026-12-27T09:40:25.000Z" },
    { "id": "upload-desk", "label": "Upload desk wasm", "status": "SUCCESS", "txHash": "0707070707070707070707070707070707070707070707070707070707070707", "ledger": 1006, "closedAt": "2026-12-27T09:40:30.000Z" },
    { "id": "deploy-nav-feed", "label": "Deploy the NAV feed (issuer-pushed, SEP-40-shaped subset, 7 decimals)", "status": "SUCCESS", "txHash": "0808080808080808080808080808080808080808080808080808080808080808", "ledger": 1007, "closedAt": "2026-12-27T09:40:35.000Z" },
    { "id": "nav-initial", "label": "Issuer publishes NAV 1.0000000", "status": "SUCCESS", "txHash": "0909090909090909090909090909090909090909090909090909090909090909", "ledger": 1008, "closedAt": "2026-12-27T09:40:40.000Z" },
    { "id": "deploy-desk", "label": "Deploy the desk", "status": "SUCCESS", "txHash": "1010101010101010101010101010101010101010101010101010101010101010", "ledger": 1009, "closedAt": "2026-12-27T09:40:45.000Z" },
    { "id": "authorize-desk", "label": "Issuer authorizes the desk as a holder: set_authorized(desk, true)", "status": "SUCCESS", "txHash": "1111111111111111111111111111111111111111111111111111111111111111", "ledger": 1010, "closedAt": "2026-12-27T09:40:50.000Z" },
    { "id": "lp-deposit", "label": "LP deposits 30000 TESTUSD and receives 30000 LP shares", "status": "SUCCESS", "txHash": "1212121212121212121212121212121212121212121212121212121212121212", "ledger": 1011, "closedAt": "2026-12-27T09:40:55.000Z" },
    { "id": "exit-a", "label": "Holder A sells 12345 MOCKFUND and receives 12314.1375 TESTUSD", "status": "SUCCESS", "txHash": "1313131313131313131313131313131313131313131313131313131313131313", "ledger": 1012, "closedAt": "2026-12-27T09:41:00.000Z" },
    { "id": "freeze-b", "label": "Issuer freezes holder B (setTrustLineFlags authorized: false)", "status": "SUCCESS", "txHash": "1414141414141414141414141414141414141414141414141414141414141414", "ledger": 1013, "closedAt": "2026-12-27T09:41:05.000Z" },
    { "id": "exit-b-refused", "label": "Holder B's pre-signed exit fails on-chain: SellerNotAuthorized", "status": "FAILED", "txHash": "1515151515151515151515151515151515151515151515151515151515151515", "ledger": 1014, "closedAt": "2026-12-27T09:41:10.000Z", "contractError": { "code": 4, "name": "SellerNotAuthorized", "source": "tx-diagnostics" } },
    { "id": "exit-c", "label": "Holder C sells 2000 MOCKFUND and receives 1995 TESTUSD", "status": "SUCCESS", "txHash": "1616161616161616161616161616161616161616161616161616161616161616", "ledger": 1015, "closedAt": "2026-12-27T09:41:15.000Z" },
    { "id": "nav-next-day", "label": "Issuer publishes NAV 1.0004 (simulated next business day)", "status": "SUCCESS", "txHash": "1717171717171717171717171717171717171717171717171717171717171717", "ledger": 1016, "closedAt": "2026-12-27T09:41:20.000Z" },
    { "id": "redeem-inventory", "label": "redeem_inventory(14345) burns the shares at the issuer and books TESTUSD due (id 1)", "status": "SUCCESS", "txHash": "1818181818181818181818181818181818181818181818181818181818181818", "ledger": 1017, "closedAt": "2026-12-27T09:41:25.000Z" },
    { "id": "settle", "label": "Issuer settles redemption 1", "status": "SUCCESS", "txHash": "1919191919191919191919191919191919191919191919191919191919191919", "ledger": 1018, "closedAt": "2026-12-27T09:41:30.000Z" },
    { "id": "lp-withdraw", "label": "LP withdraws 30000 LP shares for 30034.5678901 TESTUSD", "status": "SUCCESS", "txHash": "2020202020202020202020202020202020202020202020202020202020202020", "ledger": 1019, "closedAt": "2026-12-27T09:41:35.000Z" }
  ],
  "exits": [
    { "seller": "GADQOBYHA4DQOBYHA4DQOBYHA4DQOBYHA4DQOBYHA4DQOBYHA4DQOZPI", "shares": "123450000000", "payout": "123141375000", "nav": "10000000", "txHash": "1313131313131313131313131313131313131313131313131313131313131313", "ledger": 1012, "closedAt": "2026-12-27T09:41:00.000Z" },
    { "seller": "GAEAQCAIBAEAQCAIBAEAQCAIBAEAQCAIBAEAQCAIBAEAQCAIBAEARIHQ", "shares": "20000000000", "payout": "19950000000", "nav": "10000000", "txHash": "1616161616161616161616161616161616161616161616161616161616161616", "ledger": 1015, "closedAt": "2026-12-27T09:41:15.000Z" }
  ],
  "finalState": {
    "cash": "1",
    "inventory": "0",
    "receivables": "0",
    "overdue": "0",
    "lpSupply": "0",
    "totalAssets": "1",
    "nav": { "price": "10004000", "timestamp": 1798364460 },
    "deskAuthorized": true
  },
  "lpResult": {
    "deposited": "300000000000",
    "withdrawn": "300345678901",
    "profit": "345678901",
    "shareValueBefore": "10000000",
    "shareValueAfter": "10011522"
  }
}
```

- [ ] **Step 2: Create `web/test/data/reference-run.test.ts`**

```ts
import { describe, expect, it } from "vitest";
import { bundledReferenceRun, CHAPTERS, referenceRun } from "../../src/data/reference-run";
import { parseSnapshot } from "../../src/data/snapshot";
import story from "../fixtures/story-run.json";

const run = referenceRun(parseSnapshot(story));

describe("parseSnapshot beats and LP result", () => {
  it("reads every beat, the refused beat's contract error and the LP result", () => {
    const snapshot = parseSnapshot(story);
    expect(snapshot.beats).toHaveLength(20);
    expect(snapshot.beats.find((beat) => beat.id === "exit-b-refused")).toMatchObject({
      status: "FAILED",
      ledger: 1014,
      contractError: { code: 4, name: "SellerNotAuthorized", source: "tx-diagnostics" },
    });
    expect(snapshot.beats.find((beat) => beat.id === "exit-a")?.contractError).toBeUndefined();
    expect(snapshot.lpResult).toEqual({
      deposited: 300_000_000_000n,
      withdrawn: 300_345_678_901n,
      profit: 345_678_901n,
      shareValueBefore: 10_000_000n,
      shareValueAfter: 10_011_522n,
    });
  });

  it("rejects an unknown status and a malformed transaction hash", () => {
    const beats = (patch: Record<string, unknown>) => ({ ...story, beats: story.beats.map((beat, i) => (i === 3 ? { ...beat, ...patch } : beat)) });
    expect(() => parseSnapshot(beats({ status: "PENDING" }))).toThrow("snapshot: beats.3.status is PENDING, not SUCCESS or FAILED");
    expect(() => parseSnapshot(beats({ txHash: "abc" }))).toThrow("snapshot: beats.3.txHash is not 64 hex characters");
    expect(() => parseSnapshot({ ...story, lpResult: { ...story.lpResult, profit: "1.5" } })).toThrow("snapshot: lpResult.profit is not an integer string");
  });
});

describe("referenceRun", () => {
  it("puts the beats into setup and the story's nine chapters, in recorded order", () => {
    expect(run.chapters.map((chapter) => chapter.step)).toEqual([2, 3, 4, 5, 6, 7, 8, 9, 10]);
    expect(run.chapters.map((chapter) => chapter.title)).toEqual(CHAPTERS.map((chapter) => chapter.title));
    expect(run.setup.map((beat) => beat.id)).toEqual(["issuer-flags", "fund-sac", "dollar-sac", "holders-funded", "dollars-funded"]);
    expect(run.chapters[0]?.beats.map((beat) => beat.id)).toEqual(["upload-nav-feed", "upload-desk", "deploy-nav-feed", "nav-initial", "deploy-desk", "authorize-desk"]);
    expect(run.chapters[3]?.beats.map((beat) => [beat.id, beat.status])).toEqual([
      ["freeze-b", "SUCCESS"],
      ["exit-b-refused", "FAILED"],
    ]);
    expect(run.transactions).toBe(20);
    expect(run.lpResult.profit).toBe(345_678_901n);
    expect(run).toMatchObject({ recordedAt: "2026-12-27T09:42:00.000Z", deployedLedger: 1009, finalLedger: 1019 });
  });

  it("keeps a run without the optional upload beats", () => {
    const withoutUploads = parseSnapshot({ ...story, beats: story.beats.filter((beat) => !beat.id.startsWith("upload-")) });
    expect(referenceRun(withoutUploads).chapters[0]?.beats.map((beat) => beat.id)).toEqual(["deploy-nav-feed", "nav-initial", "deploy-desk", "authorize-desk"]);
  });

  it("rejects a beat that belongs to no chapter and a chapter with no transactions", () => {
    const stray = { ...story.beats[0], id: "mystery" };
    expect(() => referenceRun(parseSnapshot({ ...story, beats: [...story.beats, stray] }))).toThrow("reference run: beat mystery belongs to no chapter");
    const noSettle = parseSnapshot({ ...story, beats: story.beats.filter((beat) => beat.id !== "settle") });
    expect(() => referenceRun(noSettle)).toThrow("reference run: chapter 9 (Settlement (simulated next business day)) has no transactions");
  });
});

describe("bundledReferenceRun", () => {
  it("maps every transaction of the committed reference run to setup or a chapter", () => {
    const committed = bundledReferenceRun();
    expect(committed).toBeDefined();
    if (committed === undefined) return;
    expect(committed.chapters).toHaveLength(9);
    const inChapters = committed.chapters.reduce((sum, chapter) => sum + chapter.beats.length, 0);
    expect(committed.setup.length + inChapters).toBe(committed.transactions);
    const refused = committed.chapters.find((chapter) => chapter.id === "freeze")?.beats.find((beat) => beat.status === "FAILED");
    expect(refused?.contractError?.name).toBe("SellerNotAuthorized");
  });
});
```

- [ ] **Step 3: Run it and watch it fail**

Run: `npm --prefix web run test -- test/data/reference-run.test.ts`
Where: Windows, repo root (PowerShell or Git Bash)
Expected: FAIL: vitest cannot load `src/data/reference-run.ts`, which the next steps create

- [ ] **Step 4: Create `web/src/data/json.ts`**

```ts
function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

/**
 * Typed reads from parsed JSON. A path is dotted and may index lists (`exits.0.txHash`); every
 * error names the document and the path, as `<what>: <path> is missing`.
 */
export class JsonReader {
  constructor(readonly what: string) {}

  /** An error that names this document; callers `throw` it so TypeScript narrows after the check. */
  error(message: string): Error {
    return new Error(`${this.what}: ${message}`);
  }

  private lookup(value: unknown, path: string): unknown {
    let current: unknown = value;
    for (const key of path.split(".")) {
      if (Array.isArray(current) && /^\d+$/.test(key)) current = current[Number(key)];
      else if (isRecord(current)) current = current[key];
      else return undefined;
    }
    return current;
  }

  has(value: unknown, path: string): boolean {
    return this.lookup(value, path) !== undefined;
  }

  get(value: unknown, path: string): unknown {
    const found = this.lookup(value, path);
    if (found === undefined) throw this.error(`${path} is missing`);
    return found;
  }

  text(value: unknown, path: string): string {
    const found = this.get(value, path);
    if (typeof found !== "string") throw this.error(`${path} is not a string`);
    return found;
  }

  num(value: unknown, path: string): number {
    const found = this.get(value, path);
    if (typeof found !== "number") throw this.error(`${path} is not a number`);
    return found;
  }

  bool(value: unknown, path: string): boolean {
    const found = this.get(value, path);
    if (typeof found !== "boolean") throw this.error(`${path} is not a boolean`);
    return found;
  }

  /** A decimal integer string (an i128 amount in 7-decimal base units) as a bigint. */
  amount(value: unknown, path: string): bigint {
    const found = this.text(value, path);
    if (!/^-?\d+$/.test(found)) throw this.error(`${path} is not an integer string`);
    return BigInt(found);
  }

  list(value: unknown, path: string): unknown[] {
    const found = this.get(value, path);
    if (!Array.isArray(found)) throw this.error(`${path} is not a list`);
    return found;
  }
}
```

- [ ] **Step 5: Replace `web/src/data/types.ts` (adds `Snapshot.beats`, `Snapshot.lpResult`, `Beat` and `LpResult`; nothing else changes)**

```ts
/** The reference-run snapshot the page bundles (`deployments/testnet.json`, schema afterhours.reference-run/v1). */
export interface Snapshot {
  recordedAt: string;
  rpcUrl: string;
  networkPassphrase: string;
  deployedLedger: number;
  finalLedger: number;
  contracts: { desk: string; navFeed: string; fundSac: string; dollarSac: string };
  assets: { fund: AssetInfo; dollar: AssetInfo };
  params: Params;
  exits: ExitRow[];
  finalState: { desk: DeskBooks; nav: Nav; deskAuthorized: boolean };
  /** Every recorded transaction of the run, in order, setup included. */
  beats: Beat[];
  lpResult: LpResult;
}

export interface AssetInfo {
  code: string;
  issuer: string;
}

export interface Params {
  feeBps: number;
  /** Seconds. */
  maxNavAge: number;
  maxNavChangeBps: number;
  /** Seconds. */
  maxSettleDelay: number;
}

/** The desk's internal books, in 7-decimal base units. */
export interface DeskBooks {
  cash: bigint;
  inventory: bigint;
  receivables: bigint;
  overdue: bigint;
  lpSupply: bigint;
}

export interface Nav {
  /** 7-decimal fixed point: 10000000n is 1.0. */
  price: bigint;
  /** Unix seconds. */
  timestamp: number;
}

export type RowSource = "live" | "snapshot";

export interface ExitRow {
  seller: string;
  shares: bigint;
  payout: bigint;
  nav: bigint;
  txHash: string;
  ledger: number;
  closedAt: string;
  source: RowSource;
}

/** One recorded transaction of a reference run (`beats` in `deployments/*.json`). */
export interface Beat {
  id: string;
  label: string;
  status: "SUCCESS" | "FAILED";
  txHash: string;
  ledger: number;
  closedAt: string;
  /** On a refused beat: the desk's contract error, decoded from the failed transaction or by re-simulation. */
  contractError?: { code: number; name: string; source: string };
}

/** The reference run's LP outcome in 7-decimal base units (`lpResult` in `deployments/testnet.json`). */
export interface LpResult {
  deposited: bigint;
  withdrawn: bigint;
  profit: bigint;
  /** Dollars per whole LP share before the first exit and after settlement. */
  shareValueBefore: bigint;
  shareValueAfter: bigint;
}

/** Why a panel shows the snapshot instead of live data. */
export type FallbackReason = "rpc-unreachable" | "contract-missing" | "events-expired";

export type PanelSource = { kind: "live"; ledger: number } | { kind: "snapshot"; recordedAt: string; finalLedger: number; reason: FallbackReason };

export interface Panel<T> {
  source: PanelSource;
  data: T;
}

export interface ExitWindowModel {
  /** live: every panel live; partial: some on the snapshot; snapshot: all on the snapshot. */
  status: "live" | "partial" | "snapshot";
  identity: Panel<{ desk: string; network: "testnet"; fund: AssetInfo & { sac: string }; dollar: AssetInfo & { sac: string }; params: Params }>;
  authorization: Panel<{ authorized: boolean }>;
  reserves: Panel<DeskBooks & { inventoryValue: bigint; totalAssets: bigint }>;
  nav: Panel<Nav & { ageSeconds: number; stale: boolean; maxNavAge: number }>;
  /** Dollars per whole LP share in base units; `undefined` when the LP supply is 0 (shown as "–"). */
  shareValue: Panel<{ value: bigint | undefined }>;
  /** The most fund shares (base units) the desk can buy right now. */
  capacity: Panel<{ shares: bigint }>;
  /** The last 20 exits, newest first; each row carries its own source. */
  exits: Panel<{ rows: ExitRow[] }>;
}
```

- [ ] **Step 6: Replace `web/src/data/snapshot.ts` (the same checks, read through `JsonReader`, plus the beats and the LP result; an exit row's error now names its row, as `snapshot: exits.0.seller is missing`)**

```ts
import { JsonReader } from "./json";
import type { Beat, ExitRow, Snapshot } from "./types";

const SCHEMA = "afterhours.reference-run/v1";
const TX_HASH = /^[0-9a-f]{64}$/;
const read = new JsonReader("snapshot");

/** The `beats` list of a recorded run (`deployments/testnet.json` or `deployments/testnet-circle.json`). */
export function parseBeats(raw: unknown, reader: JsonReader): Beat[] {
  return reader.list(raw, "beats").map((_, i): Beat => {
    const at = `beats.${i}`;
    const status = reader.text(raw, `${at}.status`);
    if (status !== "SUCCESS" && status !== "FAILED") throw reader.error(`${at}.status is ${status}, not SUCCESS or FAILED`);
    const txHash = reader.text(raw, `${at}.txHash`);
    if (!TX_HASH.test(txHash)) throw reader.error(`${at}.txHash is not 64 hex characters`);
    const beat: Beat = {
      id: reader.text(raw, `${at}.id`),
      label: reader.text(raw, `${at}.label`),
      status,
      txHash,
      ledger: reader.num(raw, `${at}.ledger`),
      closedAt: reader.text(raw, `${at}.closedAt`),
    };
    if (!reader.has(raw, `${at}.contractError`)) return beat;
    return {
      ...beat,
      contractError: {
        code: reader.num(raw, `${at}.contractError.code`),
        name: reader.text(raw, `${at}.contractError.name`),
        source: reader.text(raw, `${at}.contractError.source`),
      },
    };
  });
}

/** Validates a parsed `deployments/testnet.json` and converts its amounts to bigint. */
export function parseSnapshot(raw: unknown): Snapshot {
  if (read.text(raw, "schema") !== SCHEMA) throw read.error(`schema is not ${SCHEMA}`);
  const exits: ExitRow[] = read.list(raw, "exits").map((_, i) => ({
    seller: read.text(raw, `exits.${i}.seller`),
    shares: read.amount(raw, `exits.${i}.shares`),
    payout: read.amount(raw, `exits.${i}.payout`),
    nav: read.amount(raw, `exits.${i}.nav`),
    txHash: read.text(raw, `exits.${i}.txHash`),
    ledger: read.num(raw, `exits.${i}.ledger`),
    closedAt: read.text(raw, `exits.${i}.closedAt`),
    source: "snapshot",
  }));
  return {
    recordedAt: read.text(raw, "recordedAt"),
    rpcUrl: read.text(raw, "rpcUrl"),
    networkPassphrase: read.text(raw, "networkPassphrase"),
    deployedLedger: read.num(raw, "deployedLedger"),
    finalLedger: read.num(raw, "finalLedger"),
    contracts: {
      desk: read.text(raw, "contracts.desk"),
      navFeed: read.text(raw, "contracts.navFeed"),
      fundSac: read.text(raw, "contracts.fundSac"),
      dollarSac: read.text(raw, "contracts.dollarSac"),
    },
    assets: {
      fund: { code: read.text(raw, "assets.fund.code"), issuer: read.text(raw, "assets.fund.issuer") },
      dollar: { code: read.text(raw, "assets.dollar.code"), issuer: read.text(raw, "assets.dollar.issuer") },
    },
    params: {
      feeBps: read.num(raw, "params.feeBps"),
      maxNavAge: read.num(raw, "params.maxNavAge"),
      maxNavChangeBps: read.num(raw, "params.maxNavChangeBps"),
      maxSettleDelay: read.num(raw, "params.maxSettleDelay"),
    },
    exits,
    finalState: {
      desk: {
        cash: read.amount(raw, "finalState.cash"),
        inventory: read.amount(raw, "finalState.inventory"),
        receivables: read.amount(raw, "finalState.receivables"),
        overdue: read.amount(raw, "finalState.overdue"),
        lpSupply: read.amount(raw, "finalState.lpSupply"),
      },
      nav: { price: read.amount(raw, "finalState.nav.price"), timestamp: read.num(raw, "finalState.nav.timestamp") },
      deskAuthorized: read.bool(raw, "finalState.deskAuthorized"),
    },
    beats: parseBeats(raw, read),
    lpResult: {
      deposited: read.amount(raw, "lpResult.deposited"),
      withdrawn: read.amount(raw, "lpResult.withdrawn"),
      profit: read.amount(raw, "lpResult.profit"),
      shareValueBefore: read.amount(raw, "lpResult.shareValueBefore"),
      shareValueAfter: read.amount(raw, "lpResult.shareValueAfter"),
    },
  };
}

/** The reference run bundled at build time, or `undefined` before the first recorded run exists. */
export function bundledSnapshot(): Snapshot | undefined {
  const files = import.meta.glob<unknown>("../../../deployments/testnet.json", { eager: true, import: "default" });
  const raw = Object.values(files)[0];
  return raw === undefined ? undefined : parseSnapshot(raw);
}
```

- [ ] **Step 7: Create `web/src/data/reference-run.ts`**

```ts
import { bundledSnapshot } from "./snapshot";
import type { Beat, LpResult, Snapshot } from "./types";

export type ChapterId = "deploy" | "lp-deposit" | "exit" | "freeze" | "unaffected" | "next-day" | "refill" | "settlement" | "lp-result";

/**
 * The story's nine chapters (spec section 7.4, steps 2 to 10) with the headings `npm run demo` prints
 * (`src/demo/main.ts`, `src/demo/story.ts`) and the beat ids each one records. The upload beats appear
 * only when a wasm was not on the ledger yet.
 */
export const CHAPTERS: ReadonlyArray<{ step: number; id: ChapterId; title: string; beats: readonly string[] }> = [
  { step: 2, id: "deploy", title: "Deploy from the committed wasm", beats: ["upload-nav-feed", "upload-desk", "deploy-nav-feed", "nav-initial", "deploy-desk", "authorize-desk"] },
  { step: 3, id: "lp-deposit", title: "The LP funds the desk", beats: ["lp-deposit"] },
  { step: 4, id: "exit", title: "Holder A exits, any day, any hour", beats: ["exit-a"] },
  { step: 5, id: "freeze", title: "The issuer freezes holder B after B signed an exit", beats: ["freeze-b", "exit-b-refused"] },
  { step: 6, id: "unaffected", title: "Everyone else is unaffected", beats: ["exit-c"] },
  { step: 7, id: "next-day", title: "Simulated next business day (labelled)", beats: ["nav-next-day"] },
  { step: 8, id: "refill", title: "The desk refills through the issuer's own redemption rail", beats: ["redeem-inventory"] },
  { step: 9, id: "settlement", title: "Settlement (simulated next business day)", beats: ["settle"] },
  { step: 10, id: "lp-result", title: "The LP's result", beats: ["lp-withdraw"] },
];

/** Step 1, "Setup (mocks)": funding the roles and creating the mock assets. Listed apart from the nine chapters. */
export const SETUP_BEATS: readonly string[] = ["issuer-flags", "fund-sac", "dollar-sac", "holders-funded", "dollars-funded"];

export interface Chapter {
  step: number;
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
    return { step: chapter.step, id: chapter.id, title: chapter.title, beats };
  });
  return {
    recordedAt: snapshot.recordedAt,
    deployedLedger: snapshot.deployedLedger,
    finalLedger: snapshot.finalLedger,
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

- [ ] **Step 8: Run the gate**

Run: `npm --prefix web run test -- test/data/snapshot.test.ts test/data/live.test.ts test/data/exits.test.ts test/data/view-model.test.ts test/data/load.test.ts test/data/reference-run.test.ts test/typecheck.test.ts`
Where: Windows, repo root (PowerShell or Git Bash)
Expected: Test Files  7 passed (7)

- [ ] **Step 9: Commit (orchestrator-performed; no agent runs this)**

The orchestrator re-runs the gate, scope-checks the worktree against `Files:`, and commits exactly those paths with this message.
Message: `feat(web-data): reference run beats, LP result and the story's nine chapters`
