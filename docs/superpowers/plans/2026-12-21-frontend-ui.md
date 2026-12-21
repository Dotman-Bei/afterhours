# Frontend UI Implementation Plan

**Goal:** The visual layer of the read-only exit window: design tokens, the cell primitives and the nine labelled panels of spec section 8, assembled on one page and checked by screenshot at 1440 px and 390 px.
**Architecture:** Plain React components over the `frontend-data` view model, in `web/src/ui/`, each with its own CSS file that reads the tokens in `web/src/styles/tokens.css`. The look is a ruled cell grid in alternating bands, taken from one seesaw reference (superstate.com) recorded in `docs/design/frontend-reference.md`. No CSS framework.
**Tech Stack:** Node >=22.22.2, Vite 8.4.5, React 19.3.1, TypeScript 5.9.3, vitest 4.1.12 (React tests opt into jsdom per file), @testing-library/react 16.3.3, @fontsource-variable/inter 5.3.2, @fontsource/roboto-mono 5.3.1, playwright 1.66.0 (visual check only).
**Source spec:** docs/superpowers/specs/2026-12-21-afterhours-design.md

**Visual source:** `docs/design/frontend-reference.md` and `docs/design/ref/superstate-*.png`. Every task builds to it exactly; no task restyles.
**Review mode:** checkpoint tasks: none. Every task in this plan is autonomous.
**Human-gated tasks (`human_gate: true` in the manifest):** none. Task 9 depends on the `demo:9` human gate because it screenshots the page with the recorded reference run bundled.
**Where gates run:** Windows, repo root. `npm --prefix web run test` gates run in PowerShell or Git Bash; Task 9's gate is PowerShell.
**Testing note:** vitest runs without globals, so Testing Library cannot register its own cleanup; every React test file calls `afterEach(cleanup)`.
**Wanted, cut last:** with `frontend-data`, this plan is the web window the user wants. It is cut only after every optional, and only if the must-haves are still not green by 2026-12-26 20:00 WAT.

---

### Task 1: Design tokens and self-hosted fonts

**Files:**
- Modify: `web/package.json`
- Modify: `web/package-lock.json`
- Modify: `web/src/main.tsx`
- Modify: `web/vitest.config.ts`
- Create: `web/src/styles/tokens.css`
- Create: `web/src/styles/base.css`
- Test: `web/test/ui/tokens.test.ts`

**Depends on:** frontend-data:1
**Effort:** low
**Model tier:** fast
**Provides:** `web/src/styles/tokens.css (--color-*, --rule-*, --font-*, --text-*, --lh-*, --space-*, --radius-*, --motion); web/src/styles/base.css (.visually-hidden)`
**Requires:** `web/ package: npm --prefix web run test|build|typecheck; AFTERHOURS_WEB_BASE`

Visual source: docs/design/frontend-reference.md. Build to it exactly; do not restyle.

Upstream interfaces this task uses (provided by the tasks it depends on):

```text
web/ package: npm --prefix web run test|build|typecheck; AFTERHOURS_WEB_BASE
```

- [ ] **Step 1: Create `web/test/ui/tokens.test.ts`**

```ts
// Files are read through Vite's `?raw` imports (typed by vite/client), so this test needs no Node type declarations.
import { describe, expect, it } from "vitest";
import pkg from "../../package.json";
import base from "../../src/styles/base.css?raw";
import tokens from "../../src/styles/tokens.css?raw";
import main from "../../src/main.tsx?raw";

/** Colour roles recorded in docs/design/frontend-reference.md. */
const COLORS: Array<[string, string]> = [
  ["--color-black", "#000000"],
  ["--color-white", "#ffffff"],
  ["--color-paper", "#f3f1ee"],
  ["--color-footer", "#1f1f1f"],
  ["--color-ghost", "#161616"],
  ["--color-ink", "#1f1f1f"],
  ["--color-muted", "#4f4f4f"],
  ["--color-bronze", "#6d5e46"],
  ["--color-on-dark", "#ffffff"],
  ["--color-muted-on-dark", "#a3a3a3"],
  ["--color-bronze-on-dark", "#b3a284"],
  ["--color-legal-on-dark", "#8f8f8f"],
  ["--color-ok", "#2f6b4a"],
  ["--color-warn", "#8a5a14"],
  ["--color-danger", "#a3341f"],
  ["--color-ok-on-dark", "#7fb89a"],
  ["--color-warn-on-dark", "#d9a95b"],
  ["--color-danger-on-dark", "#e8836d"],
  ["--rule-light", "#d7d7d7"],
  ["--rule-dark", "#373737"],
];

describe("design tokens (docs/design/frontend-reference.md)", () => {
  it("carry every recorded colour role", () => {
    for (const [name, hex] of COLORS) expect(tokens).toContain(`${name}: ${hex};`);
  });

  it("carry the measured type scale, hairline spacing, radii and motion", () => {
    for (const line of [
      "--text-display: 60px;",
      "--lh-display: 60px;",
      "--text-title: 40px;",
      "--lh-title: 48px;",
      "--text-figure: 30px;",
      "--lh-figure: 36px;",
      "--text-label: 12px;",
      "--tracking-label: 1.4px;",
      "--space-cell-x: 64px;",
      "--radius-cell: 0;",
      "--radius-pill: 9999px;",
      "--motion: 0.15s cubic-bezier(0.4, 0, 0.2, 1);",
      '--font-sans: "Inter Variable"',
      '--font-mono: "Roboto Mono"',
    ]) {
      expect(tokens).toContain(line);
    }
    expect(tokens).toContain("@media (max-width: 899px)");
  });

  it("self-hosts the fonts at exact versions and loads both stylesheets at the entry", () => {
    const dependencies: Record<string, string> = pkg.dependencies;
    expect(dependencies["@fontsource-variable/inter"]).toBe("5.3.2");
    expect(dependencies["@fontsource/roboto-mono"]).toBe("5.3.1");
    for (const line of ['import "@fontsource-variable/inter";', 'import "@fontsource/roboto-mono/400.css";', 'import "./styles/tokens.css";', 'import "./styles/base.css";']) {
      expect(main).toContain(line);
    }
    expect(base).toContain("prefers-reduced-motion");
    expect(base).toContain(".visually-hidden");
  });
});
```

- [ ] **Step 2: Run it and watch it fail**

Run: `npm --prefix web run test -- test/ui/tokens.test.ts`
Where: Windows, repo root (PowerShell or Git Bash)
Expected: FAIL: vitest cannot load `src/styles/tokens.css?raw`, which the next steps create (with `css` off it would also read as an empty string, which Step 3 fixes)

- [ ] **Step 3: Replace `web/vitest.config.ts` (`css: true`: tests see real CSS, so the tokens test can read the stylesheets through `?raw` and component tests load their styles)**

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
    // The frontend-ui tokens test reads the stylesheets with `?raw`; without this vitest replaces CSS with "".
    css: true,
  },
});
```

- [ ] **Step 4: Install the two font packages at exact versions (this edits `web/package.json` and `web/package-lock.json`)**

Run: `npm --prefix web install --save-exact @fontsource-variable/inter@5.3.2 @fontsource/roboto-mono@5.3.1`
Where: Windows, repo root (PowerShell or Git Bash)
Expected: `added 2 packages` with no `npm ERR!` line

- [ ] **Step 5: Create `web/src/styles/tokens.css` (values from the reference's Typography, Color roles, Spacing and Motion sections)**

```css
/*
 * Design tokens for the exit window.
 * Visual source: docs/design/frontend-reference.md (superstate.com, picked from seesaw.website).
 * Colours are sampled from the reference; the status roles and on-dark variants are derived there.
 */
:root {
  --color-black: #000000;
  --color-white: #ffffff;
  --color-paper: #f3f1ee;
  --color-footer: #1f1f1f;
  --color-ghost: #161616;
  --color-ink: #1f1f1f;
  --color-muted: #4f4f4f;
  --color-bronze: #6d5e46;
  --color-on-dark: #ffffff;
  --color-muted-on-dark: #a3a3a3;
  --color-bronze-on-dark: #b3a284;
  --color-legal-on-dark: #8f8f8f;
  --color-ok: #2f6b4a;
  --color-warn: #8a5a14;
  --color-danger: #a3341f;
  --color-ok-on-dark: #7fb89a;
  --color-warn-on-dark: #d9a95b;
  --color-danger-on-dark: #e8836d;
  --rule-light: #d7d7d7;
  --rule-dark: #373737;

  --font-sans: "Inter Variable", "Inter", system-ui, -apple-system, "Segoe UI", sans-serif;
  --font-mono: "Roboto Mono", ui-monospace, "SFMono-Regular", Consolas, monospace;
  --weight-regular: 400;
  --weight-label: 500;
  --text-display: 60px;
  --lh-display: 60px;
  --text-title: 40px;
  --lh-title: 48px;
  --text-figure: 30px;
  --lh-figure: 36px;
  --text-body: 16px;
  --lh-body: 24px;
  --text-small: 14px;
  --lh-small: 20px;
  --text-label: 12px;
  --lh-label: 16px;
  --tracking-label: 1.4px;

  --space-page-x: 80px;
  --space-cell-x: 64px;
  --space-cell-y: 64px;
  --space-2: 8px;
  --space-3: 12px;
  --space-4: 16px;
  --space-8: 32px;
  --space-16: 64px;
  --header-h: 88px;

  --radius-cell: 0;
  --radius-pill: 9999px;
  --motion: 0.15s cubic-bezier(0.4, 0, 0.2, 1);
}

/* Measured on the reference at 390 px. The grid breakpoint is 900 px everywhere. */
@media (max-width: 899px) {
  :root {
    --text-display: 40px;
    --lh-display: 40px;
    --text-title: 30px;
    --lh-title: 36px;
    --text-figure: 24px;
    --lh-figure: 30px;
    --space-page-x: 20px;
    --space-cell-x: 32px;
    --space-cell-y: 40px;
  }
}
```

- [ ] **Step 6: Create `web/src/styles/base.css`**

```css
/* Visual source: docs/design/frontend-reference.md. Resets and page defaults only; components own their styles. */
*,
*::before,
*::after {
  box-sizing: border-box;
}

html {
  -webkit-text-size-adjust: 100%;
}

body {
  margin: 0;
  background: var(--color-black);
  color: var(--color-ink);
  font-family: var(--font-sans);
  font-size: var(--text-body);
  line-height: var(--lh-body);
  font-weight: var(--weight-regular);
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
}

h1,
h2,
h3,
p,
dl,
dd {
  margin: 0;
}

code {
  font-family: var(--font-mono);
  font-size: inherit;
}

.visually-hidden {
  position: absolute;
  width: 1px;
  height: 1px;
  margin: -1px;
  padding: 0;
  overflow: hidden;
  clip: rect(0 0 0 0);
  white-space: nowrap;
  border: 0;
}

@media (prefers-reduced-motion: reduce) {
  :root {
    --motion: 0s linear;
  }
}
```

- [ ] **Step 7: Replace `web/src/main.tsx` (fonts and stylesheets load once, at the entry; components import only their own CSS)**

```tsx
import "@fontsource-variable/inter";
import "@fontsource/roboto-mono/400.css";
import "./styles/tokens.css";
import "./styles/base.css";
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

- [ ] **Step 8: Run the gate**

Run: `npm --prefix web run test -- test/ui/tokens.test.ts test/typecheck.test.ts`
Where: Windows, repo root (PowerShell or Git Bash)
Expected: Test Files  2 passed (2)

- [ ] **Step 9: Commit (orchestrator-performed; no agent runs this)**

The orchestrator re-runs the gate, scope-checks the worktree against `Files:`, and commits exactly those paths with this message.
Message: `feat(web-ui): design tokens and self-hosted Inter and Roboto Mono from the seesaw reference`

### Task 2: Display formatting for amounts, keys, times and sources

**Files:**
- Create: `web/src/ui/format.ts`
- Test: `web/test/ui/format.test.ts`

**Depends on:** Task 1, frontend-data:2, frontend-data:5
**Effort:** medium
**Provides:** `formatUnits(base: bigint, places: number): string; shortKey(id: string): string; explorerUrl(kind: ExplorerKind, id: string): string; addressUrl(id: string): string; formatUtc(at: string | number): string; formatTime(at: Date): string; formatDuration(seconds: number): string; formatBps(bps: number): string; REASON_TEXT: Record<FallbackReason, string>; sourceLine(source: PanelSource): string; sourceTag(source: PanelSource | undefined): "Loading" | "Live" | "Snapshot"`
**Requires:** `parseSnapshot(raw: unknown): Snapshot; bundledSnapshot(): Snapshot | undefined`, `composeModel(snapshot: Snapshot, live: LiveInputs): ExitWindowModel; snapshotModel(snapshot: Snapshot, reason: FallbackReason): ExitWindowModel`

Visual source: docs/design/frontend-reference.md. Build to it exactly; do not restyle.

Upstream interfaces this task uses (provided by the tasks it depends on), plus the two types from `web/src/data/types.ts` that `format.ts` reads:

```text
parseSnapshot(raw: unknown): Snapshot; bundledSnapshot(): Snapshot | undefined
composeModel(snapshot: Snapshot, live: LiveInputs): ExitWindowModel; snapshotModel(snapshot: Snapshot, reason: FallbackReason): ExitWindowModel
export type FallbackReason = "rpc-unreachable" | "contract-missing" | "events-expired";
export type PanelSource = { kind: "live"; ledger: number } | { kind: "snapshot"; recordedAt: string; finalLedger: number; reason: FallbackReason };
```

- [ ] **Step 1: Create `web/test/ui/format.test.ts`**

```ts
import { describe, expect, it } from "vitest";
import { parseSnapshot } from "../../src/data/snapshot";
import { snapshotModel } from "../../src/data/view-model";
import {
  addressUrl,
  explorerUrl,
  formatBps,
  formatDuration,
  formatTime,
  formatUnits,
  formatUtc,
  REASON_TEXT,
  shortKey,
  sourceLine,
  sourceTag,
} from "../../src/ui/format";
import fixture from "../fixtures/reference-run.json";

describe("formatUnits", () => {
  it("groups thousands and truncates 7-decimal amounts, never rounding up", () => {
    expect(formatUnits(150_120_000_000n, 2)).toBe("15,012.00");
    expect(formatUnits(10_002_000n, 4)).toBe("1.0002");
    expect(formatUnits(150_270_270_270n, 2)).toBe("15,027.02");
    expect(formatUnits(12_345_678_900_000n, 0)).toBe("1,234,567");
    expect(formatUnits(-5n, 7)).toBe("-0.0000005");
  });
});

describe("keys and explorer links", () => {
  it("shortens keys and hashes to the first and last four characters", () => {
    expect(shortKey("GADQOBYHA4DQOBYHA4DQOBYHA4DQOBYHA4DQOBYHA4DQOBYHA4DQOZPI")).toBe("GADQ…OZPI");
    expect(shortKey("testnet")).toBe("testnet");
  });

  it("builds stellar.expert testnet links, contract or account by the address's first letter", () => {
    expect(explorerUrl("tx", "abc")).toBe("https://stellar.expert/explorer/testnet/tx/abc");
    expect(addressUrl("CAAQ")).toBe("https://stellar.expert/explorer/testnet/contract/CAAQ");
    expect(addressUrl("GADQ")).toBe("https://stellar.expert/explorer/testnet/account/GADQ");
  });
});

describe("times and parameters", () => {
  it("prints UTC times from ISO strings, Unix seconds and dates", () => {
    expect(formatUtc("2026-12-27T10:00:00.000Z")).toBe("2026-12-27 10:00 UTC");
    expect(formatUtc(1_798_365_000)).toBe("2026-12-27 09:50 UTC");
    expect(formatUtc("not a date")).toBe("not a date");
    expect(formatTime(new Date("2026-12-28T10:00:05Z"))).toBe("10:00:05 UTC");
  });

  it("prints durations in the largest two units and basis points with a percentage", () => {
    expect(formatDuration(45)).toBe("45 s");
    expect(formatDuration(720)).toBe("12 m");
    expect(formatDuration(7_200)).toBe("2 h");
    expect(formatDuration(11_100)).toBe("3 h 5 m");
    expect(formatDuration(90_000)).toBe("1 d 1 h");
    expect(formatDuration(345_600)).toBe("4 d");
    expect(formatDuration(-3)).toBe("0 s");
    expect(formatBps(10)).toBe("10 bps (0.10 %)");
    expect(formatBps(100)).toBe("100 bps (1.00 %)");
  });
});

describe("source labels (spec section 8)", () => {
  it("says Live with the ledger, or Snapshot with the recorded time and the reason", () => {
    expect(sourceLine({ kind: "live", ledger: 2_000 })).toBe("Live · testnet · ledger 2000");
    const snap = snapshotModel(parseSnapshot(fixture), "events-expired");
    expect(sourceLine(snap.exits.source)).toBe("Snapshot · reference run of 2026-12-27 10:00 UTC · events-expired");
    expect(sourceTag(undefined)).toBe("Loading");
    expect(sourceTag({ kind: "live", ledger: 1 })).toBe("Live");
    expect(sourceTag(snap.exits.source)).toBe("Snapshot");
    expect(Object.keys(REASON_TEXT).sort()).toEqual(["contract-missing", "events-expired", "rpc-unreachable"]);
  });
});
```

- [ ] **Step 2: Run it and watch it fail**

Run: `npm --prefix web run test -- test/ui/format.test.ts`
Where: Windows, repo root (PowerShell or Git Bash)
Expected: FAIL: vitest cannot load `src/ui/format.ts`, which the next step creates

- [ ] **Step 3: Create `web/src/ui/format.ts`**

```ts
import type { FallbackReason, PanelSource } from "../data/types";

/** Every on-chain amount here (dollars, fund shares, NAV, LP shares) is 7-decimal fixed point. */
const DECIMALS = 7;
const EXPLORER = "https://stellar.expert/explorer/testnet";

/** A 7-decimal base-unit amount as a grouped decimal string, truncated to `places` (never rounded up). */
export function formatUnits(base: bigint, places: number): string {
  const negative = base < 0n;
  const abs = negative ? -base : base;
  const scale = 10n ** BigInt(DECIMALS);
  const whole = (abs / scale).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  const fraction = (abs % scale).toString().padStart(DECIMALS, "0").slice(0, places);
  return `${negative ? "-" : ""}${whole}${places > 0 ? `.${fraction}` : ""}`;
}

/** `GADQ…OZPI`: the first and last four characters of a key, contract ID or hash. */
export function shortKey(id: string): string {
  return id.length <= 12 ? id : `${id.slice(0, 4)}…${id.slice(-4)}`;
}

export type ExplorerKind = "tx" | "contract" | "account";

/** A stellar.expert testnet page (spec section 7: `https://stellar.expert/explorer/testnet/{tx|contract|account}/<id>`). */
export function explorerUrl(kind: ExplorerKind, id: string): string {
  return `${EXPLORER}/${kind}/${id}`;
}

/** An address's explorer page: a `C…` address is a contract, any other an account. */
export function addressUrl(id: string): string {
  return explorerUrl(id.startsWith("C") ? "contract" : "account", id);
}

/** `2026-12-27 10:00 UTC`, from an ISO string or Unix seconds; an unparseable string is returned as is. */
export function formatUtc(at: string | number): string {
  const date = typeof at === "number" ? new Date(at * 1000) : new Date(at);
  if (Number.isNaN(date.getTime())) return String(at);
  return `${date.toISOString().slice(0, 16).replace("T", " ")} UTC`;
}

/** `10:00:05 UTC`. */
export function formatTime(at: Date): string {
  return `${at.toISOString().slice(11, 19)} UTC`;
}

/** `45 s`, `12 m`, `3 h 5 m`, `4 d`: the largest two units, rounded down. */
export function formatDuration(seconds: number): string {
  const s = Math.max(0, Math.floor(seconds));
  if (s < 60) return `${s} s`;
  if (s < 3_600) return `${Math.floor(s / 60)} m`;
  if (s < 86_400) {
    const hours = Math.floor(s / 3_600);
    const minutes = Math.floor((s % 3_600) / 60);
    return minutes === 0 ? `${hours} h` : `${hours} h ${minutes} m`;
  }
  const days = Math.floor(s / 86_400);
  const hours = Math.floor((s % 86_400) / 3_600);
  return hours === 0 ? `${days} d` : `${days} d ${hours} h`;
}

/** `10 bps (0.10 %)`. */
export function formatBps(bps: number): string {
  return `${bps} bps (${(bps / 100).toFixed(2)} %)`;
}

/** What each fallback reason means, for the Source banner. */
export const REASON_TEXT: Record<FallbackReason, string> = {
  "rpc-unreachable": "The RPC request failed or timed out (8 s).",
  "contract-missing": "The desk is not on testnet any more (a testnet reset).",
  "events-expired": "Older exits are past the RPC's event retention.",
};

/** The spec's per-panel label: `Live · testnet · ledger N` or `Snapshot · reference run of <recordedAt> · <reason>`. */
export function sourceLine(source: PanelSource): string {
  return source.kind === "live"
    ? `Live · testnet · ledger ${source.ledger}`
    : `Snapshot · reference run of ${formatUtc(source.recordedAt)} · ${source.reason}`;
}

/** The short corner tag: `Loading` until the first read finishes, then `Live` or `Snapshot`. */
export function sourceTag(source: PanelSource | undefined): "Loading" | "Live" | "Snapshot" {
  if (source === undefined) return "Loading";
  return source.kind === "live" ? "Live" : "Snapshot";
}
```

- [ ] **Step 4: Run the gate**

Run: `npm --prefix web run test -- test/ui/format.test.ts test/typecheck.test.ts`
Where: Windows, repo root (PowerShell or Git Bash)
Expected: Test Files  2 passed (2)

- [ ] **Step 5: Commit (orchestrator-performed; no agent runs this)**

The orchestrator re-runs the gate, scope-checks the worktree against `Files:`, and commits exactly those paths with this message.
Message: `feat(web-ui): display formatting for amounts, keys, times and per-panel source labels`

### Task 3: Cell primitives: bands, labelled cells, figures, links and the pill button

**Files:**
- Create: `web/src/ui/Cell.tsx`
- Create: `web/src/ui/cell.css`
- Test: `web/test/ui/cell.test.tsx`

**Depends on:** Task 2
**Effort:** medium
**Provides:** `Band({ tone, label, children }); Cell({ panel, name, source, state, className, children }); Figure({ value, unit }); Facts({ children }); Fact({ term, children }); ExternalLink({ href, children }); PillButton({ onClick, disabled, children }); type Tone`
**Requires:** `formatUnits(base: bigint, places: number): string; shortKey(id: string): string; explorerUrl(kind: ExplorerKind, id: string): string; addressUrl(id: string): string; formatUtc(at: string | number): string; formatTime(at: Date): string; formatDuration(seconds: number): string; formatBps(bps: number): string; REASON_TEXT: Record<FallbackReason, string>; sourceLine(source: PanelSource): string; sourceTag(source: PanelSource | undefined): "Loading" | "Live" | "Snapshot"`

Visual source: docs/design/frontend-reference.md. Build to it exactly; do not restyle.

Upstream interfaces this task uses (provided by the tasks it depends on):

```text
formatUnits(base: bigint, places: number): string; shortKey(id: string): string; explorerUrl(kind: ExplorerKind, id: string): string; addressUrl(id: string): string; formatUtc(at: string | number): string; formatTime(at: Date): string; formatDuration(seconds: number): string; formatBps(bps: number): string; REASON_TEXT: Record<FallbackReason, string>; sourceLine(source: PanelSource): string; sourceTag(source: PanelSource | undefined): "Loading" | "Live" | "Snapshot"
```

- [ ] **Step 1: Create `web/test/ui/cell.test.tsx`**

```tsx
// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Band, Cell, ExternalLink, Fact, Facts, Figure, PillButton } from "../../src/ui/Cell";

afterEach(cleanup);

describe("Cell", () => {
  it("carries its panel id, the corner tag and the spec's source line", () => {
    render(
      <Band tone="paper" label="Figures">
        <Cell panel="nav" name="NAV" source={{ kind: "live", ledger: 2_000 }} state="stale">
          <Figure value="1.0002" unit="TESTUSD per share" />
        </Cell>
      </Band>,
    );
    const cell = screen.getByRole("article", { name: "NAV" });
    expect(cell.getAttribute("data-panel")).toBe("nav");
    expect(cell.getAttribute("data-source")).toBe("live");
    expect(cell.getAttribute("data-state")).toBe("stale");
    expect(screen.getByRole("heading", { level: 2 }).textContent).toBe("NAV");
    expect(screen.getByText("Live").className).toBe("cell__tag");
    expect(screen.getByText("Live · testnet · ledger 2000")).toBeTruthy();
    expect(screen.getByText("1.0002").className).toBe("figure__value");
    expect(screen.getByRole("region", { name: "Figures" }).className).toBe("band band--paper");
  });

  it("is tagged Loading before the first read and Static when it never changes", () => {
    render(
      <>
        <Cell panel="nav" name="NAV" source={undefined}>
          <Figure value="…" />
        </Cell>
        <Cell panel="disclosure" name="Mocks disclosure" source="static">
          <p>text</p>
        </Cell>
      </>,
    );
    expect(screen.getByRole("article", { name: "NAV" }).getAttribute("data-source")).toBe("loading");
    expect(screen.getByText("Reading testnet…")).toBeTruthy();
    expect(screen.getByRole("article", { name: "Mocks disclosure" }).getAttribute("data-source")).toBe("static");
    expect(screen.getByRole("article", { name: "Mocks disclosure" }).getAttribute("data-state")).toBeNull();
  });
});

