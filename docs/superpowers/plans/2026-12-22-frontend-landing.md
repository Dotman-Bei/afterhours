# Frontend landing Implementation Plan

**Goal:** The landing page's routes, data and words: `/` and `/app/` as static pages under `AFTERHOURS_WEB_BASE`, the Circle run parser, every figure the landing claims read from the committed evidence, and the landing copy with tests that hold every number and link to that evidence.
**Architecture:** A Vite multi-page build: `web/index.html` is the landing and `web/app/index.html` the exit window, each a real file, so a deep link works on GitHub Pages with no client router and no 404 fallback. `web/src/landing/` holds the evidence readers (`circle-run.ts`, `proof.ts`) and the landing's words (`content.ts`, `links.ts`) as plain data. This plan writes no markup beyond a placeholder `Landing`, no layout and no styling: the landing UI is written at Step 1.5 (frontend-taste) and renders `bundledLandingContent()`.
**Tech Stack:** Node >=22.22.2, Vite 8.4.5 (multi-page `build.rolldownOptions.input`, `appType: "mpa"`), React 19.3.1, TypeScript 5.9.3, vitest 4.1.12 (node environment; React tests opt into jsdom per file), @testing-library/react 16.3.3. No new dependency.
**Source spec:** docs/superpowers/specs/2026-12-21-afterhours-design.md

**Written:** 2026-12-22 by the architect's frontend scope amendment (spec section 8, amended). Before this plan was committed, it and `frontend-data` Task 7 were replayed from their text on a fresh worktree of `9169a38`, in the order Task 1, `frontend-data:7`, Task 2, Task 3, Task 4: every failing step failed, every gate passed, every worktree held only declared files, and the full web suite then passed (22 files, 84 tests).
**Amended 2026-12-22 (architect, user-directed; seat `claude-opus-5-5`, effort `xhigh`).** Task 5: the landing's hero drops the mocks line, which stays in the footer; the proof and the honest scope keep their mock labelling (spec section 8.2, content rule 4). It depends on no run task, so it stays if W2 is cut. `frontend-ui:22` runs after it. Before it was committed, Task 5 was replayed from its text on scratch worktrees of `main`, with and without the run tasks after it: the failing step failed and the gate passed.
**Review mode:** checkpoint tasks: none. Every task in this plan is autonomous.
**Human-gated tasks (`human_gate: true` in the manifest):** none. Tasks 2 to 4 read the committed evidence of the `optionals:4` and `optionals:7` human gates; nothing here touches the network.
**Where gates run:** Windows, repo root. Task 1's gate is PowerShell because Git Bash rewrites `/afterhours/` into a Windows path; the other gates run in PowerShell or Git Bash.
**Content rules (spec section 8.2):** no invented partners, logos, customers, testimonials, metrics, audits or affiliations; every number is read from the bundled evidence; every link goes to the evidence, the repo or a route; the proof is labelled testnet and mock. Task 4's tests enforce them. Copy the code exactly and do not reword the copy: the words are the spec's.
**Testing note:** vitest runs without globals, so the React test calls `afterEach(cleanup)`.
**Wanted, cut last:** part of the web window (W1); it is cut only with it.

---

### Task 1: Routes: the landing at / and the exit window at /app/ as static pages

**Files:**
- Create: `web/src/routes.ts`
- Create: `web/src/mount.tsx`
- Create: `web/src/landing/Landing.tsx`
- Create: `web/src/app-main.tsx`
- Create: `web/app/index.html`
- Modify: `web/src/main.tsx`
- Modify: `web/index.html`
- Modify: `web/vite.config.ts`
- Test: `web/test/routes.test.ts`
- Test: `web/test/landing/landing.test.tsx`

**Depends on:** frontend-data:1, frontend-ui:1, frontend-ui:8
**Effort:** medium
**Provides:** `routeHref(route: Route, base?: string): string; type Route = "landing" | "app"; mount(page: ReactNode): void; static pages web/index.html (/) and web/app/index.html (/app/); Landing() placeholder`
**Requires:** `web/ package: npm --prefix web run test|build|typecheck; AFTERHOURS_WEB_BASE`, `web/src/styles/tokens.css (--color-*, --rule-*, --font-*, --text-*, --lh-*, --space-*, --radius-*, --motion); web/src/styles/base.css (.visually-hidden)`, `App({ load }: { load?: () => Promise<ExitWindowModel> }); Disclosure(); MOCKS_DISCLOSURE`

Upstream interfaces this task uses (provided by the tasks it depends on):

```text
web/ package: npm --prefix web run test|build|typecheck; AFTERHOURS_WEB_BASE
web/src/styles/tokens.css (--color-*, --rule-*, --font-*, --text-*, --lh-*, --space-*, --radius-*, --motion); web/src/styles/base.css (.visually-hidden)
App({ load }: { load?: () => Promise<ExitWindowModel> }); Disclosure(); MOCKS_DISCLOSURE
```

Why static pages (spec section 8.1): each route is a real HTML file, so GitHub Pages serves `/afterhours/app/` with a 200 and no client router or `404.html` fallback is needed, and the landing's bundle carries no Stellar SDK. Links always end in a slash; GitHub Pages redirects `/afterhours/app` to `/afterhours/app/`.

- [ ] **Step 1: Create `web/test/routes.test.ts`**

```ts
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { routeHref } from "../src/routes";

const page = (path: string): string => readFileSync(new URL(`../${path}`, import.meta.url), "utf8");

describe("routeHref", () => {
  it("puts each route under the base path and ends it with a slash", () => {
    expect(routeHref("landing", "/")).toBe("/");
    expect(routeHref("app", "/")).toBe("/app/");
    expect(routeHref("landing", "/afterhours/")).toBe("/afterhours/");
    expect(routeHref("app", "/afterhours/")).toBe("/afterhours/app/");
    expect(routeHref("app", "/afterhours")).toBe("/afterhours/app/");
  });

  it("defaults to Vite's BASE_URL", () => {
    expect(routeHref("app")).toBe(`${import.meta.env.BASE_URL}app/`);
  });
});

describe("static pages", () => {
  it("serves the landing from index.html and the exit window from app/index.html", () => {
    expect(page("index.html")).toContain('<script type="module" src="/src/main.tsx"></script>');
    expect(page("app/index.html")).toContain('<script type="module" src="/src/app-main.tsx"></script>');
  });
});
```

- [ ] **Step 2: Create `web/test/landing/landing.test.tsx`**

```tsx
// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { Landing } from "../../src/landing/Landing";

afterEach(cleanup);

describe("Landing placeholder", () => {
  it("names the product, labels the mocks and links to the exit window", () => {
    render(<Landing />);
    expect(screen.getByRole("heading", { level: 1 }).textContent).toBe("Afterhours");
    expect(screen.getByText(/labelled mock/)).toBeTruthy();
    expect(screen.getByRole("link", { name: "Launch app" }).getAttribute("href")).toBe("/app/");
  });
});
```

- [ ] **Step 3: Run them and watch them fail**

Run: `npm --prefix web run test -- test/routes.test.ts test/landing/landing.test.tsx`
Where: Windows, repo root (PowerShell or Git Bash)
Expected: FAIL: vitest cannot load `src/routes.ts` or `src/landing/Landing.tsx`, and `app/index.html` does not exist yet

- [ ] **Step 4: Create `web/src/routes.ts`**

```ts
/** The site's two routes (spec section 8.1). Each is its own static page under the Vite base path. */
export type Route = "landing" | "app";

const PATHS: Record<Route, string> = { landing: "", app: "app/" };

/**
 * A route's href under `base` (default: Vite's `BASE_URL`, which `AFTERHOURS_WEB_BASE` sets at build
 * time). It always ends in `/`, so `/app/` resolves to `app/index.html` on any static host.
 */
export function routeHref(route: Route, base: string = import.meta.env.BASE_URL): string {
  const root = base.endsWith("/") ? base : `${base}/`;
  return `${root}${PATHS[route]}`;
}
```

- [ ] **Step 5: Create `web/src/mount.tsx` (the render boilerplate both entries share)**

```tsx
import { type ReactNode, StrictMode } from "react";
import { createRoot } from "react-dom/client";

/** Renders one page into `#root`. Each route's entry imports the fonts and base styles first, then calls this once. */
export function mount(page: ReactNode): void {
  const root = document.getElementById("root");
  if (root === null) throw new Error("the page has no #root element");
  createRoot(root).render(<StrictMode>{page}</StrictMode>);
}
```

- [ ] **Step 6: Create `web/src/landing/Landing.tsx` (a placeholder: the landing UI plan that Step 1.5 writes replaces it with the page built from `landing/content.ts`)**

```tsx
import { routeHref } from "../routes";

/** Placeholder for `/` until the landing UI plan (Step 1.5) renders `landing/content.ts` here. */
export function Landing() {
  return (
    <main>
      <h1>Afterhours</h1>
      <p>Testnet demo. Every fund, issuer, transfer agent, NAV publisher and dollar here is a labelled mock. Not audited.</p>
      <a href={routeHref("app")}>Launch app</a>
    </main>
  );
}
```

- [ ] **Step 7: Replace `web/src/main.tsx` (the entry of `/` now renders the landing; the font and stylesheet imports stay first, as `test/ui/tokens.test.ts` checks)**

```tsx
import "@fontsource-variable/inter";
import "@fontsource/roboto-mono/400.css";
import "./styles/tokens.css";
import "./styles/base.css";
import { Landing } from "./landing/Landing";
import { mount } from "./mount";

/** Entry of `/` (`index.html`): the landing page. */
mount(<Landing />);
```

- [ ] **Step 8: Create `web/src/app-main.tsx` (the entry of `/app/`: the exit window, with the same fonts and stylesheets)**

```tsx
import "@fontsource-variable/inter";
import "@fontsource/roboto-mono/400.css";
import "./styles/tokens.css";
import "./styles/base.css";
import { App } from "./App";
import { mount } from "./mount";

/** Entry of `/app/` (`app/index.html`): the exit window. */
mount(<App />);
```

- [ ] **Step 9: Replace `web/index.html` (only the title changes; it still loads `/src/main.tsx`)**

```html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Afterhours (testnet)</title>
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.tsx"></script>
  </body>
</html>
```

- [ ] **Step 10: Create `web/app/index.html`**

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
    <script type="module" src="/src/app-main.tsx"></script>
  </body>
</html>
```

- [ ] **Step 11: Replace `web/vite.config.ts` (both pages are build inputs; `appType: "mpa"` turns off the SPA fallback)**

```ts
import { fileURLToPath } from "node:url";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

/**
 * `AFTERHOURS_WEB_BASE` sets the public base path at build time: `/` by default, `/afterhours/`
 * for a GitHub Pages project site. The site is one static page per route (spec section 8.1):
 * `index.html` is the landing (`/`) and `app/index.html` the exit window (`/app/`), so a deep link
 * is a real file on any static host and needs no client router or 404 fallback. `appType: "mpa"`
 * turns off the dev server's SPA fallback, so a wrong path is a 404 instead of the landing. The
 * pages bundle `../deployments/*.json`, so the dev server may read the repo root.
 */
export default defineConfig({
  base: process.env.AFTERHOURS_WEB_BASE?.trim() || "/",
  appType: "mpa",
  plugins: [react()],
  server: { fs: { allow: [".."] } },
  build: {
    rolldownOptions: {
      input: {
        landing: fileURLToPath(new URL("./index.html", import.meta.url)),
        app: fileURLToPath(new URL("./app/index.html", import.meta.url)),
      },
    },
  },
});
```

- [ ] **Step 12: Run the gate**

Run: `npm --prefix web run test -- test/routes.test.ts test/landing/landing.test.tsx test/typecheck.test.ts; if ($LASTEXITCODE -eq 0) { $env:AFTERHOURS_WEB_BASE = '/afterhours/'; npm --prefix web run build *> $null; $code = $LASTEXITCODE; Remove-Item Env:AFTERHOURS_WEB_BASE; $built = @(Select-String -Path web/dist/index.html, web/dist/app/index.html -Pattern '/afterhours/assets/' -SimpleMatch -List); if ($code -eq 0 -and $built.Count -eq 2) { 'ROUTES OK: / and /app/ built under /afterhours/' } }`
Where: Windows, repo root, PowerShell
Expected: ROUTES OK: / and /app/ built under /afterhours/

- [ ] **Step 13: Commit (orchestrator-performed; no agent runs this)**

The orchestrator re-runs the gate, scope-checks the worktree against `Files:`, and commits exactly those paths with this message.
Message: `feat(web): landing at / and exit window at /app/ as static pages under AFTERHOURS_WEB_BASE`

### Task 2: Circle run: parse and bundle the Circle testnet USDC reference run

**Files:**
- Create: `web/src/landing/circle-run.ts`
- Test: `web/test/fixtures/circle-run.json`
- Test: `web/test/landing/circle-run.test.ts`

**Depends on:** frontend-data:7, optionals:7
**Effort:** medium
**Provides:** `parseCircleRun(raw: unknown): CircleRun; bundledCircleRun(): CircleRun | undefined`
**Requires:** `class JsonReader(what) { get; has; text; num; bool; amount; list; error }; parseBeats(raw: unknown, reader: JsonReader): Beat[]; Snapshot.beats: Beat[]; Snapshot.lpResult: LpResult; referenceRun(snapshot: Snapshot): ReferenceRun; bundledReferenceRun(): ReferenceRun | undefined; CHAPTERS; SETUP_BEATS`, `deployments/testnet-circle.json and docs/evidence/demo-run-circle.md`

Upstream interfaces this task uses (provided by the tasks it depends on):

```text
class JsonReader(what) { get; has; text; num; bool; amount; list; error }; parseBeats(raw: unknown, reader: JsonReader): Beat[]; Snapshot.beats: Beat[]; Snapshot.lpResult: LpResult; referenceRun(snapshot: Snapshot): ReferenceRun; bundledReferenceRun(): ReferenceRun | undefined; CHAPTERS; SETUP_BEATS
deployments/testnet-circle.json and docs/evidence/demo-run-circle.md
```

`JsonReader` (in `web/src/data/json.ts`) reads typed values by dotted path and names the document in every error: `read.text(raw, "exit.txHash")` fails as `circle run: exit.txHash is missing`. `parseBeats(raw, reader)` (in `web/src/data/snapshot.ts`) reads a run's `beats` list into `Beat[]` (`{ id, label, status: "SUCCESS" | "FAILED", txHash, ledger, closedAt, contractError? }`).

- [ ] **Step 1: Create `web/test/fixtures/circle-run.json` (same schema as `deployments/testnet-circle.json` (`afterhours.circle-run/v1`); valid strkeys and deliberately unusual amounts)**

```json
{
  "schema": "afterhours.circle-run/v1",
  "network": "testnet",
  "recordedAt": "2026-12-27T11:01:00.000Z",
  "wasm": {
    "desk": "aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa",
    "navFeed": "bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb"
  },
  "contracts": {
    "desk": "CAEQSCIJBEEQSCIJBEEQSCIJBEEQSCIJBEEQSCIJBEEQSCIJBEEQTD2L",
    "navFeed": "CAFAUCQKBIFAUCQKBIFAUCQKBIFAUCQKBIFAUCQKBIFAUCQKBIFAUTSM",
    "fundSac": "CAFQWCYLBMFQWCYLBMFQWCYLBMFQWCYLBMFQWCYLBMFQWCYLBMFQX4KO",
    "dollarSac": "CAGAYDAMBQGAYDAMBQGAYDAMBQGAYDAMBQGAYDAMBQGAYDAMBQGAZTCD"
  },
  "lp": "GAGQ2DINBUGQ2DINBUGQ2DINBUGQ2DINBUGQ2DINBUGQ2DINBUGQ3Y7Y",
  "beats": [
    { "id": "issuer-flags", "label": "Issuer sets AUTH_REQUIRED, AUTH_REVOCABLE, AUTH_CLAWBACK_ENABLED (mock fund issuer)", "status": "SUCCESS", "txHash": "c1c1c1c1c1c1c1c1c1c1c1c1c1c1c1c1c1c1c1c1c1c1c1c1c1c1c1c1c1c1c1c1", "ledger": 2000, "closedAt": "2026-12-27T11:00:00.000Z" },
    { "id": "fund-sac", "label": "Stellar Asset Contract for MOCKFUND", "status": "SUCCESS", "txHash": "c2c2c2c2c2c2c2c2c2c2c2c2c2c2c2c2c2c2c2c2c2c2c2c2c2c2c2c2c2c2c2c2", "ledger": 2001, "closedAt": "2026-12-27T11:00:05.000Z" },
    { "id": "holder-funded", "label": "Holder trusts MOCKFUND and Circle USDC, is authorized, and receives MOCKFUND", "status": "SUCCESS", "txHash": "c3c3c3c3c3c3c3c3c3c3c3c3c3c3c3c3c3c3c3c3c3c3c3c3c3c3c3c3c3c3c3c3", "ledger": 2002, "closedAt": "2026-12-27T11:00:10.000Z" },
    { "id": "deploy-nav-feed", "label": "Deploy the NAV feed (issuer-pushed, SEP-40-shaped subset, 7 decimals)", "status": "SUCCESS", "txHash": "c4c4c4c4c4c4c4c4c4c4c4c4c4c4c4c4c4c4c4c4c4c4c4c4c4c4c4c4c4c4c4c4", "ledger": 2003, "closedAt": "2026-12-27T11:00:15.000Z" },
    { "id": "nav-initial", "label": "Issuer publishes NAV 1.0000000", "status": "SUCCESS", "txHash": "c5c5c5c5c5c5c5c5c5c5c5c5c5c5c5c5c5c5c5c5c5c5c5c5c5c5c5c5c5c5c5c5", "ledger": 2004, "closedAt": "2026-12-27T11:00:20.000Z" },
    { "id": "deploy-desk", "label": "Deploy the desk", "status": "SUCCESS", "txHash": "c6c6c6c6c6c6c6c6c6c6c6c6c6c6c6c6c6c6c6c6c6c6c6c6c6c6c6c6c6c6c6c6", "ledger": 2005, "closedAt": "2026-12-27T11:00:25.000Z" },
    { "id": "authorize-desk", "label": "Issuer authorizes the desk as a holder: set_authorized(desk, true)", "status": "SUCCESS", "txHash": "c7c7c7c7c7c7c7c7c7c7c7c7c7c7c7c7c7c7c7c7c7c7c7c7c7c7c7c7c7c7c7c7", "ledger": 2006, "closedAt": "2026-12-27T11:00:30.000Z" },
    { "id": "lp-deposit", "label": "Burner LP deposits Circle USDC", "status": "SUCCESS", "txHash": "c8c8c8c8c8c8c8c8c8c8c8c8c8c8c8c8c8c8c8c8c8c8c8c8c8c8c8c8c8c8c8c8", "ledger": 2007, "closedAt": "2026-12-27T11:00:35.000Z" },
    { "id": "exit", "label": "Holder sells 7 MOCKFUND for 6.9825 Circle USDC", "status": "SUCCESS", "txHash": "c9c9c9c9c9c9c9c9c9c9c9c9c9c9c9c9c9c9c9c9c9c9c9c9c9c9c9c9c9c9c9c9", "ledger": 2008, "closedAt": "2026-12-27T11:00:40.000Z" }
  ],
  "exit": {
    "seller": "GAHA4DQOBYHA4DQOBYHA4DQOBYHA4DQOBYHA4DQOBYHA4DQOBYHA4IX7",
    "shares": "70000000",
    "payout": "69825000",
    "nav": "10000000",
    "txHash": "c9c9c9c9c9c9c9c9c9c9c9c9c9c9c9c9c9c9c9c9c9c9c9c9c9c9c9c9c9c9c9c9"
  }
}
```

- [ ] **Step 2: Create `web/test/landing/circle-run.test.ts`**

```ts
import { describe, expect, it } from "vitest";
import { bundledCircleRun, parseCircleRun } from "../../src/landing/circle-run";
import circle from "../fixtures/circle-run.json";