describe("facts, links and the pill button", () => {
  it("renders term and value pairs", () => {
    render(
      <Facts>
        <Fact term="Exit fee">10 bps (0.10 %)</Fact>
      </Facts>,
    );
    expect(screen.getByText("Exit fee").tagName).toBe("DT");
    expect(screen.getByText("10 bps (0.10 %)").tagName).toBe("DD");
  });

  it("opens explorer links in a new tab", () => {
    render(<ExternalLink href="https://stellar.expert/explorer/testnet/tx/abc">tx</ExternalLink>);
    const link = screen.getByRole("link", { name: "tx" });
    expect(link.getAttribute("target")).toBe("_blank");
    expect(link.getAttribute("rel")).toBe("noopener noreferrer");
  });

  it("calls the pill's handler and honours disabled", () => {
    const onClick = vi.fn();
    const { rerender } = render(<PillButton onClick={onClick}>Refresh</PillButton>);
    fireEvent.click(screen.getByRole("button", { name: "Refresh" }));
    expect(onClick).toHaveBeenCalledTimes(1);
    rerender(
      <PillButton onClick={onClick} disabled>
        Refresh
      </PillButton>,
    );
    fireEvent.click(screen.getByRole("button", { name: "Refresh" }));
    expect(onClick).toHaveBeenCalledTimes(1);
  });
});
```

- [ ] **Step 2: Run it and watch it fail**

Run: `npm --prefix web run test -- test/ui/cell.test.tsx`
Where: Windows, repo root (PowerShell or Git Bash)
Expected: FAIL: vitest cannot load `src/ui/Cell.tsx`, which the next steps create

- [ ] **Step 3: Create `web/src/ui/cell.css` (signature details 1 to 4: hairline grid, corner label pair, mono meta line, band rhythm)**

```css
/* Visual source: docs/design/frontend-reference.md. Hairline cell grid, corner label pair, mono meta line. */
.band {
  --band-bg: var(--color-white);
  --band-fg: var(--color-ink);
  --rule: var(--rule-light);
  --tag: var(--color-bronze);
  --meta: var(--color-muted);
  --ok: var(--color-ok);
  --warn: var(--color-warn);
  --danger: var(--color-danger);
  --pill-hover-bg: var(--color-ink);
  --pill-hover-fg: var(--color-white);
  background: var(--band-bg);
  color: var(--band-fg);
}

.band--paper {
  --band-bg: var(--color-paper);
}

.band--black,
.band--ink {
  --band-bg: var(--color-black);
  --band-fg: var(--color-on-dark);
  --rule: var(--rule-dark);
  --tag: var(--color-bronze-on-dark);
  --meta: var(--color-muted-on-dark);
  --ok: var(--color-ok-on-dark);
  --warn: var(--color-warn-on-dark);
  --danger: var(--color-danger-on-dark);
  --pill-hover-bg: var(--color-white);
  --pill-hover-fg: var(--color-black);
}

.band--ink {
  --band-bg: var(--color-footer);
}

/* Cells sit on a 1px gap over the rule colour: every line between them is a hairline, never a border box. */
.grid {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 1px;
  background: var(--rule);
  border-block: 1px solid var(--rule);
}

.grid + .grid {
  border-top: 0;
}

@media (min-width: 900px) {
  .grid--2 {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .grid--3 {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
}

.cell {
  display: flex;
  flex-direction: column;
  min-width: 0;
  padding: var(--space-cell-y) var(--space-cell-x);
  border-radius: var(--radius-cell);
  background: var(--band-bg);
  color: var(--band-fg);
}

.cell__head {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: var(--space-4);
}

.cell__name,
.cell__tag {
  font-size: var(--text-label);
  line-height: var(--lh-label);
  font-weight: var(--weight-label);
  letter-spacing: var(--tracking-label);
  text-transform: uppercase;
}

.cell__name {
  color: var(--band-fg);
}

.cell__tag {
  color: var(--tag);
  white-space: nowrap;
}

.cell__meta {
  margin-top: var(--space-8);
  font-family: var(--font-mono);
  font-size: var(--text-small);
  line-height: var(--lh-small);
  color: var(--meta);
  overflow-wrap: anywhere;
}

.cell__body {
  display: flex;
  flex-direction: column;
  gap: var(--space-4);
  margin-top: var(--space-4);
}

.figure {
  font-size: var(--text-figure);
  line-height: var(--lh-figure);
  font-variant-numeric: tabular-nums;
  overflow-wrap: anywhere;
}

.figure__unit {
  margin-left: 0.5ch;
  font-size: var(--text-small);
  line-height: var(--lh-small);
  color: var(--meta);
}

.note {
  font-size: var(--text-small);
  line-height: var(--lh-small);
  color: var(--meta);
}

.facts {
  display: grid;
}

.fact {
  display: flex;
  justify-content: space-between;
  gap: var(--space-4);
  padding-block: var(--space-3);
  border-top: 1px solid var(--rule);
  font-size: var(--text-small);
  line-height: var(--lh-small);
}

.fact dt {
  color: var(--meta);
}

.fact dd {
  min-width: 0;
  text-align: right;
  overflow-wrap: anywhere;
}

.status {
  font-size: var(--text-small);
  line-height: var(--lh-small);
  font-weight: var(--weight-label);
}

.status::before {
  content: "";
  display: inline-block;
  width: 8px;
  height: 8px;
  margin-right: var(--space-2);
  background: currentColor;
  vertical-align: 1px;
}

.status--ok {
  color: var(--ok);
}

.status--warn {
  color: var(--warn);
}

.status--danger {
  color: var(--danger);
}

.mock {
  font-size: var(--text-label);
  line-height: var(--lh-label);
  font-weight: var(--weight-label);
  letter-spacing: var(--tracking-label);
  text-transform: uppercase;
  color: var(--tag);
}

.link {
  color: inherit;
  text-decoration: underline;
  text-decoration-color: var(--rule);
  text-underline-offset: 3px;
  transition: text-decoration-color var(--motion);
}

.link:hover {
  text-decoration-color: currentColor;
}

.pill {
  padding: 8px 16px;
  border: 1px solid currentColor;
  border-radius: var(--radius-pill);
  background: transparent;
  color: inherit;
  font: inherit;
  font-size: var(--text-small);
  line-height: var(--lh-small);
  cursor: pointer;
  transition:
    color var(--motion),
    background-color var(--motion);
}

.pill:hover:not(:disabled) {
  border-color: var(--pill-hover-bg);
  background: var(--pill-hover-bg);
  color: var(--pill-hover-fg);
}

.pill:disabled {
  opacity: 0.6;
  cursor: progress;
}

.link:focus-visible,
.pill:focus-visible {
  outline: 2px solid var(--tag);
  outline-offset: 3px;
}
```

- [ ] **Step 4: Create `web/src/ui/Cell.tsx`**

```tsx
import type { ReactNode } from "react";
import type { PanelSource } from "../data/types";
import { sourceLine, sourceTag } from "./format";
import "./cell.css";

export type Tone = "black" | "white" | "paper" | "ink";

/** A full-bleed band; its tone sets the hairline, label, meta and status colours of every cell inside it. */
export function Band({ tone, label, children }: { tone: Tone; label: string; children: ReactNode }) {
  return (
    <section className={`band band--${tone}`} aria-label={label}>
      {children}
    </section>
  );
}

interface CellProps {
  /** Stable id (`data-panel`) used by the tests and the visual check. */
  panel: string;
  /** The panel's name, shown top left. */
  name: string;
  /** `undefined` until the first load finishes; `"static"` for content that never changes. */
  source: PanelSource | "static" | undefined;
  /** An optional warning state (`data-state`), such as `stale` or `revoked`. */
  state?: string | undefined;
  className?: string | undefined;
  children: ReactNode;
}

/** One ruled cell: the panel name top left, its source tag top right, then the source line and the body. */
export function Cell({ panel, name, source, state, className, children }: CellProps) {
  const tag = source === "static" ? "Static" : sourceTag(source);
  let meta: string | undefined;
  if (source === undefined) meta = "Reading testnet…";
  else if (source !== "static") meta = sourceLine(source);
  return (
    <article
      className={className === undefined ? "cell" : `cell ${className}`}
      data-panel={panel}
      data-source={tag.toLowerCase()}
      data-state={state}
      aria-label={name}
    >
      <header className="cell__head">
        <h2 className="cell__name">{name}</h2>
        <span className="cell__tag">{tag}</span>
      </header>
      {meta === undefined ? null : <p className="cell__meta">{meta}</p>}
      <div className="cell__body">{children}</div>
    </article>
  );
}

/** A headline figure with an optional small unit. */
export function Figure({ value, unit }: { value: string; unit?: string | undefined }) {
  return (
    <p className="figure">
      <span className="figure__value">{value}</span>
      {unit === undefined ? null : <span className="figure__unit">{unit}</span>}
    </p>
  );
}

export function Facts({ children }: { children: ReactNode }) {
  return <dl className="facts">{children}</dl>;
}

/** One ruled term/value row. */
export function Fact({ term, children }: { term: string; children: ReactNode }) {
  return (
    <div className="fact">
      <dt>{term}</dt>
      <dd>{children}</dd>
    </div>
  );
}

/** An explorer link: always a new tab (spec section 8, user flows). */
export function ExternalLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <a className="link" href={href} target="_blank" rel="noopener noreferrer">
      {children}
    </a>
  );
}

/** The reference's outline pill button. */
export function PillButton({ onClick, disabled = false, children }: { onClick: () => void; disabled?: boolean; children: ReactNode }) {
  return (
    <button type="button" className="pill" onClick={onClick} disabled={disabled}>
      {children}
    </button>
  );
}
```

- [ ] **Step 5: Run the gate**

Run: `npm --prefix web run test -- test/ui/cell.test.tsx test/typecheck.test.ts`
Where: Windows, repo root (PowerShell or Git Bash)
Expected: Test Files  2 passed (2)

- [ ] **Step 6: Commit (orchestrator-performed; no agent runs this)**

The orchestrator re-runs the gate, scope-checks the worktree against `Files:`, and commits exactly those paths with this message.
Message: `feat(web-ui): ruled cell primitives with per-panel source tags`

### Task 4: Masthead and the Source banner

**Files:**
- Create: `web/src/ui/Masthead.tsx`
- Create: `web/src/ui/SourceBanner.tsx`
- Create: `web/src/ui/masthead.css`
- Test: `web/test/ui/masthead.test.tsx`

**Depends on:** Task 2, Task 3, frontend-data:2, frontend-data:5, frontend-data:6
**Effort:** medium
**Provides:** `Masthead({ onRefresh, refreshing }); SourceBanner({ state }: { state: ExitWindowState })`
**Requires:** `formatUnits(base: bigint, places: number): string; shortKey(id: string): string; explorerUrl(kind: ExplorerKind, id: string): string; addressUrl(id: string): string; formatUtc(at: string | number): string; formatTime(at: Date): string; formatDuration(seconds: number): string; formatBps(bps: number): string; REASON_TEXT: Record<FallbackReason, string>; sourceLine(source: PanelSource): string; sourceTag(source: PanelSource | undefined): "Loading" | "Live" | "Snapshot"`, `Band({ tone, label, children }); Cell({ panel, name, source, state, className, children }); Figure({ value, unit }); Facts({ children }); Fact({ term, children }); ExternalLink({ href, children }); PillButton({ onClick, disabled, children }); type Tone`, `parseSnapshot(raw: unknown): Snapshot; bundledSnapshot(): Snapshot | undefined`, `composeModel(snapshot: Snapshot, live: LiveInputs): ExitWindowModel; snapshotModel(snapshot: Snapshot, reason: FallbackReason): ExitWindowModel`, `loadExitWindow(deps: LoadDeps): Promise<ExitWindowModel>; liveLoader(snapshot: Snapshot): () => Promise<ExitWindowModel>; useExitWindow(load, intervalMs?): ExitWindowState`

Visual source: docs/design/frontend-reference.md. Build to it exactly; do not restyle.

Upstream interfaces this task uses (provided by the tasks it depends on), plus `ExitWindowState` from `web/src/hooks/useExitWindow.ts`:

```text
formatUnits(base: bigint, places: number): string; shortKey(id: string): string; explorerUrl(kind: ExplorerKind, id: string): string; addressUrl(id: string): string; formatUtc(at: string | number): string; formatTime(at: Date): string; formatDuration(seconds: number): string; formatBps(bps: number): string; REASON_TEXT: Record<FallbackReason, string>; sourceLine(source: PanelSource): string; sourceTag(source: PanelSource | undefined): "Loading" | "Live" | "Snapshot"
Band({ tone, label, children }); Cell({ panel, name, source, state, className, children }); Figure({ value, unit }); Facts({ children }); Fact({ term, children }); ExternalLink({ href, children }); PillButton({ onClick, disabled, children }); type Tone
parseSnapshot(raw: unknown): Snapshot; bundledSnapshot(): Snapshot | undefined
composeModel(snapshot: Snapshot, live: LiveInputs): ExitWindowModel; snapshotModel(snapshot: Snapshot, reason: FallbackReason): ExitWindowModel
loadExitWindow(deps: LoadDeps): Promise<ExitWindowModel>; liveLoader(snapshot: Snapshot): () => Promise<ExitWindowModel>; useExitWindow(load, intervalMs?): ExitWindowState
export interface ExitWindowState { model: ExitWindowModel | undefined; loading: boolean; error: string | undefined; lastUpdated: Date | undefined; refresh: () => void; }
```

- [ ] **Step 1: Create `web/test/ui/masthead.test.tsx`**

```tsx
// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { parseSnapshot } from "../../src/data/snapshot";
import { composeModel, snapshotModel } from "../../src/data/view-model";
import type { ExitWindowState } from "../../src/hooks/useExitWindow";
import { Masthead } from "../../src/ui/Masthead";
import { SourceBanner } from "../../src/ui/SourceBanner";
import fixture from "../fixtures/reference-run.json";

afterEach(cleanup);

const snapshot = parseSnapshot(fixture);
const state = (over: Partial<ExitWindowState>): ExitWindowState => ({
  model: undefined,
  loading: true,
  error: undefined,
  lastUpdated: undefined,
  refresh: () => undefined,
  ...over,
});

describe("Masthead", () => {
  it("titles the page and refreshes on demand", () => {
    const refresh = vi.fn();
    render(<Masthead onRefresh={refresh} />);
    expect(screen.getByRole("heading", { level: 1 }).textContent).toBe("Afterhours exit window");
    expect(screen.getByText("Testnet")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Refresh" }));
    expect(refresh).toHaveBeenCalledTimes(1);
  });

  it("disables the button while a refresh runs and hides it when there is nothing to refresh", () => {
    const { rerender } = render(<Masthead onRefresh={() => undefined} refreshing />);
    expect((screen.getByRole("button", { name: "Refreshing…" }) as HTMLButtonElement).disabled).toBe(true);
    rerender(<Masthead />);
    expect(screen.queryByRole("button")).toBeNull();
  });
});

describe("SourceBanner", () => {
  it("says Loading and shows nothing as live before the first read", () => {
    render(<SourceBanner state={state({})} />);
    const banner = screen.getByRole("region", { name: "Source" });
    expect(banner.getAttribute("data-panel")).toBe("source");
    expect(banner.getAttribute("data-source")).toBe("loading");
    expect(screen.getByText("Loading")).toBeTruthy();
    expect(screen.queryByText("Live")).toBeNull();
  });

  it("names the snapshot, its recorded time and ledger, and the fallback reason", () => {
    const model = snapshotModel(snapshot, "rpc-unreachable");
    render(<SourceBanner state={state({ model, loading: false, lastUpdated: new Date("2026-12-28T10:00:05Z") })} />);
    expect(screen.getByRole("region", { name: "Source" }).getAttribute("data-source")).toBe("snapshot");
    expect(screen.getByText("Snapshot")).toBeTruthy();
    expect(screen.getByText("Recorded")).toBeTruthy();
    expect(screen.getByText("reference run of 2026-12-27 10:00 UTC · ledger 1020")).toBeTruthy();
    expect(screen.getByText("rpc-unreachable")).toBeTruthy();
    expect(screen.getByText("10:00:05 UTC")).toBeTruthy();
  });

  it("shows the live ledger, no fallback, and a failed refresh without dropping the model", () => {
    const model = composeModel(snapshot, {
      ledger: 2_000,
      now: 1_798_365_060,
      desk: { params: snapshot.params, books: snapshot.finalState.desk, nav: snapshot.finalState.nav, deskAuthorized: true },
      exits: { rows: [], expired: false },
    });
    render(<SourceBanner state={state({ model, loading: false, error: "boom" })} />);
    expect(screen.getByText("Live")).toBeTruthy();
    expect(screen.getByText("ledger 2000")).toBeTruthy();
    expect(screen.getByText("None")).toBeTruthy();
    expect(screen.getByText("Refreshes every 30 s · last refresh failed: boom")).toBeTruthy();
  });
});
```

- [ ] **Step 2: Run it and watch it fail**

Run: `npm --prefix web run test -- test/ui/masthead.test.tsx`
Where: Windows, repo root (PowerShell or Git Bash)
Expected: FAIL: vitest cannot load `src/ui/Masthead.tsx`, which the next steps create

- [ ] **Step 3: Create `web/src/ui/masthead.css` (reference: black header bar with pills, centered 60 px hero, black ticker-row strip)**

```css
/* Visual source: docs/design/frontend-reference.md. Header bar, hero and the Source banner strip. */
.masthead__bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-4);
  min-height: var(--header-h);
  padding-inline: var(--space-page-x);
}

.masthead__mark {
  font-size: 20px;
  line-height: 24px;
  font-weight: var(--weight-label);
  letter-spacing: -0.2px;
}

.masthead__actions {
  display: flex;
  align-items: center;
  gap: var(--space-4);
}

.masthead__net {
  font-size: var(--text-label);
  line-height: var(--lh-label);
  font-weight: var(--weight-label);
  letter-spacing: var(--tracking-label);
  text-transform: uppercase;
  color: var(--tag);
}

.masthead__hero {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--space-4);
  max-width: 880px;
  margin-inline: auto;
  padding: 120px var(--space-page-x) 136px;
  text-align: center;
}

.masthead__title {
  font-size: var(--text-display);
  line-height: var(--lh-display);
  font-weight: var(--weight-regular);
}

.masthead__lede {
  max-width: 600px;
}

.banner {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 1px;
  background: var(--rule);
  border-block: 1px solid var(--rule);
}

@media (min-width: 900px) {
  .banner {
    grid-template-columns: repeat(4, minmax(0, 1fr));
  }
}

.banner__cell {
  display: flex;
  flex-direction: column;
  gap: var(--space-3);
  min-width: 0;
  padding: var(--space-8) var(--space-cell-x);
  background: var(--band-bg);
}

@media (max-width: 899px) {
  .banner__cell {
    padding: 24px var(--space-page-x);
  }
}

.banner__value {
  font-size: var(--text-figure);
  line-height: var(--lh-figure);
}

.banner__mono {
  font-family: var(--font-mono);
  font-size: var(--text-small);
  line-height: var(--lh-small);
  overflow-wrap: anywhere;
}

.banner__reasons {
  display: grid;
  gap: var(--space-2);
  margin: 0;
  padding: 0;
  list-style: none;
  font-size: var(--text-small);
  line-height: var(--lh-small);
  color: var(--meta);
}

.banner__reasons code {
  color: var(--warn);
}

.banner__note {
  font-size: var(--text-small);
  line-height: var(--lh-small);
  color: var(--meta);
}
```

- [ ] **Step 4: Create `web/src/ui/Masthead.tsx`**

```tsx
import { PillButton } from "./Cell";
import "./masthead.css";

/** The black header bar and hero. Without `onRefresh` (nothing to refresh) the button is hidden. */
export function Masthead({ onRefresh, refreshing = false }: { onRefresh?: (() => void) | undefined; refreshing?: boolean }) {
  return (
    <header className="masthead band band--black">
      <div className="masthead__bar">
        <span className="masthead__mark">Afterhours</span>
        <div className="masthead__actions">
          <span className="masthead__net">Testnet</span>
          {onRefresh === undefined ? null : (
            <PillButton onClick={onRefresh} disabled={refreshing}>
              {refreshing ? "Refreshing…" : "Refresh"}
            </PillButton>
          )}
        </div>
      </div>
      <div className="masthead__hero">
        <h1 className="masthead__title">Afterhours exit window</h1>
        <p className="masthead__lede">
          A read-only view of the reference exit desk on Stellar testnet: LP cash buys tokenized-fund shares at the published NAV, at any hour,
          while the fund&apos;s issuer authorizes the desk.
        </p>
      </div>
    </header>
  );
}
```

- [ ] **Step 5: Create `web/src/ui/SourceBanner.tsx` (panel 1 of 9: which source the page shows, the ledger or recorded time, and the fallback reason)**

```tsx
import type { ExitWindowModel, FallbackReason, PanelSource } from "../data/types";
import type { ExitWindowState } from "../hooks/useExitWindow";
import { formatTime, formatUtc, REASON_TEXT } from "./format";

const STATUS: Record<ExitWindowModel["status"], string> = { live: "Live", partial: "Partial", snapshot: "Snapshot" };

function sourcesOf(model: ExitWindowModel): PanelSource[] {
  return [
    model.identity.source,
    model.authorization.source,
    model.reserves.source,
    model.nav.source,
    model.shareValue.source,
    model.capacity.source,
    model.exits.source,
  ];
}

function reasonsOf(model: ExitWindowModel): FallbackReason[] {
  const found = new Set<FallbackReason>();
  for (const source of sourcesOf(model)) if (source.kind === "snapshot") found.add(source.reason);
  return [...found];
}

/** The ledger a live read saw; when nothing was live, the snapshot's recorded time and final ledger. */
function anchorOf(model: ExitWindowModel): { term: string; text: string } {
  for (const source of sourcesOf(model)) if (source.kind === "live") return { term: "Ledger", text: `ledger ${source.ledger}` };
  const first = model.identity.source;
  return first.kind === "snapshot"
    ? { term: "Recorded", text: `reference run of ${formatUtc(first.recordedAt)} · ledger ${first.finalLedger}` }
    : { term: "Ledger", text: `ledger ${first.ledger}` };
}