describe("parseCircleRun", () => {
  it("converts the Circle run to typed values", () => {
    const run = parseCircleRun(circle);
    expect(run.exit).toMatchObject({ shares: 70_000_000n, payout: 69_825_000n, nav: 10_000_000n });
    expect(run.beats).toHaveLength(9);
    expect(run.beats.at(-1)).toMatchObject({ id: "exit", status: "SUCCESS", ledger: 2008 });
    expect(run.contracts.dollarSac).toBe("CAGAYDAMBQGAYDAMBQGAYDAMBQGAYDAMBQGAYDAMBQGAYDAMBQGAZTCD");
  });

  it("rejects another schema, a malformed amount and a missing exit hash", () => {
    expect(() => parseCircleRun({ ...circle, schema: "afterhours.reference-run/v1" })).toThrow("circle run: schema is not afterhours.circle-run/v1");
    expect(() => parseCircleRun({ ...circle, exit: { ...circle.exit, payout: "6.98" } })).toThrow("circle run: exit.payout is not an integer string");
    expect(() => parseCircleRun({ ...circle, exit: { seller: circle.exit.seller, shares: "1", payout: "1", nav: "1" } })).toThrow("circle run: exit.txHash is missing");
  });
});

describe("bundledCircleRun", () => {
  it("parses the committed Circle run, whose last beat is its exit", () => {
    const run = bundledCircleRun();
    expect(run).toBeDefined();
    expect(run?.beats.at(-1)?.txHash).toBe(run?.exit.txHash);
    expect(run?.contracts.dollarSac).toMatch(/^C[A-Z2-7]{55}$/);
  });
});
```

- [ ] **Step 3: Run it and watch it fail**

Run: `npm --prefix web run test -- test/landing/circle-run.test.ts`
Where: Windows, repo root (PowerShell or Git Bash)
Expected: FAIL: vitest cannot load `src/landing/circle-run.ts`, which the next step creates

- [ ] **Step 4: Create `web/src/landing/circle-run.ts` (`import.meta.glob` with `eager: true` bundles `deployments/testnet-circle.json` when it exists and yields nothing when it does not)**

```ts
import { JsonReader } from "../data/json";
import { parseBeats } from "../data/snapshot";
import type { Beat } from "../data/types";

const SCHEMA = "afterhours.circle-run/v1";
const read = new JsonReader("circle run");

/** The Circle testnet USDC reference run (optional #6, `deployments/testnet-circle.json`). */
export interface CircleRun {
  recordedAt: string;
  contracts: { desk: string; navFeed: string; fundSac: string; dollarSac: string };
  /** The burner LP account that funded the desk with Circle testnet USDC. */
  lp: string;
  beats: Beat[];
  /** The run's one exit, in 7-decimal base units. */
  exit: { seller: string; shares: bigint; payout: bigint; nav: bigint; txHash: string };
}

/** Validates a parsed `deployments/testnet-circle.json` and converts its amounts to bigint. */
export function parseCircleRun(raw: unknown): CircleRun {
  if (read.text(raw, "schema") !== SCHEMA) throw read.error(`schema is not ${SCHEMA}`);
  return {
    recordedAt: read.text(raw, "recordedAt"),
    contracts: {
      desk: read.text(raw, "contracts.desk"),
      navFeed: read.text(raw, "contracts.navFeed"),
      fundSac: read.text(raw, "contracts.fundSac"),
      dollarSac: read.text(raw, "contracts.dollarSac"),
    },
    lp: read.text(raw, "lp"),
    beats: parseBeats(raw, read),
    exit: {
      seller: read.text(raw, "exit.seller"),
      shares: read.amount(raw, "exit.shares"),
      payout: read.amount(raw, "exit.payout"),
      nav: read.amount(raw, "exit.nav"),
      txHash: read.text(raw, "exit.txHash"),
    },
  };
}

/** The Circle run bundled at build time, or `undefined` when the repo has none (optional #6 cut). */
export function bundledCircleRun(): CircleRun | undefined {
  const files = import.meta.glob<unknown>("../../../deployments/testnet-circle.json", { eager: true, import: "default" });
  const raw = Object.values(files)[0];
  return raw === undefined ? undefined : parseCircleRun(raw);
}
```

- [ ] **Step 5: Run the gate**

Run: `npm --prefix web run test -- test/landing/circle-run.test.ts test/typecheck.test.ts`
Where: Windows, repo root (PowerShell or Git Bash)
Expected: Test Files  2 passed (2)

- [ ] **Step 6: Commit (orchestrator-performed; no agent runs this)**

The orchestrator re-runs the gate, scope-checks the worktree against `Files:`, and commits exactly those paths with this message.
Message: `feat(web-landing): parse and bundle the Circle testnet USDC reference run`

### Task 3: Proof: every figure the landing claims, read from the committed runs

**Files:**
- Create: `web/src/landing/proof.ts`
- Test: `web/test/landing/proof.test.ts`

**Depends on:** Task 2, frontend-data:2, frontend-data:7
**Effort:** medium
**Provides:** `proofOf(snapshot: Snapshot, circle?: CircleRun): Proof; bundledProof(): Proof | undefined; interface Sale; interface CircleProof`
**Requires:** `parseCircleRun(raw: unknown): CircleRun; bundledCircleRun(): CircleRun | undefined`, `parseSnapshot(raw: unknown): Snapshot; bundledSnapshot(): Snapshot | undefined`, `class JsonReader(what) { get; has; text; num; bool; amount; list; error }; parseBeats(raw: unknown, reader: JsonReader): Beat[]; Snapshot.beats: Beat[]; Snapshot.lpResult: LpResult; referenceRun(snapshot: Snapshot): ReferenceRun; bundledReferenceRun(): ReferenceRun | undefined; CHAPTERS; SETUP_BEATS`

Upstream interfaces this task uses (provided by the tasks it depends on):

```text
parseCircleRun(raw: unknown): CircleRun; bundledCircleRun(): CircleRun | undefined
parseSnapshot(raw: unknown): Snapshot; bundledSnapshot(): Snapshot | undefined
class JsonReader(what) { get; has; text; num; bool; amount; list; error }; parseBeats(raw: unknown, reader: JsonReader): Beat[]; Snapshot.beats: Beat[]; Snapshot.lpResult: LpResult; referenceRun(snapshot: Snapshot): ReferenceRun; bundledReferenceRun(): ReferenceRun | undefined; CHAPTERS; SETUP_BEATS
```

`Snapshot` (in `web/src/data/types.ts`) carries `recordedAt`, `deployedLedger`, `finalLedger`, `contracts`, `params` (`{ feeBps, maxNavAge, maxNavChangeBps, maxSettleDelay }`), `exits` (rows `{ seller, shares, payout, nav, txHash, ledger, closedAt, source }`, amounts in bigint base units), `beats: Beat[]` and `lpResult: LpResult` (`{ deposited, withdrawn, profit, shareValueBefore, shareValueAfter }`). The fixture `web/test/fixtures/story-run.json` (from `frontend-data:7`) is a full synthetic reference run: 20 beats, holder A's exit of 12,345 shares in ledger 1012, the refused exit in ledger 1014, params 25 bps / 2 days / 150 bps / 3 days.

- [ ] **Step 1: Create `web/test/landing/proof.test.ts`**

```ts
import { describe, expect, it } from "vitest";
import { parseSnapshot } from "../../src/data/snapshot";
import { parseCircleRun } from "../../src/landing/circle-run";
import { bundledProof, proofOf } from "../../src/landing/proof";
import circle from "../fixtures/circle-run.json";
import story from "../fixtures/story-run.json";

const snapshot = parseSnapshot(story);
const withBeats = (beats: typeof story.beats) => parseSnapshot({ ...story, beats });

describe("proofOf", () => {
  it("reads the exit, the refusal, the LP result and the Circle run from the evidence", () => {
    const proof = proofOf(snapshot, parseCircleRun(circle));
    expect(proof.exit).toEqual({ shares: 123_450_000_000n, payout: 123_141_375_000n, nav: 10_000_000n, ledger: 1012, txHash: "13".repeat(32) });
    expect(proof.refused).toEqual({ code: 4, name: "SellerNotAuthorized", source: "tx-diagnostics", ledger: 1014, txHash: "15".repeat(32) });
    expect(proof.unaffected).toMatchObject({ shares: 20_000_000_000n, payout: 19_950_000_000n, ledger: 1015 });
    expect([proof.authorize.id, proof.refill.id, proof.settle.id, proof.withdraw.id]).toEqual(["authorize-desk", "redeem-inventory", "settle", "lp-withdraw"]);
    expect(proof.lp.profit).toBe(345_678_901n);
    expect(proof).toMatchObject({ transactions: 20, deployedLedger: 1009, finalLedger: 1019, params: { feeBps: 25 } });
    expect(proof.circle).toEqual({
      recordedAt: "2026-12-27T11:01:00.000Z",
      desk: "CAEQSCIJBEEQSCIJBEEQSCIJBEEQSCIJBEEQSCIJBEEQSCIJBEEQTD2L",
      dollarSac: "CAGAYDAMBQGAYDAMBQGAYDAMBQGAYDAMBQGAYDAMBQGAYDAMBQGAZTCD",
      transactions: 9,
      exit: { shares: 70_000_000n, payout: 69_825_000n, nav: 10_000_000n, ledger: 2008, txHash: "c9".repeat(32) },
    });
  });

  it("leaves the Circle run out when there is none", () => {
    expect(proofOf(snapshot).circle).toBeUndefined();
  });

  it("refuses evidence with a gap instead of showing a figure it cannot back", () => {
    expect(() => proofOf(withBeats(story.beats.filter((b) => b.id !== "exit-a")))).toThrow("proof: the reference run has no exit-a beat");
    expect(() => proofOf(withBeats(story.beats.map((b) => (b.id === "settle" ? { ...b, status: "FAILED" } : b))))).toThrow("proof: the reference run's settle beat is FAILED");
    expect(() => proofOf(withBeats(story.beats.map((b) => (b.id === "exit-b-refused" ? { ...b, status: "SUCCESS" } : b))))).toThrow("exit-b-refused beat that failed with a contract error");
    expect(() => proofOf(parseSnapshot({ ...story, exits: story.exits.slice(1) }))).toThrow("proof: the reference run has no exit row for its exit-a beat");
    expect(() => proofOf(parseSnapshot({ ...story, lpResult: { ...story.lpResult, profit: "0" } }))).toThrow("proof: the reference run's LP made no profit");
    const mismatched = parseCircleRun({ ...circle, exit: { ...circle.exit, txHash: "c1".repeat(32) } });
    expect(() => proofOf(snapshot, mismatched)).toThrow("proof: the Circle run's exit beat and exit record name different transactions");
  });
});

describe("bundledProof", () => {
  it("reads the committed reference run and Circle run", () => {
    const proof = bundledProof();
    expect(proof).toBeDefined();
    expect(proof?.refused.name).toBe("SellerNotAuthorized");
    expect(proof?.lp.profit).toBeGreaterThan(0n);
    expect(proof?.circle?.exit.payout).toBeGreaterThan(0n);
  });
});
```

- [ ] **Step 2: Run it and watch it fail**

Run: `npm --prefix web run test -- test/landing/proof.test.ts`
Where: Windows, repo root (PowerShell or Git Bash)
Expected: FAIL: vitest cannot load `src/landing/proof.ts`, which the next step creates

- [ ] **Step 3: Create `web/src/landing/proof.ts` (a gap in the evidence is an error, never a silently wrong figure)**

```ts
import { bundledSnapshot } from "../data/snapshot";
import type { Beat, LpResult, Params, Snapshot } from "../data/types";
import { bundledCircleRun, type CircleRun } from "./circle-run";

/** One sale to the desk: fund shares in, dollars out, in one transaction. Amounts in 7-decimal base units. */
export interface Sale {
  shares: bigint;
  payout: bigint;
  nav: bigint;
  ledger: number;
  txHash: string;
}

/** What the Circle testnet USDC run shows (optional #6). */
export interface CircleProof {
  recordedAt: string;
  desk: string;
  /** Circle's testnet USDC Stellar Asset Contract, the run's dollar. */
  dollarSac: string;
  transactions: number;
  exit: Sale;
}

/** Everything the landing page claims about the product's runs, read from the committed evidence and never typed in. */
export interface Proof {
  recordedAt: string;
  deployedLedger: number;
  finalLedger: number;
  /** Every recorded transaction of the reference run, setup included. */
  transactions: number;
  params: Params;
  contracts: Snapshot["contracts"];
  /** Holder A's exit (beat `exit-a`). */
  exit: Sale;
  /** Holder B's exit, signed before the freeze, that failed on-chain (beat `exit-b-refused`). */
  refused: { code: number; name: string; source: string; ledger: number; txHash: string };
  /** Holder C's exit right after the refusal (beat `exit-c`). */
  unaffected: Sale;
  authorize: Beat;
  refill: Beat;
  settle: Beat;
  withdraw: Beat;
  lp: LpResult;
  /** `undefined` when no Circle run is bundled. */
  circle: CircleProof | undefined;
}

function beat(beats: readonly Beat[], id: string, run: string): Beat {
  const found = beats.find((candidate) => candidate.id === id);
  if (found === undefined) throw new Error(`proof: ${run} has no ${id} beat`);
  if (found.status !== "SUCCESS") throw new Error(`proof: ${run}'s ${id} beat is ${found.status}`);
  return found;
}

function sale(snapshot: Snapshot, id: string): Sale {
  const recorded = beat(snapshot.beats, id, "the reference run");
  const row = snapshot.exits.find((exit) => exit.txHash === recorded.txHash);
  if (row === undefined) throw new Error(`proof: the reference run has no exit row for its ${id} beat`);
  return { shares: row.shares, payout: row.payout, nav: row.nav, ledger: row.ledger, txHash: row.txHash };
}

function circleProof(circle: CircleRun): CircleProof {
  const recorded = beat(circle.beats, "exit", "the Circle run");
  if (recorded.txHash !== circle.exit.txHash) throw new Error("proof: the Circle run's exit beat and exit record name different transactions");
  const { shares, payout, nav, txHash } = circle.exit;
  return {
    recordedAt: circle.recordedAt,
    desk: circle.contracts.desk,
    dollarSac: circle.contracts.dollarSac,
    transactions: circle.beats.length,
    exit: { shares, payout, nav, txHash, ledger: recorded.ledger },
  };
}

/** Reads the landing page's figures from a reference run (and the Circle run when there is one); a gap in the evidence is an error. */
export function proofOf(snapshot: Snapshot, circle?: CircleRun): Proof {
  const refused = snapshot.beats.find((candidate) => candidate.id === "exit-b-refused");
  if (refused === undefined || refused.status !== "FAILED" || refused.contractError === undefined) {
    throw new Error("proof: the reference run has no exit-b-refused beat that failed with a contract error");
  }
  if (snapshot.lpResult.profit <= 0n) throw new Error("proof: the reference run's LP made no profit");
  return {
    recordedAt: snapshot.recordedAt,
    deployedLedger: snapshot.deployedLedger,
    finalLedger: snapshot.finalLedger,
    transactions: snapshot.beats.length,
    params: snapshot.params,
    contracts: snapshot.contracts,
    exit: sale(snapshot, "exit-a"),
    refused: { ...refused.contractError, ledger: refused.ledger, txHash: refused.txHash },
    unaffected: sale(snapshot, "exit-c"),
    authorize: beat(snapshot.beats, "authorize-desk", "the reference run"),
    refill: beat(snapshot.beats, "redeem-inventory", "the reference run"),
    settle: beat(snapshot.beats, "settle", "the reference run"),
    withdraw: beat(snapshot.beats, "lp-withdraw", "the reference run"),
    lp: snapshot.lpResult,
    circle: circle === undefined ? undefined : circleProof(circle),
  };
}