/** The Source banner: a four-cell strip on the black band. */
export function SourceBanner({ state }: { state: ExitWindowState }) {
  const { model, error, lastUpdated } = state;
  const status = model === undefined ? "Loading" : STATUS[model.status];
  const anchor = model === undefined ? { term: "Ledger", text: "Reading testnet…" } : anchorOf(model);
  const reasons = model === undefined ? [] : reasonsOf(model);
  return (
    <section className="banner" aria-label="Source" data-panel="source" data-source={status.toLowerCase()}>
      <div className="banner__cell">
        <h2 className="cell__name">Source</h2>
        <p className="banner__value">{status}</p>
      </div>
      <div className="banner__cell">
        <h2 className="cell__name">{anchor.term}</h2>
        <p className="banner__mono">{anchor.text}</p>
      </div>
      <div className="banner__cell">
        <h2 className="cell__name">Fallback</h2>
        {model === undefined ? (
          <p className="banner__mono">—</p>
        ) : reasons.length === 0 ? (
          <p className="banner__mono">None</p>
        ) : (
          <ul className="banner__reasons">
            {reasons.map((reason) => (
              <li key={reason}>
                <code>{reason}</code> {REASON_TEXT[reason]}
              </li>
            ))}
          </ul>
        )}
      </div>
      <div className="banner__cell">
        <h2 className="cell__name">Updated</h2>
        <p className="banner__mono">{lastUpdated === undefined ? "—" : formatTime(lastUpdated)}</p>
        <p className="banner__note">{error === undefined ? "Refreshes every 30 s" : `Refreshes every 30 s · last refresh failed: ${error}`}</p>
      </div>
    </section>
  );
}
```

- [ ] **Step 6: Run the gate**

Run: `npm --prefix web run test -- test/ui/masthead.test.tsx test/typecheck.test.ts`
Where: Windows, repo root (PowerShell or Git Bash)
Expected: Test Files  2 passed (2)

- [ ] **Step 7: Commit (orchestrator-performed; no agent runs this)**

The orchestrator re-runs the gate, scope-checks the worktree against `Files:`, and commits exactly those paths with this message.
Message: `feat(web-ui): masthead with refresh and the Source banner`

### Task 5: Desk identity and Issuer authorization panels

**Files:**
- Create: `web/src/ui/DeskPanels.tsx`
- Create: `web/src/ui/desk.css`
- Test: `web/test/ui/desk.test.tsx`

**Depends on:** Task 2, Task 3, frontend-data:2, frontend-data:5
**Effort:** medium
**Provides:** `IdentityPanel({ model }); AuthorizationPanel({ model })`
**Requires:** `formatUnits(base: bigint, places: number): string; shortKey(id: string): string; explorerUrl(kind: ExplorerKind, id: string): string; addressUrl(id: string): string; formatUtc(at: string | number): string; formatTime(at: Date): string; formatDuration(seconds: number): string; formatBps(bps: number): string; REASON_TEXT: Record<FallbackReason, string>; sourceLine(source: PanelSource): string; sourceTag(source: PanelSource | undefined): "Loading" | "Live" | "Snapshot"`, `Band({ tone, label, children }); Cell({ panel, name, source, state, className, children }); Figure({ value, unit }); Facts({ children }); Fact({ term, children }); ExternalLink({ href, children }); PillButton({ onClick, disabled, children }); type Tone`, `parseSnapshot(raw: unknown): Snapshot; bundledSnapshot(): Snapshot | undefined`, `composeModel(snapshot: Snapshot, live: LiveInputs): ExitWindowModel; snapshotModel(snapshot: Snapshot, reason: FallbackReason): ExitWindowModel`

Visual source: docs/design/frontend-reference.md. Build to it exactly; do not restyle.

Upstream interfaces this task uses (provided by the tasks it depends on):

```text
formatUnits(base: bigint, places: number): string; shortKey(id: string): string; explorerUrl(kind: ExplorerKind, id: string): string; addressUrl(id: string): string; formatUtc(at: string | number): string; formatTime(at: Date): string; formatDuration(seconds: number): string; formatBps(bps: number): string; REASON_TEXT: Record<FallbackReason, string>; sourceLine(source: PanelSource): string; sourceTag(source: PanelSource | undefined): "Loading" | "Live" | "Snapshot"
Band({ tone, label, children }); Cell({ panel, name, source, state, className, children }); Figure({ value, unit }); Facts({ children }); Fact({ term, children }); ExternalLink({ href, children }); PillButton({ onClick, disabled, children }); type Tone
parseSnapshot(raw: unknown): Snapshot; bundledSnapshot(): Snapshot | undefined
composeModel(snapshot: Snapshot, live: LiveInputs): ExitWindowModel; snapshotModel(snapshot: Snapshot, reason: FallbackReason): ExitWindowModel
```

- [ ] **Step 1: Create `web/test/ui/desk.test.tsx`**

```tsx
// @vitest-environment jsdom
import { cleanup, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { parseSnapshot } from "../../src/data/snapshot";
import { composeModel, snapshotModel } from "../../src/data/view-model";
import { AuthorizationPanel, IdentityPanel } from "../../src/ui/DeskPanels";
import fixture from "../fixtures/reference-run.json";

afterEach(cleanup);

const snapshot = parseSnapshot(fixture);
const snap = snapshotModel(snapshot, "rpc-unreachable");
const revoked = composeModel(snapshot, {
  ledger: 2_000,
  now: 1_798_365_060,
  desk: { params: snapshot.params, books: snapshot.finalState.desk, nav: snapshot.finalState.nav, deskAuthorized: false },
  exits: { rows: [], expired: false },
});

describe("IdentityPanel", () => {
  it("links the desk, labels both assets as mocks and lists the parameters", () => {
    render(<IdentityPanel model={snap} />);
    const panel = screen.getByRole("article", { name: "Desk identity" });
    expect(panel.getAttribute("data-source")).toBe("snapshot");
    const desk = within(panel).getByRole("link", { name: snapshot.contracts.desk });
    expect(desk.getAttribute("href")).toBe(`https://stellar.expert/explorer/testnet/contract/${snapshot.contracts.desk}`);
    expect(within(panel).getAllByText("mock")).toHaveLength(2);
    const issuer = within(panel).getByRole("link", { name: "GACQ…KG7N" });
    expect(issuer.getAttribute("href")).toBe(`https://stellar.expert/explorer/testnet/account/${snapshot.assets.fund.issuer}`);
    expect(within(panel).getByText("testnet")).toBeTruthy();
    expect(within(panel).getByText("10 bps (0.10 %)")).toBeTruthy();
    expect(within(panel).getByText("4 d")).toBeTruthy();
    expect(within(panel).getByText("100 bps (1.00 %)")).toBeTruthy();
    expect(within(panel).getByText("7 d")).toBeTruthy();
  });

  it("is tagged Loading before the first read", () => {
    render(<IdentityPanel model={undefined} />);
    expect(screen.getByRole("article", { name: "Desk identity" }).getAttribute("data-source")).toBe("loading");
  });
});

describe("AuthorizationPanel", () => {
  it("shows the issuer's authorization", () => {
    render(<AuthorizationPanel model={snap} />);
    const panel = screen.getByRole("article", { name: "Issuer authorization" });
    expect(within(panel).getByText("Issuer-authorized")).toBeTruthy();
    expect(panel.getAttribute("data-state")).toBeNull();
  });

  it("warns when the issuer deauthorizes the desk", () => {
    render(<AuthorizationPanel model={revoked} />);
    const panel = screen.getByRole("article", { name: "Issuer authorization" });
    expect(within(panel).getByText("Deauthorized by issuer")).toBeTruthy();
    expect(panel.getAttribute("data-state")).toBe("revoked");
    expect(panel.getAttribute("data-source")).toBe("live");
    expect(panel.className).toBe("cell auth auth--revoked");
  });
});
```

- [ ] **Step 2: Run it and watch it fail**

Run: `npm --prefix web run test -- test/ui/desk.test.tsx`
Where: Windows, repo root (PowerShell or Git Bash)
Expected: FAIL: vitest cannot load `src/ui/DeskPanels.tsx`, which the next steps create

- [ ] **Step 3: Create `web/src/ui/desk.css` (reference: the white split cell; the authorization cell takes the image half, filled black, `#a3341f` when deauthorized)**

```css
/* Visual source: docs/design/frontend-reference.md. White split cell: identity text half, authorization as the filled half. */
.desk__title {
  font-size: var(--text-title);
  line-height: var(--lh-title);
}

.desk__id {
  margin-bottom: var(--space-4);
  font-family: var(--font-mono);
  font-size: var(--text-small);
  line-height: var(--lh-small);
  overflow-wrap: anywhere;
}

.auth {
  --band-bg: var(--color-black);
  --band-fg: var(--color-on-dark);
  --rule: var(--rule-dark);
  --tag: var(--color-bronze-on-dark);
  --meta: var(--color-muted-on-dark);
}

.auth--revoked {
  --band-bg: var(--color-danger);
  --tag: var(--color-white);
  --meta: var(--color-white);
}

.auth .cell__body {
  margin-top: auto;
  padding-top: var(--space-16);
}

.auth__state {
  font-size: var(--text-title);
  line-height: var(--lh-title);
}

.auth__note {
  max-width: 440px;
  font-size: var(--text-small);
  line-height: var(--lh-small);
  color: var(--meta);
}
```

- [ ] **Step 4: Create `web/src/ui/DeskPanels.tsx` (panels 2 and 3 of 9)**

```tsx
import type { AssetInfo, ExitWindowModel } from "../data/types";
import { Cell, ExternalLink, Fact, Facts } from "./Cell";
import { addressUrl, explorerUrl, formatBps, formatDuration, shortKey } from "./format";
import "./desk.css";

type Model = ExitWindowModel | undefined;

/** `MOCKFUND MOCK · issuer GACQ…KG7N`: every asset is labelled a mock (spec section 8). */
function AssetLine({ asset }: { asset: AssetInfo & { sac: string } }) {
  return (
    <>
      {asset.code} <span className="mock">mock</span> · issuer <ExternalLink href={addressUrl(asset.issuer)}>{shortKey(asset.issuer)}</ExternalLink>
    </>
  );
}

/** Desk identity: the contract (explorer link), network, both mock assets and the desk's parameters. */
export function IdentityPanel({ model }: { model: Model }) {
  const identity = model?.identity;
  return (
    <Cell panel="identity" name="Desk identity" source={identity?.source}>
      <p className="desk__title">Reference desk</p>
      {identity === undefined ? null : (
        <>
          <p className="desk__id">
            <ExternalLink href={explorerUrl("contract", identity.data.desk)}>{identity.data.desk}</ExternalLink>
          </p>
          <Facts>
            <Fact term="Network">{identity.data.network}</Fact>
            <Fact term="Fund">
              <AssetLine asset={identity.data.fund} />
            </Fact>
            <Fact term="Dollar">
              <AssetLine asset={identity.data.dollar} />
            </Fact>
            <Fact term="Exit fee">{formatBps(identity.data.params.feeBps)}</Fact>
            <Fact term="Max NAV age">{formatDuration(identity.data.params.maxNavAge)}</Fact>
            <Fact term="Max NAV move">{formatBps(identity.data.params.maxNavChangeBps)}</Fact>
            <Fact term="Settle delay">{formatDuration(identity.data.params.maxSettleDelay)}</Fact>
          </Facts>
        </>
      )}
    </Cell>
  );
}

/** Issuer authorization: "issuer-authorized", or the deauthorized warning state. */
export function AuthorizationPanel({ model }: { model: Model }) {
  const panel = model?.authorization;
  const authorized = panel?.data.authorized;
  const revoked = authorized === false;
  let state = "Checking…";
  if (authorized === true) state = "Issuer-authorized";
  if (revoked) state = "Deauthorized by issuer";
  return (
    <Cell
      panel="authorization"
      name="Issuer authorization"
      source={panel?.source}
      state={revoked ? "revoked" : undefined}
      className={revoked ? "auth auth--revoked" : "auth"}
    >
      <p className="auth__state">{state}</p>
      <p className="auth__note">
        {revoked
          ? "The issuer has switched the desk off. Deauthorizing it is the kill switch: the desk takes no fund shares until it is authorized again."
          : "The fund's issuer authorizes this desk to hold fund shares, as it would any vetted holder. Deauthorizing it is the issuer's kill switch."}
      </p>
    </Cell>
  );
}
```

- [ ] **Step 5: Run the gate**

Run: `npm --prefix web run test -- test/ui/desk.test.tsx test/typecheck.test.ts`
Where: Windows, repo root (PowerShell or Git Bash)
Expected: Test Files  2 passed (2)

- [ ] **Step 6: Commit (orchestrator-performed; no agent runs this)**

The orchestrator re-runs the gate, scope-checks the worktree against `Files:`, and commits exactly those paths with this message.
Message: `feat(web-ui): desk identity and issuer authorization panels with the deauthorized warning`

### Task 6: NAV, LP share value, Exit capacity and Reserves panels

**Files:**
- Create: `web/src/ui/FigurePanels.tsx`
- Create: `web/src/ui/figures.css`
- Test: `web/test/ui/figures.test.tsx`

**Depends on:** Task 2, Task 3, frontend-data:2, frontend-data:5
**Effort:** medium
**Provides:** `NavPanel({ model }); ShareValuePanel({ model }); CapacityPanel({ model }); ReservesPanel({ model })`
**Requires:** `formatUnits(base: bigint, places: number): string; shortKey(id: string): string; explorerUrl(kind: ExplorerKind, id: string): string; addressUrl(id: string): string; formatUtc(at: string | number): string; formatTime(at: Date): string; formatDuration(seconds: number): string; formatBps(bps: number): string; REASON_TEXT: Record<FallbackReason, string>; sourceLine(source: PanelSource): string; sourceTag(source: PanelSource | undefined): "Loading" | "Live" | "Snapshot"`, `Band({ tone, label, children }); Cell({ panel, name, source, state, className, children }); Figure({ value, unit }); Facts({ children }); Fact({ term, children }); ExternalLink({ href, children }); PillButton({ onClick, disabled, children }); type Tone`, `parseSnapshot(raw: unknown): Snapshot; bundledSnapshot(): Snapshot | undefined`, `composeModel(snapshot: Snapshot, live: LiveInputs): ExitWindowModel; snapshotModel(snapshot: Snapshot, reason: FallbackReason): ExitWindowModel`

Visual source: docs/design/frontend-reference.md. Build to it exactly; do not restyle.

Upstream interfaces this task uses (provided by the tasks it depends on):

```text
formatUnits(base: bigint, places: number): string; shortKey(id: string): string; explorerUrl(kind: ExplorerKind, id: string): string; addressUrl(id: string): string; formatUtc(at: string | number): string; formatTime(at: Date): string; formatDuration(seconds: number): string; formatBps(bps: number): string; REASON_TEXT: Record<FallbackReason, string>; sourceLine(source: PanelSource): string; sourceTag(source: PanelSource | undefined): "Loading" | "Live" | "Snapshot"
Band({ tone, label, children }); Cell({ panel, name, source, state, className, children }); Figure({ value, unit }); Facts({ children }); Fact({ term, children }); ExternalLink({ href, children }); PillButton({ onClick, disabled, children }); type Tone
parseSnapshot(raw: unknown): Snapshot; bundledSnapshot(): Snapshot | undefined
composeModel(snapshot: Snapshot, live: LiveInputs): ExitWindowModel; snapshotModel(snapshot: Snapshot, reason: FallbackReason): ExitWindowModel
```

- [ ] **Step 1: Create `web/test/ui/figures.test.tsx`**

```tsx
// @vitest-environment jsdom
import { cleanup, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { parseSnapshot } from "../../src/data/snapshot";
import { composeModel, snapshotModel } from "../../src/data/view-model";
import { CapacityPanel, NavPanel, ReservesPanel, ShareValuePanel } from "../../src/ui/FigurePanels";
import fixture from "../fixtures/reference-run.json";

afterEach(cleanup);

const snapshot = parseSnapshot(fixture);
const snap = snapshotModel(snapshot, "rpc-unreachable");
const live = (over: { now?: number; lpSupply?: bigint }) =>
  composeModel(snapshot, {
    ledger: 2_000,
    now: over.now ?? 1_798_365_060,
    desk: {
      params: snapshot.params,
      books: { ...snapshot.finalState.desk, lpSupply: over.lpSupply ?? snapshot.finalState.desk.lpSupply },
      nav: snapshot.finalState.nav,
      deskAuthorized: true,
    },
    exits: { rows: [], expired: false },
  });

describe("NavPanel", () => {
  it("shows the price, the publish time and a fresh status", () => {
    render(<NavPanel model={snap} />);
    const panel = screen.getByRole("article", { name: "NAV" });
    expect(within(panel).getByText("1.0000")).toBeTruthy();
    expect(within(panel).getByText("TESTUSD per share")).toBeTruthy();
    expect(within(panel).getByText("Fresh · 10 m old (limit 4 d)")).toBeTruthy();
    expect(within(panel).getByText("2026-12-27 09:50 UTC")).toBeTruthy();
    expect(panel.getAttribute("data-state")).toBeNull();
  });

  it("enters the stale warning state past the desk's max NAV age", () => {
    render(<NavPanel model={live({ now: 1_798_365_000 + 345_601 })} />);
    const panel = screen.getByRole("article", { name: "NAV" });
    expect(panel.getAttribute("data-state")).toBe("stale");
    expect(within(panel).getByText("Stale · 4 d old, past the 4 d limit")).toBeTruthy();
  });
});

describe("ShareValuePanel and CapacityPanel", () => {
  it("shows total assets per LP share, or a dash with no LP supply", () => {
    render(<ShareValuePanel model={snap} />);
    expect(screen.getByText("1.0804")).toBeTruthy();
    expect(screen.getByText("Total assets ÷ LP supply (25,000.00 LP shares).")).toBeTruthy();
    cleanup();
    render(<ShareValuePanel model={live({ lpSupply: 0n })} />);
    expect(screen.getByText("–")).toBeTruthy();
  });

  it("shows the most fund shares the desk can buy now", () => {
    render(<CapacityPanel model={snap} />);
    const panel = screen.getByRole("article", { name: "Exit capacity" });
    expect(within(panel).getByText("15,027.02")).toBeTruthy();
    expect(within(panel).getByText("MOCKFUND shares")).toBeTruthy();
  });
});

describe("ReservesPanel", () => {
  it("lists cash, inventory at NAV, receivables, overdue and total assets", () => {
    render(<ReservesPanel model={snap} />);
    const panel = screen.getByRole("article", { name: "Reserves" });
    expect(panel.getAttribute("data-source")).toBe("snapshot");
    expect(within(panel).getByText("15,012.00")).toBeTruthy();
    expect(within(panel).getByText("12,000.00")).toBeTruthy();
    expect(within(panel).getByText("12,000.00 TESTUSD at NAV")).toBeTruthy();
    expect(within(panel).getAllByText("0.00")).toHaveLength(2);
    expect(within(panel).getByText("27,012.00")).toBeTruthy();
  });

  it("is tagged Loading before the first read", () => {
    render(<ReservesPanel model={undefined} />);
    expect(screen.getByRole("article", { name: "Reserves" }).getAttribute("data-source")).toBe("loading");
  });
});
```

- [ ] **Step 2: Run it and watch it fail**

Run: `npm --prefix web run test -- test/ui/figures.test.tsx`
Where: Windows, repo root (PowerShell or Git Bash)
Expected: FAIL: vitest cannot load `src/ui/FigurePanels.tsx`, which the next steps create

- [ ] **Step 3: Create `web/src/ui/figures.css` (reference: paper-band article cells; Reserves as a 5-cell hairline strip)**

```css
/* Visual source: docs/design/frontend-reference.md. Paper-band article cells and the Reserves strip. */
.cell[data-state="stale"] .figure__value {
  color: var(--warn);
}

.reserves__strip {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 1px;
  margin-top: var(--space-4);
  background: var(--rule);
  border-block: 1px solid var(--rule);
}

@media (min-width: 900px) {
  .reserves__strip {
    grid-template-columns: repeat(5, minmax(0, 1fr));
  }
}

.reserves__item {
  display: flex;
  flex-direction: column;
  gap: var(--space-3);
  min-width: 0;
  padding: var(--space-4) 0;
  background: var(--band-bg);
}

@media (min-width: 900px) {
  .reserves__item {
    padding: var(--space-8) var(--space-4) var(--space-8) 0;
  }

  .reserves__item + .reserves__item {
    padding-left: var(--space-8);
  }
}

.reserves__item dt {
  font-size: var(--text-label);
  line-height: var(--lh-label);
  font-weight: var(--weight-label);
  letter-spacing: var(--tracking-label);
  text-transform: uppercase;
  color: var(--meta);
}

.reserves__item--total dt {
  color: var(--band-fg);
}

.reserves__item dd {
  display: flex;
  flex-direction: column;
  gap: var(--space-2);
}

/* Five columns are narrow: the unit sits under the figure instead of breaking mid-word beside it. */
.reserves__item .figure__unit {
  display: block;
  margin-left: 0;
}
```

- [ ] **Step 4: Create `web/src/ui/FigurePanels.tsx` (panels 4 to 7 of 9)**

```tsx
import type { ExitWindowModel } from "../data/types";
import { Cell, Fact, Facts, Figure } from "./Cell";
import { formatDuration, formatUnits, formatUtc } from "./format";
import "./figures.css";

type Model = ExitWindowModel | undefined;

/** Shown in a figure's place until the first read finishes. */
const PENDING = "…";

/** NAV: price, publish time, age, and fresh or stale against the desk's max NAV age. */
export function NavPanel({ model }: { model: Model }) {
  const nav = model?.nav;
  const dollar = model?.identity.data.dollar.code;
  return (
    <Cell panel="nav" name="NAV" source={nav?.source} state={nav?.data.stale === true ? "stale" : undefined}>
      <Figure value={nav === undefined ? PENDING : formatUnits(nav.data.price, 4)} unit={dollar === undefined ? undefined : `${dollar} per share`} />
      {nav === undefined ? null : nav.data.stale ? (
        <p className="status status--warn">{`Stale · ${formatDuration(nav.data.ageSeconds)} old, past the ${formatDuration(nav.data.maxNavAge)} limit`}</p>
      ) : (
        <p className="status status--ok">{`Fresh · ${formatDuration(nav.data.ageSeconds)} old (limit ${formatDuration(nav.data.maxNavAge)})`}</p>
      )}
      {nav === undefined ? null : (
        <Facts>
          <Fact term="Published">{formatUtc(nav.data.timestamp)}</Fact>
        </Facts>
      )}
    </Cell>
  );
}

/** LP share value: total assets ÷ LP supply, "–" when the supply is 0. */
export function ShareValuePanel({ model }: { model: Model }) {
  const share = model?.shareValue;
  const dollar = model?.identity.data.dollar.code;
  let value = PENDING;
  if (share !== undefined) value = share.data.value === undefined ? "–" : formatUnits(share.data.value, 4);
  return (
    <Cell panel="share-value" name="LP share value" source={share?.source}>
      <Figure value={value} unit={dollar === undefined ? undefined : `${dollar} per LP share`} />
      <p className="note">
        {model === undefined ? "Total assets ÷ LP supply." : `Total assets ÷ LP supply (${formatUnits(model.reserves.data.lpSupply, 2)} LP shares).`}
      </p>
    </Cell>
  );
}

/** Exit capacity: floor(cash ÷ (NAV × (1 − fee))) fund shares. */
export function CapacityPanel({ model }: { model: Model }) {
  const capacity = model?.capacity;
  const fund = model?.identity.data.fund.code;
  return (
    <Cell panel="capacity" name="Exit capacity" source={capacity?.source}>
      <Figure value={capacity === undefined ? PENDING : formatUnits(capacity.data.shares, 2)} unit={fund === undefined ? undefined : `${fund} shares`} />
      <p className="note">The most fund shares the desk can buy right now: cash ÷ (NAV × (1 − fee)).</p>
    </Cell>
  );
}

/** Reserves: cash, inventory (shares and value at NAV), receivables, overdue and total assets. */
export function ReservesPanel({ model }: { model: Model }) {
  const reserves = model?.reserves;
  const dollar = model?.identity.data.dollar.code;
  const fund = model?.identity.data.fund.code;
  const amount = (value: bigint | undefined): string => (value === undefined ? PENDING : formatUnits(value, 2));
  return (
    <Cell panel="reserves" name="Reserves" source={reserves?.source}>
      <dl className="reserves__strip">
        <div className="reserves__item">
          <dt>Cash</dt>
          <dd>
            <Figure value={amount(reserves?.data.cash)} unit={dollar} />
          </dd>
        </div>
        <div className="reserves__item">
          <dt>Inventory</dt>
          <dd>
            <Figure value={amount(reserves?.data.inventory)} unit={fund} />
            <p className="note">{`${amount(reserves?.data.inventoryValue)} ${dollar ?? ""} at NAV`}</p>
          </dd>
        </div>
        <div className="reserves__item">
          <dt>Receivables</dt>
          <dd>
            <Figure value={amount(reserves?.data.receivables)} unit={dollar} />
          </dd>
        </div>
        <div className="reserves__item">
          <dt>Overdue</dt>
          <dd>
            <Figure value={amount(reserves?.data.overdue)} unit={dollar} />
          </dd>
        </div>
        <div className="reserves__item reserves__item--total">
          <dt>Total assets</dt>
          <dd>
            <Figure value={amount(reserves?.data.totalAssets)} unit={dollar} />
            <p className="note">cash + receivables + inventory at NAV</p>
          </dd>
        </div>
      </dl>
    </Cell>
  );
}
```

- [ ] **Step 5: Run the gate**

Run: `npm --prefix web run test -- test/ui/figures.test.tsx test/typecheck.test.ts`
Where: Windows, repo root (PowerShell or Git Bash)
Expected: Test Files  2 passed (2)

- [ ] **Step 6: Commit (orchestrator-performed; no agent runs this)**

The orchestrator re-runs the gate, scope-checks the worktree against `Files:`, and commits exactly those paths with this message.
Message: `feat(web-ui): NAV with stale state, LP share value, exit capacity and reserves panels`

### Task 7: Recent exits panel

**Files:**
- Create: `web/src/ui/ExitsPanel.tsx`
- Create: `web/src/ui/exits.css`
- Test: `web/test/ui/exits-panel.test.tsx`

**Depends on:** Task 2, Task 3, frontend-data:2, frontend-data:5
**Effort:** medium
**Provides:** `ExitsPanel({ model }: { model: ExitWindowModel | undefined })`
**Requires:** `formatUnits(base: bigint, places: number): string; shortKey(id: string): string; explorerUrl(kind: ExplorerKind, id: string): string; addressUrl(id: string): string; formatUtc(at: string | number): string; formatTime(at: Date): string; formatDuration(seconds: number): string; formatBps(bps: number): string; REASON_TEXT: Record<FallbackReason, string>; sourceLine(source: PanelSource): string; sourceTag(source: PanelSource | undefined): "Loading" | "Live" | "Snapshot"`, `Band({ tone, label, children }); Cell({ panel, name, source, state, className, children }); Figure({ value, unit }); Facts({ children }); Fact({ term, children }); ExternalLink({ href, children }); PillButton({ onClick, disabled, children }); type Tone`, `parseSnapshot(raw: unknown): Snapshot; bundledSnapshot(): Snapshot | undefined`, `composeModel(snapshot: Snapshot, live: LiveInputs): ExitWindowModel; snapshotModel(snapshot: Snapshot, reason: FallbackReason): ExitWindowModel`

Visual source: docs/design/frontend-reference.md. Build to it exactly; do not restyle.

Upstream interfaces this task uses (provided by the tasks it depends on), plus `ExitRow` from `web/src/data/types.ts`:

```text
formatUnits(base: bigint, places: number): string; shortKey(id: string): string; explorerUrl(kind: ExplorerKind, id: string): string; addressUrl(id: string): string; formatUtc(at: string | number): string; formatTime(at: Date): string; formatDuration(seconds: number): string; formatBps(bps: number): string; REASON_TEXT: Record<FallbackReason, string>; sourceLine(source: PanelSource): string; sourceTag(source: PanelSource | undefined): "Loading" | "Live" | "Snapshot"
Band({ tone, label, children }); Cell({ panel, name, source, state, className, children }); Figure({ value, unit }); Facts({ children }); Fact({ term, children }); ExternalLink({ href, children }); PillButton({ onClick, disabled, children }); type Tone
parseSnapshot(raw: unknown): Snapshot; bundledSnapshot(): Snapshot | undefined
composeModel(snapshot: Snapshot, live: LiveInputs): ExitWindowModel; snapshotModel(snapshot: Snapshot, reason: FallbackReason): ExitWindowModel
export interface ExitRow { seller: string; shares: bigint; payout: bigint; nav: bigint; txHash: string; ledger: number; closedAt: string; source: RowSource; }
```

- [ ] **Step 1: Create `web/test/ui/exits-panel.test.tsx`**

```tsx
// @vitest-environment jsdom
import { cleanup, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { parseSnapshot } from "../../src/data/snapshot";
import type { ExitRow } from "../../src/data/types";
import { composeModel, snapshotModel } from "../../src/data/view-model";
import { ExitsPanel } from "../../src/ui/ExitsPanel";
import fixture from "../fixtures/reference-run.json";

afterEach(cleanup);

const snapshot = parseSnapshot(fixture);
const liveDesk = { params: snapshot.params, books: snapshot.finalState.desk, nav: snapshot.finalState.nav, deskAuthorized: true };

describe("ExitsPanel", () => {
  it("lists exits newest first with explorer links for seller and transaction", () => {
    render(<ExitsPanel model={snapshotModel(snapshot, "rpc-unreachable")} />);
    const panel = screen.getByRole("article", { name: "Recent exits" });
    expect(panel.getAttribute("data-source")).toBe("snapshot");
    const rows = within(panel).getAllByRole("row");
    expect(rows).toHaveLength(3);
    const newest = rows[1]!;
    expect(within(newest).getByText("2026-12-27 09:52 UTC")).toBeTruthy();
    const seller = fixture.exits[1]!.seller;
    expect(within(newest).getByRole("link", { name: `${seller.slice(0, 4)}…${seller.slice(-4)}` }).getAttribute("href")).toBe(
      `https://stellar.expert/explorer/testnet/account/${seller}`,
    );
    expect(within(newest).getByText("2,000.00")).toBeTruthy();
    expect(within(newest).getByText("1,998.00")).toBeTruthy();
    expect(within(newest).getByText("1.0000")).toBeTruthy();
    expect(within(newest).getByRole("link", { name: "2222…2222" }).getAttribute("href")).toBe(
      `https://stellar.expert/explorer/testnet/tx/${"2".repeat(64)}`,
    );
    expect(within(newest).getByText("Snapshot")).toBeTruthy();
  });

  it("labels each row's source when old exits come from the snapshot", () => {
    const liveRow: ExitRow = {
      seller: fixture.exits[0]!.seller,
      shares: 50_000_000n,
      payout: 49_950_000n,
      nav: 10_000_000n,
      txHash: "3".repeat(64),
      ledger: 1_500,
      closedAt: "2026-12-28T10:00:00Z",
      source: "live",
    };
    render(<ExitsPanel model={composeModel(snapshot, { ledger: 2_000, now: 1_798_365_060, desk: liveDesk, exits: { rows: [liveRow], expired: true } })} />);
    const rows = screen.getAllByRole("row").slice(1);
    expect(rows.map((row) => row.getAttribute("data-source"))).toEqual(["live", "snapshot", "snapshot"]);
    expect(within(rows[0]!).getByText("Live")).toBeTruthy();
  });

  it("says No exits recorded when there are none, and waits before the first read", () => {
    render(<ExitsPanel model={composeModel(snapshot, { ledger: 2_000, now: 1_798_365_060, desk: liveDesk, exits: { rows: [], expired: false } })} />);
    expect(screen.getByText("No exits recorded")).toBeTruthy();
    expect(screen.getByRole("article", { name: "Recent exits" }).getAttribute("data-source")).toBe("live");
    cleanup();
    render(<ExitsPanel model={undefined} />);
    expect(screen.getByRole("article", { name: "Recent exits" }).getAttribute("data-source")).toBe("loading");
    expect(screen.queryByRole("table")).toBeNull();
  });
});
```

- [ ] **Step 2: Run it and watch it fail**

Run: `npm --prefix web run test -- test/ui/exits-panel.test.tsx`
Where: Windows, repo root (PowerShell or Git Bash)
Expected: FAIL: vitest cannot load `src/ui/ExitsPanel.tsx`, which the next steps create

- [ ] **Step 3: Create `web/src/ui/exits.css` (reference: black ticker rows with `#373737` hairlines; below 900 px each row stacks, so the body never scrolls sideways)**