/** The proof from the bundled runs, or `undefined` before the first reference run is recorded. */
export function bundledProof(): Proof | undefined {
  const snapshot = bundledSnapshot();
  return snapshot === undefined ? undefined : proofOf(snapshot, bundledCircleRun());
}
```

- [ ] **Step 4: Run the gate**

Run: `npm --prefix web run test -- test/landing/proof.test.ts test/typecheck.test.ts`
Where: Windows, repo root (PowerShell or Git Bash)
Expected: Test Files  2 passed (2)

- [ ] **Step 5: Commit (orchestrator-performed; no agent runs this)**

The orchestrator re-runs the gate, scope-checks the worktree against `Files:`, and commits exactly those paths with this message.
Message: `feat(web-landing): landing proof read from the committed reference runs`

### Task 4: Landing content: the words, with evidence-only numbers and links

**Files:**
- Create: `web/src/landing/links.ts`
- Create: `web/src/landing/content.ts`
- Test: `web/test/support/provenance.ts`
- Test: `web/test/landing/content.test.ts`

**Depends on:** Task 1, Task 2, Task 3, frontend-data:2, frontend-data:7, frontend-ui:2
**Effort:** high
**Provides:** `landingContent(proof: Proof, base?: string): LandingContent; bundledLandingContent(base?: string): LandingContent | undefined; MOCKS_LINE; amount(base: bigint): string; span(seconds: number): string; REPO_URL; repoFile(path: string): string; repoTag(tag: string): string`
**Requires:** `routeHref(route: Route, base?: string): string; type Route = "landing" | "app"; mount(page: ReactNode): void; static pages web/index.html (/) and web/app/index.html (/app/); Landing() placeholder`, `parseCircleRun(raw: unknown): CircleRun; bundledCircleRun(): CircleRun | undefined`, `proofOf(snapshot: Snapshot, circle?: CircleRun): Proof; bundledProof(): Proof | undefined; interface Sale; interface CircleProof`, `parseSnapshot(raw: unknown): Snapshot; bundledSnapshot(): Snapshot | undefined`, `class JsonReader(what) { get; has; text; num; bool; amount; list; error }; parseBeats(raw: unknown, reader: JsonReader): Beat[]; Snapshot.beats: Beat[]; Snapshot.lpResult: LpResult; referenceRun(snapshot: Snapshot): ReferenceRun; bundledReferenceRun(): ReferenceRun | undefined; CHAPTERS; SETUP_BEATS`, `formatUnits(base: bigint, places: number): string; shortKey(id: string): string; explorerUrl(kind: ExplorerKind, id: string): string; addressUrl(id: string): string; formatUtc(at: string | number): string; formatTime(at: Date): string; formatDuration(seconds: number): string; formatBps(bps: number): string; REASON_TEXT: Record<FallbackReason, string>; sourceLine(source: PanelSource): string; sourceTag(source: PanelSource | undefined): "Loading" | "Live" | "Snapshot"`

Upstream interfaces this task uses (provided by the tasks it depends on):

```text
routeHref(route: Route, base?: string): string; type Route = "landing" | "app"; mount(page: ReactNode): void; static pages web/index.html (/) and web/app/index.html (/app/); Landing() placeholder
parseCircleRun(raw: unknown): CircleRun; bundledCircleRun(): CircleRun | undefined
proofOf(snapshot: Snapshot, circle?: CircleRun): Proof; bundledProof(): Proof | undefined; interface Sale; interface CircleProof
parseSnapshot(raw: unknown): Snapshot; bundledSnapshot(): Snapshot | undefined
class JsonReader(what) { get; has; text; num; bool; amount; list; error }; parseBeats(raw: unknown, reader: JsonReader): Beat[]; Snapshot.beats: Beat[]; Snapshot.lpResult: LpResult; referenceRun(snapshot: Snapshot): ReferenceRun; bundledReferenceRun(): ReferenceRun | undefined; CHAPTERS; SETUP_BEATS
formatUnits(base: bigint, places: number): string; shortKey(id: string): string; explorerUrl(kind: ExplorerKind, id: string): string; addressUrl(id: string): string; formatUtc(at: string | number): string; formatTime(at: Date): string; formatDuration(seconds: number): string; formatBps(bps: number): string; REASON_TEXT: Record<FallbackReason, string>; sourceLine(source: PanelSource): string; sourceTag(source: PanelSource | undefined): "Loading" | "Live" | "Snapshot"
```

From `web/src/ui/format.ts`: `formatUnits(base, places)` prints a 7-decimal base-unit amount grouped and truncated (`formatUnits(99_900_000_000n, 0)` is `9,990`), `explorerUrl("tx" | "contract" | "account", id)` is `https://stellar.expert/explorer/testnet/<kind>/<id>`, `formatUtc(iso)` is `2026-12-27 10:00 UTC`, and `formatDuration(seconds)` is the largest two units (`1 h 30 m`). `Proof` (Task 3) carries `exit`, `refused`, `unaffected`, `authorize`, `refill`, `settle`, `withdraw`, `lp`, `params`, `contracts`, `transactions`, `recordedAt`, `deployedLedger`, `finalLedger` and `circle`.

The tests read the synthetic run `web/test/fixtures/story-run.json` from `frontend-data:7`, and the evidence ids include every `Snapshot.beats` hash. The guard tests run twice: on the synthetic fixtures, whose numbers (12,345 shares, 25 bps, 20 transactions) differ from the committed run's, so a number typed into the copy fails; and on the committed evidence. A planted "10,000 holders" in the hero, a link to another site, or the words "trusted by" each fail them (checked when this plan was written).