```css
/* Visual source: docs/design/frontend-reference.md. Black ticker rows as a ruled table. */
.exits__title {
  font-size: var(--text-title);
  line-height: var(--lh-title);
}

.exits__empty {
  font-size: var(--text-figure);
  line-height: var(--lh-figure);
  color: var(--meta);
}

.exits__table {
  width: 100%;
  border-collapse: collapse;
  font-size: var(--text-small);
  line-height: var(--lh-small);
  font-variant-numeric: tabular-nums;
}

.exits__table th {
  padding: var(--space-3) var(--space-4) var(--space-3) 0;
  border-bottom: 1px solid var(--rule);
  text-align: left;
  font-size: var(--text-label);
  line-height: var(--lh-label);
  font-weight: var(--weight-label);
  letter-spacing: var(--tracking-label);
  text-transform: uppercase;
  color: var(--meta);
}

.exits__table td {
  padding: 20px var(--space-4) 20px 0;
  border-bottom: 1px solid var(--rule);
  vertical-align: baseline;
}

.exits__table .num {
  text-align: right;
}

.exits__table .mono {
  font-family: var(--font-mono);
  color: var(--meta);
  white-space: nowrap;
}

.exits__source {
  font-size: var(--text-label);
  font-weight: var(--weight-label);
  letter-spacing: var(--tracking-label);
  text-transform: uppercase;
  color: var(--tag);
}

@media (max-width: 899px) {
  .exits__table thead {
    position: absolute;
    width: 1px;
    height: 1px;
    overflow: hidden;
    clip: rect(0 0 0 0);
  }

  .exits__table,
  .exits__table tbody,
  .exits__table td {
    display: block;
    width: 100%;
  }

  .exits__table tr {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: var(--space-3) var(--space-4);
    padding: var(--space-4) 0;
    border-bottom: 1px solid var(--rule);
  }

  .exits__table td {
    padding: 0;
    border: 0;
    min-width: 0;
    overflow-wrap: anywhere;
  }

  .exits__table .num {
    text-align: left;
  }

  .exits__table .mono {
    white-space: normal;
  }

  .exits__table td::before {
    content: attr(data-label);
    display: block;
    font-family: var(--font-sans);
    font-size: var(--text-label);
    line-height: var(--lh-label);
    font-weight: var(--weight-label);
    letter-spacing: var(--tracking-label);
    text-transform: uppercase;
    color: var(--meta);
  }
}
```

- [ ] **Step 4: Create `web/src/ui/ExitsPanel.tsx` (panel 8 of 9)**

```tsx
import type { ExitWindowModel } from "../data/types";
import { Cell, ExternalLink } from "./Cell";
import { addressUrl, explorerUrl, formatUnits, formatUtc, shortKey } from "./format";
import "./exits.css";

/** Recent exits: the last 20 `exit` events, newest first, each row labelled live or snapshot. */
export function ExitsPanel({ model }: { model: ExitWindowModel | undefined }) {
  const exits = model?.exits;
  const fund = model?.identity.data.fund.code ?? "shares";
  const dollar = model?.identity.data.dollar.code ?? "dollars";
  let body;
  if (exits === undefined) {
    body = <p className="note">Reading exit events…</p>;
  } else if (exits.data.rows.length === 0) {
    body = <p className="exits__empty">No exits recorded</p>;
  } else {
    body = (
      <table className="exits__table">
        <thead>
          <tr>
            <th scope="col">Time</th>
            <th scope="col">Seller</th>
            <th scope="col" className="num">{`Shares (${fund})`}</th>
            <th scope="col" className="num">{`Payout (${dollar})`}</th>
            <th scope="col" className="num">NAV</th>
            <th scope="col">Transaction</th>
            <th scope="col">Source</th>
          </tr>
        </thead>
        <tbody>
          {exits.data.rows.map((row) => (
            <tr key={row.txHash} data-source={row.source}>
              <td data-label="Time" className="mono">
                {formatUtc(row.closedAt)}
              </td>
              <td data-label="Seller">
                <ExternalLink href={addressUrl(row.seller)}>{shortKey(row.seller)}</ExternalLink>
              </td>
              <td data-label="Shares" className="num">
                {formatUnits(row.shares, 2)}
              </td>
              <td data-label="Payout" className="num">
                {formatUnits(row.payout, 2)}
              </td>
              <td data-label="NAV" className="num">
                {formatUnits(row.nav, 4)}
              </td>
              <td data-label="Transaction">
                <ExternalLink href={explorerUrl("tx", row.txHash)}>{shortKey(row.txHash)}</ExternalLink>
              </td>
              <td data-label="Source" className="exits__source">
                {row.source === "live" ? "Live" : "Snapshot"}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    );
  }
  return (
    <Cell panel="exits" name="Recent exits" source={exits?.source}>
      <p className="exits__title">Last 20 exits, newest first</p>
      {body}
    </Cell>
  );
}
```

- [ ] **Step 5: Run the gate**

Run: `npm --prefix web run test -- test/ui/exits-panel.test.tsx test/typecheck.test.ts`
Where: Windows, repo root (PowerShell or Git Bash)
Expected: Test Files  2 passed (2)

- [ ] **Step 6: Commit (orchestrator-performed; no agent runs this)**

The orchestrator re-runs the gate, scope-checks the worktree against `Files:`, and commits exactly those paths with this message.
Message: `feat(web-ui): recent exits as ruled rows with per-row source labels`

### Task 8: Mocks disclosure and the assembled exit window

**Files:**
- Create: `web/src/ui/Disclosure.tsx`
- Create: `web/src/ui/disclosure.css`
- Modify: `web/src/App.tsx`
- Modify: `web/test/scaffold.test.tsx`
- Test: `web/test/ui/app.test.tsx`

**Depends on:** Task 3, Task 4, Task 5, Task 6, Task 7, frontend-data:2, frontend-data:5, frontend-data:6
**Effort:** medium
**Provides:** `App({ load }: { load?: () => Promise<ExitWindowModel> }); Disclosure(); MOCKS_DISCLOSURE`
**Requires:** `Band({ tone, label, children }); Cell({ panel, name, source, state, className, children }); Figure({ value, unit }); Facts({ children }); Fact({ term, children }); ExternalLink({ href, children }); PillButton({ onClick, disabled, children }); type Tone`, `Masthead({ onRefresh, refreshing }); SourceBanner({ state }: { state: ExitWindowState })`, `IdentityPanel({ model }); AuthorizationPanel({ model })`, `NavPanel({ model }); ShareValuePanel({ model }); CapacityPanel({ model }); ReservesPanel({ model })`, `ExitsPanel({ model }: { model: ExitWindowModel | undefined })`, `parseSnapshot(raw: unknown): Snapshot; bundledSnapshot(): Snapshot | undefined`, `composeModel(snapshot: Snapshot, live: LiveInputs): ExitWindowModel; snapshotModel(snapshot: Snapshot, reason: FallbackReason): ExitWindowModel`, `loadExitWindow(deps: LoadDeps): Promise<ExitWindowModel>; liveLoader(snapshot: Snapshot): () => Promise<ExitWindowModel>; useExitWindow(load, intervalMs?): ExitWindowState`

Visual source: docs/design/frontend-reference.md. Build to it exactly; do not restyle.

Upstream interfaces this task uses (provided by the tasks it depends on):

```text
Band({ tone, label, children }); Cell({ panel, name, source, state, className, children }); Figure({ value, unit }); Facts({ children }); Fact({ term, children }); ExternalLink({ href, children }); PillButton({ onClick, disabled, children }); type Tone
Masthead({ onRefresh, refreshing }); SourceBanner({ state }: { state: ExitWindowState })
IdentityPanel({ model }); AuthorizationPanel({ model })
NavPanel({ model }); ShareValuePanel({ model }); CapacityPanel({ model }); ReservesPanel({ model })
ExitsPanel({ model }: { model: ExitWindowModel | undefined })
parseSnapshot(raw: unknown): Snapshot; bundledSnapshot(): Snapshot | undefined
composeModel(snapshot: Snapshot, live: LiveInputs): ExitWindowModel; snapshotModel(snapshot: Snapshot, reason: FallbackReason): ExitWindowModel
loadExitWindow(deps: LoadDeps): Promise<ExitWindowModel>; liveLoader(snapshot: Snapshot): () => Promise<ExitWindowModel>; useExitWindow(load, intervalMs?): ExitWindowState
```

- [ ] **Step 1: Create `web/test/ui/app.test.tsx`**

```tsx
// @vitest-environment jsdom
import { cleanup, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { App } from "../../src/App";
import { parseSnapshot } from "../../src/data/snapshot";
import { snapshotModel } from "../../src/data/view-model";
import fixture from "../fixtures/reference-run.json";

afterEach(cleanup);

const model = snapshotModel(parseSnapshot(fixture), "contract-missing");
const PANELS = ["source", "identity", "authorization", "nav", "share-value", "capacity", "reserves", "exits", "disclosure"];
const panels = () => [...document.querySelectorAll("[data-panel]")].map((el) => [el.getAttribute("data-panel"), el.getAttribute("data-source")]);

describe("App", () => {
  it("renders all nine panels tagged Loading, never live, before the first read", () => {
    render(<App load={() => new Promise(() => undefined)} />);
    expect(panels()).toEqual(PANELS.map((id) => [id, id === "disclosure" ? "static" : "loading"]));
  });

  it("labels every panel once the model arrives", async () => {
    render(<App load={async () => model} />);
    await waitFor(() => expect(document.querySelector('[data-panel="source"]')?.getAttribute("data-source")).toBe("snapshot"));
    expect(panels()).toEqual(PANELS.map((id) => [id, id === "disclosure" ? "static" : "snapshot"]));
    expect(screen.getByText("contract-missing")).toBeTruthy();
    expect(screen.getByText("Every fund, issuer and dollar here is a labelled testnet mock. Not audited.")).toBeTruthy();
  });
});
```