- [ ] **Step 1: Create `web/test/support/provenance.ts` (the guards' helpers: the strings, links and numbers in the content, and the numbers and ids the evidence allows)**

```ts
import type { Snapshot } from "../../src/data/types";
import type { CircleRun } from "../../src/landing/circle-run";
import { amount, span } from "../../src/landing/content";
import type { Proof } from "../../src/landing/proof";
import { formatUnits, formatUtc } from "../../src/ui/format";

/** Every string in a value, depth first. */
export function stringsIn(value: unknown): string[] {
  if (typeof value === "string") return [value];
  if (Array.isArray(value)) return value.flatMap(stringsIn);
  if (typeof value === "object" && value !== null) return Object.values(value).flatMap(stringsIn);
  return [];
}

/** Every `href` in a value, depth first. */
export function hrefsIn(value: unknown): string[] {
  if (Array.isArray(value)) return value.flatMap(hrefsIn);
  if (typeof value !== "object" || value === null) return [];
  return Object.entries(value).flatMap(([key, child]) => (key === "href" && typeof child === "string" ? [child] : hrefsIn(child)));
}

/** Names whose digits belong to the name, not to a figure. */
const NAMES = ["SEP-40", "Apache-2.0"];

/** The numbers a string shows once links, keys, hashes, the given dates and NAMES are taken out. */
export function numbersIn(text: string, dates: readonly string[]): string[] {
  let rest = text
    .replace(/https?:\/\/\S+/g, " ")
    .replace(/\b[GC][A-Z2-7]{55}\b/g, " ")
    .replace(/\b[0-9a-f]{64}\b/g, " ");
  for (const name of [...dates, ...NAMES]) rest = rest.split(name).join(" ");
  return (rest.match(/\d[\d,.]*/g) ?? []).map((n) => n.replace(/[.,]+$/, ""));
}

/** The run dates the landing shows, as `formatUtc` prints them. */
export function evidenceDates(proof: Proof): string[] {
  return [formatUtc(proof.recordedAt), ...(proof.circle === undefined ? [] : [formatUtc(proof.circle.recordedAt)])];
}

/** Every figure the landing may show for this proof, formatted as the landing formats it. Each one is read from the evidence. */
export function evidenceNumbers(proof: Proof): Set<string> {
  const { exit, refused, unaffected, lp, params, circle } = proof;
  const leading = (text: string): string => text.split(" ")[0] ?? "";
  return new Set([
    amount(exit.shares), amount(exit.payout), formatUnits(exit.nav, 7), String(exit.ledger),
    String(refused.code), String(refused.ledger),
    amount(unaffected.shares), amount(unaffected.payout),
    amount(lp.deposited), amount(lp.withdrawn), amount(lp.profit), amount(lp.shareValueBefore), amount(lp.shareValueAfter),
    String(proof.transactions), String(proof.deployedLedger), String(proof.finalLedger),
    String(params.feeBps), String(params.maxNavChangeBps), leading(span(params.maxNavAge)), leading(span(params.maxSettleDelay)),
    ...(circle === undefined ? [] : [amount(circle.exit.shares), amount(circle.exit.payout), String(circle.exit.ledger), String(circle.transactions)]),
  ]);
}

/** Transaction hashes and contract IDs in the evidence: the only ids a stellar.expert link may name. */
export function evidenceIds(snapshot: Snapshot, circle: CircleRun | undefined): Set<string> {
  return new Set([
    ...snapshot.beats.map((beat) => beat.txHash),
    ...snapshot.exits.map((exit) => exit.txHash),
    ...Object.values(snapshot.contracts),
    ...(circle === undefined ? [] : [...circle.beats.map((beat) => beat.txHash), circle.exit.txHash, ...Object.values(circle.contracts)]),
  ]);
}
```

- [ ] **Step 2: Create `web/test/landing/content.test.ts`**

```ts
import { describe, expect, it } from "vitest";
import { bundledSnapshot, parseSnapshot } from "../../src/data/snapshot";
import type { Snapshot } from "../../src/data/types";
import { bundledCircleRun, type CircleRun, parseCircleRun } from "../../src/landing/circle-run";
import { amount, bundledLandingContent, type LandingContent, landingContent, MOCKS_LINE, span } from "../../src/landing/content";
import { REPO_URL } from "../../src/landing/links";
import { proofOf } from "../../src/landing/proof";
import { routeHref } from "../../src/routes";
import circleFixture from "../fixtures/circle-run.json";
import story from "../fixtures/story-run.json";
import { evidenceDates, evidenceIds, evidenceNumbers, hrefsIn, numbersIn, stringsIn } from "../support/provenance";

const snapshot = parseSnapshot(story);
const circle = parseCircleRun(circleFixture);
const proof = proofOf(snapshot, circle);
const content = landingContent(proof);

const EXPLORER = /^https:\/\/stellar\.expert\/explorer\/testnet\/(tx|contract)\/([0-9a-zA-Z]+)$/;

/** Claims the landing must never make (spec section 8.2, content rule 1); the copy states its negatives without these words. */
const BANNED = [
  /\bpartner/i,
  /\bcustomers?\b/i,
  /\btestimonial/i,
  /\btrusted by\b/i,
  /\bbacked by\b/i,
  /\baudited by\b/i,
  /\bsecurity audit/i,
  /\b(the|world's) first\b/i,
  /\bfirst[- ]ever\b/i,
  /\bguarantee/i,
  /\brisk[- ]free\b/i,
  /\binsured\b/i,
  /\bmainnet[- ]ready\b/i,
  /\blive on mainnet\b/i,
];

function expectOnlyEvidenceNumbers(page: LandingContent, evidence: ReturnType<typeof proofOf>): void {
  const allowed = evidenceNumbers(evidence);
  const dates = evidenceDates(evidence);
  for (const text of stringsIn(page)) {
    for (const n of numbersIn(text, dates)) expect(allowed.has(n), `"${n}" in "${text}" is not read from the evidence`).toBe(true);
  }
}

function expectOnlyEvidenceLinks(page: LandingContent, run: Snapshot, circleRun: CircleRun | undefined, base?: string): void {
  const ids = evidenceIds(run, circleRun);
  const routes = [routeHref("landing", base), routeHref("app", base)];
  for (const href of hrefsIn(page)) {
    const explorer = EXPLORER.exec(href);
    const allowed = routes.includes(href) || href === REPO_URL || href.startsWith(`${REPO_URL}/`) || (explorer !== null && ids.has(explorer[2] ?? ""));
    expect(allowed, `${href} is not the evidence, the repo or a route`).toBe(true);
  }
}

describe("landingContent", () => {
  it("fills the proof from the evidence, not from typed-in numbers", () => {
    const [exit, refused, profit, count] = content.proof.figures;
    expect(exit).toMatchObject({ value: "12,314.1375", unit: "TESTUSD" });
    expect(exit?.note).toContain("Holder A sold 12,345 MOCKFUND at NAV 1.0000000, less the 25 bps fee, and was paid in ledger 1012.");
    expect(refused).toMatchObject({ value: "SellerNotAuthorized", unit: "code 4" });
    expect(refused?.note).toContain("Holder C, not frozen, then sold 2,000 MOCKFUND for 1,995 TESTUSD.");
    expect(profit).toMatchObject({ value: "34.5678901", unit: "TESTUSD" });
    expect(profit?.note).toContain("LP share value 1 → 1.0011522 TESTUSD.");
    expect(count).toMatchObject({ value: "20", unit: "transactions" });
    expect(content.proof.circle?.body).toContain("a holder sold 7 MOCKFUND for 6.9825 USDC in ledger 2008, in a 9-transaction run");
    expect(content.control.items[2]?.body).toContain("older than 2 days, or more than 150 bps from the last accepted price");
    expect(content.how.steps.map((step) => step.title)).toEqual(["Exit", "Refill through the issuer", "Settle"]);
    expect(content.audiences.items.map((item) => item.who)).toEqual(["Holders", "Liquidity providers", "Fund issuers and transfer agents", "Lending protocols and liquidators"]);
    expect(content.neighbours.items.map((item) => item.title)).toEqual(["Ballast", "Firebreak"]);
    expect(content.scope.risks).toHaveLength(6);
  });

  it("shows only numbers read from the evidence", () => {
    expectOnlyEvidenceNumbers(content, proof);
  });

  it("links only to the evidence, the repo and the two routes", () => {
    expectOnlyEvidenceLinks(content, snapshot, circle);
    expect(content.hero.launch).toEqual({ label: "Launch app", href: "/app/" });
    expect(content.hero.source).toEqual({ label: "View source", href: REPO_URL });
    const pages = landingContent(proof, "/afterhours/");
    expect(pages.hero.launch.href).toBe("/afterhours/app/");
    expectOnlyEvidenceLinks(pages, snapshot, circle, "/afterhours/");
  });

  it("makes no invented claims and labels the mocks", () => {
    for (const text of stringsIn(content)) for (const banned of BANNED) expect(banned.test(text), `"${text}" matches ${banned}`).toBe(false);
    expect(content.hero.mocks).toBe(MOCKS_LINE);
    expect(content.footer.mocks).toBe(MOCKS_LINE);
    expect(MOCKS_LINE).toContain("labelled mock");
    expect(MOCKS_LINE).toContain("Not audited");
    expect(content.proof.label).toContain("testnet");
    expect(content.proof.label).toContain("mock");
    expect(content.scope.items[0]).toContain("Testnet only");
  });

  it("leaves the Circle run out when none is bundled", () => {
    const withoutCircle = landingContent(proofOf(snapshot));
    expect(withoutCircle.proof.circle).toBeUndefined();
    expect(stringsIn(withoutCircle).some((text) => text.includes("Circle"))).toBe(false);
  });
});

describe("amount and span", () => {
  it("prints recorded amounts exactly and whole-day parameters in days", () => {
    expect(amount(99_900_000_000n)).toBe("9,990");
    expect(amount(143_999_999n)).toBe("14.3999999");
    expect(amount(10_005_760n)).toBe("1.000576");
    expect(amount(0n)).toBe("0");
    expect(span(345_600)).toBe("4 days");
    expect(span(86_400)).toBe("1 day");
    expect(span(5_400)).toBe("1 h 30 m");
  });
});

describe("bundledLandingContent", () => {
  it("builds from the committed evidence with the same guarantees", () => {
    const committed = bundledLandingContent();
    const run = bundledSnapshot();
    expect(committed).toBeDefined();
    expect(run).toBeDefined();
    if (committed === undefined || run === undefined) return;
    const committedCircle = bundledCircleRun();
    expectOnlyEvidenceNumbers(committed, proofOf(run, committedCircle));
    expectOnlyEvidenceLinks(committed, run, committedCircle);
    expect(committed.proof.figures[1]?.value).toBe("SellerNotAuthorized");
  });
});
```

- [ ] **Step 3: Run it and watch it fail**

Run: `npm --prefix web run test -- test/landing/content.test.ts`
Where: Windows, repo root (PowerShell or Git Bash)
Expected: FAIL: vitest cannot load `src/landing/content.ts`, which Step 5 creates

- [ ] **Step 4: Create `web/src/landing/links.ts`**

```ts
/** The project repository (the README's clone URL). It is public from the submission's closing pass on. */
export const REPO_URL = "https://github.com/Dotman-Bei/afterhours";

/** A file on the main branch, such as `README.md`. */
export function repoFile(path: string): string {
  return `${REPO_URL}/blob/main/${path}`;
}

/** The tree at a tag, such as `reference-musthave`. */
export function repoTag(tag: string): string {
  return `${REPO_URL}/tree/${tag}`;
}
```

- [ ] **Step 5: Create `web/src/landing/content.ts` (copy it exactly: the words are spec section 8.2's, and the tests hold them to the evidence)**

```ts
import { routeHref } from "../routes";
import { explorerUrl, formatDuration, formatUnits, formatUtc } from "../ui/format";
import { REPO_URL, repoFile, repoTag } from "./links";
import { bundledProof, type Proof } from "./proof";

/**
 * The landing page's words (spec section 8.2): the single source of its copy. The landing UI renders
 * these and adds no claims of its own. Every number is read from the bundled evidence through
 * `Proof`; the copy carries no digits of its own except in the names SEP-40 and Apache-2.0, and every
 * link goes to the evidence on stellar.expert, the project repo, or one of the two routes. The tests
 * in `test/landing/content.test.ts` enforce all three.
 */

export interface Link {
  label: string;
  href: string;
}

export interface Item {
  title: string;
  body: string;
  link?: Link;
}

export interface Step {
  title: string;
  /** The contract call, as code. */
  call: string;
  body: string;
  link: Link;
}

export interface Audience {
  who: string;
  /** The contract call this audience uses, as code. */
  call: string;
  body: string;
}

export interface Figure {
  label: string;
  value: string;
  unit: string;
  note: string;
  link: Link;
}

export interface LandingContent {
  hero: { eyebrow: string; promise: string; summary: string; mocks: string; launch: Link; source: Link };
  problem: { title: string; body: string; window: string; desk: string };
  how: { title: string; intro: string; steps: Step[] };
  audiences: { title: string; items: Audience[] };
  control: { title: string; intro: string; items: Item[] };
  proof: {
    title: string;
    /** The section's testnet-and-mocks label (spec section 8.2, content rule 4). */
    label: string;
    intro: string;
    figures: Figure[];
    /** `undefined` when no Circle run is bundled. */
    circle: { title: string; body: string; links: Link[] } | undefined;
    links: Link[];
  };
  scope: { title: string; items: string[]; risksTitle: string; risks: Item[] };
  neighbours: { title: string; intro: string; items: Item[]; position: string };
  closing: { title: string; line: string; launch: Link; source: Link };
  footer: { links: Link[]; mocks: string; license: string };
}

/** The mocks line of the README's first screen (spec section 11.2), on the hero and in the footer. */
export const MOCKS_LINE =
  "Testnet demo. Every fund, issuer, transfer agent, NAV publisher and dollar here is a labelled mock (MOCKFUND, TESTUSD). Not audited, not production-ready.";

/** A 7-decimal amount exactly as recorded, without trailing zeros: `9,990`, `14.3999999`, `1.000576`. */
export function amount(base: bigint): string {
  const text = formatUnits(base, 7);
  return text.includes(".") ? text.replace(/0+$/, "").replace(/\.$/, "") : text;
}

/** A desk parameter in seconds as prose: `4 days` for whole days, else the largest two units (`36 h` reads `1 d 12 h`). */
export function span(seconds: number): string {
  if (seconds > 0 && seconds % 86_400 === 0) {
    const days = seconds / 86_400;
    return `${days} ${days === 1 ? "day" : "days"}`;
  }
  return formatDuration(seconds);
}

const tx = (hash: string): string => explorerUrl("tx", hash);
const contract = (id: string): string => explorerUrl("contract", id);

/** The landing page's content for one proof. `base` is the Vite base path the route links sit under. */
export function landingContent(proof: Proof, base: string = import.meta.env.BASE_URL): LandingContent {
  const { params, exit, refused, unaffected, lp, circle } = proof;
  const fee = `${params.feeBps} bps`;
  const recorded = formatUtc(proof.recordedAt);
  const launch: Link = { label: "Launch app", href: routeHref("app", base) };
  const source: Link = { label: "View source", href: REPO_URL };
  const transcript: Link = { label: "Reference run transcript", href: repoFile("docs/evidence/demo-run-testnet.md") };
  const circleTranscript: Link = { label: "Circle run transcript", href: repoFile("docs/evidence/demo-run-circle.md") };
  const mustHave: Link = { label: "Must-have run (tag reference-musthave)", href: repoTag("reference-musthave") };

  return {
    hero: {
      eyebrow: "Stellar testnet · Soroban",
      promise: "Dollar exits for tokenized-fund shares, any day, any hour.",
      summary:
        "Afterhours is an LP-funded, issuer-authorized exit desk. A holder sells fund shares to the desk for dollars at a guarded NAV in one transaction; the desk then refills itself through the issuer's own redemption rail.",
      mocks: MOCKS_LINE,
      launch,
      source,
    },
    problem: {
      title: "Redemption windows keep business hours",
      body: "A tokenized fund's holder can normally leave only through the issuer's redemption window: business days, cut-off times, settlement the next business day. The shares are permissioned, with authorization required and clawback enabled, so they cannot simply be sold on a thin market.",
      window: "Issuer redemption window: next business day",
      desk: "Afterhours: one ledger",
    },
    how: {
      title: "How it works",
      intro: "Three calls on one Soroban contract. Each step links to its transaction in the reference run.",
      steps: [
        {
          title: "Exit",
          call: "exit(seller, shares, min_out)",
          body: `The holder sells fund shares to the desk and receives NAV minus a flat ${fee} fee in dollars, in the same transaction. min_out protects the holder from a worse price.`,
          link: { label: "Holder A's exit", href: tx(exit.txHash) },
        },
        {
          title: "Refill through the issuer",
          call: "redeem_inventory(shares)",
          body: `Anyone can send the desk's fund shares to the issuer, where the transfer burns them. The desk books a receivable at that moment's NAV, due within ${span(params.maxSettleDelay)}.`,
          link: { label: "The desk's redemption", href: tx(proof.refill.txHash) },
        },
        {
          title: "Settle",
          call: "settle(id)",
          body: "The issuer's transfer agent pays exactly the stored amount in dollars; settlement never reads the NAV again. If a receivable runs late, anyone can mark it overdue so it stops counting as LP value.",
          link: { label: "The issuer's settlement", href: tx(proof.settle.txHash) },
        },
      ],
    },
    audiences: {
      title: "Who it is for",
      items: [
        {
          who: "Holders",
          call: "exit",
          body: "Treasuries and wallets that need dollars outside the redemption window: a bill paid on a Sunday, a payout to a user. The desk pays NAV minus a flat fee in the same transaction.",
        },
        {
          who: "Liquidity providers",
          call: "deposit · withdraw",
          body: "Stablecoin treasuries, market makers or the fund's own distributor fund the desk with dollars and earn the exit fee plus the fund's NAV accrual on the shares in flight. LP positions are non-transferable.",
        },
        {
          who: "Fund issuers and transfer agents",
          call: "set_authorized(desk, true)",
          body: "Holders get exits at any hour without a secondary market. Shares move only between authorized holders, the desk and the issuer; freeze, clawback and the redemption rail stay with the issuer.",
        },
        {
          who: "Lending protocols and liquidators",
          call: "redeem(from, shares, min_out)",
          body: "Turn fund collateral into dollars in one transaction, authorized by a fund-token allowance instead of a signature. redeem has the signature of Ballast's Redeemer interface and is tested with a liquidator contract that approves and redeems in one invocation; it has not been run against Ballast itself.",
        },
      ],
    },
    control: {
      title: "The issuer stays in control",
      intro: "Afterhours adds an exit without taking any power away from the fund's issuer.",
      items: [
        {
          title: "Kill switch",
          body: "The desk can hold fund shares only because the issuer authorized its contract address with set_authorized(desk, true), the same act as approving any holder. Deauthorizing it stops every sale and refill with DeskNotAuthorized.",
          link: { label: "The issuer authorizes the desk", href: tx(proof.authorize.txHash) },
        },
        {
          title: "Freeze still works",
          body: `A holder the issuer freezes cannot sell to the desk. In the reference run, holder B's exit, signed before the freeze, failed on-chain with ${refused.name}.`,
          link: { label: "The refused exit", href: tx(refused.txHash) },
        },
        {
          title: "Guarded NAV",
          body: `Every sale and refill reads the issuer's NAV feed and refuses a price that is missing, not positive, older than ${span(params.maxNavAge)}, or more than ${params.maxNavChangeBps} bps from the last accepted price. After a legitimate large move the desk waits for its operator to re-anchor.`,
          link: { label: "NAV feed contract", href: contract(proof.contracts.navFeed) },
        },
        {
          title: "Immutable contracts",
          body: "There is no upgrade entry point. The operator's only power is accept_nav(), which re-anchors the NAV guard; it cannot move funds. Clawback stays with the issuer, and reconcile() writes the desk's books down after one.",
          link: { label: "Desk contract", href: contract(proof.contracts.desk) },
        },
      ],
    },
    proof: {
      title: "Proof from a recorded run",
      label: "Stellar testnet · labelled mocks",
      intro: `Every figure here is read from the committed reference run of ${recorded}: ${proof.transactions} testnet transactions, each linked to stellar.expert. The desk was deployed in ledger ${proof.deployedLedger} and the run ended in ledger ${proof.finalLedger}.`,
      figures: [
        {
          label: "Exit in one ledger",
          value: amount(exit.payout),
          unit: "TESTUSD",
          note: `Holder A sold ${amount(exit.shares)} MOCKFUND at NAV ${formatUnits(exit.nav, 7)}, less the ${fee} fee, and was paid in ledger ${exit.ledger}. The issuer's redemption window would have answered: next business day.`,
          link: { label: "Exit transaction", href: tx(exit.txHash) },
        },
        {
          label: "Frozen holder refused",
          value: refused.name,
          unit: `code ${refused.code}`,
          note: `Holder B signed an exit, then the issuer froze B. The signed transaction failed on-chain in ledger ${refused.ledger}. Holder C, not frozen, then sold ${amount(unaffected.shares)} MOCKFUND for ${amount(unaffected.payout)} TESTUSD.`,
          link: { label: "Failed transaction", href: tx(refused.txHash) },
        },
        {
          label: "LP profit",
          value: amount(lp.profit),
          unit: "TESTUSD",
          note: `The LP deposited ${amount(lp.deposited)} TESTUSD and, after the issuer settled, withdrew ${amount(lp.withdrawn)} TESTUSD: the exit fees plus one simulated day of NAV accrual. LP share value ${amount(lp.shareValueBefore)} → ${amount(lp.shareValueAfter)} TESTUSD.`,
          link: { label: "Withdrawal transaction", href: tx(proof.withdraw.txHash) },
        },
        {
          label: "Every step on-chain",
          value: String(proof.transactions),
          unit: "transactions",
          note: `Recorded ${recorded} from fresh Friendbot accounts with one command, npm run demo -- --record. The transcript links every transaction.`,
          link: transcript,
        },
      ],
      circle:
        circle === undefined
          ? undefined
          : {
              title: "Also run against Circle's testnet USDC",
              body: `The same desk wasm, with Circle's testnet USDC as the dollar: a holder sold ${amount(circle.exit.shares)} MOCKFUND for ${amount(circle.exit.payout)} USDC in ledger ${circle.exit.ledger}, in a ${circle.transactions}-transaction run recorded ${formatUtc(circle.recordedAt)}. The fund and its issuer are mocks.`,
              links: [
                { label: "Exit transaction", href: tx(circle.exit.txHash) },
                { label: "Circle-run desk", href: contract(circle.desk) },
                { label: "Circle testnet USDC contract", href: contract(circle.dollarSac) },
                circleTranscript,
              ],
            },
      links: [
        transcript,
        { label: "deployments/testnet.json", href: repoFile("deployments/testnet.json") },
        mustHave,
        { label: "Desk contract", href: contract(proof.contracts.desk) },
      ],
    },
    scope: {
      title: "Honest scope",
      items: [
        "Testnet only: no mainnet deployment, no real fund.",
        "Every fund, issuer, transfer agent, NAV publisher and dollar is a labelled mock (MOCKFUND, TESTUSD).",
        ...(circle === undefined ? [] : ["The Circle run uses Circle's testnet USDC as the dollar; its fund and issuer are mocks."]),
        "Not audited. The contracts are immutable, so a bug cannot be fixed in place.",
        "The NAV feed implements a SEP-40-shaped subset, not the complete SEP-40 interface.",
        "redeem has the signature of Ballast's Redeemer interface and is tested with a liquidator contract; it has not been run against Ballast itself.",
        "The next business day in the reference run is simulated: the issuer publishes the next NAV and settles a few ledgers later.",
      ],
      risksTitle: "LP risks",
      risks: [
        {
          title: "Issuer settlement",
          body: "A receivable counts at face value until its due date. If the issuer never settles, LPs lose it; before mark_overdue, LPs who withdraw first are paid first. After mark_overdue the loss is shared pro rata, and a late settlement restores it.",
        },
        {
          title: "NAV-publisher trust",
          body: `One issuer feed is the source of truth, because a fund's NAV is struck by its administrator. The guards are staleness (${span(params.maxNavAge)} in the demo), a per-read move bound (${params.maxNavChangeBps} bps) and an operator re-anchor. A compromised publisher can still walk the price within the bound.`,
        },
        {
          title: "Clawback exposure",
          body: "The issuer can claw back the desk's inventory. Anyone can then call reconcile(), which writes the books down to the real balance; the loss falls pro rata on the LPs in the desk at that moment, and an LP who withdraws between the clawback and the reconcile is paid at the overstated value.",
        },
        {
          title: "Immutability",
          body: "There is no upgrade path. A bug cannot be fixed in place; LPs would withdraw and the desk would be redeployed.",
        },
        {
          title: "Permissionless refill",
          body: "Anyone can call redeem_inventory, which locks the current NAV; the worst case is LPs forgoing accrual between NAV strikes.",
        },
        { title: "Mocks", body: "Every party and asset in this demo is a testnet mock." },
      ],
    },
    neighbours: {
      title: "Neighbours",
      intro: "Two Soroban projects work on tokenized funds from the lending side. They are named for context, as their public repositories describe them; Afterhours has no affiliation with either.",
      items: [
        { title: "Ballast", body: "Prices tokenized funds at NAV as Blend collateral. Its liquidator assumes a Redeemer and ships only a test mock of one." },
        { title: "Firebreak", body: "Isolates issuer freezes and clawbacks in lending pods, and never exits." },
      ],
      position: "Afterhours is the LP-funded, issuer-authorized exit desk between them.",
    },
    closing: {
      title: "Read the desk yourself",
      line: "Every number on this page comes from a recorded testnet run. Open the exit window to read the reference desk, or run the whole story yourself with npm run demo.",
      launch,
      source,
    },
    footer: {
      links: [
        { label: "Source code", href: REPO_URL },
        { label: "README", href: repoFile("README.md") },
        transcript,
        ...(circle === undefined ? [] : [circleTranscript]),
        mustHave,
        { label: "Exit window", href: routeHref("app", base) },
      ],
      mocks: MOCKS_LINE,
      license: "Apache-2.0",
    },
  };
}