- [ ] **Step 2: Replace `web/test/scaffold.test.tsx` (the placeholder's wording gives way to the spec's disclosure, and the test now injects its loader so it never calls the network)**

```tsx
// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { App } from "../src/App";
import { parseSnapshot } from "../src/data/snapshot";
import { snapshotModel } from "../src/data/view-model";
import fixture from "./fixtures/reference-run.json";

afterEach(cleanup);

const model = snapshotModel(parseSnapshot(fixture), "rpc-unreachable");

describe("web scaffold", () => {
  it("renders the exit window with the mocks disclosure", async () => {
    render(<App load={async () => model} />);
    expect(screen.getByRole("heading", { level: 1 }).textContent).toBe("Afterhours exit window");
    expect(screen.getByText(/labelled testnet mock/)).toBeTruthy();
    expect(await screen.findByText("Snapshot", { selector: ".banner__value" })).toBeTruthy();
  });
});
```

- [ ] **Step 3: Run them and watch them fail**

Run: `npm --prefix web run test -- test/ui/app.test.tsx test/scaffold.test.tsx`
Where: Windows, repo root (PowerShell or Git Bash)
Expected: FAIL: the placeholder `App` renders no `[data-panel]` and no "labelled testnet mock" text

- [ ] **Step 4: Create `web/src/ui/disclosure.css` (signature detail 5: charcoal footer with the ghost wordmark)**

```css
/* Visual source: docs/design/frontend-reference.md. Charcoal footer, legal small print, ghost wordmark. */
.disclosure {
  position: relative;
  min-height: 420px;
  overflow: hidden;
}

.disclosure .cell {
  position: relative;
  z-index: 1;
  background: transparent;
}

.disclosure__text {
  max-width: 720px;
  font-size: 24px;
  line-height: 32px;
}

.disclosure__legal {
  max-width: 720px;
  font-size: var(--text-label);
  line-height: var(--lh-label);
  color: var(--color-legal-on-dark);
}

.disclosure__ghost {
  position: absolute;
  bottom: -0.14em;
  left: var(--space-cell-x);
  font-size: clamp(120px, 22vw, 320px);
  line-height: 1;
  font-weight: var(--weight-label);
  letter-spacing: -0.04em;
  color: var(--color-ghost);
  white-space: nowrap;
  pointer-events: none;
  user-select: none;
}

@media (max-width: 899px) {
  .disclosure {
    min-height: 360px;
  }
}
```

- [ ] **Step 5: Create `web/src/ui/Disclosure.tsx` (panel 9 of 9)**

```tsx
import { Cell } from "./Cell";
import "./disclosure.css";

/** The spec's mocks disclosure, verbatim (spec section 8). */
export const MOCKS_DISCLOSURE = "Every fund, issuer and dollar here is a labelled testnet mock. Not audited.";

/** The charcoal footer: the static mocks disclosure over the ghost wordmark. */
export function Disclosure() {
  return (
    <footer className="disclosure band band--ink">
      <Cell panel="disclosure" name="Mocks disclosure" source="static">
        <p className="disclosure__text">{MOCKS_DISCLOSURE}</p>
        <p className="disclosure__legal">
          Read-only: this page holds no wallet and sends no transactions. Each panel says whether it shows live testnet data or the recorded
          reference run.
        </p>
      </Cell>
      <p className="disclosure__ghost" aria-hidden="true">
        Afterhours
      </p>
    </footer>
  );
}
```

- [ ] **Step 6: Replace `web/src/App.tsx` (the page in the reference's band order: black masthead and Source banner, white desk split, paper figures, black exits, charcoal disclosure)**

```tsx
import { useMemo } from "react";
import { liveLoader } from "./data/load";
import { bundledSnapshot } from "./data/snapshot";
import type { ExitWindowModel } from "./data/types";
import { useExitWindow } from "./hooks/useExitWindow";
import { Band, Cell } from "./ui/Cell";
import { AuthorizationPanel, IdentityPanel } from "./ui/DeskPanels";
import { Disclosure } from "./ui/Disclosure";
import { ExitsPanel } from "./ui/ExitsPanel";
import { CapacityPanel, NavPanel, ReservesPanel, ShareValuePanel } from "./ui/FigurePanels";
import { Masthead } from "./ui/Masthead";
import { SourceBanner } from "./ui/SourceBanner";

type Load = () => Promise<ExitWindowModel>;

function defaultLoad(): Load | undefined {
  const snapshot = bundledSnapshot();
  return snapshot === undefined ? undefined : liveLoader(snapshot);
}

/** The exit window. `load` defaults to live testnet reads with the bundled reference run as the fallback. */
export function App({ load }: { load?: Load }) {
  const loader = useMemo(() => load ?? defaultLoad(), [load]);
  return loader === undefined ? <NoReferenceRun /> : <ExitWindow load={loader} />;
}

function ExitWindow({ load }: { load: Load }) {
  const state = useExitWindow(load);
  const { model } = state;
  return (
    <>
      <Masthead onRefresh={state.refresh} refreshing={state.loading} />
      <main>
        <Band tone="black" label="Status">
          <SourceBanner state={state} />
        </Band>
        <Band tone="white" label="Desk">
          <div className="grid grid--2">
            <IdentityPanel model={model} />
            <AuthorizationPanel model={model} />
          </div>
        </Band>
        <Band tone="paper" label="Figures">
          <div className="grid grid--3">
            <NavPanel model={model} />
            <ShareValuePanel model={model} />
            <CapacityPanel model={model} />
          </div>
          <div className="grid">
            <ReservesPanel model={model} />
          </div>
        </Band>
        <Band tone="black" label="Exits">
          <div className="grid">
            <ExitsPanel model={model} />
          </div>
        </Band>
      </main>
      <Disclosure />
    </>
  );
}

/** Before the first recorded reference run there is nothing to fall back on, so the page says so instead of going blank. */
function NoReferenceRun() {
  return (
    <>
      <Masthead />
      <main>
        <Band tone="white" label="Status">
          <div className="grid">
            <Cell panel="source" name="Source" source="static">
              <p className="figure">No reference run is bundled yet.</p>
              <p className="note">
                Record one with <code>npm run demo -- --record</code>, then rebuild this page.
              </p>
            </Cell>
          </div>
        </Band>
      </main>
      <Disclosure />
    </>
  );
}
```

- [ ] **Step 7: Run the gate (the whole web suite: the data layer must still pass beside the UI)**

Run: `npm --prefix web run test`
Where: Windows, repo root (PowerShell or Git Bash)
Expected: Test Files  16 passed (16)

- [ ] **Step 8: Commit (orchestrator-performed; no agent runs this)**

The orchestrator re-runs the gate, scope-checks the worktree against `Files:`, and commits exactly those paths with this message.
Message: `feat(web-ui): assemble the exit window with the mocks disclosure footer`

### Task 9: Visual check: screenshots at 1440 px and 390 px

**Files:**
- Modify: `web/package.json`
- Modify: `web/package-lock.json`
- Create: `web/scripts/visual-check.mjs`
- Create: `docs/design/build/exit-window-desktop.png`
- Create: `docs/design/build/exit-window-mobile.png`

**Depends on:** Task 8, demo:9
**Effort:** medium
**Provides:** `npm --prefix web run visual (docs/design/build/exit-window-desktop.png, docs/design/build/exit-window-mobile.png)`
**Requires:** `App({ load }: { load?: () => Promise<ExitWindowModel> }); Disclosure(); MOCKS_DISCLOSURE`, `deployments/testnet.json and docs/evidence/demo-run-testnet.md (must-have reference run, tag reference-musthave)`

Visual source: docs/design/frontend-reference.md. Build to it exactly; do not restyle.

Upstream interfaces this task uses (provided by the tasks it depends on):

```text
App({ load }: { load?: () => Promise<ExitWindowModel> }); Disclosure(); MOCKS_DISCLOSURE
deployments/testnet.json and docs/evidence/demo-run-testnet.md (must-have reference run, tag reference-musthave)
```

- [ ] **Step 1: Add Playwright 1.66.0 as an exact dev dependency (the Chromium build it drives is already installed: tollgate row 19)**

Run: `npm --prefix web install --save-dev --save-exact playwright@1.66.0`
Where: Windows, repo root (PowerShell or Git Bash)
Expected: `added <n> packages` with no `npm ERR!` line. If a later step reports a missing browser, run `npx --prefix web playwright install chromium` once.

- [ ] **Step 2: Add the `visual` script to `web/package.json`**

Run: `npm --prefix web pkg set "scripts.visual=node scripts/visual-check.mjs"`
Where: Windows, repo root (PowerShell or Git Bash)
Expected: no output; `web/package.json` now has `"visual": "node scripts/visual-check.mjs"` under `scripts`

- [ ] **Step 3: Create `web/scripts/visual-check.mjs` (serves the built page, waits for the first load to end, checks all nine panels are present and labelled with no horizontal scroll, and screenshots both widths)**

```js
// Visual check for the frontend-ui plan. Serves web/dist with `vite preview`, waits for the first load to end,
// fails on a missing or unlabelled panel or on horizontal scrolling, and writes full-page screenshots at
// 1440 px and 390 px to docs/design/build/. Compare them with docs/design/ref/superstate-*.png.
import { mkdirSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright";
import { preview } from "vite";

const web = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const out = resolve(web, "..", "docs", "design", "build");
const PANELS = ["source", "identity", "authorization", "nav", "share-value", "capacity", "reserves", "exits", "disclosure"];
const LABELS = ["live", "partial", "snapshot", "static"];
const VIEWPORTS = [
  ["desktop", 1440, 900],
  ["mobile", 390, 844],
];

mkdirSync(out, { recursive: true });
const server = await preview({ root: web, logLevel: "silent", preview: { host: "127.0.0.1", port: 4317, strictPort: true } });
const failures = [];
const browser = await chromium.launch();
try {
  const url = server.resolvedUrls?.local[0];
  if (url === undefined) throw new Error("vite preview reported no local URL");
  for (const [name, width, height] of VIEWPORTS) {
    const page = await browser.newPage({ viewport: { width, height } });
    await page.goto(url, { waitUntil: "load" });
    // The first load ends live, partial or on the snapshot; each RPC step times out after 8 s.
    await page.waitForSelector('[data-panel="source"]:not([data-source="loading"])', { timeout: 45_000 });
    await page.evaluate(async () => {
      await document.fonts.ready;
    });
    const report = await page.evaluate(() => ({
      panels: [...document.querySelectorAll("[data-panel]")].map((el) => [el.getAttribute("data-panel"), el.getAttribute("data-source")]),
      overflow: document.documentElement.scrollWidth - window.innerWidth,
    }));
    const ids = report.panels.map(([id]) => id).join(",");
    if (ids !== PANELS.join(",")) failures.push(`${name}: panels are ${ids}`);
    for (const [id, label] of report.panels) if (!LABELS.includes(label ?? "")) failures.push(`${name}: ${id} is labelled ${label}`);
    if (report.overflow > 0) failures.push(`${name}: the page scrolls ${report.overflow}px sideways`);
    await page.screenshot({ path: join(out, `exit-window-${name}.png`), fullPage: true });
    await page.close();
  }
} finally {
  await browser.close();
  await server.close();
}
if (failures.length > 0) {
  console.error(`VISUAL CHECK FAIL\n${failures.join("\n")}`);
  process.exit(1);
}
console.log(`VISUAL CHECK PASS: ${VIEWPORTS.length} screenshots, ${PANELS.length} panels, no horizontal overflow`);
```

- [ ] **Step 4: Run the gate (it builds with the default base path, then runs the check)**

Run: `Remove-Item Env:AFTERHOURS_WEB_BASE -ErrorAction SilentlyContinue; npm --prefix web run build; if ($?) { npm --prefix web run visual }`
Where: Windows, repo root, PowerShell
Expected: VISUAL CHECK PASS: 2 screenshots, 9 panels, no horizontal overflow

- [ ] **Step 5: Look at both screenshots beside the reference (the executor reads them; nothing is restyled here)**

Open `docs/design/build/exit-window-desktop.png` and `docs/design/build/exit-window-mobile.png` next to `docs/design/ref/superstate-desktop.png`. Check the band order (black, white, paper, black, charcoal), the hairlines, the corner labels and the ghost wordmark against `docs/design/frontend-reference.md`. If any of them deviates from the reference, report `RESULT: BLOCKED` with the deviation and the task that owns it; do not restyle in this task.

- [ ] **Step 6: Commit (orchestrator-performed; no agent runs this)**

The orchestrator re-runs the gate, scope-checks the worktree against `Files:`, and commits exactly those paths with this message.
Message: `test(web-ui): visual check with screenshots at 1440 and 390 px`