/** The landing content from the bundled evidence, or `undefined` before the first reference run is recorded. */
export function bundledLandingContent(base: string = import.meta.env.BASE_URL): LandingContent | undefined {
  const proof = bundledProof();
  return proof === undefined ? undefined : landingContent(proof, base);
}
```

- [ ] **Step 6: Run the gate**

Run: `npm --prefix web run test -- test/landing/content.test.ts test/typecheck.test.ts`
Where: Windows, repo root (PowerShell or Git Bash)
Expected: Test Files  2 passed (2)

- [ ] **Step 7: Commit (orchestrator-performed; no agent runs this)**

The orchestrator re-runs the gate, scope-checks the worktree against `Files:`, and commits exactly those paths with this message.
Message: `feat(web-landing): landing copy with evidence-only numbers and links, enforced by tests`

### Task 5: Landing hero without the mocks line: the footer, the proof and the scope keep the mock labelling

**Files:**
- Modify: `web/src/landing/content.ts`
- Modify: `web/src/landing/sections/Top.tsx`
- Test: `web/test/landing/content.test.ts`
- Test: `web/test/landing/top.test.tsx`
- Test: `web/test/landing/landing.test.tsx`

**Depends on:** Task 4, frontend-ui:14, frontend-ui:15, frontend-ui:20
**Effort:** low
**Provides:** `LandingContent.hero has no mocks field and LandingHero renders no mocks line: MOCKS_LINE is footer.mocks only; the hero keeps its label hero.eyebrow "Stellar testnet · Soroban", and the proof ("Stellar testnet · labelled mocks") and the honest scope keep their mock wording (spec section 8.2, content rule 4)`
**Requires:** `landingContent(proof: Proof, base?: string): LandingContent; bundledLandingContent(base?: string): LandingContent | undefined; MOCKS_LINE; amount(base: bigint): string; span(seconds: number): string; REPO_URL; repoFile(path: string): string; repoTag(tag: string): string`, `LandingHero({ content }); Problem({ content }); HowItWorks({ content }); Audiences({ content }); Control({ content }); LANDING_NAV; Glyph({ turn })`, `Landing({ content }: { content?: LandingContent | undefined }); Proof({ content }); Scope({ content }); Neighbours({ content }); Closing({ content }); LandingFooter({ content })`

Upstream interfaces this task uses (provided by the tasks it depends on):

```text
landingContent(proof: Proof, base?: string): LandingContent; bundledLandingContent(base?: string): LandingContent | undefined; MOCKS_LINE; amount(base: bigint): string; span(seconds: number): string; REPO_URL; repoFile(path: string): string; repoTag(tag: string): string
LandingHero({ content }); Problem({ content }); HowItWorks({ content }); Audiences({ content }); Control({ content }); LANDING_NAV; Glyph({ turn })
Landing({ content }: { content?: LandingContent | undefined }); Proof({ content }); Scope({ content }); Neighbours({ content }); Closing({ content }); LandingFooter({ content })
```

Why (spec section 8.2, content rule 4; user decision, 2026-12-22): the landing's hero drops the mocks line ("Testnet demo. Every fund, issuer, transfer agent, NAV publisher and dollar here is a labelled mock (MOCKFUND, TESTUSD). Not audited, not production-ready."). The hero keeps its small label "Stellar testnet · Soroban". The same line stays in the footer, the proof keeps its label "Stellar testnet · labelled mocks", and the honest scope keeps its testnet and mock items. The exit window's masthead lede and the run panel's copy (`web/src/run/copy.ts`) do not change. This task does not depend on the run feature, so it stays if W2 is cut (spec section 2). `frontend-ui:22`, which replaces `Top.tsx` and both React test files, runs after this task and keeps the hero without the line.

- [ ] **Step 1: Edit `web/test/landing/content.test.ts` (the hero has no mocks line; the footer, the proof and the scope keep the mock wording)**

Replace:

```ts
  it("makes no invented claims and labels the mocks", () => {
    for (const text of stringsIn(content)) for (const banned of BANNED) expect(banned.test(text), `"${text}" matches ${banned}`).toBe(false);
    expect(content.hero.mocks).toBe(MOCKS_LINE);
    expect(content.footer.mocks).toBe(MOCKS_LINE);
```

With:

```ts
  it("keeps the mocks line off the hero, under its testnet label, and in the footer, the proof and the scope", () => {
    expect("mocks" in content.hero).toBe(false);
    for (const text of stringsIn(content.hero)) expect(text).not.toMatch(/labelled mock|Not audited|production-ready/);
    expect(content.hero.eyebrow).toBe("Stellar testnet · Soroban");
    expect(content.footer.mocks).toBe(MOCKS_LINE);
    expect(content.proof.label).toBe("Stellar testnet · labelled mocks");
    expect(content.scope.items.some((item) => item.includes("labelled mock"))).toBe(true);
  });

  it("makes no invented claims and labels the mocks", () => {
    for (const text of stringsIn(content)) for (const banned of BANNED) expect(banned.test(text), `"${text}" matches ${banned}`).toBe(false);
    expect(content.footer.mocks).toBe(MOCKS_LINE);
```

- [ ] **Step 2: Edit `web/test/landing/top.test.tsx` (the hero renders no mocks line)**

Replace:

```tsx
  it("states the promise over the picture, with the mocks line and both actions in the header", () => {
```

With:

```tsx
  it("states the promise over the picture under its testnet label, without the mocks line, with both actions in the header", () => {
```

Replace:

```tsx
    expect(screen.getByText(MOCKS_LINE)).toBeTruthy();
```

With:

```tsx
    expect(screen.queryByText(MOCKS_LINE)).toBeNull();
    expect(container.querySelector(".hero__small")).toBeNull();
```

- [ ] **Step 3: Edit `web/test/landing/landing.test.tsx` (the mocks line appears once, in the footer)**

Replace:

```tsx
  it("shows the proof's figures, the Circle run and the mocks line on the hero and in the footer", () => {
```

With:

```tsx
  it("shows the proof's figures, the Circle run and the mocks line in the footer only", () => {
```

Replace:

```tsx
    expect(screen.getAllByText(MOCKS_LINE)).toHaveLength(2);
```

With:

```tsx
    const mocks = screen.getAllByText(MOCKS_LINE);
    expect(mocks).toHaveLength(1);
    expect(mocks[0]?.closest("[data-section]")?.getAttribute("data-section")).toBe("footer");
```

- [ ] **Step 4: Run them and watch them fail**

Run: `npm --prefix web run test -- test/landing/content.test.ts test/landing/top.test.tsx test/landing/landing.test.tsx`
Where: Windows, repo root (PowerShell or Git Bash)
Expected: FAIL: the hero still carries `mocks` and renders the mocks line, so the content, hero and landing tests each fail one case

- [ ] **Step 5: Edit `web/src/landing/content.ts` (the hero loses its `mocks` field; the footer keeps it)**

Replace:

```ts
  hero: { eyebrow: string; promise: string; summary: string; mocks: string; launch: Link; run: Link; source: Link };
```

With:

```ts
  hero: { eyebrow: string; promise: string; summary: string; launch: Link; run: Link; source: Link };
```

Replace:

```ts
/** The mocks line of the README's first screen (spec section 11.2), on the hero and in the footer. */
```

With:

```ts
/** The mocks line of the README's first screen (spec section 11.2), in the footer (spec section 8.2, content rule 4); the hero carries only its testnet label. */
```

Replace:

```ts
      mocks: MOCKS_LINE,
      launch,
```

With:

```ts
      launch,
```

- [ ] **Step 6: Edit `web/src/landing/sections/Top.tsx` (the hero renders no mocks line)**

Replace:

```tsx
        <p className="hero__lede">{hero.summary}</p>
        <p className="hero__small">{hero.mocks}</p>
```

With:

```tsx
        <p className="hero__lede">{hero.summary}</p>
```

- [ ] **Step 7: Run the gate**

Run: `npm --prefix web run test -- test/landing/content.test.ts test/landing/top.test.tsx test/landing/landing.test.tsx test/typecheck.test.ts`
Where: Windows, repo root (PowerShell or Git Bash)
Expected: Test Files  4 passed (4)

- [ ] **Step 8: Commit (orchestrator-performed; no agent runs this)**

The orchestrator re-runs the gate, scope-checks the worktree against `Files:`, and commits exactly those paths with this message.
Message: `feat(web-landing): the hero drops the mocks line; the footer, the proof and the scope keep the mock labelling`
