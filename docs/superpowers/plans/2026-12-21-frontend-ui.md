# Frontend UI Implementation Plan

**Goal:** The visual layer of the site: design tokens, original imagery, the shared page blocks, the landing at `/` built from `landing/content.ts`, and the read-only exit window at `/app/` with its ten labelled panels (spec section 8), checked by screenshot at 1440 px and 390 px.
**Architecture:** Plain React components, each with its own CSS file that reads the tokens in `web/src/styles/tokens.css`: the exit window's panels in `web/src/ui/` over the `frontend-data` view model, the original SVG imagery in `web/src/art/`, the blocks both routes share in `web/src/site/`, and the landing's sections in `web/src/landing/sections/` over `LandingContent` (`frontend-landing:4`). The look is Superstate's product landing followed by its app: alternating full-bleed bands of hairline-ruled cells with large rendered-object imagery, recorded in `docs/design/frontend-reference.md`. No CSS framework.
**Tech Stack:** Node >=22.22.2, Vite 8.4.5, React 19.3.1, TypeScript 5.9.3, vitest 4.1.12 (React tests opt into jsdom per file), @testing-library/react 16.3.3, @fontsource-variable/inter 5.3.2, @fontsource/roboto-mono 5.3.1, playwright 1.66.0 (visual check only).
**Source spec:** docs/superpowers/specs/2026-12-21-afterhours-design.md

**Visual source:** `docs/design/frontend-reference.md` and `docs/design/ref/superstate-*.png` (the landing band by band: `docs/design/ref/superstate-landing-*.png`). Every task builds to it exactly; no task restyles.

**Amended 2026-12-22 (Step 1.5 re-run, frontend-taste seat `claude-opus-5-5`, effort `high`).** The user rejected the built exit window against Superstate and, overriding the history rule, kept Superstate as the single reference for this build (recorded in `docs/design/frontend-reference.md`). Tasks 1 to 9 are done and stay done; the re-skin and the landing UI land as new Tasks 10 to 18 (spec section 8.5): Task 10 re-measured tokens, Tasks 11 and 12 the original imagery (plates, ring, bell, ruled rolls, the three-call diagram), Task 13 the shared blocks, Tasks 14 and 15 the landing, Tasks 16 and 17 the exit window's re-skin and its Reference run panel, Task 18 the visual check of `/` and `/app/`. They run after `frontend-data:7` and `frontend-landing:1` to `:4`. `frontend-ui:2`'s exported signatures do not change. Before this amendment was committed, Tasks 10 to 18 were replayed from their text on a scratch worktree holding `frontend-data:7` and `frontend-landing:1` to `:4` (themselves replayed from their plans): every failing step failed, every gate passed, and every worktree held only declared files.
**Amended 2026-12-22 (Step 1.5 second re-run, the run panel; frontend-taste seat `claude-opus-5-5`, effort `high`).** Spec section 8.6 adds "Run the story" (W2, the `frontend-run` plan) and lists the Step 1.5 tasks it needs, in two groups. Tasks 1 to 18 are done and stay done; the follow-ups land as new Tasks 19 to 23, still to `docs/design/frontend-reference.md` (mapping A8 added). Group 1, kept if W2 is cut (none of them depends on group 2): Task 19 (`frontend-ui:17`'s Reference run panel: the first-to-last ledger range, "Before the story" unnumbered, chapters 1 to 9, two-decimal LP figures), Task 20 (`frontend-ui:15`'s LP profit tile shows its exact amounts) and Task 21 (the visual check re-run on `/` and `/app/`). Group 2, removed with W2: Task 22 (the run panel at `/app/#run` on `useStoryRun`, in its four run states, with the edits `web/test/run/copy.test.tsx` ties to it: the masthead lede `APP_LEDE` (`frontend-ui:4`, `:16`), the footer's `PAGE_NOTE` (`frontend-ui:8`), and the landing hero's and closing's run actions (`frontend-ui:14`, `:15`)) and Task 23 (the visual check of `/`, `/app/` and the run panel's five states). Before this amendment was committed, Tasks 19 to 23 were replayed from their text on a scratch worktree holding `frontend-run:1` to `:12` (themselves replayed from their plan): every failing step failed, every gate passed, and every worktree held only declared files.
**Amended 2026-12-22 (architect, user-directed; seat `claude-opus-5-5`, effort `xhigh`).** Two user decisions for the landing. (1) The hero drops the mocks line; the footer, the proof and the honest scope keep the mock labelling (`frontend-landing:5`, kept if W2 is cut). Task 22, still pending, now depends on `frontend-landing:5`, and its replacements of `Top.tsx`, `top.test.tsx` and `landing.test.tsx` render and expect the hero without the line. (2) The landing's hero band fills the first screen, with the ring above the centred headline: new Task 24, recorded as a user override in `docs/design/frontend-reference.md`. Task 24 depends on Task 22, and Task 23 now depends on Task 24, so the final screenshots show the final hero. If W2 is cut, Task 24 stays and drops its Task 22 edge. Before this amendment was committed, `frontend-run:12`, `frontend-landing:5`, Task 22, Task 24 and Task 23 were replayed in that order on a scratch worktree of `main`, and `frontend-landing:5` then Task 24 on a second one without the run tasks: every failing step failed, every gate passed, and every worktree held only declared files.
**Review mode:** checkpoint tasks: none. Every task in this plan is autonomous.
**Human-gated tasks (`human_gate: true` in the manifest):** none. Task 9 depends on the `demo:9` human gate because it screenshots the page with the recorded reference run bundled; Task 18 also on `optionals:7`, whose Circle run the landing shows.
**Where gates run:** Windows, repo root. `npm --prefix web run test` gates run in PowerShell or Git Bash; the gates of Tasks 9, 18, 21 and 23 are PowerShell.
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

### Task 10: Re-skin: tokens re-measured on the reference, and both entries checked

**Files:**
- Modify: `web/src/styles/tokens.css`
- Test: `web/test/ui/tokens.test.ts`

**Depends on:** Task 1, frontend-landing:1
**Effort:** low
**Model tier:** fast
**Provides:** `web/src/styles/tokens.css re-measured: --color-quiet, --color-body-on-dark, --color-bronze-on-dark (#c2aa84), --text-step, --lh-step, --text-lede, --lh-lede, --space-split, --hero-h, --art-h`
**Requires:** `web/src/styles/tokens.css (--color-*, --rule-*, --font-*, --text-*, --lh-*, --space-*, --radius-*, --motion); web/src/styles/base.css (.visually-hidden)`, `routeHref(route: Route, base?: string): string; type Route = "landing" | "app"; mount(page: ReactNode): void; static pages web/index.html (/) and web/app/index.html (/app/); Landing() placeholder`

Visual source: docs/design/frontend-reference.md. Build to it exactly; do not restyle.

Upstream interfaces this task uses (provided by the tasks it depends on):

```text
web/src/styles/tokens.css (--color-*, --rule-*, --font-*, --text-*, --lh-*, --space-*, --radius-*, --motion); web/src/styles/base.css (.visually-hidden)
routeHref(route: Route, base?: string): string; type Route = "landing" | "app"; mount(page: ReactNode): void; static pages web/index.html (/) and web/app/index.html (/app/); Landing() placeholder
```

Spec section 8.5 (`frontend-ui:1` re-skin). The values were re-measured on superstate.com on 2026-12-22 (`docs/design/frontend-reference.md`, section Measured values): the bronze on dark bands is `#c2aa84` (the reference's numbers and dark-band labels), body text on dark bands is `#d7d7d7`, the quiet paragraph on white is `#767676`, and the split cells, numbered tiles, lede and hero have their own sizes. Every existing token keeps its name and value except `--color-bronze-on-dark`. Since `frontend-landing:1` both entries (`web/src/main.tsx` for `/`, `web/src/app-main.tsx` for `/app/`) load the fonts and stylesheets; the test now checks both, and that the four imports come first.

- [ ] **Step 1: Replace `web/test/ui/tokens.test.ts` (checks the re-measured roles and both entries)**

```ts
// Files are read through Vite's `?raw` imports (typed by vite/client), so this test needs no Node type declarations.
import { describe, expect, it } from "vitest";
import pkg from "../../package.json";
import appMain from "../../src/app-main.tsx?raw";
import main from "../../src/main.tsx?raw";
import base from "../../src/styles/base.css?raw";
import tokens from "../../src/styles/tokens.css?raw";

/** Colour roles recorded in docs/design/frontend-reference.md (re-measured 2026-12-22). */
const COLORS: Array<[string, string]> = [
  ["--color-black", "#000000"],
  ["--color-white", "#ffffff"],
  ["--color-paper", "#f3f1ee"],
  ["--color-footer", "#1f1f1f"],
  ["--color-ghost", "#161616"],
  ["--color-ink", "#1f1f1f"],
  ["--color-muted", "#4f4f4f"],
  ["--color-quiet", "#767676"],
  ["--color-bronze", "#6d5e46"],
  ["--color-on-dark", "#ffffff"],
  ["--color-body-on-dark", "#d7d7d7"],
  ["--color-muted-on-dark", "#a3a3a3"],
  ["--color-bronze-on-dark", "#c2aa84"],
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

  it("carry the measured type scale, spacing, radii and motion", () => {
    for (const line of [
      "--text-display: 60px;",
      "--lh-display: 60px;",
      "--text-title: 40px;",
      "--lh-title: 48px;",
      "--text-figure: 30px;",
      "--lh-figure: 36px;",
      "--text-step: 24px;",
      "--text-lede: 18px;",
      "--lh-lede: 26px;",
      "--text-label: 12px;",
      "--tracking-label: 1.4px;",
      "--space-split: 80px;",
      "--space-cell-x: 64px;",
      "--hero-h: 700px;",
      "--art-h: 475px;",
      "--radius-cell: 0;",
      "--radius-pill: 9999px;",
      "--motion: 0.15s cubic-bezier(0.4, 0, 0.2, 1);",
      '--font-sans: "Inter Variable"',
      '--font-mono: "Roboto Mono"',
    ]) {
      expect(tokens).toContain(line);
    }
    expect(tokens).toContain("@media (max-width: 899px)");
    expect(tokens).toContain("--space-split: 40px;");
  });

  it("self-hosts the fonts at exact versions and loads them first in both entries", () => {
    const dependencies: Record<string, string> = pkg.dependencies;
    expect(dependencies["@fontsource-variable/inter"]).toBe("5.3.2");
    expect(dependencies["@fontsource/roboto-mono"]).toBe("5.3.1");
    const imports = ['import "@fontsource-variable/inter";', 'import "@fontsource/roboto-mono/400.css";', 'import "./styles/tokens.css";', 'import "./styles/base.css";'];
    for (const entry of [main, appMain]) {
      expect(entry.split(/\r?\n/).slice(0, imports.length)).toEqual(imports);
    }
    expect(base).toContain("prefers-reduced-motion");
    expect(base).toContain(".visually-hidden");
  });
});
```

- [ ] **Step 2: Run it and watch it fail**

Run: `npm --prefix web run test -- test/ui/tokens.test.ts`
Where: Windows, repo root (PowerShell or Git Bash)
Expected: FAIL: `--color-quiet: #767676;` and the other new tokens are not in `tokens.css` yet

- [ ] **Step 3: Replace `web/src/styles/tokens.css`**

```css
/*
 * Design tokens for the landing (/) and the exit window (/app/).
 * Visual source: docs/design/frontend-reference.md (superstate.com, re-measured 2026-12-22).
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
  --color-quiet: #767676;
  --color-bronze: #6d5e46;
  --color-on-dark: #ffffff;
  --color-body-on-dark: #d7d7d7;
  --color-muted-on-dark: #a3a3a3;
  --color-bronze-on-dark: #c2aa84;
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
  --text-step: 24px;
  --lh-step: 30px;
  --text-lede: 18px;
  --lh-lede: 26px;
  --text-body: 16px;
  --lh-body: 24px;
  --text-small: 14px;
  --lh-small: 20px;
  --text-label: 12px;
  --lh-label: 16px;
  --tracking-label: 1.4px;

  --space-page-x: 80px;
  --space-split: 80px;
  --space-cell-x: 64px;
  --space-cell-y: 64px;
  --space-2: 8px;
  --space-3: 12px;
  --space-4: 16px;
  --space-8: 32px;
  --space-16: 64px;
  --header-h: 88px;
  --hero-h: 700px;
  --art-h: 475px;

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
    --text-step: 20px;
    --lh-step: 26px;
    --space-page-x: 20px;
    --space-split: 40px;
    --space-cell-x: 32px;
    --space-cell-y: 40px;
    --hero-h: 520px;
    --art-h: 256px;
  }
}
```

- [ ] **Step 4: Run the gate**

Run: `npm --prefix web run test -- test/ui/tokens.test.ts test/typecheck.test.ts`
Where: Windows, repo root (PowerShell or Git Bash)
Expected: Test Files  2 passed (2)

- [ ] **Step 5: Commit (orchestrator-performed; no agent runs this)**

The orchestrator re-runs the gate, scope-checks the worktree against `Files:`, and commits exactly those paths with this message.
Message: `style(web-ui): re-measured tokens for the landing and the exit window`

### Task 11: Imagery: original metal plates, ring, bell and ruled rolls in SVG

**Files:**
- Create: `web/src/art/Art.tsx`
- Create: `web/src/art/art.css`
- Test: `web/test/art/art.test.tsx`

**Depends on:** frontend-data:1
**Effort:** medium
**Provides:** `HeroArt({ className }); PlatesArt({ className }); BellArt({ className }); RingArt({ className }); web/src/art/art.css (.art, .art__float)`
**Requires:** `web/ package: npm --prefix web run test|build|typecheck; AFTERHOURS_WEB_BASE`

Visual source: docs/design/frontend-reference.md. Build to it exactly; do not restyle.

Upstream interfaces this task uses (provided by the tasks it depends on):

```text
web/ package: npm --prefix web run test|build|typecheck; AFTERHOURS_WEB_BASE
```

The reference's look rests on large rendered objects: a ring resting on dark ruled rolls in the hero, a stack of brushed-metal plates, a bell. This task draws original abstract equivalents in inline SVG (gradients, a blur filter and fractal-noise grain), per spec section 8.2 content rule 8: no image files, no stock art, nothing traced or cropped from the reference, no third-party marks. Every picture is decorative (`aria-hidden`), fills its frame (`preserveAspectRatio` `slice`), and takes its gradient ids from `useId`, so two copies on one page never share an id. Only the hero ring moves, a slow drift that stops under `prefers-reduced-motion`.

- [ ] **Step 1: Create `web/test/art/art.test.tsx`**

```tsx
// @vitest-environment jsdom
import { cleanup, render } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { BellArt, HeroArt, PlatesArt, RingArt } from "../../src/art/Art";
import css from "../../src/art/art.css?raw";

afterEach(cleanup);

const PICTURES = { HeroArt, PlatesArt, BellArt, RingArt };

describe("original imagery (spec section 8.2, content rule 8)", () => {
  it("draws every picture as decorative inline SVG with no image file, link or outside reference", () => {
    for (const [name, Picture] of Object.entries(PICTURES)) {
      const { container, unmount } = render(<Picture />);
      const svg = container.querySelector("svg");
      expect(svg, name).not.toBeNull();
      expect(svg?.getAttribute("aria-hidden"), name).toBe("true");
      expect(svg?.getAttribute("class"), name).toMatch(/^art art--[a-z]+$/);
      expect(container.querySelector("image, img, use, foreignObject, a, text"), name).toBeNull();
      expect(container.innerHTML, name).not.toMatch(/https?:|href=/);
      unmount();
    }
  });

  it("gives each copy of a picture its own ids, and every paint reference resolves inside it", () => {
    const { container } = render(
      <>
        <RingArt />
        <RingArt className="extra" />
        <HeroArt />
      </>,
    );
    const ids = [...container.querySelectorAll("[id]")].map((el) => el.id);
    expect(new Set(ids).size).toBe(ids.length);
    const refs = [...container.querySelectorAll("*")].flatMap((el) =>
      ["fill", "stroke", "filter"].map((attr) => /^url\(#(.+)\)$/.exec(el.getAttribute(attr) ?? "")?.[1]).filter((ref) => ref !== undefined),
    );
    expect(refs.length).toBeGreaterThan(10);
    for (const ref of refs) expect(ids).toContain(ref);
    expect(container.querySelectorAll("svg")[1]?.getAttribute("class")).toBe("art art--ring extra");
  });

  it("lets the hero ring drift, and holds it still under reduced motion", () => {
    expect(css).toContain("animation: art-float 9s ease-in-out infinite alternate;");
    expect(css).toMatch(/@media \(prefers-reduced-motion: reduce\) \{\s*\.art__float \{\s*animation: none;/);
  });
});
```

- [ ] **Step 2: Run it and watch it fail**

Run: `npm --prefix web run test -- test/art/art.test.tsx`
Where: Windows, repo root (PowerShell or Git Bash)
Expected: FAIL: vitest cannot load `src/art/Art.tsx`, which the next step creates

- [ ] **Step 3: Create `web/src/art/Art.tsx`**

```tsx
import { useId } from "react";
import "./art.css";

/**
 * Original abstract imagery for the landing and the exit window (spec section 8.2, content rule 8).
 * Every picture is drawn here in SVG: no image files, no stock art, no third-party marks, nothing
 * traced from another site. All of it is decorative (`aria-hidden`); the words around it carry the meaning.
 */

interface ArtProps {
  className?: string | undefined;
}

/** A document-unique id prefix: two copies of one picture on a page must not share gradient ids. */
function useSvgId(name: string): (part: string) => string {
  const base = `${name}-${useId().replace(/[^a-zA-Z0-9]/g, "")}`;
  return (part) => `${base}-${part}`;
}

function classes(name: string, extra: string | undefined): string {
  return extra === undefined ? `art art--${name}` : `art art--${name} ${extra}`;
}

/** Film grain over a picture: fractal noise, desaturated, at low opacity. */
function Grain({ id, opacity }: { id: string; opacity: number }) {
  return (
    <>
      <filter id={id} x="0" y="0" width="100%" height="100%">
        <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves={2} stitchTiles="stitch" />
        <feColorMatrix type="saturate" values="0" />
        <feComponentTransfer>
          <feFuncA type="linear" slope={opacity} />
        </feComponentTransfer>
      </filter>
    </>
  );
}

/** A metallic ring seen at an angle: a thick elliptical band with a lit inner edge and a soft shadow. */
function Ring({ id, cx, cy, rx, ry, tilt, band }: { id: (part: string) => string; cx: number; cy: number; rx: number; ry: number; tilt: number; band: number }) {
  return (
    <g transform={`rotate(${tilt} ${cx} ${cy})`}>
      <ellipse cx={cx + 18} cy={cy + ry + 26} rx={rx * 0.9} ry={band * 0.9} fill="#000" opacity="0.55" filter={`url(#${id("blur")})`} />
      <ellipse cx={cx} cy={cy} rx={rx} ry={ry} fill="none" stroke={`url(#${id("ring")})`} strokeWidth={band} />
      <ellipse cx={cx} cy={cy} rx={rx - band / 2 + 1} ry={ry - band / 2 + 1} fill="none" stroke="#8c8c8c" strokeOpacity="0.45" strokeWidth="1.5" />
      <ellipse cx={cx} cy={cy} rx={rx + band / 2 - 1} ry={ry + band / 2 - 1} fill="none" stroke="#000" strokeOpacity="0.6" strokeWidth="1.5" />
      <ellipse cx={cx} cy={cy} rx={rx + band / 4} ry={ry + band / 4} fill="none" stroke="#e6e6e6" strokeOpacity="0.55" strokeWidth="2" strokeLinecap="round" pathLength={100} strokeDasharray="14 86" strokeDashoffset="-58" />
    </g>
  );
}

function RingDefs({ id }: { id: (part: string) => string }) {
  return (
    <>
      <linearGradient id={id("ring")} x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#7a7a7a" />
        <stop offset="0.3" stopColor="#262626" />
        <stop offset="0.55" stopColor="#0c0c0c" />
        <stop offset="0.8" stopColor="#3a3a3a" />
        <stop offset="1" stopColor="#111" />
      </linearGradient>
      <filter id={id("blur")} x="-50%" y="-50%" width="200%" height="200%">
        <feGaussianBlur stdDeviation="14" />
      </filter>
    </>
  );
}

const ROLLS = [-260, -70, 120, 310, 500, 690];

/** The landing hero: dark ruled rolls running across the frame, a metallic ring resting on them, grain and a vignette. */
export function HeroArt({ className }: ArtProps) {
  const id = useSvgId("hero");
  return (
    <svg className={classes("hero", className)} viewBox="0 0 1440 700" preserveAspectRatio="xMidYMin slice" aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id={id("roll")} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#040404" />
          <stop offset="0.3" stopColor="#2b2b2b" />
          <stop offset="0.45" stopColor="#4a4a4a" />
          <stop offset="0.6" stopColor="#262626" />
          <stop offset="1" stopColor="#020202" />
        </linearGradient>
        <pattern id={id("rule")} width="64" height="1000" patternUnits="userSpaceOnUse">
          <rect x="0" y="0" width="1" height="1000" fill="#000" opacity="0.55" />
          <rect x="1" y="0" width="1" height="1000" fill="#4a4a4a" opacity="0.25" />
        </pattern>
        <radialGradient id={id("vignette")} cx="0.5" cy="0.52" r="0.62">
          <stop offset="0" stopColor="#000" stopOpacity="0.5" />
          <stop offset="0.45" stopColor="#000" stopOpacity="0.15" />
          <stop offset="1" stopColor="#000" stopOpacity="0.85" />
        </radialGradient>
        <linearGradient id={id("top")} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#000" stopOpacity="0.9" />
          <stop offset="0.18" stopColor="#000" stopOpacity="0" />
        </linearGradient>
        <RingDefs id={id} />
        <Grain id={id("grain")} opacity={0.1} />
      </defs>
      <rect width="1440" height="700" fill="#000" />
      <g transform="rotate(22 720 350)">
        {ROLLS.map((y) => (
          <g key={y}>
            <rect x="-500" y={y} width="2440" height="150" rx="75" fill={`url(#${id("roll")})`} />
            <rect x="-500" y={y} width="2440" height="150" rx="75" fill={`url(#${id("rule")})`} />
            <rect x="-500" y={y + 46} width="2440" height="1" fill="#5a5a5a" opacity="0.35" />
            <rect x="-500" y={y + 150} width="2440" height="40" fill="#000" opacity="0.9" />
          </g>
        ))}
      </g>
      <g className="art__float">
        <Ring id={id} cx={900} cy={128} rx={54} ry={74} tilt={-14} band={13} />
      </g>
      <rect width="1440" height="700" fill={`url(#${id("vignette")})`} />
      <rect width="1440" height="700" fill={`url(#${id("top")})`} />
      <rect width="1440" height="700" filter={`url(#${id("grain")})`} />
    </svg>
  );
}

type Point = [number, number];
const lerp = (a: Point, b: Point, t: number): Point => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
const pts = (list: Point[]): string => list.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(" ");

const PLATE_W = 300;
const PLATE_D = 104;
const PLATE_T = 22;
const PLATES = [560, 494, 428, 362, 296, 230, 164, 98];

/** One plate in a stack: a lit top face, two side faces and a bright top edge, turned by `turn` degrees. */
function Plate({ id, cy, turn, ruled }: { id: (part: string) => string; cy: number; turn: number; ruled: boolean }) {
  const cx = 380;
  const top: Point = [cx, cy - PLATE_D];
  const right: Point = [cx + PLATE_W, cy];
  const bottom: Point = [cx, cy + PLATE_D];
  const left: Point = [cx - PLATE_W, cy];
  const down = (p: Point): Point => [p[0], p[1] + PLATE_T];
  // A point on the top face: u runs from `top` towards `right`, v from `top` towards `left`.
  const at = (u: number, v: number): Point => [top[0] + u * (right[0] - top[0]) + v * (left[0] - top[0]), top[1] + u * (right[1] - top[1]) + v * (left[1] - top[1])];
  const grid: Array<[Point, Point]> = [];
  if (ruled) {
    const lo = 0.06;
    const hi = 0.94;
    for (let i = 0; i <= 12; i += 1) {
      const t = lo + ((hi - lo) * i) / 12;
      grid.push([at(t, lo), at(t, hi)], [at(lo, t), at(hi, t)]);
    }
  }
  return (
    <g transform={`rotate(${turn} ${cx} ${cy})`}>
      <polygon points={pts([top, right, bottom, left].map((p) => [p[0], p[1] + 30]))} fill="#000" opacity="0.6" filter={`url(#${id("soft")})`} />
      <polygon points={pts([left, bottom, down(bottom), down(left)])} fill={`url(#${id("side-l")})`} />
      <polygon points={pts([bottom, right, down(right), down(bottom)])} fill={`url(#${id("side-r")})`} />
      <polygon points={pts([top, right, bottom, left])} fill={`url(#${id("face")})`} />
      <polyline points={pts([left, bottom, right])} fill="none" stroke="#efece7" strokeOpacity="0.7" strokeWidth="1.2" />
      <polygon points={pts([lerp(top, bottom, 0.04), lerp(right, left, 0.03), lerp(bottom, top, 0.04), lerp(left, right, 0.03)])} fill="none" stroke="#d9d6d1" strokeOpacity="0.5" strokeWidth="1" />
      {grid.map(([a, b], i) => (
        <line key={i} x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke="#e9e6e1" strokeOpacity="0.55" strokeWidth="0.8" />
      ))}
    </g>
  );
}

/** A tall stack of brushed-metal plates on a warm grey ground, the top plate ruled into a grid. */
export function PlatesArt({ className }: ArtProps) {
  const id = useSvgId("plates");
  return (
    <svg className={classes("plates", className)} viewBox="0 0 720 475" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id={id("ground")} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#dedbd6" />
          <stop offset="1" stopColor="#bdb8b1" />
        </linearGradient>
        <linearGradient id={id("face")} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#a9a6a1" />
          <stop offset="0.45" stopColor="#8d8a85" />
          <stop offset="1" stopColor="#6f6c68" />
        </linearGradient>
        <linearGradient id={id("side-l")} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#5d5a56" />
          <stop offset="1" stopColor="#7b7873" />
        </linearGradient>
        <linearGradient id={id("side-r")} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#4a4744" />
          <stop offset="1" stopColor="#2f2d2b" />
        </linearGradient>
        <filter id={id("soft")} x="-20%" y="-50%" width="140%" height="200%">
          <feGaussianBlur stdDeviation="9" />
        </filter>
        <Grain id={id("grain")} opacity={0.12} />
      </defs>
      <rect width="720" height="475" fill={`url(#${id("ground")})`} />
      {PLATES.map((cy, i) => (
        <Plate key={cy} id={id} cy={cy} turn={i % 2 === 0 ? -2.5 : 2} ruled={i === PLATES.length - 1} />
      ))}
      <rect width="720" height="475" filter={`url(#${id("grain")})`} />
    </svg>
  );
}

/** A dark bell seen from below and to the side: a lit shoulder, a flared rim and a blue-grey mouth with its clapper. */
export function BellArt({ className }: ArtProps) {
  const id = useSvgId("bell");
  return (
    <svg className={classes("bell", className)} viewBox="0 0 720 512" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">
      <defs>
        <radialGradient id={id("ground")} cx="0.7" cy="0.35" r="0.8">
          <stop offset="0" stopColor="#1d1d1d" />
          <stop offset="1" stopColor="#060606" />
        </radialGradient>
        <linearGradient id={id("body")} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#060606" />
          <stop offset="0.38" stopColor="#262626" />
          <stop offset="0.55" stopColor="#5b5b5b" />
          <stop offset="0.66" stopColor="#2a2a2a" />
          <stop offset="1" stopColor="#080808" />
        </linearGradient>
        <linearGradient id={id("rim")} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#6d6d6d" />
          <stop offset="0.5" stopColor="#2e2e2e" />
          <stop offset="1" stopColor="#0b0b0b" />
        </linearGradient>
        <radialGradient id={id("mouth")} cx="0.55" cy="0.35" r="0.75">
          <stop offset="0" stopColor="#3a4358" />
          <stop offset="0.6" stopColor="#1e2433" />
          <stop offset="1" stopColor="#0c0f16" />
        </radialGradient>
        <linearGradient id={id("clapper")} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#1a1a1a" />
          <stop offset="0.5" stopColor="#4a4a4a" />
          <stop offset="1" stopColor="#111" />
        </linearGradient>
        <Grain id={id("grain")} opacity={0.1} />
      </defs>
      <rect width="720" height="512" fill={`url(#${id("ground")})`} />
      <path d="M 400 -60 L 618 -60 C 622 60 640 150 690 210 C 746 278 784 320 792 410 L 226 410 C 234 320 272 278 328 210 C 378 150 396 60 400 -60 Z" fill={`url(#${id("body")})`} />
      <ellipse cx="509" cy="410" rx="282" ry="64" fill={`url(#${id("rim")})`} />
      <ellipse cx="509" cy="420" rx="258" ry="52" fill={`url(#${id("mouth")})`} />
      <rect x="484" y="300" width="50" height="78" rx="12" fill={`url(#${id("clapper")})`} />
      <ellipse cx="509" cy="378" rx="25" ry="9" fill="#2b2b2b" />
      <rect width="720" height="512" filter={`url(#${id("grain")})`} />
    </svg>
  );
}

/** A single metallic ring on a dark ground, for a filled dark cell. */
export function RingArt({ className }: ArtProps) {
  const id = useSvgId("ring");
  return (
    <svg className={classes("ring", className)} viewBox="0 0 640 400" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">
      <defs>
        <radialGradient id={id("ground")} cx="0.55" cy="0.4" r="0.75">
          <stop offset="0" stopColor="#1a1a1a" />
          <stop offset="1" stopColor="#000" />
        </radialGradient>
        <RingDefs id={id} />
        <Grain id={id("grain")} opacity={0.1} />
      </defs>
      <rect width="640" height="400" fill={`url(#${id("ground")})`} />
      <Ring id={id} cx={470} cy={150} rx={70} ry={94} tilt={-18} band={16} />
      <rect width="640" height="400" filter={`url(#${id("grain")})`} />
    </svg>
  );
}
```

- [ ] **Step 4: Create `web/src/art/art.css`**

```css
/* Visual source: docs/design/frontend-reference.md. Original SVG imagery: it fills its frame like the reference's renders. */
.art {
  display: block;
  width: 100%;
  height: 100%;
  pointer-events: none;
  user-select: none;
}

/* The ring drifts as slowly as the reference's looping hero render; still under reduced motion. */
.art__float {
  animation: art-float 9s ease-in-out infinite alternate;
}

@keyframes art-float {
  from {
    transform: translateY(0);
  }
  to {
    transform: translateY(-14px);
  }
}

@media (prefers-reduced-motion: reduce) {
  .art__float {
    animation: none;
  }
}
```

- [ ] **Step 5: Run the gate**

Run: `npm --prefix web run test -- test/art/art.test.tsx test/typecheck.test.ts`
Where: Windows, repo root (PowerShell or Git Bash)
Expected: Test Files  2 passed (2)

- [ ] **Step 6: Commit (orchestrator-performed; no agent runs this)**

The orchestrator re-runs the gate, scope-checks the worktree against `Files:`, and commits exactly those paths with this message.
Message: `feat(web-ui): original SVG imagery of plates, ring, bell and ruled rolls`

### Task 12: Imagery: the diagram of the three calls

**Files:**
- Create: `web/src/art/CallsDiagram.tsx`
- Create: `web/src/art/diagram.css`
- Test: `web/test/art/diagram.test.tsx`

**Depends on:** Task 10
**Effort:** medium
**Provides:** `CallsDiagram({ steps }: { steps: readonly DiagramStep[] }); interface DiagramStep { title; call }`
**Requires:** `web/src/styles/tokens.css re-measured: --color-quiet, --color-body-on-dark, --color-bronze-on-dark (#c2aa84), --text-step, --lh-step, --text-lede, --lh-lede, --space-split, --hero-h, --art-h`

Visual source: docs/design/frontend-reference.md. Build to it exactly; do not restyle.

Upstream interfaces this task uses (provided by the tasks it depends on):

```text
web/src/styles/tokens.css re-measured: --color-quiet, --color-body-on-dark, --color-bronze-on-dark (#c2aa84), --text-step, --lh-step, --text-lede, --lh-lede, --space-split, --hero-h, --art-h
```

Spec section 8.2 asks for original imagery such as a diagram of the three calls (exit, redeem_inventory, settle). The diagram fills the image half of the How it works split cell: three metal discs on a bronze rail, each with the step's name and its call, in order. It takes the steps from the landing content and adds no words or numbers of its own (content rules 2 and 6), so it has no step numbers; the rail's arrows give the order. It is a `figure` whose `aria-label` reads the three calls in order. On mobile it sets its own height instead of being cropped by the picture frame.

- [ ] **Step 1: Create `web/test/art/diagram.test.tsx`**

```tsx
// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { CallsDiagram } from "../../src/art/CallsDiagram";

afterEach(cleanup);

const STEPS = [
  { title: "Exit", call: "exit(seller, shares, min_out)" },
  { title: "Refill through the issuer", call: "redeem_inventory(shares)" },
  { title: "Settle", call: "settle(id)" },
];

describe("CallsDiagram", () => {
  it("draws the three calls in order, each with its name and call", () => {
    render(<CallsDiagram steps={STEPS} />);
    const figure = screen.getByRole("figure");
    expect(figure.getAttribute("aria-label")).toBe(
      "Exit: exit(seller, shares, min_out), then Refill through the issuer: redeem_inventory(shares), then Settle: settle(id)",
    );
    const stations = [...figure.querySelectorAll(".diagram__station")];
    expect(stations.map((station) => station.querySelector(".diagram__title")?.textContent)).toEqual(STEPS.map((step) => step.title));
    expect(stations.map((station) => station.querySelector("code")?.textContent)).toEqual(STEPS.map((step) => step.call));
    expect(figure.querySelectorAll('.diagram__disc[aria-hidden="true"]')).toHaveLength(3);
  });

  it("adds no words or numbers of its own", () => {
    const { container } = render(<CallsDiagram steps={STEPS} />);
    expect(container.textContent).toBe(STEPS.map((step) => `${step.title}${step.call}`).join(""));
  });
});
```

- [ ] **Step 2: Run it and watch it fail**

Run: `npm --prefix web run test -- test/art/diagram.test.tsx`
Where: Windows, repo root (PowerShell or Git Bash)
Expected: FAIL: vitest cannot load `src/art/CallsDiagram.tsx`, which the next step creates

- [ ] **Step 3: Create `web/src/art/CallsDiagram.tsx`**

```tsx
import "./diagram.css";

/** One call in the diagram: the step's name and its contract call, both read from the landing content. */
export interface DiagramStep {
  title: string;
  call: string;
}

/**
 * The three calls drawn as a flow (spec section 8.2, content rule 8: original imagery such as a diagram of
 * the three calls). Each station is a metal disc on a ruled rail, with the step's name and its call; the
 * rail's arrows give the order, so the diagram adds no words or numbers of its own.
 */
export function CallsDiagram({ steps }: { steps: readonly DiagramStep[] }) {
  return (
    <figure className="diagram" aria-label={steps.map((step) => `${step.title}: ${step.call}`).join(", then ")}>
      <ol className="diagram__rail">
        {steps.map((step) => (
          <li className="diagram__station" key={step.call}>
            <span className="diagram__disc" aria-hidden="true" />
            <span className="diagram__title">{step.title}</span>
            <code className="diagram__call">{step.call}</code>
          </li>
        ))}
      </ol>
    </figure>
  );
}
```

- [ ] **Step 4: Create `web/src/art/diagram.css`**

```css
/* Visual source: docs/design/frontend-reference.md. The three-call diagram fills a dark split half like the reference's renders. */
.diagram {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  height: 100%;
  min-height: var(--art-h);
  margin: 0;
  padding: var(--space-split);
  overflow: hidden;
  background:
    radial-gradient(ellipse at 70% 20%, rgba(255, 255, 255, 0.08), transparent 60%),
    repeating-linear-gradient(90deg, transparent 0 63px, rgba(255, 255, 255, 0.045) 63px 64px),
    repeating-linear-gradient(0deg, transparent 0 63px, rgba(255, 255, 255, 0.045) 63px 64px),
    #0b0b0b;
  color: var(--color-on-dark);
}

.diagram__rail {
  position: relative;
  display: grid;
  gap: 56px;
  width: 100%;
  max-width: 460px;
  margin: 0;
  padding: 0;
  list-style: none;
}

/* The rail: one hairline through the discs' centres. */
.diagram__rail::before {
  content: "";
  position: absolute;
  top: 28px;
  bottom: 28px;
  left: 27px;
  width: 1px;
  background: var(--color-bronze-on-dark);
}

.diagram__station {
  position: relative;
  display: grid;
  grid-template-columns: 56px minmax(0, 1fr);
  column-gap: var(--space-8);
  row-gap: var(--space-2);
  align-items: center;
}

/* The arrow into each station after the first. */
.diagram__station + .diagram__station::before {
  content: "";
  position: absolute;
  top: -22px;
  left: 22px;
  border-top: 10px solid var(--color-bronze-on-dark);
  border-inline: 6px solid transparent;
}

.diagram__disc {
  grid-row: span 2;
  width: 56px;
  height: 56px;
  border-radius: 50%;
  background: radial-gradient(circle at 35% 30%, #d9d9d9 0%, #8a8a8a 28%, #3a3a3a 62%, #111 100%);
  box-shadow:
    inset 0 0 0 1px rgba(255, 255, 255, 0.25),
    0 12px 24px rgba(0, 0, 0, 0.6);
}

.diagram__title {
  align-self: end;
  font-size: var(--text-step);
  line-height: var(--lh-step);
}

.diagram__call {
  align-self: start;
  font-family: var(--font-mono);
  font-size: var(--text-small);
  line-height: var(--lh-small);
  color: var(--color-bronze-on-dark);
  overflow-wrap: anywhere;
}

/* In a split cell the diagram sets its own height: the picture frame never crops it. */
.split__art:has(> .diagram) {
  height: auto;
}
```

- [ ] **Step 5: Run the gate**

Run: `npm --prefix web run test -- test/art/diagram.test.tsx test/typecheck.test.ts`
Where: Windows, repo root (PowerShell or Git Bash)
Expected: Test Files  2 passed (2)

- [ ] **Step 6: Commit (orchestrator-performed; no agent runs this)**

The orchestrator re-runs the gate, scope-checks the worktree against `Files:`, and commits exactly those paths with this message.
Message: `feat(web-ui): diagram of the three calls`

### Task 13: Site blocks: header, hero, sections, split cells, tiles and pill links

**Files:**
- Create: `web/src/site/blocks.tsx`
- Create: `web/src/site/blocks.css`
- Test: `web/test/site/blocks.test.tsx`

**Depends on:** Task 3, Task 10
**Effort:** medium
**Provides:** `SiteHeader({ home, nav, children }); Hero({ art, header, children, compact }); Section({ id, tone, label, children }); Split({ label, title, art, children }); TextBlock({ title, children }); Tiles({ columns, children }); StepTile({ kicker, title, children }); TickerTile({ glyph, name, ticker, children }); EditorialTile({ source, category, title, children, link }); PillLink({ href, variant, children }); TextLink({ href, className, children }); Label({ children }); Ghost(); interface NavLink`
**Requires:** `Band({ tone, label, children }); Cell({ panel, name, source, state, className, children }); Figure({ value, unit }); Facts({ children }); Fact({ term, children }); ExternalLink({ href, children }); PillButton({ onClick, disabled, children }); type Tone`, `web/src/styles/tokens.css re-measured: --color-quiet, --color-body-on-dark, --color-bronze-on-dark (#c2aa84), --text-step, --lh-step, --text-lede, --lh-lede, --space-split, --hero-h, --art-h`

Visual source: docs/design/frontend-reference.md. Build to it exactly; do not restyle.

Upstream interfaces this task uses (provided by the tasks it depends on):

```text
Band({ tone, label, children }); Cell({ panel, name, source, state, className, children }); Figure({ value, unit }); Facts({ children }); Fact({ term, children }); ExternalLink({ href, children }); PillButton({ onClick, disabled, children }); type Tone
web/src/styles/tokens.css re-measured: --color-quiet, --color-body-on-dark, --color-bronze-on-dark (#c2aa84), --text-step, --lh-step, --text-lede, --lh-lede, --space-split, --hero-h, --art-h
```

The page system both routes share (spec section 8.5: extend the primitives for the landing's sections), each block taken from a band of the reference (`docs/design/frontend-reference.md`, Mapping): the header bar over a dark hero (wordmark, anchors, pill actions; on mobile the mark stands alone and the anchors drop, as on the reference), the full-bleed `Section` with its anchor, the `Split` cell (text half and a picture half that sits on top on mobile), the `TextBlock`, ruled `Tiles` whose short last row widens to fill it, and the step, ticker and editorial tiles. The blocks carry structure only; every word is passed in. They reuse `Band`'s tone classes from `web/src/ui/cell.css` (Task 3), so a tile reads its hairline, label and text colours from its band. The product mark is original (a disc under a horizon line).

- [ ] **Step 1: Create `web/test/site/blocks.test.tsx`**

```tsx
// @vitest-environment jsdom
import { cleanup, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { EditorialTile, Ghost, Hero, Label, PillLink, Section, SiteHeader, Split, StepTile, TextBlock, TextLink, TickerTile, Tiles } from "../../src/site/blocks";

afterEach(cleanup);

describe("SiteHeader and Hero", () => {
  it("links the wordmark home, lists the section anchors and holds the actions", () => {
    render(
      <Hero art={<svg data-testid="art" />} header={<SiteHeader home="/afterhours/" nav={[{ label: "Proof", href: "#proof" }]}>
        <PillLink href="/afterhours/app/" variant="solid">Launch app</PillLink>
      </SiteHeader>}>
        <h1 className="hero__title">Title</h1>
      </Hero>,
    );
    expect(screen.getByRole("link", { name: "Afterhours" }).getAttribute("href")).toBe("/afterhours/");
    const nav = screen.getByRole("navigation", { name: "Sections" });
    expect(within(nav).getByRole("link", { name: "Proof" }).getAttribute("href")).toBe("#proof");
    const launch = screen.getByRole("link", { name: "Launch app" });
    expect(launch.className).toBe("pill pill--link pill--solid");
    expect(launch.getAttribute("target")).toBeNull();
    expect(screen.getByTestId("art").parentElement?.className).toBe("hero__art");
    expect(screen.getByRole("heading", { level: 1 }).closest(".hero")?.className).toBe("hero band band--black");
  });

  it("drops the nav when there are no anchors", () => {
    render(<SiteHeader home="/" />);
    expect(screen.queryByRole("navigation")).toBeNull();
  });
});

describe("links", () => {
  it("opens another site in a new tab and keeps routes and anchors in this one", () => {
    render(
      <>
        <PillLink href="https://github.com/x">View source</PillLink>
        <TextLink href="#how">How</TextLink>
      </>,
    );
    const source = screen.getByRole("link", { name: "View source" });
    expect(source.className).toBe("pill pill--link pill--outline");
    expect(source.getAttribute("target")).toBe("_blank");
    expect(source.getAttribute("rel")).toBe("noopener noreferrer");
    expect(screen.getByRole("link", { name: "How" }).getAttribute("target")).toBeNull();
  });
});

describe("sections, splits and tiles", () => {
  it("renders a section with its anchor, a split with label, title and picture, and a text block", () => {
    render(
      <Section id="problem" tone="white" label="The problem">
        <Split label="The problem" title="Windows keep hours" art={<svg data-testid="plates" />}>
          <p>Body</p>
        </Split>
        <TextBlock title="Honest scope" />
      </Section>,
    );
    const section = screen.getByRole("region", { name: "The problem" });
    expect(section.id).toBe("problem");
    expect(section.getAttribute("data-section")).toBe("problem");
    expect(section.className).toBe("band band--white section");
    expect(screen.getByText("The problem", { selector: "p" }).className).toBe("label");
    expect(screen.getByRole("heading", { level: 2, name: "Windows keep hours" }).className).toBe("split__title");
    expect(screen.getByTestId("plates").parentElement?.className).toBe("split__art");
    expect(screen.getByRole("heading", { name: "Honest scope" }).className).toBe("text-block__title");
  });

  it("renders step, ticker and editorial tiles in a ruled grid", () => {
    render(
      <Tiles columns={3}>
        <StepTile kicker="settle(id)" title="Settle">
          <p>Pays the stored amount.</p>
        </StepTile>
        <TickerTile glyph={<svg />} name="Holders" ticker="exit">
          <p>Body</p>
        </TickerTile>
        <EditorialTile source="LP profit" category="TESTUSD" title="14.3999999" link={{ label: "Withdrawal transaction", href: "https://stellar.expert/explorer/testnet/tx/ab" }}>
          <p>Note</p>
        </EditorialTile>
      </Tiles>,
    );
    const tiles = screen.getAllByRole("article");
    expect(tiles[0]?.parentElement?.className).toBe("tiles tiles--3");
    expect(tiles.map((tile) => tile.className)).toEqual(["tile tile--step", "tile tile--ticker", "tile tile--editorial"]);
    expect(screen.getByText("settle(id)").tagName).toBe("CODE");
    expect(screen.getByText("exit").className).toBe("ticker__code");
    expect(screen.getByText("TESTUSD").className).toBe("tile__category");
    expect(screen.getByRole("heading", { name: "14.3999999" }).className).toBe("tile__headline");
    expect(screen.getByRole("link", { name: /Withdrawal transaction/ }).getAttribute("target")).toBe("_blank");
  });

  it("renders the label and the ghost wordmark", () => {
    render(
      <>
        <Label>Stellar testnet</Label>
        <Ghost />
      </>,
    );
    expect(screen.getByText("Stellar testnet").className).toBe("label");
    expect(screen.getByText("Afterhours").getAttribute("aria-hidden")).toBe("true");
  });
});
```

- [ ] **Step 2: Run it and watch it fail**

Run: `npm --prefix web run test -- test/site/blocks.test.tsx`
Where: Windows, repo root (PowerShell or Git Bash)
Expected: FAIL: vitest cannot load `src/site/blocks.tsx`, which the next step creates

- [ ] **Step 3: Create `web/src/site/blocks.tsx`**

```tsx
import type { ReactNode } from "react";
import type { Tone } from "../ui/Cell";
import "../ui/cell.css";
import "./blocks.css";

/**
 * The page system both routes share, built to docs/design/frontend-reference.md: the header bar, full-bleed
 * sections, split cells with imagery, ruled tiles, labels and pill links. These blocks hold structure only;
 * every word they show is passed in.
 */

export interface NavLink {
  label: string;
  href: string;
}

const isExternal = (href: string): boolean => /^https?:\/\//.test(href);

/** A link: another site opens in a new tab (spec section 8.1, user flows); a route or an anchor stays in this one. */
export function TextLink({ href, className, children }: { href: string; className?: string | undefined; children: ReactNode }) {
  return isExternal(href) ? (
    <a className={className} href={href} target="_blank" rel="noopener noreferrer">
      {children}
    </a>
  ) : (
    <a className={className} href={href}>
      {children}
    </a>
  );
}

/** The reference's pill as a link: `outline` (1 px currentColor) or `solid` (filled with the band's text colour). */
export function PillLink({ href, variant = "outline", children }: { href: string; variant?: "outline" | "solid"; children: ReactNode }) {
  return (
    <TextLink href={href} className={`pill pill--link pill--${variant}`}>
      {children}
    </TextLink>
  );
}

/** The product's own mark: a disc half under a horizon line. Original; no third-party mark. */
function Mark() {
  return (
    <svg className="site-header__glyph" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <circle cx="12" cy="12" r="9.25" fill="none" stroke="currentColor" strokeWidth="1.5" />
      <path d="M 2.75 12 A 9.25 9.25 0 0 0 21.25 12 Z" fill="currentColor" />
    </svg>
  );
}

/** The header bar over a dark hero: the wordmark (a link home), section links, then the actions on the right. */
export function SiteHeader({ home, nav = [], children }: { home: string; nav?: readonly NavLink[]; children?: ReactNode }) {
  return (
    <header className="site-header">
      <a className="site-header__mark" href={home}>
        <Mark />
        <span className="site-header__name">Afterhours</span>
      </a>
      {nav.length === 0 ? null : (
        <nav className="site-header__nav" aria-label="Sections">
          {nav.map((link) => (
            <a key={link.href} className="site-header__link" href={link.href}>
              {link.label}
            </a>
          ))}
        </nav>
      )}
      <div className="site-header__actions">{children}</div>
    </header>
  );
}

/** A dark hero: the picture fills the band behind the header and the centred headline. */
export function Hero({ art, header, children, compact = false }: { art: ReactNode; header: ReactNode; children: ReactNode; compact?: boolean }) {
  return (
    <div className={compact ? "hero hero--compact band band--black" : "hero band band--black"}>
      <div className="hero__art">{art}</div>
      {header}
      <div className="hero__content">{children}</div>
    </div>
  );
}

/** A full-bleed section; `id` is its in-page anchor and its `data-section`. */
export function Section({ id, tone, label, children }: { id: string; tone: Tone; label: string; children: ReactNode }) {
  return (
    <section className={`band band--${tone} section`} id={id} aria-label={label} data-section={id}>
      {children}
    </section>
  );
}

/** The small uppercase label above a title, in the band's bronze. */
export function Label({ children }: { children: ReactNode }) {
  return <p className="label">{children}</p>;
}

/** The split cell: text half (label, title, body) and an image half that fills its frame. On mobile the image sits on top. */
export function Split({ label, title, art, children }: { label?: string | undefined; title: string; art: ReactNode; children?: ReactNode }) {
  return (
    <div className="split">
      <div className="split__text">
        {label === undefined ? null : <Label>{label}</Label>}
        <h2 className="split__title">{title}</h2>
        {children}
      </div>
      <div className="split__art">{art}</div>
    </div>
  );
}

/** The full-width text cell: a 30 px title over a quiet paragraph. */
export function TextBlock({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <div className="text-block">
      <h2 className="text-block__title">{title}</h2>
      {children}
    </div>
  );
}

/** A ruled grid of tiles: 1 px hairlines between them, 2 or 3 columns from 900 px. A short last row widens to fill it. */
export function Tiles({ columns, children }: { columns: 2 | 3; children: ReactNode }) {
  return <div className={`tiles tiles--${columns}`}>{children}</div>;
}

/** A tile with a bronze kicker (a contract call, as code) over a 24 px title and its body. */
export function StepTile({ kicker, title, children }: { kicker?: string | undefined; title: string; children: ReactNode }) {
  return (
    <article className="tile tile--step">
      {kicker === undefined ? null : <code className="tile__kicker">{kicker}</code>}
      <h3 className="tile__title">{title}</h3>
      <div className="tile__body">{children}</div>
    </article>
  );
}

/** The ticker tile: a round glyph, a name and a quiet code beside it, then an optional body. */
export function TickerTile({ glyph, name, ticker, children }: { glyph: ReactNode; name: string; ticker?: string | undefined; children?: ReactNode }) {
  return (
    <article className="tile tile--ticker">
      <p className="ticker">
        <span className="ticker__glyph" aria-hidden="true">
          {glyph}
        </span>
        <span className="ticker__name">{name}</span>
        {ticker === undefined ? null : <code className="ticker__code">{ticker}</code>}
      </p>
      {children === undefined ? null : <div className="tile__body">{children}</div>}
    </article>
  );
}

/** The editorial tile: a label pair, a 30 px headline, a note and a "→" link at the foot. */
export function EditorialTile({
  source,
  category,
  title,
  children,
  link,
}: {
  source?: string | undefined;
  category?: string | undefined;
  title: string;
  children?: ReactNode;
  link?: NavLink | undefined;
}) {
  return (
    <article className="tile tile--editorial">
      <header className="tile__head">
        <span className="tile__source">{source}</span>
        <span className="tile__category">{category}</span>
      </header>
      <h3 className="tile__headline">{title}</h3>
      {children === undefined ? null : <div className="tile__body">{children}</div>}
      {link === undefined ? null : (
        <TextLink href={link.href} className="tile__more">
          {link.label} <span aria-hidden="true">→</span>
        </TextLink>
      )}
    </article>
  );
}

/** The oversized ghost wordmark the footer is set over. */
export function Ghost() {
  return (
    <p className="ghost" aria-hidden="true">
      Afterhours
    </p>
  );
}
```

- [ ] **Step 4: Create `web/src/site/blocks.css`**

```css
/* Visual source: docs/design/frontend-reference.md. Header, hero, split cells, text cells, tiles, labels, pill links, ghost. */
.band {
  --body: var(--color-quiet);
}

.band--paper {
  --body: var(--color-muted);
}

.band--black,
.band--ink {
  --body: var(--color-body-on-dark);
}

/* Header bar: 56 px of content inside 16 px, over the hero. */
.site-header {
  position: relative;
  z-index: 2;
  display: flex;
  align-items: center;
  gap: var(--space-8);
  min-height: var(--header-h);
  padding: 16px var(--space-page-x);
  color: var(--color-on-dark);
}

.site-header__mark {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  color: inherit;
  font-size: 20px;
  line-height: 24px;
  font-weight: var(--weight-label);
  letter-spacing: -0.2px;
  text-decoration: none;
}

.site-header__glyph {
  width: 24px;
  height: 24px;
}

.site-header__nav {
  display: flex;
  gap: var(--space-2);
}

.site-header__link {
  padding: var(--space-4);
  border-radius: var(--radius-pill);
  color: inherit;
  text-decoration: none;
  transition: color var(--motion), background-color var(--motion);
}

.site-header__link:hover {
  background: rgba(255, 255, 255, 0.1);
}

.site-header__actions {
  display: flex;
  align-items: center;
  gap: var(--space-4);
  margin-left: auto;
}

@media (max-width: 899px) {
  .site-header__nav {
    display: none;
  }

  /* As on the reference at 390 px, the mark stands alone; the name stays for screen readers. */
  .site-header__name {
    position: absolute;
    width: 1px;
    height: 1px;
    overflow: hidden;
    clip: rect(0 0 0 0);
    white-space: nowrap;
  }

  .site-header__actions {
    gap: var(--space-2);
  }
}

/* Dark hero: the picture fills the band; header and centred headline sit over it. */
.hero {
  position: relative;
  display: flex;
  flex-direction: column;
  min-height: var(--hero-h);
  overflow: hidden;
}

.hero--compact {
  min-height: calc(var(--hero-h) * 0.72);
}

.hero__art {
  position: absolute;
  inset: 0;
}

.hero__content {
  position: relative;
  z-index: 1;
  display: flex;
  flex: 1;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: var(--space-4);
  max-width: 1200px;
  margin-inline: auto;
  padding: 96px var(--space-page-x) 72px;
  text-align: center;
}

.hero__title {
  max-width: 1040px;
  font-size: var(--text-display);
  line-height: var(--lh-display);
  font-weight: var(--weight-regular);
}

.hero__lede {
  max-width: 600px;
  font-size: var(--text-lede);
  line-height: var(--lh-lede);
}

.hero__small {
  max-width: 600px;
  font-size: var(--text-small);
  line-height: var(--lh-small);
  color: var(--color-body-on-dark);
}

.section {
  border-bottom: 1px solid var(--rule);
}

.label {
  font-size: var(--text-label);
  line-height: var(--lh-label);
  font-weight: var(--weight-label);
  letter-spacing: var(--tracking-label);
  text-transform: uppercase;
  color: var(--tag);
}

/* Split cell: two halves on a 1 px rule; the image half is a frame the picture fills. */
.split {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 1px;
  background: var(--rule);
}

.split__text {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  justify-content: center;
  gap: var(--space-8);
  padding: var(--space-split);
  background: var(--band-bg);
}

.split__title {
  max-width: 560px;
  font-size: var(--text-title);
  line-height: var(--lh-title);
  font-weight: var(--weight-regular);
}

.split__text > p:not(.label) {
  max-width: 560px;
  color: var(--body);
}

.split__art {
  order: -1;
  height: var(--art-h);
  overflow: hidden;
  background: var(--band-bg);
}

@media (min-width: 900px) {
  .split {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .split__art {
    order: 0;
    height: auto;
    min-height: var(--art-h);
  }
}

/* Full-width text cell. */
.text-block {
  display: flex;
  flex-direction: column;
  gap: var(--space-4);
  padding: var(--space-split) var(--space-split) var(--space-16);
}

.text-block__title {
  font-size: var(--text-figure);
  line-height: var(--lh-figure);
  font-weight: var(--weight-regular);
}

.text-block > p,
.text-block > ul {
  max-width: 1140px;
  color: var(--body);
}

/* Ruled tiles. */
.tiles {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 1px;
  background: var(--rule);
  border-top: 1px solid var(--rule);
}

@media (min-width: 900px) {
  .tiles--2 {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .tiles--3 {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }

  .tiles--2 > :last-child:nth-child(2n + 1) {
    grid-column: span 2;
  }

  .tiles--3 > :last-child:nth-child(3n + 1) {
    grid-column: span 3;
  }

  .tiles--3 > :last-child:nth-child(3n + 2) {
    grid-column: span 2;
  }
}

.tile {
  display: flex;
  flex-direction: column;
  min-width: 0;
  background: var(--band-bg);
  color: var(--band-fg);
}

.tile__body {
  display: flex;
  flex-direction: column;
  gap: var(--space-3);
  color: var(--body);
}

.tile__body p {
  max-width: 620px;
}

.tile--step {
  gap: var(--space-2);
  padding: var(--space-split);
}

.tile__kicker {
  margin-bottom: 24px;
  font-family: var(--font-mono);
  font-size: var(--text-lede);
  line-height: var(--lh-lede);
  color: var(--tag);
  overflow-wrap: anywhere;
}

.tile__title {
  font-size: var(--text-step);
  line-height: var(--lh-step);
  font-weight: var(--weight-regular);
}

.tile--ticker {
  gap: var(--space-4);
  padding: 48px var(--space-split);
}

.ticker {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  column-gap: var(--space-3);
  row-gap: var(--space-2);
}

.ticker__glyph {
  display: inline-flex;
  flex: none;
  width: 32px;
  height: 32px;
}

.ticker__glyph svg {
  width: 100%;
  height: 100%;
}

.ticker__name {
  font-size: var(--text-body);
  line-height: var(--lh-body);
}

.ticker__code {
  font-family: var(--font-mono);
  font-size: var(--text-small);
  line-height: var(--lh-small);
  color: var(--meta);
}

.tile--editorial {
  gap: var(--space-4);
  padding: var(--space-cell-y) var(--space-cell-x);
}

.tile__head {
  display: flex;
  justify-content: space-between;
  gap: var(--space-4);
  min-height: var(--lh-label);
  font-size: var(--text-label);
  line-height: var(--lh-label);
  font-weight: var(--weight-label);
  letter-spacing: var(--tracking-label);
  text-transform: uppercase;
}

.tile__category {
  color: var(--tag);
  text-align: right;
}

.tile__headline {
  margin-top: var(--space-16);
  font-size: var(--text-figure);
  line-height: var(--lh-figure);
  font-weight: var(--weight-regular);
  font-variant-numeric: tabular-nums;
  overflow-wrap: anywhere;
}

.tile--editorial .tile__body {
  font-size: var(--text-small);
  line-height: var(--lh-small);
}

.tile__more {
  margin-top: auto;
  padding-top: var(--space-4);
  color: inherit;
  font-size: var(--text-small);
  line-height: var(--lh-small);
  text-decoration: none;
}

.tile__more:hover {
  text-decoration: underline;
  text-underline-offset: 3px;
}

/* Pill links: the outline pill, and the solid one filled with the band's text colour. */
.pill--link {
  display: inline-flex;
  align-items: center;
  text-decoration: none;
  white-space: nowrap;
}

.pill--solid {
  border-color: var(--pill-hover-bg);
  background: var(--pill-hover-bg);
  color: var(--pill-hover-fg);
}

.pill--solid:hover {
  opacity: 0.85;
}

.site-header__mark:focus-visible,
.site-header__link:focus-visible,
.tile__more:focus-visible,
.pill--link:focus-visible {
  outline: 2px solid var(--tag);
  outline-offset: 3px;
}

.ghost {
  position: absolute;
  bottom: -0.16em;
  left: 50%;
  transform: translateX(-50%);
  font-size: clamp(120px, 24vw, 340px);
  line-height: 1;
  font-weight: 600;
  letter-spacing: -0.04em;
  color: var(--color-ghost);
  white-space: nowrap;
  pointer-events: none;
  user-select: none;
}
```

- [ ] **Step 5: Run the gate**

Run: `npm --prefix web run test -- test/site/blocks.test.tsx test/typecheck.test.ts`
Where: Windows, repo root (PowerShell or Git Bash)
Expected: Test Files  2 passed (2)

- [ ] **Step 6: Commit (orchestrator-performed; no agent runs this)**

The orchestrator re-runs the gate, scope-checks the worktree against `Files:`, and commits exactly those paths with this message.
Message: `feat(web-ui): shared site blocks for the landing and the exit window`

### Task 14: Landing, upper half: hero, the problem, how it works, who it is for, control

**Files:**
- Create: `web/src/landing/sections/Top.tsx`
- Create: `web/src/landing/sections/top.css`
- Test: `web/test/landing/top.test.tsx`

**Depends on:** Task 11, Task 12, Task 13, frontend-landing:1, frontend-landing:2, frontend-landing:3, frontend-landing:4, frontend-data:2, frontend-data:7
**Effort:** medium
**Provides:** `LandingHero({ content }); Problem({ content }); HowItWorks({ content }); Audiences({ content }); Control({ content }); LANDING_NAV; Glyph({ turn })`
**Requires:** `HeroArt({ className }); PlatesArt({ className }); BellArt({ className }); RingArt({ className }); web/src/art/art.css (.art, .art__float)`, `CallsDiagram({ steps }: { steps: readonly DiagramStep[] }); interface DiagramStep { title; call }`, `SiteHeader({ home, nav, children }); Hero({ art, header, children, compact }); Section({ id, tone, label, children }); Split({ label, title, art, children }); TextBlock({ title, children }); Tiles({ columns, children }); StepTile({ kicker, title, children }); TickerTile({ glyph, name, ticker, children }); EditorialTile({ source, category, title, children, link }); PillLink({ href, variant, children }); TextLink({ href, className, children }); Label({ children }); Ghost(); interface NavLink`, `routeHref(route: Route, base?: string): string; type Route = "landing" | "app"; mount(page: ReactNode): void; static pages web/index.html (/) and web/app/index.html (/app/); Landing() placeholder`, `parseCircleRun(raw: unknown): CircleRun; bundledCircleRun(): CircleRun | undefined`, `proofOf(snapshot: Snapshot, circle?: CircleRun): Proof; bundledProof(): Proof | undefined; interface Sale; interface CircleProof`, `landingContent(proof: Proof, base?: string): LandingContent; bundledLandingContent(base?: string): LandingContent | undefined; MOCKS_LINE; amount(base: bigint): string; span(seconds: number): string; REPO_URL; repoFile(path: string): string; repoTag(tag: string): string`, `parseSnapshot(raw: unknown): Snapshot; bundledSnapshot(): Snapshot | undefined`, `class JsonReader(what) { get; has; text; num; bool; amount; list; error }; parseBeats(raw: unknown, reader: JsonReader): Beat[]; Snapshot.beats: Beat[]; Snapshot.lpResult: LpResult; referenceRun(snapshot: Snapshot): ReferenceRun; bundledReferenceRun(): ReferenceRun | undefined; CHAPTERS; SETUP_BEATS`

Visual source: docs/design/frontend-reference.md. Build to it exactly; do not restyle.

Upstream interfaces this task uses (provided by the tasks it depends on):

```text
HeroArt({ className }); PlatesArt({ className }); BellArt({ className }); RingArt({ className }); web/src/art/art.css (.art, .art__float)
CallsDiagram({ steps }: { steps: readonly DiagramStep[] }); interface DiagramStep { title; call }
SiteHeader({ home, nav, children }); Hero({ art, header, children, compact }); Section({ id, tone, label, children }); Split({ label, title, art, children }); TextBlock({ title, children }); Tiles({ columns, children }); StepTile({ kicker, title, children }); TickerTile({ glyph, name, ticker, children }); EditorialTile({ source, category, title, children, link }); PillLink({ href, variant, children }); TextLink({ href, className, children }); Label({ children }); Ghost(); interface NavLink
routeHref(route: Route, base?: string): string; type Route = "landing" | "app"; mount(page: ReactNode): void; static pages web/index.html (/) and web/app/index.html (/app/); Landing() placeholder
parseCircleRun(raw: unknown): CircleRun; bundledCircleRun(): CircleRun | undefined
proofOf(snapshot: Snapshot, circle?: CircleRun): Proof; bundledProof(): Proof | undefined; interface Sale; interface CircleProof
landingContent(proof: Proof, base?: string): LandingContent; bundledLandingContent(base?: string): LandingContent | undefined; MOCKS_LINE; amount(base: bigint): string; span(seconds: number): string; REPO_URL; repoFile(path: string): string; repoTag(tag: string): string
parseSnapshot(raw: unknown): Snapshot; bundledSnapshot(): Snapshot | undefined
class JsonReader(what) { get; has; text; num; bool; amount; list; error }; parseBeats(raw: unknown, reader: JsonReader): Beat[]; Snapshot.beats: Beat[]; Snapshot.lpResult: LpResult; referenceRun(snapshot: Snapshot): ReferenceRun; bundledReferenceRun(): ReferenceRun | undefined; CHAPTERS; SETUP_BEATS
```

Spec section 8.2, the first five sections, each mapped to a band of the reference (`docs/design/frontend-reference.md`, Mapping, rows L1 to L5). Every word comes from `LandingContent` (`landingContent(proof)`, `frontend-landing:4`). The UI adds only section structure (content rule 6): the section labels "The problem" and "Trust and control" (the spec's section names), the header's anchor labels (`LANDING_NAV`) and decorative imagery. It adds no digits: step order is carried by the diagram's arrows and the tiles' bronze calls, not by numbers (content rule 2). The tests build the content from the synthetic fixtures `web/test/fixtures/story-run.json` (`frontend-data:7`) and `web/test/fixtures/circle-run.json` (`frontend-landing:2`).

- [ ] **Step 1: Create `web/test/landing/top.test.tsx`**

```tsx
// @vitest-environment jsdom
import { cleanup, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { parseSnapshot } from "../../src/data/snapshot";
import { parseCircleRun } from "../../src/landing/circle-run";
import { landingContent, MOCKS_LINE } from "../../src/landing/content";
import { proofOf } from "../../src/landing/proof";
import { Audiences, Control, HowItWorks, LANDING_NAV, LandingHero, Problem } from "../../src/landing/sections/Top";
import circle from "../fixtures/circle-run.json";
import story from "../fixtures/story-run.json";

afterEach(cleanup);

const content = landingContent(proofOf(parseSnapshot(story), parseCircleRun(circle)));

describe("LandingHero", () => {
  it("states the promise over the picture, with the mocks line and both actions in the header", () => {
    const { container } = render(<LandingHero content={content} />);
    expect(container.querySelector("section")?.getAttribute("data-section")).toBe("hero");
    expect(screen.getByRole("heading", { level: 1 }).textContent).toBe(content.hero.promise);
    expect(screen.getByText(content.hero.eyebrow).className).toBe("label");
    expect(screen.getByText(content.hero.summary).className).toBe("hero__lede");
    expect(screen.getByText(MOCKS_LINE)).toBeTruthy();
    expect(screen.getByRole("link", { name: "Launch app" }).getAttribute("href")).toBe("/app/");
    expect(screen.getByRole("link", { name: "View source" }).getAttribute("href")).toBe(content.hero.source.href);
    const nav = screen.getByRole("navigation", { name: "Sections" });
    expect(within(nav).getAllByRole("link").map((link) => link.getAttribute("href"))).toEqual(LANDING_NAV.map((link) => link.href));
    expect(container.querySelector(".hero__art svg.art--hero")).not.toBeNull();
  });
});

describe("Problem and How it works", () => {
  it("contrasts the redemption window with the desk beside the plates picture", () => {
    const { container } = render(<Problem content={content} />);
    expect(screen.getByRole("heading", { level: 2, name: content.problem.title })).toBeTruthy();
    expect(screen.getByText(content.problem.window).className).toBe("ticker__name");
    expect(screen.getByText(content.problem.desk).className).toBe("ticker__name");
    expect(container.querySelector(".split__art svg.art--plates")).not.toBeNull();
  });

  it("draws the three calls and gives each its tile and transaction link", () => {
    render(<HowItWorks content={content} />);
    expect(screen.getByRole("figure").getAttribute("aria-label")).toContain("Settle: settle(id)");
    const tiles = screen.getAllByRole("article");
    expect(tiles.map((tile) => tile.querySelector("code")?.textContent)).toEqual(content.how.steps.map((step) => step.call));
    for (const step of content.how.steps) {
      const link = screen.getByRole("link", { name: step.link.label });
      expect(link.getAttribute("href")).toBe(step.link.href);
      expect(link.getAttribute("target")).toBe("_blank");
    }
  });
});

describe("Audiences and Control", () => {
  it("lists the four audiences with their calls", () => {
    render(<Audiences content={content} />);
    const tiles = screen.getAllByRole("article");
    expect(tiles.map((tile) => tile.querySelector(".ticker__name")?.textContent)).toEqual(content.audiences.items.map((item) => item.who));
    expect(tiles.map((tile) => tile.querySelector(".ticker__code")?.textContent)).toEqual(content.audiences.items.map((item) => item.call));
  });

  it("shows the issuer's four controls beside the bell, each with its evidence link", () => {
    const { container } = render(<Control content={content} />);
    expect(container.querySelector(".split__art svg.art--bell")).not.toBeNull();
    expect(screen.getAllByRole("heading", { level: 3 }).map((h) => h.textContent)).toEqual(content.control.items.map((item) => item.title));
    for (const item of content.control.items) if (item.link !== undefined) expect(screen.getByRole("link", { name: item.link.label }).getAttribute("href")).toBe(item.link.href);
  });
});
```

- [ ] **Step 2: Run it and watch it fail**

Run: `npm --prefix web run test -- test/landing/top.test.tsx`
Where: Windows, repo root (PowerShell or Git Bash)
Expected: FAIL: vitest cannot load `src/landing/sections/Top.tsx`, which the next step creates

- [ ] **Step 3: Create `web/src/landing/sections/Top.tsx`**

```tsx
import { BellArt, HeroArt, PlatesArt } from "../../art/Art";
import { CallsDiagram } from "../../art/CallsDiagram";
import { routeHref } from "../../routes";
import { Hero, Label, type NavLink, PillLink, Section, SiteHeader, Split, StepTile, TextBlock, TextLink, TickerTile, Tiles } from "../../site/blocks";
import type { LandingContent } from "../content";
import "./top.css";

/**
 * The landing's upper half (spec section 8.2): hero, the problem, how it works, who it is for, and control.
 * Every word comes from `LandingContent`; the UI adds only section structure: the section labels (the spec's
 * section names), the header's anchor labels and decorative imagery.
 */

type Props = { content: LandingContent };

/** The header's in-page anchors (navigation labels, spec section 8.2 content rule 6). */
export const LANDING_NAV: readonly NavLink[] = [
  { label: "How it works", href: "#how" },
  { label: "Who it is for", href: "#audiences" },
  { label: "Control", href: "#control" },
  { label: "Proof", href: "#proof" },
  { label: "Scope", href: "#scope" },
];

/** A small round metal glyph for a ticker tile; `turn` sets where its lit half faces. Decorative. */
export function Glyph({ turn }: { turn: number }) {
  return (
    <svg viewBox="0 0 32 32" aria-hidden="true" focusable="false">
      <circle cx="16" cy="16" r="15.5" fill="currentColor" opacity="0.12" />
      <circle cx="16" cy="16" r="11" fill="none" stroke="currentColor" strokeWidth="1.5" />
      <path d="M 5 16 A 11 11 0 0 0 27 16 Z" fill="currentColor" transform={`rotate(${turn} 16 16)`} />
    </svg>
  );
}

export function LandingHero({ content }: Props) {
  const { hero } = content;
  return (
    <section className="landing-hero" data-section="hero" aria-label="Afterhours">
      <Hero
        art={<HeroArt />}
        header={
          <SiteHeader home={routeHref("landing")} nav={LANDING_NAV}>
            <PillLink href={hero.source.href}>{hero.source.label}</PillLink>
            <PillLink href={hero.launch.href} variant="solid">
              {hero.launch.label}
            </PillLink>
          </SiteHeader>
        }
      >
        <Label>{hero.eyebrow}</Label>
        <h1 className="hero__title">{hero.promise}</h1>
        <p className="hero__lede">{hero.summary}</p>
        <p className="hero__small">{hero.mocks}</p>
      </Hero>
    </section>
  );
}

export function Problem({ content }: Props) {
  const { problem } = content;
  return (
    <Section id="problem" tone="white" label="The problem">
      <Split label="The problem" title={problem.title} art={<PlatesArt />}>
        <p>{problem.body}</p>
      </Split>
      <Tiles columns={2}>
        <TickerTile glyph={<Glyph turn={180} />} name={problem.window} />
        <TickerTile glyph={<Glyph turn={0} />} name={problem.desk} />
      </Tiles>
    </Section>
  );
}

export function HowItWorks({ content }: Props) {
  const { how } = content;
  return (
    <Section id="how" tone="black" label={how.title}>
      <Split title={how.title} art={<CallsDiagram steps={how.steps} />}>
        <p>{how.intro}</p>
      </Split>
      <Tiles columns={3}>
        {how.steps.map((step) => (
          <StepTile key={step.call} kicker={step.call} title={step.title}>
            <p>{step.body}</p>
            <p>
              <TextLink href={step.link.href} className="link">
                {step.link.label}
              </TextLink>
            </p>
          </StepTile>
        ))}
      </Tiles>
    </Section>
  );
}

const TURNS = [0, 90, 180, 270];

export function Audiences({ content }: Props) {
  const { audiences } = content;
  return (
    <Section id="audiences" tone="black" label={audiences.title}>
      <TextBlock title={audiences.title} />
      <Tiles columns={2}>
        {audiences.items.map((item, index) => (
          <TickerTile key={item.who} glyph={<Glyph turn={TURNS[index % TURNS.length] ?? 0} />} name={item.who} ticker={item.call}>
            <p>{item.body}</p>
          </TickerTile>
        ))}
      </Tiles>
    </Section>
  );
}

export function Control({ content }: Props) {
  const { control } = content;
  return (
    <Section id="control" tone="white" label={control.title}>
      <Split label="Trust and control" title={control.title} art={<BellArt />}>
        <p>{control.intro}</p>
      </Split>
      <Tiles columns={2}>
        {control.items.map((item) => (
          <StepTile key={item.title} title={item.title}>
            <p>{item.body}</p>
            {item.link === undefined ? null : (
              <p>
                <TextLink href={item.link.href} className="link">
                  {item.link.label}
                </TextLink>
              </p>
            )}
          </StepTile>
        ))}
      </Tiles>
    </Section>
  );
}
```

- [ ] **Step 4: Create `web/src/landing/sections/top.css`**

```css
/* Visual source: docs/design/frontend-reference.md. The landing's upper bands: the problem's ticker pair is centred like the reference's asset cells. */
#problem .tile--ticker {
  align-items: center;
  justify-content: center;
  min-height: 128px;
  text-align: center;
}

#problem .ticker {
  justify-content: center;
}
```

- [ ] **Step 5: Run the gate**

Run: `npm --prefix web run test -- test/landing/top.test.tsx test/typecheck.test.ts`
Where: Windows, repo root (PowerShell or Git Bash)
Expected: Test Files  2 passed (2)

- [ ] **Step 6: Commit (orchestrator-performed; no agent runs this)**

The orchestrator re-runs the gate, scope-checks the worktree against `Files:`, and commits exactly those paths with this message.
Message: `feat(web-landing): hero, problem, how it works, audiences and control`

### Task 15: Landing, lower half and the assembled page at /

**Files:**
- Create: `web/src/landing/sections/Lower.tsx`
- Create: `web/src/landing/sections/lower.css`
- Modify: `web/src/landing/Landing.tsx`
- Test: `web/test/landing/landing.test.tsx`

**Depends on:** Task 11, Task 13, Task 14, frontend-landing:1, frontend-landing:2, frontend-landing:3, frontend-landing:4, frontend-data:2, frontend-data:7
**Effort:** medium
**Provides:** `Landing({ content }: { content?: LandingContent | undefined }); Proof({ content }); Scope({ content }); Neighbours({ content }); Closing({ content }); LandingFooter({ content })`
**Requires:** `HeroArt({ className }); PlatesArt({ className }); BellArt({ className }); RingArt({ className }); web/src/art/art.css (.art, .art__float)`, `SiteHeader({ home, nav, children }); Hero({ art, header, children, compact }); Section({ id, tone, label, children }); Split({ label, title, art, children }); TextBlock({ title, children }); Tiles({ columns, children }); StepTile({ kicker, title, children }); TickerTile({ glyph, name, ticker, children }); EditorialTile({ source, category, title, children, link }); PillLink({ href, variant, children }); TextLink({ href, className, children }); Label({ children }); Ghost(); interface NavLink`, `LandingHero({ content }); Problem({ content }); HowItWorks({ content }); Audiences({ content }); Control({ content }); LANDING_NAV; Glyph({ turn })`, `routeHref(route: Route, base?: string): string; type Route = "landing" | "app"; mount(page: ReactNode): void; static pages web/index.html (/) and web/app/index.html (/app/); Landing() placeholder`, `parseCircleRun(raw: unknown): CircleRun; bundledCircleRun(): CircleRun | undefined`, `proofOf(snapshot: Snapshot, circle?: CircleRun): Proof; bundledProof(): Proof | undefined; interface Sale; interface CircleProof`, `landingContent(proof: Proof, base?: string): LandingContent; bundledLandingContent(base?: string): LandingContent | undefined; MOCKS_LINE; amount(base: bigint): string; span(seconds: number): string; REPO_URL; repoFile(path: string): string; repoTag(tag: string): string`, `parseSnapshot(raw: unknown): Snapshot; bundledSnapshot(): Snapshot | undefined`, `class JsonReader(what) { get; has; text; num; bool; amount; list; error }; parseBeats(raw: unknown, reader: JsonReader): Beat[]; Snapshot.beats: Beat[]; Snapshot.lpResult: LpResult; referenceRun(snapshot: Snapshot): ReferenceRun; bundledReferenceRun(): ReferenceRun | undefined; CHAPTERS; SETUP_BEATS`

Visual source: docs/design/frontend-reference.md. Build to it exactly; do not restyle.

Upstream interfaces this task uses (provided by the tasks it depends on):

```text
HeroArt({ className }); PlatesArt({ className }); BellArt({ className }); RingArt({ className }); web/src/art/art.css (.art, .art__float)
SiteHeader({ home, nav, children }); Hero({ art, header, children, compact }); Section({ id, tone, label, children }); Split({ label, title, art, children }); TextBlock({ title, children }); Tiles({ columns, children }); StepTile({ kicker, title, children }); TickerTile({ glyph, name, ticker, children }); EditorialTile({ source, category, title, children, link }); PillLink({ href, variant, children }); TextLink({ href, className, children }); Label({ children }); Ghost(); interface NavLink
LandingHero({ content }); Problem({ content }); HowItWorks({ content }); Audiences({ content }); Control({ content }); LANDING_NAV; Glyph({ turn })
routeHref(route: Route, base?: string): string; type Route = "landing" | "app"; mount(page: ReactNode): void; static pages web/index.html (/) and web/app/index.html (/app/); Landing() placeholder
parseCircleRun(raw: unknown): CircleRun; bundledCircleRun(): CircleRun | undefined
proofOf(snapshot: Snapshot, circle?: CircleRun): Proof; bundledProof(): Proof | undefined; interface Sale; interface CircleProof
landingContent(proof: Proof, base?: string): LandingContent; bundledLandingContent(base?: string): LandingContent | undefined; MOCKS_LINE; amount(base: bigint): string; span(seconds: number): string; REPO_URL; repoFile(path: string): string; repoTag(tag: string): string
parseSnapshot(raw: unknown): Snapshot; bundledSnapshot(): Snapshot | undefined
class JsonReader(what) { get; has; text; num; bool; amount; list; error }; parseBeats(raw: unknown, reader: JsonReader): Beat[]; Snapshot.beats: Beat[]; Snapshot.lpResult: LpResult; referenceRun(snapshot: Snapshot): ReferenceRun; bundledReferenceRun(): ReferenceRun | undefined; CHAPTERS; SETUP_BEATS
```

Spec section 8.2's remaining sections (the proof, honest scope and LP risks, neighbours, the closing call to action, the footer; Mapping rows L6 to L11), and the page itself: `Landing` replaces `frontend-landing:1`'s placeholder and its test (spec section 8.5) and renders `bundledLandingContent()`. `web/src/main.tsx` already mounts `<Landing />`, so it does not change. The test holds the rendered page, not only the content module, to the content rules: every section in order, every `href` is the content's, a route or an in-page anchor, every number in every text node is read from the evidence (the `frontend-landing:4` helpers in `web/test/support/provenance.ts`), and the only pictures are the drawn ones. Before a reference run is recorded there is no evidence, so the page shows only the mocks line and the way into the app.

- [ ] **Step 1: Replace `web/test/landing/landing.test.tsx` (the placeholder's test becomes the page's)**

```tsx
// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { parseSnapshot } from "../../src/data/snapshot";
import { parseCircleRun } from "../../src/landing/circle-run";
import { landingContent, MOCKS_LINE } from "../../src/landing/content";
import { Landing } from "../../src/landing/Landing";
import { proofOf } from "../../src/landing/proof";
import { LANDING_NAV } from "../../src/landing/sections/Top";
import { routeHref } from "../../src/routes";
import circle from "../fixtures/circle-run.json";
import story from "../fixtures/story-run.json";
import { evidenceDates, evidenceNumbers, hrefsIn, numbersIn } from "../support/provenance";

afterEach(cleanup);

const proof = proofOf(parseSnapshot(story), parseCircleRun(circle));
const content = landingContent(proof);
const SECTIONS = ["hero", "problem", "how", "audiences", "control", "proof", "scope", "risks", "neighbours", "closing", "footer"];

/** Every text node on the page, one by one, so adjacent elements never merge into a false number. */
function textNodes(root: Node): string[] {
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  const found: string[] = [];
  for (let node = walker.nextNode(); node !== null; node = walker.nextNode()) if (node.textContent?.trim()) found.push(node.textContent);
  return found;
}

describe("Landing", () => {
  it("renders every section of spec section 8.2 in order, the promise as the page title", () => {
    const { container } = render(<Landing content={content} />);
    expect([...container.querySelectorAll("[data-section]")].map((el) => el.getAttribute("data-section"))).toEqual(SECTIONS);
    expect(screen.getByRole("heading", { level: 1 }).textContent).toBe(content.hero.promise);
    for (const anchor of LANDING_NAV) expect(container.querySelector(anchor.href)).not.toBeNull();
  });

  it("shows the proof's figures, the Circle run and the mocks line on the hero and in the footer", () => {
    render(<Landing content={content} />);
    for (const figure of content.proof.figures) expect(screen.getByRole("heading", { level: 3, name: figure.value })).toBeTruthy();
    expect(screen.getByRole("heading", { name: content.proof.circle?.title ?? "" })).toBeTruthy();
    expect(screen.getAllByText(MOCKS_LINE)).toHaveLength(2);
    expect(screen.getByText(content.proof.label).className).toBe("label");
    expect(screen.getAllByText(/^License: Apache-2\.0$/)).toHaveLength(1);
  });

  it("adds no links: every href is the content's, a route, or an in-page anchor", () => {
    const { container } = render(<Landing content={content} />);
    const allowed = new Set([...hrefsIn(content), routeHref("landing"), routeHref("app"), ...LANDING_NAV.map((link) => link.href)]);
    const links = [...container.querySelectorAll("a")];
    expect(links.length).toBeGreaterThan(20);
    for (const link of links) {
      const href = link.getAttribute("href") ?? "";
      expect(allowed.has(href), `${href} is not from the content`).toBe(true);
      expect(link.getAttribute("target")).toBe(/^https?:/.test(href) ? "_blank" : null);
    }
    expect(screen.getAllByRole("link", { name: "Launch app" }).map((link) => link.getAttribute("href"))).toEqual(["/app/", "/app/"]);
  });

  it("adds no numbers: every figure on the page is read from the evidence", () => {
    const { container } = render(<Landing content={content} />);
    const allowed = evidenceNumbers(proof);
    const dates = evidenceDates(proof);
    for (const text of textNodes(container)) {
      for (const n of numbersIn(text, dates)) expect(allowed.has(n), `"${n}" in "${text}" is not read from the evidence`).toBe(true);
    }
  });

  it("uses only its own drawn imagery: no image files and no third-party marks", () => {
    const { container } = render(<Landing content={content} />);
    expect(container.querySelector("img, image, picture, video, iframe")).toBeNull();
    for (const svg of container.querySelectorAll("svg")) expect(svg.getAttribute("aria-hidden")).toBe("true");
    expect(container.querySelectorAll("svg.art")).toHaveLength(3);
  });

  it("leaves the Circle run out when none is bundled", () => {
    const { container } = render(<Landing content={landingContent(proofOf(parseSnapshot(story)))} />);
    expect(container.textContent).not.toContain("Circle");
  });

  it("builds from the committed evidence by default", () => {
    render(<Landing />);
    expect(screen.getByRole("heading", { level: 1 }).textContent).toBe("Dollar exits for tokenized-fund shares, any day, any hour.");
    expect(screen.getByRole("heading", { level: 3, name: "SellerNotAuthorized" })).toBeTruthy();
  });
});
```

- [ ] **Step 2: Run it and watch it fail**

Run: `npm --prefix web run test -- test/landing/landing.test.tsx`
Where: Windows, repo root (PowerShell or Git Bash)
Expected: FAIL: the placeholder `Landing` renders none of the sections and its heading is not the promise

- [ ] **Step 3: Create `web/src/landing/sections/Lower.tsx`**

```tsx
import type { ReactNode } from "react";
import { EditorialTile, Ghost, Label, PillLink, Section, StepTile, TextBlock, TextLink, Tiles } from "../../site/blocks";
import type { LandingContent } from "../content";
import "./lower.css";

/**
 * The landing's lower half (spec section 8.2): the proof, honest scope and LP risks, the neighbours, the
 * closing call to action and the footer. Every word comes from `LandingContent`.
 */

type Props = { content: LandingContent };

/** The paper heading cell: an optional bronze label, a 40 px title, a paragraph and a row of pills. */
function Lead({ label, title, children, pills }: { label?: string; title: string; children: ReactNode; pills: ReactNode }) {
  return (
    <div className="lead">
      {label === undefined ? null : <Label>{label}</Label>}
      <h2 className="lead__title">{title}</h2>
      <div className="lead__body">{children}</div>
      <div className="lead__pills">{pills}</div>
    </div>
  );
}

export function Proof({ content }: Props) {
  const { proof } = content;
  return (
    <Section id="proof" tone="paper" label={proof.title}>
      <Lead
        label={proof.label}
        title={proof.title}
        pills={proof.links.map((link) => (
          <PillLink key={link.href} href={link.href}>
            {link.label}
          </PillLink>
        ))}
      >
        <p>{proof.intro}</p>
      </Lead>
      <Tiles columns={3}>
        {proof.figures.map((figure) => (
          <EditorialTile key={figure.label} source={figure.label} category={figure.unit} title={figure.value} link={figure.link}>
            <p>{figure.note}</p>
          </EditorialTile>
        ))}
        {proof.circle === undefined ? null : (
          <EditorialTile title={proof.circle.title}>
            <p>{proof.circle.body}</p>
            <ul className="link-list">
              {proof.circle.links.map((link) => (
                <li key={link.href}>
                  <TextLink href={link.href} className="link">
                    {link.label}
                  </TextLink>
                </li>
              ))}
            </ul>
          </EditorialTile>
        )}
      </Tiles>
    </Section>
  );
}

export function Scope({ content }: Props) {
  const { scope } = content;
  return (
    <>
      <Section id="scope" tone="white" label={scope.title}>
        <TextBlock title={scope.title}>
          <ul className="rows">
            {scope.items.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </TextBlock>
      </Section>
      <Section id="risks" tone="black" label={scope.risksTitle}>
        <TextBlock title={scope.risksTitle} />
        <Tiles columns={3}>
          {scope.risks.map((risk) => (
            <StepTile key={risk.title} title={risk.title}>
              <p>{risk.body}</p>
            </StepTile>
          ))}
        </Tiles>
      </Section>
    </>
  );
}

export function Neighbours({ content }: Props) {
  const { neighbours } = content;
  return (
    <Section id="neighbours" tone="white" label={neighbours.title}>
      <TextBlock title={neighbours.title}>
        <p>{neighbours.intro}</p>
      </TextBlock>
      <Tiles columns={2}>
        {neighbours.items.map((item) => (
          <StepTile key={item.title} title={item.title}>
            <p>{item.body}</p>
          </StepTile>
        ))}
      </Tiles>
      <p className="position">{neighbours.position}</p>
    </Section>
  );
}

export function Closing({ content }: Props) {
  const { closing } = content;
  return (
    <Section id="closing" tone="paper" label={closing.title}>
      <Lead
        title={closing.title}
        pills={
          <>
            <PillLink href={closing.launch.href} variant="solid">
              {closing.launch.label}
            </PillLink>
            <PillLink href={closing.source.href}>{closing.source.label}</PillLink>
          </>
        }
      >
        <p>{closing.line}</p>
      </Lead>
    </Section>
  );
}

export function LandingFooter({ content }: Props) {
  const { footer } = content;
  return (
    <footer className="site-footer band band--ink" data-section="footer">
      <div className="site-footer__top">
        <nav className="site-footer__links" aria-label="Links">
          <Label>Afterhours</Label>
          <ul>
            {footer.links.map((link) => (
              <li key={link.href}>
                <TextLink href={link.href}>{link.label}</TextLink>
              </li>
            ))}
          </ul>
        </nav>
        <p className="site-footer__statement">{footer.mocks}</p>
      </div>
      <p className="site-footer__legal">License: {footer.license}</p>
      <Ghost />
    </footer>
  );
}
```

- [ ] **Step 4: Create `web/src/landing/sections/lower.css`**

```css
/* Visual source: docs/design/frontend-reference.md. Paper heading cells, ruled rows, the position line and the charcoal footer. */
.lead {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: var(--space-8);
  padding: var(--space-split);
}

.lead__title {
  max-width: 880px;
  font-size: var(--text-title);
  line-height: var(--lh-title);
  font-weight: var(--weight-regular);
}

.lead__body {
  max-width: 880px;
  color: var(--body);
}

.lead__pills {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-3);
}

.rows {
  display: grid;
  margin: 0;
  padding: 0;
  list-style: none;
  border-bottom: 1px solid var(--rule);
}

.rows li {
  padding-block: var(--space-4);
  border-top: 1px solid var(--rule);
  color: var(--band-fg);
}

.link-list {
  display: grid;
  gap: var(--space-2);
  margin: 0;
  padding: 0;
  list-style: none;
}

.position {
  padding: var(--space-8) var(--space-split);
  border-top: 1px solid var(--rule);
  font-size: var(--text-step);
  line-height: var(--lh-step);
}

.site-footer {
  position: relative;
  min-height: 720px;
  padding: var(--space-split) var(--space-split) 0;
  overflow: hidden;
}

.site-footer__top {
  position: relative;
  z-index: 1;
  display: grid;
  gap: var(--space-16);
}

@media (min-width: 900px) {
  .site-footer__top {
    grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
  }
}

.site-footer__links .label {
  color: var(--color-body-on-dark);
}

.site-footer__links ul {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, max-content));
  column-gap: var(--space-16);
  row-gap: var(--space-4);
  margin: 20px 0 0;
  padding: 0;
  list-style: none;
}

.site-footer__links a {
  color: var(--color-on-dark);
  font-size: var(--text-small);
  line-height: var(--lh-small);
  text-decoration: none;
}

.site-footer__links a:hover {
  text-decoration: underline;
  text-underline-offset: 3px;
}

.site-footer__statement {
  max-width: 560px;
  font-size: var(--text-step);
  line-height: 32px;
}

.site-footer__legal {
  position: relative;
  z-index: 1;
  margin-top: 280px;
  padding-bottom: var(--space-16);
  font-size: var(--text-label);
  line-height: var(--lh-label);
  color: var(--color-legal-on-dark);
}

@media (max-width: 899px) {
  .site-footer {
    min-height: 0;
  }

  .site-footer__links ul {
    grid-template-columns: minmax(0, 1fr);
  }

  .site-footer__legal {
    margin-top: 160px;
  }
}
```

- [ ] **Step 5: Replace `web/src/landing/Landing.tsx` (the placeholder becomes the page)**

```tsx
import { HeroArt } from "../art/Art";
import { routeHref } from "../routes";
import { Hero, PillLink, SiteHeader } from "../site/blocks";
import { bundledLandingContent, type LandingContent, MOCKS_LINE } from "./content";
import { Closing, LandingFooter, Neighbours, Proof, Scope } from "./sections/Lower";
import { Audiences, Control, HowItWorks, LandingHero, Problem } from "./sections/Top";

/**
 * The landing page at `/` (spec section 8.2), built to docs/design/frontend-reference.md. It renders
 * `bundledLandingContent()` (or the `content` given) and adds no claims of its own: all words, numbers
 * and links come from `landing/content.ts`. It is static: nothing here is read from the network.
 */
export function Landing({ content = bundledLandingContent() }: { content?: LandingContent | undefined }) {
  if (content === undefined) return <NoEvidence />;
  return (
    <>
      <LandingHero content={content} />
      <main>
        <Problem content={content} />
        <HowItWorks content={content} />
        <Audiences content={content} />
        <Control content={content} />
        <Proof content={content} />
        <Scope content={content} />
        <Neighbours content={content} />
        <Closing content={content} />
      </main>
      <LandingFooter content={content} />
    </>
  );
}

/** Before the first recorded reference run there is no evidence to show, so the page claims nothing but the mocks line. */
function NoEvidence() {
  return (
    <Hero art={<HeroArt />} header={<SiteHeader home={routeHref("landing")} />}>
      <h1 className="hero__title">Afterhours</h1>
      <p className="hero__small">{MOCKS_LINE}</p>
      <PillLink href={routeHref("app")} variant="solid">
        Launch app
      </PillLink>
    </Hero>
  );
}
```

- [ ] **Step 6: Run the gate**

Run: `npm --prefix web run test -- test/landing/landing.test.tsx test/landing/top.test.tsx test/typecheck.test.ts`
Where: Windows, repo root (PowerShell or Git Bash)
Expected: Test Files  3 passed (3)

- [ ] **Step 7: Commit (orchestrator-performed; no agent runs this)**

The orchestrator re-runs the gate, scope-checks the worktree against `Files:`, and commits exactly those paths with this message.
Message: `feat(web-landing): proof, scope, neighbours, closing and footer; the landing at /`

### Task 16: Exit window re-skin: the shared header and hero, and the authorization picture

**Files:**
- Modify: `web/src/ui/Masthead.tsx`
- Modify: `web/src/ui/masthead.css`
- Modify: `web/src/ui/DeskPanels.tsx`
- Modify: `web/src/ui/desk.css`
- Test: `web/test/ui/masthead.test.tsx`
- Test: `web/test/ui/desk.test.tsx`

**Depends on:** Task 3, Task 4, Task 5, Task 11, Task 13, frontend-landing:1, frontend-data:2, frontend-data:5
**Effort:** medium
**Provides:** `Masthead({ onRefresh, refreshing }) in the shared header and hero, linking home through routeHref("landing"); AuthorizationPanel({ model }) over RingArt`
**Requires:** `Band({ tone, label, children }); Cell({ panel, name, source, state, className, children }); Figure({ value, unit }); Facts({ children }); Fact({ term, children }); ExternalLink({ href, children }); PillButton({ onClick, disabled, children }); type Tone`, `Masthead({ onRefresh, refreshing }); SourceBanner({ state }: { state: ExitWindowState })`, `IdentityPanel({ model }); AuthorizationPanel({ model })`, `HeroArt({ className }); PlatesArt({ className }); BellArt({ className }); RingArt({ className }); web/src/art/art.css (.art, .art__float)`, `SiteHeader({ home, nav, children }); Hero({ art, header, children, compact }); Section({ id, tone, label, children }); Split({ label, title, art, children }); TextBlock({ title, children }); Tiles({ columns, children }); StepTile({ kicker, title, children }); TickerTile({ glyph, name, ticker, children }); EditorialTile({ source, category, title, children, link }); PillLink({ href, variant, children }); TextLink({ href, className, children }); Label({ children }); Ghost(); interface NavLink`, `routeHref(route: Route, base?: string): string; type Route = "landing" | "app"; mount(page: ReactNode): void; static pages web/index.html (/) and web/app/index.html (/app/); Landing() placeholder`, `parseSnapshot(raw: unknown): Snapshot; bundledSnapshot(): Snapshot | undefined`, `composeModel(snapshot: Snapshot, live: LiveInputs): ExitWindowModel; snapshotModel(snapshot: Snapshot, reason: FallbackReason): ExitWindowModel`

Visual source: docs/design/frontend-reference.md. Build to it exactly; do not restyle.

Upstream interfaces this task uses (provided by the tasks it depends on):

```text
Band({ tone, label, children }); Cell({ panel, name, source, state, className, children }); Figure({ value, unit }); Facts({ children }); Fact({ term, children }); ExternalLink({ href, children }); PillButton({ onClick, disabled, children }); type Tone
Masthead({ onRefresh, refreshing }); SourceBanner({ state }: { state: ExitWindowState })
IdentityPanel({ model }); AuthorizationPanel({ model })
HeroArt({ className }); PlatesArt({ className }); BellArt({ className }); RingArt({ className }); web/src/art/art.css (.art, .art__float)
SiteHeader({ home, nav, children }); Hero({ art, header, children, compact }); Section({ id, tone, label, children }); Split({ label, title, art, children }); TextBlock({ title, children }); Tiles({ columns, children }); StepTile({ kicker, title, children }); TickerTile({ glyph, name, ticker, children }); EditorialTile({ source, category, title, children, link }); PillLink({ href, variant, children }); TextLink({ href, className, children }); Label({ children }); Ghost(); interface NavLink
routeHref(route: Route, base?: string): string; type Route = "landing" | "app"; mount(page: ReactNode): void; static pages web/index.html (/) and web/app/index.html (/app/); Landing() placeholder
parseSnapshot(raw: unknown): Snapshot; bundledSnapshot(): Snapshot | undefined
composeModel(snapshot: Snapshot, live: LiveInputs): ExitWindowModel; snapshotModel(snapshot: Snapshot, reason: FallbackReason): ExitWindowModel
```

Spec section 8.5 (`frontend-ui:4` and `:5` re-skin). The exit window takes the landing's header and hero: the wordmark and a "Home" anchor link back to `/` through `routeHref("landing")` (spec section 8.1, cross-navigation), the Testnet tag and the Refresh pill sit where the landing has its pills, and the hero shows the ruled-rolls picture behind the unchanged title and lede (a compact hero). The Issuer authorization cell is the split cell's image half: the ring picture fills it behind the state; under the deauthorized warning the picture is removed and the cell turns danger red as before. Below 900 px the picture joins the cell's flow. Titles, wording, data and every other panel are unchanged; `frontend-ui:6` and `:7` take the re-skin from the tokens alone (Task 10) and need no change of their own.

- [ ] **Step 1: Replace `web/test/ui/masthead.test.tsx` (adds the link home and the hero picture)**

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
  it("titles the page over the hero picture, links back to the landing and refreshes on demand", () => {
    const refresh = vi.fn();
    const { container } = render(<Masthead onRefresh={refresh} />);
    expect(screen.getByRole("heading", { level: 1 }).textContent).toBe("Afterhours exit window");
    expect(screen.getByRole("link", { name: "Afterhours" }).getAttribute("href")).toBe("/");
    expect(screen.getByRole("link", { name: "Home" }).getAttribute("href")).toBe("/");
    expect(container.querySelector(".hero.hero--compact .hero__art svg.art--hero")).not.toBeNull();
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

- [ ] **Step 2: Replace `web/test/ui/desk.test.tsx` (adds the ring picture and its removal when deauthorized)**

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
  it("shows the issuer's authorization over the ring picture", () => {
    render(<AuthorizationPanel model={snap} />);
    const panel = screen.getByRole("article", { name: "Issuer authorization" });
    expect(within(panel).getByText("Issuer-authorized")).toBeTruthy();
    expect(panel.getAttribute("data-state")).toBeNull();
    expect(panel.querySelector(".auth__art svg.art--ring")).not.toBeNull();
  });

  it("warns when the issuer deauthorizes the desk", () => {
    render(<AuthorizationPanel model={revoked} />);
    const panel = screen.getByRole("article", { name: "Issuer authorization" });
    expect(within(panel).getByText("Deauthorized by issuer")).toBeTruthy();
    expect(panel.getAttribute("data-state")).toBe("revoked");
    expect(panel.getAttribute("data-source")).toBe("live");
    expect(panel.className).toBe("cell auth auth--revoked");
    expect(panel.querySelector(".auth__art")).toBeNull();
  });
});
```

- [ ] **Step 3: Run it and watch it fail**

Run: `npm --prefix web run test -- test/ui/masthead.test.tsx test/ui/desk.test.tsx`
Where: Windows, repo root (PowerShell or Git Bash)
Expected: FAIL: the masthead has no link named Home and the authorization cell has no `.auth__art` yet

- [ ] **Step 4: Replace `web/src/ui/Masthead.tsx`**

```tsx
import { HeroArt } from "../art/Art";
import { routeHref } from "../routes";
import { Hero, SiteHeader } from "../site/blocks";
import { PillButton } from "./Cell";
import "./masthead.css";

/**
 * The exit window's header and hero, in the landing's system: the wordmark and "Home" link back to `/`,
 * the Testnet tag and the Refresh pill. Without `onRefresh` (nothing to refresh) the button is hidden.
 */
export function Masthead({ onRefresh, refreshing = false }: { onRefresh?: (() => void) | undefined; refreshing?: boolean }) {
  const home = routeHref("landing");
  return (
    <div className="masthead">
      <Hero
        compact
        art={<HeroArt />}
        header={
          <SiteHeader home={home} nav={[{ label: "Home", href: home }]}>
            <span className="masthead__net">Testnet</span>
            {onRefresh === undefined ? null : (
              <PillButton onClick={onRefresh} disabled={refreshing}>
                {refreshing ? "Refreshing…" : "Refresh"}
              </PillButton>
            )}
          </SiteHeader>
        }
      >
        <h1 className="hero__title">Afterhours exit window</h1>
        <p className="hero__lede">
          A read-only view of the reference exit desk on Stellar testnet: LP cash buys tokenized-fund shares at the published NAV, at any hour,
          while the fund&apos;s issuer authorizes the desk.
        </p>
      </Hero>
    </div>
  );
}
```

- [ ] **Step 5: Replace `web/src/ui/masthead.css` (the bar and hero styles move to the site blocks; the Testnet tag and the Source banner stay)**

```css
/* Visual source: docs/design/frontend-reference.md. The Testnet tag in the shared header, and the Source banner strip. */
.masthead__net {
  font-size: var(--text-label);
  line-height: var(--lh-label);
  font-weight: var(--weight-label);
  letter-spacing: var(--tracking-label);
  text-transform: uppercase;
  color: var(--tag);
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

- [ ] **Step 6: Replace `web/src/ui/DeskPanels.tsx`**

```tsx
import { RingArt } from "../art/Art";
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

/** Issuer authorization: "issuer-authorized" over the ring picture (the split cell's image half), or the deauthorized warning state. */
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
      {revoked ? null : (
        <div className="auth__art">
          <RingArt />
        </div>
      )}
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

- [ ] **Step 7: Replace `web/src/ui/desk.css`**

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
  position: relative;
  overflow: hidden;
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

.auth__art {
  position: absolute;
  inset: 0;
}

.auth .cell__head,
.auth .cell__meta,
.auth__state,
.auth__note {
  position: relative;
  z-index: 1;
}

/* Below 900 px the picture joins the cell's flow, between the source line and the state, as the reference stacks its image half. */
@media (max-width: 899px) {
  .auth .cell__body {
    padding-top: var(--space-4);
  }

  .auth__art {
    position: relative;
    inset: auto;
    height: 200px;
    margin-inline: calc(-1 * var(--space-cell-x));
  }
}
```

- [ ] **Step 8: Run the gate**

Run: `npm --prefix web run test -- test/ui/masthead.test.tsx test/ui/desk.test.tsx test/typecheck.test.ts`
Where: Windows, repo root (PowerShell or Git Bash)
Expected: Test Files  3 passed (3)

- [ ] **Step 9: Commit (orchestrator-performed; no agent runs this)**

The orchestrator re-runs the gate, scope-checks the worktree against `Files:`, and commits exactly those paths with this message.
Message: `style(web-ui): exit window in the landing's header and hero, ring picture in the authorization cell`

### Task 17: Reference run panel and the assembled exit window at /app/

**Files:**
- Modify: `web/src/ui/Cell.tsx`
- Create: `web/src/ui/ReferencePanel.tsx`
- Create: `web/src/ui/reference.css`
- Modify: `web/src/App.tsx`
- Test: `web/test/ui/reference-panel.test.tsx`
- Test: `web/test/ui/app.test.tsx`

**Depends on:** Task 2, Task 3, Task 8, Task 16, frontend-data:2, frontend-data:5, frontend-data:7, frontend-landing:4
**Effort:** medium
**Provides:** `ReferencePanel({ run }: { run: ReferenceRun }); interface RecordSource { kind: "record"; recordedAt }; Cell source: PanelSource | RecordSource | "static" | undefined; App({ load }) with the Reference run panel`
**Requires:** `formatUnits(base: bigint, places: number): string; shortKey(id: string): string; explorerUrl(kind: ExplorerKind, id: string): string; addressUrl(id: string): string; formatUtc(at: string | number): string; formatTime(at: Date): string; formatDuration(seconds: number): string; formatBps(bps: number): string; REASON_TEXT: Record<FallbackReason, string>; sourceLine(source: PanelSource): string; sourceTag(source: PanelSource | undefined): "Loading" | "Live" | "Snapshot"`, `Band({ tone, label, children }); Cell({ panel, name, source, state, className, children }); Figure({ value, unit }); Facts({ children }); Fact({ term, children }); ExternalLink({ href, children }); PillButton({ onClick, disabled, children }); type Tone`, `App({ load }: { load?: () => Promise<ExitWindowModel> }); Disclosure(); MOCKS_DISCLOSURE`, `Masthead({ onRefresh, refreshing }) in the shared header and hero, linking home through routeHref("landing"); AuthorizationPanel({ model }) over RingArt`, `parseSnapshot(raw: unknown): Snapshot; bundledSnapshot(): Snapshot | undefined`, `composeModel(snapshot: Snapshot, live: LiveInputs): ExitWindowModel; snapshotModel(snapshot: Snapshot, reason: FallbackReason): ExitWindowModel`, `class JsonReader(what) { get; has; text; num; bool; amount; list; error }; parseBeats(raw: unknown, reader: JsonReader): Beat[]; Snapshot.beats: Beat[]; Snapshot.lpResult: LpResult; referenceRun(snapshot: Snapshot): ReferenceRun; bundledReferenceRun(): ReferenceRun | undefined; CHAPTERS; SETUP_BEATS`, `landingContent(proof: Proof, base?: string): LandingContent; bundledLandingContent(base?: string): LandingContent | undefined; MOCKS_LINE; amount(base: bigint): string; span(seconds: number): string; REPO_URL; repoFile(path: string): string; repoTag(tag: string): string`

Visual source: docs/design/frontend-reference.md. Build to it exactly; do not restyle.

Upstream interfaces this task uses (provided by the tasks it depends on):

```text
formatUnits(base: bigint, places: number): string; shortKey(id: string): string; explorerUrl(kind: ExplorerKind, id: string): string; addressUrl(id: string): string; formatUtc(at: string | number): string; formatTime(at: Date): string; formatDuration(seconds: number): string; formatBps(bps: number): string; REASON_TEXT: Record<FallbackReason, string>; sourceLine(source: PanelSource): string; sourceTag(source: PanelSource | undefined): "Loading" | "Live" | "Snapshot"
Band({ tone, label, children }); Cell({ panel, name, source, state, className, children }); Figure({ value, unit }); Facts({ children }); Fact({ term, children }); ExternalLink({ href, children }); PillButton({ onClick, disabled, children }); type Tone
App({ load }: { load?: () => Promise<ExitWindowModel> }); Disclosure(); MOCKS_DISCLOSURE
Masthead({ onRefresh, refreshing }) in the shared header and hero, linking home through routeHref("landing"); AuthorizationPanel({ model }) over RingArt
parseSnapshot(raw: unknown): Snapshot; bundledSnapshot(): Snapshot | undefined
composeModel(snapshot: Snapshot, live: LiveInputs): ExitWindowModel; snapshotModel(snapshot: Snapshot, reason: FallbackReason): ExitWindowModel
class JsonReader(what) { get; has; text; num; bool; amount; list; error }; parseBeats(raw: unknown, reader: JsonReader): Beat[]; Snapshot.beats: Beat[]; Snapshot.lpResult: LpResult; referenceRun(snapshot: Snapshot): ReferenceRun; bundledReferenceRun(): ReferenceRun | undefined; CHAPTERS; SETUP_BEATS
landingContent(proof: Proof, base?: string): LandingContent; bundledLandingContent(base?: string): LandingContent | undefined; MOCKS_LINE; amount(base: bigint): string; span(seconds: number): string; REPO_URL; repoFile(path: string): string; repoTag(tag: string): string
```

Spec section 8.3's added panel and section 8.5's `frontend-ui:8` rework. The Reference run panel shows the recorded run from `bundledReferenceRun()` (`frontend-data:7`): the setup beats, then the nine chapters titled as `npm run demo` prints them, each transaction with its label, status, ledger and tx link (the refused exit as failed with `SellerNotAuthorized`), then the LP's result, with amounts printed exactly by `amount()` (`frontend-landing:4`). The panel is the record, not a fallback, so `Cell` gains a `RecordSource`: tagged Snapshot, with the source line "Snapshot · reference run of <recordedAt>" and no fallback reason. It sits on a white band between Recent exits and the disclosure, so `test/ui/app.test.tsx`'s panel list grows by one. `App` keeps its signature and is mounted at `/app/` by `web/src/app-main.tsx` (`frontend-landing:1`).

- [ ] **Step 1: Create `web/test/ui/reference-panel.test.tsx`**

```tsx
// @vitest-environment jsdom
import { cleanup, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { referenceRun } from "../../src/data/reference-run";
import { parseSnapshot } from "../../src/data/snapshot";
import { Cell } from "../../src/ui/Cell";
import { ReferencePanel } from "../../src/ui/ReferencePanel";
import story from "../fixtures/story-run.json";

afterEach(cleanup);

const run = referenceRun(parseSnapshot(story));

describe("Cell with a recorded source", () => {
  it("is tagged Snapshot with the recorded time and no fallback reason", () => {
    render(
      <Cell panel="reference-run" name="Reference run" source={{ kind: "record", recordedAt: "2026-12-27T10:00:00.000Z" }}>
        <p>body</p>
      </Cell>,
    );
    const cell = screen.getByRole("article", { name: "Reference run" });
    expect(cell.getAttribute("data-source")).toBe("snapshot");
    expect(screen.getByText("Snapshot").className).toBe("cell__tag");
    expect(screen.getByText("Snapshot · reference run of 2026-12-27 10:00 UTC").className).toBe("cell__meta");
  });
});

describe("ReferencePanel", () => {
  it("lists the setup and the nine chapters with every recorded transaction", () => {
    render(<ReferencePanel run={run} />);
    const panel = screen.getByRole("article", { name: "Reference run" });
    expect(panel.getAttribute("data-panel")).toBe("reference-run");
    expect(panel.getAttribute("data-source")).toBe("snapshot");
    expect(within(panel).getByText("Snapshot · reference run of 2026-12-27 09:42 UTC")).toBeTruthy();
    expect(within(panel).getByText(`${run.transactions} transactions · ledgers ${run.deployedLedger} to ${run.finalLedger}`)).toBeTruthy();
    const headings = within(panel).getAllByRole("heading", { level: 3 }).map((h) => h.textContent);
    expect(headings).toEqual(["Setup (mocks)", ...run.chapters.map((chapter) => chapter.title), "The LP's result"]);
    expect(panel.querySelectorAll(".ref__beat")).toHaveLength(run.transactions);
    expect(within(panel).getByText("Step 10")).toBeTruthy();
  });

  it("shows the refused exit as failed with its contract error, and links every transaction", () => {
    render(<ReferencePanel run={run} />);
    const failed = document.querySelectorAll('.ref__beat[data-status="failed"]');
    expect(failed).toHaveLength(1);
    expect(failed[0]?.textContent).toContain("Failed · SellerNotAuthorized (code 4)");
    expect(failed[0]?.textContent).toContain("ledger 1014");
    const links = [...document.querySelectorAll(".ref__beat a")];
    expect(links).toHaveLength(run.transactions);
    for (const link of links) {
      expect(link.getAttribute("href")).toMatch(/^https:\/\/stellar\.expert\/explorer\/testnet\/tx\/[0-9a-f]{64}$/);
      expect(link.getAttribute("target")).toBe("_blank");
    }
  });

  it("ends with the LP's result", () => {
    render(<ReferencePanel run={run} />);
    expect(screen.getByText("Profit").nextElementSibling?.textContent).toBe("34.5678901 TESTUSD");
    expect(screen.getByText("Share value").nextElementSibling?.textContent).toBe("1 → 1.0011522 TESTUSD");
  });
});
```

- [ ] **Step 2: Replace `web/test/ui/app.test.tsx` (ten panels; the Reference run is tagged Snapshot from the start)**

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
const PANELS = ["source", "identity", "authorization", "nav", "share-value", "capacity", "reserves", "exits", "reference-run", "disclosure"];
const panels = () => [...document.querySelectorAll("[data-panel]")].map((el) => [el.getAttribute("data-panel"), el.getAttribute("data-source")]);
/** The Reference run panel is the record, never live, so it is tagged Snapshot from the start (spec section 8.3). */
const FIXED: Record<string, string> = { disclosure: "static", "reference-run": "snapshot" };

describe("App", () => {
  it("renders all ten panels, the data panels tagged Loading, never live, before the first read", () => {
    render(<App load={() => new Promise(() => undefined)} />);
    expect(panels()).toEqual(PANELS.map((id) => [id, FIXED[id] ?? "loading"]));
  });

  it("labels every panel once the model arrives, and links back to the landing", async () => {
    render(<App load={async () => model} />);
    await waitFor(() => expect(document.querySelector('[data-panel="source"]')?.getAttribute("data-source")).toBe("snapshot"));
    expect(panels()).toEqual(PANELS.map((id) => [id, FIXED[id] ?? "snapshot"]));
    expect(screen.getByText("contract-missing")).toBeTruthy();
    expect(screen.getByText("Every fund, issuer and dollar here is a labelled testnet mock. Not audited.")).toBeTruthy();
    expect(screen.getByRole("link", { name: "Home" }).getAttribute("href")).toBe("/");
  });
});
```

- [ ] **Step 3: Run it and watch it fail**

Run: `npm --prefix web run test -- test/ui/reference-panel.test.tsx test/ui/app.test.tsx`
Where: Windows, repo root (PowerShell or Git Bash)
Expected: FAIL: vitest cannot load `src/ui/ReferencePanel.tsx`, and the app has nine panels

- [ ] **Step 4: Replace `web/src/ui/Cell.tsx` (adds `RecordSource`; every other cell renders as before)**

```tsx
import type { ReactNode } from "react";
import type { PanelSource } from "../data/types";
import { formatUtc, sourceLine, sourceTag } from "./format";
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

/** A panel that always shows the recorded reference run (spec section 8.3): tagged Snapshot, with no fallback reason. */
export interface RecordSource {
  kind: "record";
  recordedAt: string;
}

interface CellProps {
  /** Stable id (`data-panel`) used by the tests and the visual check. */
  panel: string;
  /** The panel's name, shown top left. */
  name: string;
  /** `undefined` until the first load finishes; `"static"` for content that never changes; a `RecordSource` for the recorded run. */
  source: PanelSource | RecordSource | "static" | undefined;
  /** An optional warning state (`data-state`), such as `stale` or `revoked`. */
  state?: string | undefined;
  className?: string | undefined;
  children: ReactNode;
}

/** One ruled cell: the panel name top left, its source tag top right, then the source line and the body. */
export function Cell({ panel, name, source, state, className, children }: CellProps) {
  let tag: string;
  let meta: string | undefined;
  if (source === "static") tag = "Static";
  else if (source?.kind === "record") {
    tag = "Snapshot";
    meta = `Snapshot · reference run of ${formatUtc(source.recordedAt)}`;
  } else {
    tag = sourceTag(source);
    meta = source === undefined ? "Reading testnet…" : sourceLine(source);
  }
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

- [ ] **Step 5: Create `web/src/ui/ReferencePanel.tsx`**

```tsx
import type { ReferenceRun } from "../data/reference-run";
import type { Beat } from "../data/types";
import { amount } from "../landing/content";
import { Cell, ExternalLink, Fact, Facts } from "./Cell";
import { explorerUrl, shortKey } from "./format";
import "./reference.css";

/** One recorded transaction: label, status (the refused exit shows its contract error), ledger and tx link. */
function BeatRow({ beat }: { beat: Beat }) {
  const failed = beat.status === "FAILED";
  return (
    <li className="ref__beat" data-status={beat.status.toLowerCase()}>
      <span className="ref__label">{beat.label}</span>
      <span className={failed ? "status status--danger" : "status status--ok"}>
        {failed ? `Failed${beat.contractError === undefined ? "" : ` · ${beat.contractError.name} (code ${beat.contractError.code})`}` : "Success"}
      </span>
      <span className="ref__ledger">ledger {beat.ledger}</span>
      <ExternalLink href={explorerUrl("tx", beat.txHash)}>{shortKey(beat.txHash)}</ExternalLink>
    </li>
  );
}

function Group({ step, title, beats }: { step: string; title: string; beats: readonly Beat[] }) {
  return (
    <li className="ref__group">
      <div className="ref__heading">
        <span className="ref__step">{step}</span>
        <h3 className="ref__title">{title}</h3>
      </div>
      <ol className="ref__beats">
        {beats.map((beat) => (
          <BeatRow key={beat.txHash} beat={beat} />
        ))}
      </ol>
    </li>
  );
}

/**
 * The Reference run panel (spec section 8.3): the recorded run, never live. The setup beats come first,
 * then the story's nine chapters with the headings `npm run demo` prints, then the LP's result.
 */
export function ReferencePanel({ run }: { run: ReferenceRun }) {
  const { lpResult } = run;
  return (
    <Cell panel="reference-run" name="Reference run" source={{ kind: "record", recordedAt: run.recordedAt }} className="ref">
      <p className="ref__summary">
        {run.transactions} transactions · ledgers {run.deployedLedger} to {run.finalLedger}
      </p>
      <ol className="ref__groups">
        <Group step="Step 1" title="Setup (mocks)" beats={run.setup} />
        {run.chapters.map((chapter) => (
          <Group key={chapter.id} step={`Step ${chapter.step}`} title={chapter.title} beats={chapter.beats} />
        ))}
      </ol>
      <div className="ref__result">
        <h3 className="ref__title">The LP&apos;s result</h3>
        <Facts>
          <Fact term="Deposited">{amount(lpResult.deposited)} TESTUSD</Fact>
          <Fact term="Withdrawn">{amount(lpResult.withdrawn)} TESTUSD</Fact>
          <Fact term="Profit">{amount(lpResult.profit)} TESTUSD</Fact>
          <Fact term="Share value">
            {amount(lpResult.shareValueBefore)} → {amount(lpResult.shareValueAfter)} TESTUSD
          </Fact>
        </Facts>
      </div>
    </Cell>
  );
}
```

- [ ] **Step 6: Create `web/src/ui/reference.css`**

```css
/* Visual source: docs/design/frontend-reference.md. The recorded run as ruled chapter rows on white: step and title left, transactions right. */
.ref__summary {
  font-size: var(--text-title);
  line-height: var(--lh-title);
  font-variant-numeric: tabular-nums;
}

.ref__groups {
  display: grid;
  margin: var(--space-8) 0 0;
  padding: 0;
  list-style: none;
  border-bottom: 1px solid var(--rule);
}

.ref__group {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: var(--space-4);
  padding-block: var(--space-8);
  border-top: 1px solid var(--rule);
}

@media (min-width: 900px) {
  .ref__group {
    grid-template-columns: minmax(0, 1fr) minmax(0, 2fr);
    gap: var(--space-16);
  }
}

.ref__heading {
  display: flex;
  flex-direction: column;
  gap: var(--space-2);
}

.ref__step {
  font-size: var(--text-label);
  line-height: var(--lh-label);
  font-weight: var(--weight-label);
  letter-spacing: var(--tracking-label);
  text-transform: uppercase;
  color: var(--tag);
}

.ref__title {
  font-size: var(--text-step);
  line-height: var(--lh-step);
  font-weight: var(--weight-regular);
}

.ref__beats {
  display: grid;
  gap: var(--space-3);
  margin: 0;
  padding: 0;
  list-style: none;
}

.ref__beat {
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto;
  column-gap: var(--space-4);
  row-gap: var(--space-2);
  font-size: var(--text-small);
  line-height: var(--lh-small);
}

.ref__label {
  grid-column: 1 / -1;
}

.ref__ledger {
  font-family: var(--font-mono);
  color: var(--meta);
}

.ref__beat .status {
  grid-column: 1 / -1;
}

.ref__beat .link {
  font-family: var(--font-mono);
}

.ref__result {
  display: grid;
  gap: var(--space-4);
  max-width: 560px;
  margin-top: var(--space-8);
}
```

- [ ] **Step 7: Replace `web/src/App.tsx`**

```tsx
import { useMemo } from "react";
import { liveLoader } from "./data/load";
import { bundledReferenceRun } from "./data/reference-run";
import { bundledSnapshot } from "./data/snapshot";
import type { ExitWindowModel } from "./data/types";
import { useExitWindow } from "./hooks/useExitWindow";
import { Band, Cell } from "./ui/Cell";
import { AuthorizationPanel, IdentityPanel } from "./ui/DeskPanels";
import { Disclosure } from "./ui/Disclosure";
import { ExitsPanel } from "./ui/ExitsPanel";
import { CapacityPanel, NavPanel, ReservesPanel, ShareValuePanel } from "./ui/FigurePanels";
import { Masthead } from "./ui/Masthead";
import { ReferencePanel } from "./ui/ReferencePanel";
import { SourceBanner } from "./ui/SourceBanner";

type Load = () => Promise<ExitWindowModel>;

function defaultLoad(): Load | undefined {
  const snapshot = bundledSnapshot();
  return snapshot === undefined ? undefined : liveLoader(snapshot);
}

/** The exit window at `/app/` (mounted by `app-main.tsx`). `load` defaults to live testnet reads with the bundled reference run as the fallback. */
export function App({ load }: { load?: Load }) {
  const loader = useMemo(() => load ?? defaultLoad(), [load]);
  return loader === undefined ? <NoReferenceRun /> : <ExitWindow load={loader} />;
}

function ExitWindow({ load }: { load: Load }) {
  const state = useExitWindow(load);
  const run = useMemo(() => bundledReferenceRun(), []);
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
        {run === undefined ? null : (
          <Band tone="white" label="Reference run">
            <div className="grid">
              <ReferencePanel run={run} />
            </div>
          </Band>
        )}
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

- [ ] **Step 8: Run the gate**

Run: `npm --prefix web run test -- test/ui/reference-panel.test.tsx test/ui/app.test.tsx test/ui/cell.test.tsx test/typecheck.test.ts`
Where: Windows, repo root (PowerShell or Git Bash)
Expected: Test Files  4 passed (4)

- [ ] **Step 9: Commit (orchestrator-performed; no agent runs this)**

The orchestrator re-runs the gate, scope-checks the worktree against `Files:`, and commits exactly those paths with this message.
Message: `feat(web-ui): Reference run panel with the nine chapters, in the exit window at /app/`

### Task 18: Visual check of / and /app/ at 1440 px and 390 px

**Files:**
- Modify: `web/scripts/visual-check.mjs`
- Create: `docs/design/build/landing-desktop.png`
- Create: `docs/design/build/landing-mobile.png`
- Modify: `docs/design/build/exit-window-desktop.png`
- Modify: `docs/design/build/exit-window-mobile.png`

**Depends on:** Task 9, Task 15, Task 17, demo:9, optionals:7
**Effort:** medium
**Provides:** `npm --prefix web run visual (docs/design/build/landing-desktop.png, docs/design/build/landing-mobile.png, docs/design/build/exit-window-desktop.png, docs/design/build/exit-window-mobile.png)`
**Requires:** `npm --prefix web run visual (docs/design/build/exit-window-desktop.png, docs/design/build/exit-window-mobile.png)`, `Landing({ content }: { content?: LandingContent | undefined }); Proof({ content }); Scope({ content }); Neighbours({ content }); Closing({ content }); LandingFooter({ content })`, `ReferencePanel({ run }: { run: ReferenceRun }); interface RecordSource { kind: "record"; recordedAt }; Cell source: PanelSource | RecordSource | "static" | undefined; App({ load }) with the Reference run panel`, `deployments/testnet.json and docs/evidence/demo-run-testnet.md (must-have reference run, tag reference-musthave)`, `deployments/testnet-circle.json and docs/evidence/demo-run-circle.md`

Visual source: docs/design/frontend-reference.md. Build to it exactly; do not restyle.

Upstream interfaces this task uses (provided by the tasks it depends on):

```text
npm --prefix web run visual (docs/design/build/exit-window-desktop.png, docs/design/build/exit-window-mobile.png)
Landing({ content }: { content?: LandingContent | undefined }); Proof({ content }); Scope({ content }); Neighbours({ content }); Closing({ content }); LandingFooter({ content })
ReferencePanel({ run }: { run: ReferenceRun }); interface RecordSource { kind: "record"; recordedAt }; Cell source: PanelSource | RecordSource | "static" | undefined; App({ load }) with the Reference run panel
deployments/testnet.json and docs/evidence/demo-run-testnet.md (must-have reference run, tag reference-musthave)
deployments/testnet-circle.json and docs/evidence/demo-run-circle.md
```

Spec section 8.5 (`frontend-ui:9`): after `frontend-landing:1` the base URL serves the landing, so the check opens both routes, `/` and `/app/`, at 1440 px and 390 px. On the landing it checks the eleven sections in order, the three pictures drawn at full size and the header inside the viewport (the hero clips its overflow, so a page-width check alone would miss a header that runs off a phone screen). On the exit window it waits for the first load and checks the ten labelled panels. It fails on any horizontal scroll and writes four screenshots to `docs/design/build/`. Screenshots are taken with reduced motion so the hero ring holds still.

- [ ] **Step 1: Replace `web/scripts/visual-check.mjs`**

```js
// Visual check for the frontend-ui plan. Serves web/dist with `vite preview` and opens both routes at 1440 px and 390 px:
// the landing `/` (every section of spec section 8.2 present, its imagery drawn, header controls inside the viewport)
// and the exit window `/app/` (after the first load ends: every panel present and labelled). Fails on horizontal
// scrolling, and writes full-page screenshots to docs/design/build/. Compare them with docs/design/ref/superstate-*.png.
import { mkdirSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright";
import { preview } from "vite";

const web = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const out = resolve(web, "..", "docs", "design", "build");
const SECTIONS = ["hero", "problem", "how", "audiences", "control", "proof", "scope", "risks", "neighbours", "closing", "footer"];
const PANELS = ["source", "identity", "authorization", "nav", "share-value", "capacity", "reserves", "exits", "reference-run", "disclosure"];
const LABELS = ["live", "partial", "snapshot", "static"];
const VIEWPORTS = [
  ["desktop", 1440, 900],
  ["mobile", 390, 844],
];

/** Measures what every route must hold: no sideways scroll, header controls on screen, every picture drawn. */
function measure() {
  const right = Math.max(0, ...[...document.querySelectorAll(".site-header *")].map((el) => el.getBoundingClientRect().right));
  return {
    sections: [...document.querySelectorAll("[data-section]")].map((el) => el.getAttribute("data-section")),
    panels: [...document.querySelectorAll("[data-panel]")].map((el) => [el.getAttribute("data-panel"), el.getAttribute("data-source")]),
    art: [...document.querySelectorAll("svg.art")].map((el) => {
      const box = el.getBoundingClientRect();
      return [el.getAttribute("class"), Math.round(box.width), Math.round(box.height)];
    }),
    overflow: document.documentElement.scrollWidth - window.innerWidth,
    header: Math.ceil(right - window.innerWidth),
  };
}

mkdirSync(out, { recursive: true });
const server = await preview({ root: web, logLevel: "silent", preview: { host: "127.0.0.1", port: 4317, strictPort: true } });
const failures = [];
let shots = 0;
const browser = await chromium.launch();
try {
  const url = server.resolvedUrls?.local[0];
  if (url === undefined) throw new Error("vite preview reported no local URL");
  for (const [name, width, height] of VIEWPORTS) {
    // Reduced motion holds the hero ring still, so the screenshots are repeatable.
    const page = await browser.newPage({ viewport: { width, height }, reducedMotion: "reduce" });

    await page.goto(url, { waitUntil: "load" });
    await page.evaluate(async () => {
      await document.fonts.ready;
    });
    const landing = await page.evaluate(measure);
    if (landing.sections.join(",") !== SECTIONS.join(",")) failures.push(`landing ${name}: sections are ${landing.sections.join(",")}`);
    if (landing.art.length !== 3) failures.push(`landing ${name}: ${landing.art.length} pictures, expected 3`);
    for (const [art, w, h] of landing.art) if (w < 100 || h < 100) failures.push(`landing ${name}: ${art} is drawn at ${w}x${h}`);
    if (landing.overflow > 0) failures.push(`landing ${name}: the page scrolls ${landing.overflow}px sideways`);
    if (landing.header > 0) failures.push(`landing ${name}: the header runs ${landing.header}px past the viewport`);
    await page.screenshot({ path: join(out, `landing-${name}.png`), fullPage: true });
    shots += 1;

    await page.goto(new URL("app/", url).href, { waitUntil: "load" });
    // The first load ends live, partial or on the snapshot; each RPC step times out after 8 s.
    await page.waitForSelector('[data-panel="source"]:not([data-source="loading"])', { timeout: 45_000 });
    await page.evaluate(async () => {
      await document.fonts.ready;
    });
    const app = await page.evaluate(measure);
    const ids = app.panels.map(([id]) => id).join(",");
    if (ids !== PANELS.join(",")) failures.push(`exit window ${name}: panels are ${ids}`);
    for (const [id, label] of app.panels) if (!LABELS.includes(label ?? "")) failures.push(`exit window ${name}: ${id} is labelled ${label}`);
    if (app.art.length < 1) failures.push(`exit window ${name}: the hero picture is missing`);
    if (app.overflow > 0) failures.push(`exit window ${name}: the page scrolls ${app.overflow}px sideways`);
    if (app.header > 0) failures.push(`exit window ${name}: the header runs ${app.header}px past the viewport`);
    await page.screenshot({ path: join(out, `exit-window-${name}.png`), fullPage: true });
    shots += 1;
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
console.log(`VISUAL CHECK PASS: ${shots} screenshots, ${SECTIONS.length} landing sections, ${PANELS.length} panels, no horizontal overflow`);
```

- [ ] **Step 2: Run the gate**

Run: `Remove-Item Env:AFTERHOURS_WEB_BASE -ErrorAction SilentlyContinue; npm --prefix web run build; if ($?) { npm --prefix web run visual }`
Where: Windows, repo root, PowerShell
Expected: VISUAL CHECK PASS: 4 screenshots, 11 landing sections, 10 panels, no horizontal overflow

- [ ] **Step 3: Look at the four screenshots beside the reference (the executor reads them; nothing is restyled here)**

Open `docs/design/build/landing-desktop.png`, `landing-mobile.png`, `exit-window-desktop.png` and `exit-window-mobile.png` next to the reference captures in `docs/design/ref/` (`superstate-landing-*.png`). Walk the Mapping table in `docs/design/frontend-reference.md` band by band: band colour order, hairlines, label pairs, pills, the pictures filling their halves, the ghost wordmark. If any band deviates from the reference, report `RESULT: BLOCKED` with the deviation and the task that owns it; do not restyle in this task.

- [ ] **Step 4: Commit (orchestrator-performed; no agent runs this)**

The orchestrator re-runs the gate, scope-checks the worktree against `Files:`, and commits exactly those paths with this message.
Message: `test(web-ui): visual check of / and /app/ at 1440 and 390 px`

### Task 19: Reference run panel: the ledger range, Before the story, chapters 1 to 9, two-decimal LP figures

**Files:**
- Modify: `web/src/ui/ReferencePanel.tsx`
- Modify: `web/src/ui/reference.css`
- Test: `web/test/ui/reference-panel.test.tsx`

**Depends on:** Task 17, frontend-run:4
**Effort:** medium
**Provides:** `ReferencePanel({ run }: { run: ReferenceRun }) headed "<transactions> transactions · ledgers <firstLedger> to <lastLedger>", the setup as SETUP_LABEL unnumbered and the chapters numbered 1 to 9; BeatRow({ beat }: { beat: Beat }); Amount({ figure }: { figure: AmountFigure }); LpFacts({ figures }: { figures: LpFigures })`
**Requires:** `ReferencePanel({ run }: { run: ReferenceRun }); interface RecordSource { kind: "record"; recordedAt }; Cell source: PanelSource | RecordSource | "static" | undefined; App({ load }) with the Reference run panel`, `headlineAmount(base: bigint): string; exactAmount(base: bigint): string; interface AmountFigure { value; unit; exact }; amountFigure(base: bigint, unit: string): AmountFigure; interface LpFigures; lpFigures(lp: LpResult, unit?: string): LpFigures; ReferenceRun.firstLedger and ReferenceRun.lastLedger (first and last transaction ledgers); Chapter.number and CHAPTERS[].number (1 to 9); SETUP_LABEL = "Before the story"; landing Figure.detail (the exact amounts behind the LP profit headline)`

Visual source: docs/design/frontend-reference.md. Build to it exactly; do not restyle.

Upstream interfaces this task uses (provided by the tasks it depends on):

```text
ReferencePanel({ run }: { run: ReferenceRun }); interface RecordSource { kind: "record"; recordedAt }; Cell source: PanelSource | RecordSource | "static" | undefined; App({ load }) with the Reference run panel
headlineAmount(base: bigint): string; exactAmount(base: bigint): string; interface AmountFigure { value; unit; exact }; amountFigure(base: bigint, unit: string): AmountFigure; interface LpFigures; lpFigures(lp: LpResult, unit?: string): LpFigures; ReferenceRun.firstLedger and ReferenceRun.lastLedger (first and last transaction ledgers); Chapter.number and CHAPTERS[].number (1 to 9); SETUP_LABEL = "Before the story"; landing Figure.detail (the exact amounts behind the LP profit headline)
```

Spec section 8.6, group 1 (content fixes A1 and A3; this task stays if W2 is cut): the `frontend-ui:17` follow-up. The headline range reads `firstLedger` to `lastLedger`, the ledgers of the run's first and last transactions, setup included (it read `deployedLedger` to `finalLedger`, which left the setup outside the range). The setup group is labelled `SETUP_LABEL` ("Before the story") with no number, and the chapters carry `chapter.number`, 1 to 9, set in bronze 24/30 as Superstate sets the numbers of its numbered cells (reference S6), where the panel said "Step 1" to "Step 10". The LP's result comes from `lpFigures` (`frontend-run:4`): each dollar amount is its two-decimal headline with the exact recorded amount under it as small mono detail when the headline is rounded; the share value stays exact. `BeatRow`, `Amount` and `LpFacts` are exported so the run panel (`frontend-ui:22`) lists its transactions and the LP's result the same way. `web/test/ui/reference-panel.test.tsx` pinned the old headline and the "Step" labels, so it changes here.

- [ ] **Step 1: Replace `web/test/ui/reference-panel.test.tsx`**

```tsx
// @vitest-environment jsdom
import { cleanup, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { referenceRun, SETUP_LABEL } from "../../src/data/reference-run";
import { parseSnapshot } from "../../src/data/snapshot";
import { Cell } from "../../src/ui/Cell";
import { ReferencePanel } from "../../src/ui/ReferencePanel";
import story from "../fixtures/story-run.json";

afterEach(cleanup);

const run = referenceRun(parseSnapshot(story));

describe("Cell with a recorded source", () => {
  it("is tagged Snapshot with the recorded time and no fallback reason", () => {
    render(
      <Cell panel="reference-run" name="Reference run" source={{ kind: "record", recordedAt: "2026-12-27T10:00:00.000Z" }}>
        <p>body</p>
      </Cell>,
    );
    const cell = screen.getByRole("article", { name: "Reference run" });
    expect(cell.getAttribute("data-source")).toBe("snapshot");
    expect(screen.getByText("Snapshot").className).toBe("cell__tag");
    expect(screen.getByText("Snapshot · reference run of 2026-12-27 10:00 UTC").className).toBe("cell__meta");
  });
});

describe("ReferencePanel", () => {
  it("heads the run with its transactions and the ledgers of its first and last transaction", () => {
    render(<ReferencePanel run={run} />);
    const panel = screen.getByRole("article", { name: "Reference run" });
    expect(panel.getAttribute("data-panel")).toBe("reference-run");
    expect(panel.getAttribute("data-source")).toBe("snapshot");
    expect(within(panel).getByText("Snapshot · reference run of 2026-12-27 09:42 UTC")).toBeTruthy();
    // The setup runs before the deploy, so the range starts below deployedLedger (spec section 8.6, A3).
    expect(run.firstLedger).toBeLessThan(run.deployedLedger);
    expect(panel.querySelector(".ref__summary")?.textContent).toBe(`${run.transactions} transactions · ledgers ${run.firstLedger} to ${run.lastLedger}`);
  });

  it("lists the setup unnumbered as Before the story, then the chapters numbered 1 to 9", () => {
    render(<ReferencePanel run={run} />);
    const panel = screen.getByRole("article", { name: "Reference run" });
    const headings = within(panel).getAllByRole("heading", { level: 3 }).map((h) => h.textContent);
    expect(headings).toEqual([SETUP_LABEL, ...run.chapters.map((chapter) => chapter.title), "The LP's result"]);
    const groups = [...panel.querySelectorAll(".ref__group")];
    expect(groups.map((group) => group.querySelector(".ref__number")?.textContent ?? null)).toEqual([null, "1", "2", "3", "4", "5", "6", "7", "8", "9"]);
    expect(panel.textContent).not.toMatch(/Step \d/);
    expect(panel.textContent).not.toContain("Setup (mocks)");
    expect(panel.querySelectorAll(".ref__beat")).toHaveLength(run.transactions);
  });

  it("shows the refused exit as failed with its contract error, and links every transaction", () => {
    render(<ReferencePanel run={run} />);
    const failed = document.querySelectorAll('.ref__beat[data-status="failed"]');
    expect(failed).toHaveLength(1);
    expect(failed[0]?.textContent).toContain("Failed · SellerNotAuthorized (code 4)");
    expect(failed[0]?.textContent).toContain("ledger 1014");
    const links = [...document.querySelectorAll(".ref__beat a")];
    expect(links).toHaveLength(run.transactions);
    for (const link of links) {
      expect(link.getAttribute("href")).toMatch(/^https:\/\/stellar\.expert\/explorer\/testnet\/tx\/[0-9a-f]{64}$/);
      expect(link.getAttribute("target")).toBe("_blank");
    }
  });

  it("ends with the LP's result: two-decimal amounts, the exact amount as detail, share value exact", () => {
    render(<ReferencePanel run={run} />);
    const fact = (term: string) => screen.getByText(term).nextElementSibling;
    expect(fact("Deposited")?.querySelector(".amount")?.textContent).toBe("30,000 TESTUSD");
    expect(fact("Deposited")?.querySelector(".amount__exact")).toBeNull();
    expect(fact("Withdrawn")?.querySelector(".amount")?.textContent).toBe("30,034.57 TESTUSD");
    expect(fact("Withdrawn")?.querySelector(".amount__exact")?.textContent).toBe("exactly 30,034.5678901 TESTUSD");
    expect(fact("Profit")?.querySelector(".amount")?.textContent).toBe("34.57 TESTUSD");
    expect(fact("Profit")?.querySelector(".amount__exact")?.textContent).toBe("exactly 34.5678901 TESTUSD");
    expect(fact("Share value")?.textContent).toBe("1 → 1.0011522 TESTUSD");
  });
});
```

- [ ] **Step 2: Run it and watch it fail**

Run: `npm --prefix web run test -- test/ui/reference-panel.test.tsx`
Where: Windows, repo root
Expected: FAIL: 3 tests fail: the headline still reads "ledgers 1009 to 1019", the first group still says "Setup (mocks)" with "Step" labels, and the Profit row has no `.amount`

- [ ] **Step 3: Replace `web/src/ui/ReferencePanel.tsx`**

```tsx
import { type AmountFigure, type LpFigures, lpFigures } from "../data/figures";
import { type ReferenceRun, SETUP_LABEL } from "../data/reference-run";
import type { Beat } from "../data/types";
import { Cell, ExternalLink, Fact, Facts } from "./Cell";
import { explorerUrl, shortKey } from "./format";
import "./reference.css";

/** One recorded transaction: label, status (the refused exit shows its contract error), ledger and tx link. The run panel lists its transactions with it too. */
export function BeatRow({ beat }: { beat: Beat }) {
  const failed = beat.status === "FAILED";
  return (
    <li className="ref__beat" data-status={beat.status.toLowerCase()}>
      <span className="ref__label">{beat.label}</span>
      <span className={failed ? "status status--danger" : "status status--ok"}>
        {failed ? `Failed${beat.contractError === undefined ? "" : ` · ${beat.contractError.name} (code ${beat.contractError.code})`}` : "Success"}
      </span>
      <span className="ref__ledger">ledger {beat.ledger}</span>
      <ExternalLink href={explorerUrl("tx", beat.txHash)}>{shortKey(beat.txHash)}</ExternalLink>
    </li>
  );
}

/** A chapter row: its number (none for the setup) and title on the left third, its transactions on the right. */
function Group({ number, title, beats }: { number: number | undefined; title: string; beats: readonly Beat[] }) {
  return (
    <li className="ref__group">
      <div className="ref__heading">
        {number === undefined ? null : <span className="ref__number">{number}</span>}
        <h3 className="ref__title">{title}</h3>
      </div>
      <ol className="ref__beats">
        {beats.map((beat) => (
          <BeatRow key={beat.txHash} beat={beat} />
        ))}
      </ol>
    </li>
  );
}

/** A dollar amount: the two-decimal headline, and the exact recorded amount as small detail when the headline is rounded. */
export function Amount({ figure }: { figure: AmountFigure }) {
  return (
    <>
      <span className="amount">
        {figure.value} {figure.unit}
      </span>
      {figure.exact === undefined ? null : <span className="amount__exact">{figure.exact}</span>}
    </>
  );
}

/** The LP's result as ruled facts (`lpFigures`): the Reference run panel's last rows, and the run panel's LP tile. */
export function LpFacts({ figures }: { figures: LpFigures }) {
  return (
    <Facts>
      <Fact term="Deposited">
        <Amount figure={figures.deposited} />
      </Fact>
      <Fact term="Withdrawn">
        <Amount figure={figures.withdrawn} />
      </Fact>
      <Fact term="Profit">
        <Amount figure={figures.profit} />
      </Fact>
      <Fact term="Share value">
        {figures.shareValue.before} → {figures.shareValue.after} {figures.shareValue.unit}
      </Fact>
    </Facts>
  );
}

/**
 * The Reference run panel (spec section 8.3): the recorded run, never live. The setup ("Before the story",
 * unnumbered) comes first, then the story's nine chapters numbered 1 to 9 with the headings `npm run demo`
 * prints, then the LP's result with two-decimal amounts and the exact amounts as detail (spec section 8.6, A1 and A3).
 */
export function ReferencePanel({ run }: { run: ReferenceRun }) {
  return (
    <Cell panel="reference-run" name="Reference run" source={{ kind: "record", recordedAt: run.recordedAt }} className="ref">
      <p className="ref__summary">
        {run.transactions} transactions · ledgers {run.firstLedger} to {run.lastLedger}
      </p>
      <ol className="ref__groups">
        <Group number={undefined} title={SETUP_LABEL} beats={run.setup} />
        {run.chapters.map((chapter) => (
          <Group key={chapter.id} number={chapter.number} title={chapter.title} beats={chapter.beats} />
        ))}
      </ol>
      <div className="ref__result">
        <h3 className="ref__title">The LP&apos;s result</h3>
        <LpFacts figures={lpFigures(run.lpResult)} />
      </div>
    </Cell>
  );
}
```

- [ ] **Step 4: Replace `web/src/ui/reference.css`**

```css
/* Visual source: docs/design/frontend-reference.md. The recorded run as ruled chapter rows on white: number and title left, transactions right. */
.ref__summary {
  font-size: var(--text-title);
  line-height: var(--lh-title);
  font-variant-numeric: tabular-nums;
}

.ref__groups {
  display: grid;
  margin: var(--space-8) 0 0;
  padding: 0;
  list-style: none;
  border-bottom: 1px solid var(--rule);
}

.ref__group {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: var(--space-4);
  padding-block: var(--space-8);
  border-top: 1px solid var(--rule);
}

@media (min-width: 900px) {
  .ref__group {
    grid-template-columns: minmax(0, 1fr) minmax(0, 2fr);
    gap: var(--space-16);
  }
}

.ref__heading {
  display: flex;
  flex-direction: column;
  gap: var(--space-2);
}

/* The chapter number, set as the reference sets the numbers of its numbered cells: 24/30 in bronze. */
.ref__number {
  font-size: var(--text-step);
  line-height: var(--lh-step);
  font-variant-numeric: tabular-nums;
  color: var(--tag);
}

.ref__title {
  font-size: var(--text-step);
  line-height: var(--lh-step);
  font-weight: var(--weight-regular);
}

.ref__beats {
  display: grid;
  gap: var(--space-3);
  margin: 0;
  padding: 0;
  list-style: none;
}

.ref__beat {
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto;
  column-gap: var(--space-4);
  row-gap: var(--space-2);
  font-size: var(--text-small);
  line-height: var(--lh-small);
}

.ref__label {
  grid-column: 1 / -1;
}

.ref__ledger {
  font-family: var(--font-mono);
  color: var(--meta);
}

.ref__beat .status {
  grid-column: 1 / -1;
}

.ref__beat .link {
  font-family: var(--font-mono);
}

.ref__result {
  display: grid;
  gap: var(--space-4);
  max-width: 560px;
  margin-top: var(--space-8);
}

/* A rounded dollar headline keeps the exact recorded amount under it as small mono detail. */
.amount {
  font-variant-numeric: tabular-nums;
}

.amount__exact {
  display: block;
  font-family: var(--font-mono);
  font-size: var(--text-label);
  line-height: var(--lh-label);
  color: var(--meta);
}
```

- [ ] **Step 5: Run the gate**

Run: `npm --prefix web run test -- test/ui/reference-panel.test.tsx test/ui/app.test.tsx test/typecheck.test.ts`
Where: Windows, repo root
Expected: Test Files  3 passed (3)

- [ ] **Step 6: Commit (orchestrator-performed; no agent runs this)**

The orchestrator re-runs the gate, scope-checks the worktree against `Files:`, and commits exactly those paths with this message.
Message: `feat(web-ui): Reference run panel reads its ledger range, Before the story and chapters 1 to 9, with two-decimal LP figures`

### Task 20: Landing proof: the LP profit tile shows its exact amounts as small detail

**Files:**
- Modify: `web/src/landing/sections/Lower.tsx`
- Modify: `web/src/landing/sections/lower.css`
- Test: `web/test/landing/landing.test.tsx`

**Depends on:** Task 15, frontend-run:4
**Effort:** low
**Provides:** `Proof({ content }) renders each figure's detail (figure.detail) as small text, .tile__detail, under its note`
**Requires:** `Landing({ content }: { content?: LandingContent | undefined }); Proof({ content }); Scope({ content }); Neighbours({ content }); Closing({ content }); LandingFooter({ content })`, `headlineAmount(base: bigint): string; exactAmount(base: bigint): string; interface AmountFigure { value; unit; exact }; amountFigure(base: bigint, unit: string): AmountFigure; interface LpFigures; lpFigures(lp: LpResult, unit?: string): LpFigures; ReferenceRun.firstLedger and ReferenceRun.lastLedger (first and last transaction ledgers); Chapter.number and CHAPTERS[].number (1 to 9); SETUP_LABEL = "Before the story"; landing Figure.detail (the exact amounts behind the LP profit headline)`

Visual source: docs/design/frontend-reference.md. Build to it exactly; do not restyle.

Upstream interfaces this task uses (provided by the tasks it depends on):

```text
Landing({ content }: { content?: LandingContent | undefined }); Proof({ content }); Scope({ content }); Neighbours({ content }); Closing({ content }); LandingFooter({ content })
headlineAmount(base: bigint): string; exactAmount(base: bigint): string; interface AmountFigure { value; unit; exact }; amountFigure(base: bigint, unit: string): AmountFigure; interface LpFigures; lpFigures(lp: LpResult, unit?: string): LpFigures; ReferenceRun.firstLedger and ReferenceRun.lastLedger (first and last transaction ledgers); Chapter.number and CHAPTERS[].number (1 to 9); SETUP_LABEL = "Before the story"; landing Figure.detail (the exact amounts behind the LP profit headline)
```

Spec section 8.6, group 1 (content fix A1; this task stays if W2 is cut): the `frontend-ui:15` follow-up. `frontend-run:4` rounds the proof's LP profit headline to two decimals (`14.40`) and gives the figure a `detail` with the exact recorded amounts. The proof's editorial tile renders it under the note, as small mono text in the band's meta colour, the same treatment the Reference run panel gives its exact amounts. Only a figure with a `detail` gets the line.

- [ ] **Step 1: Edit `web/test/landing/landing.test.tsx`**

Replace:

```tsx
  it("adds no links: every href is the content's, a route, or an in-page anchor", () => {
```

With:

```tsx
  it("shows the LP profit's exact amounts as small detail under its two-decimal headline", () => {
    render(<Landing content={content} />);
    const lp = content.proof.figures.find((figure) => figure.label === "LP profit");
    expect(lp?.detail).toBeDefined();
    const tile = screen.getByRole("heading", { level: 3, name: lp?.value ?? "" }).closest("article");
    expect(tile?.querySelector(".tile__detail")?.textContent).toBe(lp?.detail);
    expect(document.querySelectorAll(".tile__detail")).toHaveLength(content.proof.figures.filter((figure) => figure.detail !== undefined).length);
  });

  it("adds no links: every href is the content's, a route, or an in-page anchor", () => {
```

Replace:

```tsx
    expect(screen.getByRole("heading", { level: 3, name: "SellerNotAuthorized" })).toBeTruthy();
  });
```

With:

```tsx
    expect(screen.getByRole("heading", { level: 3, name: "SellerNotAuthorized" })).toBeTruthy();
    expect(screen.getByRole("heading", { level: 3, name: "14.40" }).closest("article")?.querySelector(".tile__detail")?.textContent).toBe(
      "Exact amounts: profit 14.3999999 TESTUSD, withdrawn 25,014.3999999 TESTUSD.",
    );
  });
```

- [ ] **Step 2: Run it and watch it fail**

Run: `npm --prefix web run test -- test/landing/landing.test.tsx`
Where: Windows, repo root
Expected: FAIL: 2 tests fail: no `.tile__detail` under the LP profit tile

- [ ] **Step 3: Edit `web/src/landing/sections/Lower.tsx`**

Replace:

```tsx
            <p>{figure.note}</p>
          </EditorialTile>
```

With:

```tsx
            <p>{figure.note}</p>
            {figure.detail === undefined ? null : <p className="tile__detail">{figure.detail}</p>}
          </EditorialTile>
```

- [ ] **Step 4: Edit `web/src/landing/sections/lower.css`**

Replace:

```css
.link-list {
  display: grid;
  gap: var(--space-2);
  margin: 0;
  padding: 0;
  list-style: none;
}
```

With:

```css
.link-list {
  display: grid;
  gap: var(--space-2);
  margin: 0;
  padding: 0;
  list-style: none;
}

/* A proof figure's exact recorded amounts, under its rounded headline: small mono detail. */
.tile__detail {
  font-family: var(--font-mono);
  font-size: var(--text-label);
  line-height: var(--lh-label);
  color: var(--meta);
}
```

- [ ] **Step 5: Run the gate**

Run: `npm --prefix web run test -- test/landing/landing.test.tsx test/landing/top.test.tsx test/typecheck.test.ts`
Where: Windows, repo root
Expected: Test Files  3 passed (3)

- [ ] **Step 6: Commit (orchestrator-performed; no agent runs this)**

The orchestrator re-runs the gate, scope-checks the worktree against `Files:`, and commits exactly those paths with this message.
Message: `feat(web-landing): the LP profit tile shows its exact amounts as small detail`

### Task 21: Visual re-check of / and /app/ after the content follow-ups

**Files:**
- Modify: `docs/design/build/landing-desktop.png`
- Modify: `docs/design/build/landing-mobile.png`
- Modify: `docs/design/build/exit-window-desktop.png`
- Modify: `docs/design/build/exit-window-mobile.png`

**Depends on:** Task 18, Task 19, Task 20
**Effort:** medium
**Provides:** `npm --prefix web run visual after frontend-ui:19 and :20 (docs/design/build/landing-desktop.png, docs/design/build/landing-mobile.png, docs/design/build/exit-window-desktop.png, docs/design/build/exit-window-mobile.png)`
**Requires:** `npm --prefix web run visual (docs/design/build/landing-desktop.png, docs/design/build/landing-mobile.png, docs/design/build/exit-window-desktop.png, docs/design/build/exit-window-mobile.png)`, `ReferencePanel({ run }: { run: ReferenceRun }) headed "<transactions> transactions · ledgers <firstLedger> to <lastLedger>", the setup as SETUP_LABEL unnumbered and the chapters numbered 1 to 9; BeatRow({ beat }: { beat: Beat }); Amount({ figure }: { figure: AmountFigure }); LpFacts({ figures }: { figures: LpFigures })`, `Proof({ content }) renders each figure's detail (figure.detail) as small text, .tile__detail, under its note`

Visual source: docs/design/frontend-reference.md. Build to it exactly; do not restyle.

Upstream interfaces this task uses (provided by the tasks it depends on):

```text
npm --prefix web run visual (docs/design/build/landing-desktop.png, docs/design/build/landing-mobile.png, docs/design/build/exit-window-desktop.png, docs/design/build/exit-window-mobile.png)
ReferencePanel({ run }: { run: ReferenceRun }) headed "<transactions> transactions · ledgers <firstLedger> to <lastLedger>", the setup as SETUP_LABEL unnumbered and the chapters numbered 1 to 9; BeatRow({ beat }: { beat: Beat }); Amount({ figure }: { figure: AmountFigure }); LpFacts({ figures }: { figures: LpFigures })
Proof({ content }) renders each figure's detail (figure.detail) as small text, .tile__detail, under its note
```

Spec section 8.6, group 1 (stays if W2 is cut): `frontend-ui:18`'s check re-run, unchanged, at 1440 px and 390 px on `/` and `/app/` after Tasks 19 and 20, so the committed screenshots show the two-decimal LP figures, the exact-amount detail and the numbered chapters. No code changes; if W2 ships, Task 23 re-runs the check again with the run panel.

- [ ] **Step 1: Run the gate**

Run: `Remove-Item Env:AFTERHOURS_WEB_BASE -ErrorAction SilentlyContinue; npm --prefix web run build; if ($?) { npm --prefix web run visual }`
Where: Windows, repo root, PowerShell
Expected: VISUAL CHECK PASS: 4 screenshots, 11 landing sections, 10 panels, no horizontal overflow

- [ ] **Step 2: Look at the four screenshots (the executor reads them; nothing is restyled here)**

Open `docs/design/build/landing-desktop.png`, `landing-mobile.png`, `exit-window-desktop.png` and `exit-window-mobile.png`. On the landing's proof, the LP profit tile shows `14.40` with the exact amounts under its note in small mono. On the exit window's Reference run, the headline reads the first and last transaction ledgers, "Before the story" heads the setup with no number, the chapters read 1 to 9 in bronze, and the LP's result shows two-decimal amounts with the exact amounts under them. If any of this is missing or a band deviates from `docs/design/frontend-reference.md`, report `RESULT: BLOCKED` with the deviation and the task that owns it.

- [ ] **Step 3: Commit (orchestrator-performed; no agent runs this)**

The orchestrator re-runs the gate, scope-checks the worktree against `Files:`, and commits exactly those paths with this message.
Message: `test(web-ui): visual re-check of / and /app/ after the content follow-ups`

### Task 22: Run the story panel at /app/#run, the page's words about transactions, and the landing's run actions

**Files:**
- Modify: `web/src/ui/Cell.tsx`
- Create: `web/src/ui/RunPanel.tsx`
- Create: `web/src/ui/run.css`
- Modify: `web/src/App.tsx`
- Modify: `web/src/ui/Masthead.tsx`
- Modify: `web/src/ui/Disclosure.tsx`
- Modify: `web/src/landing/sections/Top.tsx`
- Modify: `web/src/landing/sections/top.css`
- Modify: `web/src/landing/sections/Lower.tsx`
- Test: `web/test/support/run-events.ts`
- Test: `web/test/ui/run-panel.test.tsx`
- Test: `web/test/ui/app.test.tsx`
- Test: `web/test/ui/masthead.test.tsx`
- Test: `web/test/landing/top.test.tsx`
- Test: `web/test/landing/landing.test.tsx`

**Depends on:** Task 8, Task 13, Task 14, Task 15, Task 16, Task 17, Task 19, Task 20, frontend-run:4, frontend-run:5, frontend-run:7, frontend-run:8, frontend-run:10, frontend-run:11, frontend-run:12, frontend-landing:5
**Effort:** high
**Provides:** `RunPanel({ start, reference }: { start?: StartRun; reference?: string | undefined }) in the exit window's band id="run"; STEP_TEXT: Record<StepState, string>; type PanelState; panelState(state: RunState): PanelState; interface RunSource { kind: "run"; tag; line }; Cell source: PanelSource | RecordSource | RunSource | "static" | undefined; Band({ tone, label, id, children }); PillButton({ onClick, disabled, variant, children }); App({ load, start }) with the run panel; Masthead({ onRefresh, refreshing, runLink }) with APP_LEDE; Disclosure() with PAGE_NOTE; LandingHero and Closing link to runHref() ("Run it in your browser"); web/test/support/run-events.ts: stepOf(id: string): number, recordedEvents(record: BrowserRun, until?: string): RunEvent[]`
**Requires:** `App({ load }: { load?: () => Promise<ExitWindowModel> }); Disclosure(); MOCKS_DISCLOSURE`, `SiteHeader({ home, nav, children }); Hero({ art, header, children, compact }); Section({ id, tone, label, children }); Split({ label, title, art, children }); TextBlock({ title, children }); Tiles({ columns, children }); StepTile({ kicker, title, children }); TickerTile({ glyph, name, ticker, children }); EditorialTile({ source, category, title, children, link }); PillLink({ href, variant, children }); TextLink({ href, className, children }); Label({ children }); Ghost(); interface NavLink`, `LandingHero({ content }); Problem({ content }); HowItWorks({ content }); Audiences({ content }); Control({ content }); LANDING_NAV; Glyph({ turn })`, `Landing({ content }: { content?: LandingContent | undefined }); Proof({ content }); Scope({ content }); Neighbours({ content }); Closing({ content }); LandingFooter({ content })`, `Masthead({ onRefresh, refreshing }) in the shared header and hero, linking home through routeHref("landing"); AuthorizationPanel({ model }) over RingArt`, `ReferencePanel({ run }: { run: ReferenceRun }); interface RecordSource { kind: "record"; recordedAt }; Cell source: PanelSource | RecordSource | "static" | undefined; App({ load }) with the Reference run panel`, `ReferencePanel({ run }: { run: ReferenceRun }) headed "<transactions> transactions · ledgers <firstLedger> to <lastLedger>", the setup as SETUP_LABEL unnumbered and the chapters numbered 1 to 9; BeatRow({ beat }: { beat: Beat }); Amount({ figure }: { figure: AmountFigure }); LpFacts({ figures }: { figures: LpFigures })`, `Proof({ content }) renders each figure's detail (figure.detail) as small text, .tile__detail, under its note`, `headlineAmount(base: bigint): string; exactAmount(base: bigint): string; interface AmountFigure { value; unit; exact }; amountFigure(base: bigint, unit: string): AmountFigure; interface LpFigures; lpFigures(lp: LpResult, unit?: string): LpFigures; ReferenceRun.firstLedger and ReferenceRun.lastLedger (first and last transaction ledgers); Chapter.number and CHAPTERS[].number (1 to 9); SETUP_LABEL = "Before the story"; landing Figure.detail (the exact amounts behind the LP profit headline)`, `web/src/run/shared.ts re-exports the root package's runDemo, evidenceOf, LIVE_STEPS, demoContext, loadConfig, browserRun, checkBrowserRun, BROWSER_RUN_FILE, parseWasmSums, wasmHashHex, SubmitFailed, SimulationFailed, TxFailed and their types, on one @stellar/stellar-sdk (resolve.dedupe in vite.config.ts and vitest.config.ts, paths in tsconfig.json); web/test/support/fake-run.ts: fakeNetwork(desk?), fakeRecord(), FAKE_SUMS, FAKE_WASM, fetchOk, CHROME, FakeRpc, ModelDesk`, `type FailureKind = "wasm" | "friendbot" | "network" | "rejected" | "story" | "evidence" | "cancelled"; interface RunFailure { kind; reason; detail }; FAILURE_TEXT: Record<FailureKind, string>; class RunCancelled; class RunTimeout; class EvidenceFailed; failureOf(error: unknown, aborted: boolean): RunFailure; interface RunSummary { recordedAt; transactions; exit; refused; unaffected; lp; desk }; summaryOf(record: BrowserRun): RunSummary; recordFile(record: BrowserRun): { name; type; text }`, `type StepState = "pending" | "running" | "success" | "failed-as-expected" | "failed"; interface RunBeat extends Beat { url; expected }; interface RunStep { step; number; title; state; beats }; type RunState (idle | running { cancelling } | done { record; summary } | failed { failure }); type RunEvent (start | chapter | beat | cancel | done | failed | reset); STEPS; freshSteps(): RunStep[]; IDLE: RunState; isExpectedRefusal(beat: Beat): boolean; reduce(state: RunState, event: RunEvent): RunState; canRun(state: RunState): boolean; canCancel(state: RunState): boolean`, `type StartRun = (emit, signal) => Promise<void>; startInBrowser: StartRun; interface StoryRun { state; run; cancel; canRun; canCancel }; useStoryRun(start?: StartRun): StoryRun; downloadRecord(record: BrowserRun, doc?: DocumentLike, urls?: UrlLike): void; CONSOLE_INTRO; consoleLine(event: RunEvent): string | undefined; runFromConsole(options?: ConsoleOptions): Promise<RunState> (on the dev server: (await import("/src/run/console.ts")).runFromConsole())`, `RUN_ANCHOR = "run"; runHref(base?: string): string (the exit window with #run); LandingContent.hero.run and LandingContent.closing.run: { label: "Run it in your browser", href: runHref(base) }`, `APP_LEDE; PAGE_NOTE; RUN_TITLE; RUN_DISCLOSURE; RUN_LABEL; RUN_ACTIONS { run; cancel; again; download; reference }; fallbackOffer(reason: string): string; web/test/run/copy.test.tsx: once a page component uses useStoryRun, no file in web/ says the page sends no transactions and Masthead and Disclosure render APP_LEDE and PAGE_NOTE`

Visual source: docs/design/frontend-reference.md. Build to it exactly; do not restyle.

Upstream interfaces this task uses (provided by the tasks it depends on):

```text
App({ load }: { load?: () => Promise<ExitWindowModel> }); Disclosure(); MOCKS_DISCLOSURE
SiteHeader({ home, nav, children }); Hero({ art, header, children, compact }); Section({ id, tone, label, children }); Split({ label, title, art, children }); TextBlock({ title, children }); Tiles({ columns, children }); StepTile({ kicker, title, children }); TickerTile({ glyph, name, ticker, children }); EditorialTile({ source, category, title, children, link }); PillLink({ href, variant, children }); TextLink({ href, className, children }); Label({ children }); Ghost(); interface NavLink
LandingHero({ content }); Problem({ content }); HowItWorks({ content }); Audiences({ content }); Control({ content }); LANDING_NAV; Glyph({ turn })
Landing({ content }: { content?: LandingContent | undefined }); Proof({ content }); Scope({ content }); Neighbours({ content }); Closing({ content }); LandingFooter({ content })
Masthead({ onRefresh, refreshing }) in the shared header and hero, linking home through routeHref("landing"); AuthorizationPanel({ model }) over RingArt
ReferencePanel({ run }: { run: ReferenceRun }); interface RecordSource { kind: "record"; recordedAt }; Cell source: PanelSource | RecordSource | "static" | undefined; App({ load }) with the Reference run panel
ReferencePanel({ run }: { run: ReferenceRun }) headed "<transactions> transactions · ledgers <firstLedger> to <lastLedger>", the setup as SETUP_LABEL unnumbered and the chapters numbered 1 to 9; BeatRow({ beat }: { beat: Beat }); Amount({ figure }: { figure: AmountFigure }); LpFacts({ figures }: { figures: LpFigures })
Proof({ content }) renders each figure's detail (figure.detail) as small text, .tile__detail, under its note
headlineAmount(base: bigint): string; exactAmount(base: bigint): string; interface AmountFigure { value; unit; exact }; amountFigure(base: bigint, unit: string): AmountFigure; interface LpFigures; lpFigures(lp: LpResult, unit?: string): LpFigures; ReferenceRun.firstLedger and ReferenceRun.lastLedger (first and last transaction ledgers); Chapter.number and CHAPTERS[].number (1 to 9); SETUP_LABEL = "Before the story"; landing Figure.detail (the exact amounts behind the LP profit headline)
web/src/run/shared.ts re-exports the root package's runDemo, evidenceOf, LIVE_STEPS, demoContext, loadConfig, browserRun, checkBrowserRun, BROWSER_RUN_FILE, parseWasmSums, wasmHashHex, SubmitFailed, SimulationFailed, TxFailed and their types, on one @stellar/stellar-sdk (resolve.dedupe in vite.config.ts and vitest.config.ts, paths in tsconfig.json); web/test/support/fake-run.ts: fakeNetwork(desk?), fakeRecord(), FAKE_SUMS, FAKE_WASM, fetchOk, CHROME, FakeRpc, ModelDesk
type FailureKind = "wasm" | "friendbot" | "network" | "rejected" | "story" | "evidence" | "cancelled"; interface RunFailure { kind; reason; detail }; FAILURE_TEXT: Record<FailureKind, string>; class RunCancelled; class RunTimeout; class EvidenceFailed; failureOf(error: unknown, aborted: boolean): RunFailure; interface RunSummary { recordedAt; transactions; exit; refused; unaffected; lp; desk }; summaryOf(record: BrowserRun): RunSummary; recordFile(record: BrowserRun): { name; type; text }
type StepState = "pending" | "running" | "success" | "failed-as-expected" | "failed"; interface RunBeat extends Beat { url; expected }; interface RunStep { step; number; title; state; beats }; type RunState (idle | running { cancelling } | done { record; summary } | failed { failure }); type RunEvent (start | chapter | beat | cancel | done | failed | reset); STEPS; freshSteps(): RunStep[]; IDLE: RunState; isExpectedRefusal(beat: Beat): boolean; reduce(state: RunState, event: RunEvent): RunState; canRun(state: RunState): boolean; canCancel(state: RunState): boolean
type StartRun = (emit, signal) => Promise<void>; startInBrowser: StartRun; interface StoryRun { state; run; cancel; canRun; canCancel }; useStoryRun(start?: StartRun): StoryRun; downloadRecord(record: BrowserRun, doc?: DocumentLike, urls?: UrlLike): void; CONSOLE_INTRO; consoleLine(event: RunEvent): string | undefined; runFromConsole(options?: ConsoleOptions): Promise<RunState> (on the dev server: (await import("/src/run/console.ts")).runFromConsole())
RUN_ANCHOR = "run"; runHref(base?: string): string (the exit window with #run); LandingContent.hero.run and LandingContent.closing.run: { label: "Run it in your browser", href: runHref(base) }
APP_LEDE; PAGE_NOTE; RUN_TITLE; RUN_DISCLOSURE; RUN_LABEL; RUN_ACTIONS { run; cancel; again; download; reference }; fallbackOffer(reason: string): string; web/test/run/copy.test.tsx: once a page component uses useStoryRun, no file in web/ says the page sends no transactions and Masthead and Disclosure render APP_LEDE and PAGE_NOTE
```

Spec section 8.6, group 2 (removed if W2 is cut): the run panel, and in the same task every edit `web/test/run/copy.test.tsx` requires once a page component uses `useStoryRun`. The copy test fails the panel without the new masthead lede and page note, and fails those without the panel, so they cannot land apart. The landing's two "Run it in your browser" actions land here too: they link to `/app/#run`, which exists only from this task on.

**The panel** (`RunPanel`, reference mapping A8 in `docs/design/frontend-reference.md`) sits on a paper band with `id="run"` between Recent exits and the Reference run, so the recorded run it offers on a failure is the next band down (`id="reference-run"`). It is driven only by `useStoryRun()` (`frontend-run:10`); nothing runs until Run, and leaving the page cancels a run. It is one ruled cell: the label pair (`RUN_TITLE`, and a tag of Ready, Live, Failed or Cancelled; never Live for a failed run), `RUN_LABEL` as the mono source line, `RUN_DISCLOSURE` as the 24/30 statement, the pills, and a mono status line announced as it changes (`role="status"`). Below it:
- **idle**: a solid **Run** pill, and the step list with every step Pending.
- **running**: an outline **Cancel** pill (disabled, "Cancelling…", once pressed). The step list fills in as the engine reports: "Before the story" unnumbered, then the chapters 1 to 9 in bronze, each Pending, Running (a pulsing mark, still under reduced motion), Success, Failed as expected (bronze: holder B's refused exit, the failure the story requires) or Failed (danger red). Each transaction appears as it confirms with its label, status, ledger and stellar.expert link (`BeatRow`, as in the Reference run).
- **done**: a solid **Download the record** pill (`downloadRecord`) and an outline **Run again** pill. The result, read only from the run's own `RunSummary`, is four editorial tiles: holder A's exit (two-decimal payout, shares at NAV and the ledger), the frozen holder's exit (`SellerNotAuthorized`, failed on-chain with its code and ledger, in danger red), holder C unaffected, and the LP's result (`lpFigures`, the ruled `LpFacts`), each with its transaction link, then the run's desk contract.
- **failed** or **cancelled**: never styled as a success. No result tiles and no download. A ruled block with a danger rule (meta grey when cancelled) gives `fallbackOffer(failure.reason)` and the error's own words in mono; a solid **Show the recorded reference run** pill links to `#reference-run`, beside **Run again**. A failed step stays Failed; in a cancelled run the step Cancel interrupted reads Cancelled, in grey, since nothing went wrong; steps a stopped run never reached stay Pending.

`Cell` gains a `RunSource` (the run's own tag and line), `Band` an optional `id`, and `PillButton` the solid variant the landing's pill links already have. The masthead's lede becomes `APP_LEDE` and it gains a "Run the story" anchor on the page that has the panel; the footer's read-only line becomes `PAGE_NOTE` (`MOCKS_DISCLOSURE` stays). The landing hero shows `hero.run` as a solid pill under the lede, with "Launch app" in the header beside it; the closing shows `closing.run` between "Launch app" and "View source". `test/support/run-events.ts` turns a record into the events the engine emits, for this test and for Task 23's check page. `test/ui/app.test.tsx`'s panel list grows by one.

- [ ] **Step 1: Create `web/test/support/run-events.ts`**

```ts
import { CHAPTERS, SETUP_BEATS } from "../../src/data/reference-run";
import { type RunEvent, STEPS } from "../../src/run/machine";
import type { BrowserRun } from "../../src/run/shared";
import { summaryOf } from "../../src/run/summary";

/** The step `npm run demo` prints for a recorded beat: 1 for the setup, otherwise its chapter's. */
export function stepOf(id: string): number {
  if (SETUP_BEATS.includes(id)) return 1;
  const chapter = CHAPTERS.find((row) => row.beats.includes(id));
  if (chapter === undefined) throw new Error(`no chapter records the beat ${id}`);
  return chapter.step;
}

/**
 * The events the engine emits while it records `record`'s transactions: each chapter as it opens, each
 * transaction as it confirms, then `done` with the record and its summary. With `until`, the events stop
 * after that beat, as if the run were still going. Tests and the visual check drive the panel with them.
 */
export function recordedEvents(record: BrowserRun, until?: string): RunEvent[] {
  const events: RunEvent[] = [];
  let step = 0;
  for (const beat of record.run.beats) {
    const next = stepOf(beat.id);
    while (step < next) {
      step += 1;
      events.push({ type: "chapter", step, title: STEPS.find((row) => row.step === step)?.title ?? "" });
    }
    events.push({ type: "beat", beat });
    if (beat.id === until) return events;
  }
  events.push({ type: "done", record, summary: summaryOf(record) });
  return events;
}
```

- [ ] **Step 2: Create `web/test/ui/run-panel.test.tsx`**

```tsx
// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { amountFigure } from "../../src/data/figures";
import { SETUP_LABEL } from "../../src/data/reference-run";
import type { StartRun } from "../../src/hooks/useStoryRun";
import { fallbackOffer, RUN_ACTIONS, RUN_DISCLOSURE, RUN_LABEL, RUN_TITLE } from "../../src/run/copy";
import { FAILURE_TEXT, failureOf, RunCancelled } from "../../src/run/failure";
import type { RunEvent } from "../../src/run/machine";
import { browserRun } from "../../src/run/shared";
import { RunPanel } from "../../src/ui/RunPanel";
import story from "../fixtures/story-run.json";
import { CHROME } from "../support/fake-run";
import { recordedEvents } from "../support/run-events";

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

/** A fake engine the test drives: each start is recorded with its emit; Cancel ends the run as the engine does, failed with the cancelled reason. */
function scripted() {
  const runs: Array<{ emit: (event: RunEvent) => void; signal: AbortSignal }> = [];
  const start: StartRun = (emit, signal) =>
    new Promise<void>((resolve) => {
      runs.push({ emit, signal });
      signal.addEventListener("abort", () => {
        emit({ type: "failed", failure: failureOf(new RunCancelled(), true) });
        resolve();
      });
    });
  const emit = (events: RunEvent[]) => act(() => events.forEach((event) => runs.at(-1)?.emit(event)));
  return { runs, start, emit };
}

/** The story fixture as a browser run's record, as the engine reports it when every check passed. */
const record = browserRun(story as unknown as Parameters<typeof browserRun>[0], "transcript", "http://localhost:5173/app/", CHROME);
const panel = () => screen.getByRole("article", { name: RUN_TITLE });
const steps = () => [...panel().querySelectorAll(".run__step")];
const marks = () => steps().map((step) => step.querySelector(".run__mark")?.textContent);

describe("RunPanel before Run", () => {
  it("says what it will do, labels the run, and sends nothing until Run", () => {
    const { runs, start } = scripted();
    render(<RunPanel start={start} reference="#reference-run" />);
    expect(panel().getAttribute("data-panel")).toBe("run");
    expect(panel().getAttribute("data-source")).toBe("ready");
    expect(panel().getAttribute("data-state")).toBe("idle");
    expect(within(panel()).getByText(RUN_LABEL).className).toBe("cell__meta");
    expect(within(panel()).getByText(RUN_DISCLOSURE).className).toBe("run__disclosure");
    expect(within(panel()).getAllByRole("button").map((button) => button.textContent)).toEqual([RUN_ACTIONS.run]);
    expect(runs).toHaveLength(0);
  });

  it("lists Before the story unnumbered, then the nine chapters numbered 1 to 9, all pending", () => {
    const { start } = scripted();
    render(<RunPanel start={start} />);
    expect(within(panel()).getAllByRole("heading", { level: 3 })[0]?.textContent).toBe(SETUP_LABEL);
    expect(steps().map((step) => step.querySelector(".run__number")?.textContent ?? null)).toEqual([null, "1", "2", "3", "4", "5", "6", "7", "8", "9"]);
    expect(marks()).toEqual(Array(10).fill("Pending"));
  });
});

describe("RunPanel while the run goes", () => {
  it("shows each step and each transaction with its stellar.expert link as it confirms, and offers Cancel", () => {
    const { runs, start, emit } = scripted();
    render(<RunPanel start={start} />);
    fireEvent.click(screen.getByRole("button", { name: RUN_ACTIONS.run }));
    expect(runs).toHaveLength(1);
    expect(panel().getAttribute("data-state")).toBe("running");
    expect(panel().getAttribute("data-source")).toBe("live");
    expect(screen.getByRole("status").textContent).toBe("Loading the committed contract code…");
    emit(recordedEvents(record, "freeze-b"));
    expect(marks()).toEqual(["Success", "Success", "Success", "Success", "Running", "Pending", "Pending", "Pending", "Pending", "Pending"]);
    expect(screen.getByRole("status").textContent).toBe("Running · 4 · The issuer freezes holder B after B signed an exit");
    const links = [...panel().querySelectorAll(".ref__beat a")];
    expect(links).toHaveLength(record.run.beats.findIndex((beat) => beat.id === "freeze-b") + 1);
    for (const link of links) expect(link.getAttribute("href")).toMatch(/^https:\/\/stellar\.expert\/explorer\/testnet\/tx\/[0-9a-f]{64}$/);
    expect(within(panel()).getAllByRole("button").map((button) => button.textContent)).toEqual([RUN_ACTIONS.cancel]);
  });

  it("cancels: says so while it stops, then ends cancelled with the recorded reference run offered, never as a success", () => {
    const { runs, start, emit } = scripted();
    render(<RunPanel start={start} reference="#reference-run" />);
    fireEvent.click(screen.getByRole("button", { name: RUN_ACTIONS.run }));
    emit(recordedEvents(record, "lp-deposit"));
    fireEvent.click(screen.getByRole("button", { name: RUN_ACTIONS.cancel }));
    expect(runs[0]?.signal.aborted).toBe(true);
    expect(panel().getAttribute("data-state")).toBe("cancelled");
    expect(panel().getAttribute("data-source")).toBe("cancelled");
    const stopped = panel().querySelector(".run__failure");
    expect(stopped?.getAttribute("data-failure")).toBe("cancelled");
    expect(stopped?.querySelector(".run__reason")?.textContent).toBe(fallbackOffer(FAILURE_TEXT.cancelled));
    // The step Cancel interrupted reads Cancelled, not Failed; the steps it finished keep their results.
    expect(marks()).toEqual(["Success", "Success", "Cancelled", "Pending", "Pending", "Pending", "Pending", "Pending", "Pending", "Pending"]);
    expect(screen.getByRole("link", { name: RUN_ACTIONS.reference }).getAttribute("href")).toBe("#reference-run");
    expect(screen.getByRole("button", { name: RUN_ACTIONS.again })).toBeTruthy();
    expect(screen.queryByRole("button", { name: RUN_ACTIONS.download })).toBeNull();
    expect(panel().querySelector(".run__result")).toBeNull();
  });
});

describe("RunPanel when a run stops", () => {
  it("gives the reason and the error, marks the step failed, and offers the reference run labelled as not this run", () => {
    const { start, emit } = scripted();
    render(<RunPanel start={start} reference="#reference-run" />);
    fireEvent.click(screen.getByRole("button", { name: RUN_ACTIONS.run }));
    emit([{ type: "chapter", step: 1, title: SETUP_LABEL }, { type: "failed", failure: failureOf(new TypeError("Failed to fetch"), false) }]);
    expect(panel().getAttribute("data-state")).toBe("failed");
    expect(panel().getAttribute("data-source")).toBe("failed");
    expect(screen.getByRole("alert").getAttribute("data-failure")).toBe("network");
    expect(screen.getByRole("alert").textContent).toContain(fallbackOffer(FAILURE_TEXT.network));
    expect(screen.getByRole("alert").textContent).toContain("Failed to fetch");
    expect(fallbackOffer(FAILURE_TEXT.network)).toContain("it is not this run");
    expect(marks()[0]).toBe("Failed");
    expect(screen.getByRole("link", { name: RUN_ACTIONS.reference }).getAttribute("href")).toBe("#reference-run");
  });

  it("never shows a run that failed the evidence gate as a success, even with every step finished", () => {
    const { start, emit } = scripted();
    render(<RunPanel start={start} />);
    fireEvent.click(screen.getByRole("button", { name: RUN_ACTIONS.run }));
    const events = recordedEvents(record).filter((event) => event.type !== "done");
    emit([...events, { type: "failed", failure: { kind: "evidence", reason: FAILURE_TEXT.evidence, detail: "the run did not pass the evidence gate" } }]);
    expect(panel().getAttribute("data-state")).toBe("failed");
    expect(panel().getAttribute("data-source")).toBe("failed");
    expect(panel().querySelector(".run__result")).toBeNull();
    expect(screen.queryByRole("button", { name: RUN_ACTIONS.download })).toBeNull();
    expect(screen.queryByRole("link", { name: RUN_ACTIONS.reference })).toBeNull();
  });
});

describe("RunPanel after a run passed", () => {
  it("shows the result from the run's own record and offers the record for download", () => {
    // jsdom has no object URLs: the download's two URL calls are stubbed, and the link is not followed.
    const createObjectURL = vi.fn(() => "blob:record");
    Object.defineProperty(URL, "createObjectURL", { value: createObjectURL, configurable: true });
    Object.defineProperty(URL, "revokeObjectURL", { value: vi.fn(), configurable: true });
    const click = vi.spyOn(HTMLAnchorElement.prototype, "click").mockImplementation(() => undefined);
    const { start, emit } = scripted();
    render(<RunPanel start={start} />);
    fireEvent.click(screen.getByRole("button", { name: RUN_ACTIONS.run }));
    emit(recordedEvents(record));
    expect(panel().getAttribute("data-state")).toBe("done");
    expect(panel().getAttribute("data-source")).toBe("live");
    expect(marks()).toEqual(["Success", "Success", "Success", "Success", "Failed as expected", "Success", "Success", "Success", "Success", "Success"]);
    expect(screen.getByRole("status").textContent).toBe(`${record.run.beats.length} transactions · recorded 2026-12-27 09:42 UTC`);

    const tiles = [...panel().querySelectorAll(".run__result .tile")];
    expect(tiles.map((tile) => tile.querySelector(".tile__source")?.textContent)).toEqual(["Holder A's exit", "The frozen holder's exit", "Holder C, unaffected", "The LP's result"]);
    expect(tiles.map((tile) => tile.querySelector(".tile__headline")?.textContent)).toEqual([
      amountFigure(123141375000n, "TESTUSD").value,
      "SellerNotAuthorized",
      "1,995",
      "34.57",
    ]);
    expect(tiles[0]?.textContent).toContain("12,345 shares at NAV 1 · ledger");
    expect(tiles[0]?.querySelector(".amount__exact")?.textContent).toBe("exactly 12,314.1375 TESTUSD");
    expect(tiles[1]?.textContent).toContain("Failed on-chain · code 4 · ledger 1014");
    expect([...(tiles[3]?.querySelectorAll(".amount__exact") ?? [])].map((exact) => exact.textContent)).toEqual([
      "exactly 30,034.5678901 TESTUSD",
      "exactly 34.5678901 TESTUSD",
    ]);
    for (const tile of tiles) expect(tile.querySelector(".tile__more")?.getAttribute("href")).toMatch(/^https:\/\/stellar\.expert\/explorer\/testnet\/tx\/[0-9a-f]{64}$/);

    fireEvent.click(screen.getByRole("button", { name: RUN_ACTIONS.download }));
    expect(createObjectURL).toHaveBeenCalledTimes(1);
    expect((click.mock.contexts[0] as HTMLAnchorElement).download).toBe("browser-run-testnet.json");
    fireEvent.click(screen.getByRole("button", { name: RUN_ACTIONS.again }));
    expect(panel().getAttribute("data-state")).toBe("running");
    expect(marks()).toEqual(Array(10).fill("Pending"));
  });
});
```

- [ ] **Step 3: Replace `web/test/ui/app.test.tsx` (eleven panels; the run panel at `#run`, Ready until Run)**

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
const PANELS = ["source", "identity", "authorization", "nav", "share-value", "capacity", "reserves", "exits", "run", "reference-run", "disclosure"];
const panels = () => [...document.querySelectorAll("[data-panel]")].map((el) => [el.getAttribute("data-panel"), el.getAttribute("data-source")]);
/** The Reference run panel is the record, never live, so it is tagged Snapshot from the start (spec section 8.3); the run panel waits, Ready, for Run (spec section 8.6). */
const FIXED: Record<string, string> = { disclosure: "static", run: "ready", "reference-run": "snapshot" };

describe("App", () => {
  it("renders all eleven panels, the data panels tagged Loading, never live, before the first read", () => {
    render(<App load={() => new Promise(() => undefined)} />);
    expect(panels()).toEqual(PANELS.map((id) => [id, FIXED[id] ?? "loading"]));
  });

  it("labels every panel once the model arrives, and links back to the landing", async () => {
    render(<App load={async () => model} />);
    await waitFor(() => expect(document.querySelector('[data-panel="source"]')?.getAttribute("data-source")).toBe("snapshot"));
    expect(panels()).toEqual(PANELS.map((id) => [id, FIXED[id] ?? "snapshot"]));
    expect(screen.getByText("contract-missing")).toBeTruthy();
    expect(screen.getByText("Every fund, issuer and dollar here is a labelled testnet mock. Not audited.")).toBeTruthy();
    expect(screen.getByRole("link", { name: "Home" }).getAttribute("href")).toBe("/");
  });

  it("puts the run panel at #run, between Recent exits and the Reference run it offers when a run stops", () => {
    let started = 0;
    render(<App load={() => new Promise(() => undefined)} start={async () => void (started += 1)} />);
    const band = document.getElementById("run");
    expect(band?.tagName).toBe("SECTION");
    expect(band?.querySelector('[data-panel="run"]')).not.toBeNull();
    expect(band?.previousElementSibling?.querySelector('[data-panel="exits"]')).not.toBeNull();
    expect(band?.nextElementSibling?.id).toBe("reference-run");
    expect(screen.getByRole("link", { name: "Run the story" }).getAttribute("href")).toBe("#run");
    expect(started).toBe(0);
  });
});
```

- [ ] **Step 4: Replace `web/test/ui/masthead.test.tsx`**

```tsx
// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { parseSnapshot } from "../../src/data/snapshot";
import { composeModel, snapshotModel } from "../../src/data/view-model";
import type { ExitWindowState } from "../../src/hooks/useExitWindow";
import { APP_LEDE } from "../../src/run/copy";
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
  it("titles the page over the hero picture, links back to the landing and refreshes on demand", () => {
    const refresh = vi.fn();
    const { container } = render(<Masthead onRefresh={refresh} />);
    expect(screen.getByRole("heading", { level: 1 }).textContent).toBe("Afterhours exit window");
    expect(screen.getByRole("link", { name: "Afterhours" }).getAttribute("href")).toBe("/");
    expect(screen.getByRole("link", { name: "Home" }).getAttribute("href")).toBe("/");
    expect(container.querySelector(".hero.hero--compact .hero__art svg.art--hero")).not.toBeNull();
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

  it("says only the run panel sends transactions, and links to it on the page that has it", () => {
    const { rerender } = render(<Masthead />);
    expect(screen.getByText(APP_LEDE).className).toBe("hero__lede");
    expect(screen.queryByRole("link", { name: "Run the story" })).toBeNull();
    rerender(<Masthead runLink />);
    expect(screen.getByRole("link", { name: "Run the story" }).getAttribute("href")).toBe("#run");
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

- [ ] **Step 5: Replace `web/test/landing/top.test.tsx`**

```tsx
// @vitest-environment jsdom
import { cleanup, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { parseSnapshot } from "../../src/data/snapshot";
import { parseCircleRun } from "../../src/landing/circle-run";
import { landingContent, MOCKS_LINE } from "../../src/landing/content";
import { proofOf } from "../../src/landing/proof";
import { Audiences, Control, HowItWorks, LANDING_NAV, LandingHero, Problem } from "../../src/landing/sections/Top";
import circle from "../fixtures/circle-run.json";
import story from "../fixtures/story-run.json";

afterEach(cleanup);

const content = landingContent(proofOf(parseSnapshot(story), parseCircleRun(circle)));

describe("LandingHero", () => {
  it("states the promise over the picture under its testnet label, without the mocks line, with both actions in the header and the run pill under the lede", () => {
    const { container } = render(<LandingHero content={content} />);
    expect(container.querySelector("section")?.getAttribute("data-section")).toBe("hero");
    expect(screen.getByRole("heading", { level: 1 }).textContent).toBe(content.hero.promise);
    expect(screen.getByText(content.hero.eyebrow).className).toBe("label");
    expect(screen.getByText(content.hero.summary).className).toBe("hero__lede");
    expect(screen.queryByText(MOCKS_LINE)).toBeNull();
    expect(container.querySelector(".hero__small")).toBeNull();
    expect(screen.getByRole("link", { name: "Launch app" }).getAttribute("href")).toBe("/app/");
    expect(screen.getByRole("link", { name: "View source" }).getAttribute("href")).toBe(content.hero.source.href);
    const run = screen.getByRole("link", { name: "Run it in your browser" });
    expect(run.getAttribute("href")).toBe("/app/#run");
    expect(run.closest(".hero__actions")).not.toBeNull();
    expect(run.className).toContain("pill--solid");
    const nav = screen.getByRole("navigation", { name: "Sections" });
    expect(within(nav).getAllByRole("link").map((link) => link.getAttribute("href"))).toEqual(LANDING_NAV.map((link) => link.href));
    expect(container.querySelector(".hero__art svg.art--hero")).not.toBeNull();
  });
});

describe("Problem and How it works", () => {
  it("contrasts the redemption window with the desk beside the plates picture", () => {
    const { container } = render(<Problem content={content} />);
    expect(screen.getByRole("heading", { level: 2, name: content.problem.title })).toBeTruthy();
    expect(screen.getByText(content.problem.window).className).toBe("ticker__name");
    expect(screen.getByText(content.problem.desk).className).toBe("ticker__name");
    expect(container.querySelector(".split__art svg.art--plates")).not.toBeNull();
  });

  it("draws the three calls and gives each its tile and transaction link", () => {
    render(<HowItWorks content={content} />);
    expect(screen.getByRole("figure").getAttribute("aria-label")).toContain("Settle: settle(id)");
    const tiles = screen.getAllByRole("article");
    expect(tiles.map((tile) => tile.querySelector("code")?.textContent)).toEqual(content.how.steps.map((step) => step.call));
    for (const step of content.how.steps) {
      const link = screen.getByRole("link", { name: step.link.label });
      expect(link.getAttribute("href")).toBe(step.link.href);
      expect(link.getAttribute("target")).toBe("_blank");
    }
  });
});

describe("Audiences and Control", () => {
  it("lists the four audiences with their calls", () => {
    render(<Audiences content={content} />);
    const tiles = screen.getAllByRole("article");
    expect(tiles.map((tile) => tile.querySelector(".ticker__name")?.textContent)).toEqual(content.audiences.items.map((item) => item.who));
    expect(tiles.map((tile) => tile.querySelector(".ticker__code")?.textContent)).toEqual(content.audiences.items.map((item) => item.call));
  });

  it("shows the issuer's four controls beside the bell, each with its evidence link", () => {
    const { container } = render(<Control content={content} />);
    expect(container.querySelector(".split__art svg.art--bell")).not.toBeNull();
    expect(screen.getAllByRole("heading", { level: 3 }).map((h) => h.textContent)).toEqual(content.control.items.map((item) => item.title));
    for (const item of content.control.items) if (item.link !== undefined) expect(screen.getByRole("link", { name: item.link.label }).getAttribute("href")).toBe(item.link.href);
  });
});
```

- [ ] **Step 6: Replace `web/test/landing/landing.test.tsx`**

```tsx
// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { parseSnapshot } from "../../src/data/snapshot";
import { parseCircleRun } from "../../src/landing/circle-run";
import { landingContent, MOCKS_LINE } from "../../src/landing/content";
import { Landing } from "../../src/landing/Landing";
import { proofOf } from "../../src/landing/proof";
import { LANDING_NAV } from "../../src/landing/sections/Top";
import { routeHref } from "../../src/routes";
import circle from "../fixtures/circle-run.json";
import story from "../fixtures/story-run.json";
import { evidenceDates, evidenceNumbers, hrefsIn, numbersIn } from "../support/provenance";

afterEach(cleanup);

const proof = proofOf(parseSnapshot(story), parseCircleRun(circle));
const content = landingContent(proof);
const SECTIONS = ["hero", "problem", "how", "audiences", "control", "proof", "scope", "risks", "neighbours", "closing", "footer"];

/** Every text node on the page, one by one, so adjacent elements never merge into a false number. */
function textNodes(root: Node): string[] {
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  const found: string[] = [];
  for (let node = walker.nextNode(); node !== null; node = walker.nextNode()) if (node.textContent?.trim()) found.push(node.textContent);
  return found;
}

describe("Landing", () => {
  it("renders every section of spec section 8.2 in order, the promise as the page title", () => {
    const { container } = render(<Landing content={content} />);
    expect([...container.querySelectorAll("[data-section]")].map((el) => el.getAttribute("data-section"))).toEqual(SECTIONS);
    expect(screen.getByRole("heading", { level: 1 }).textContent).toBe(content.hero.promise);
    for (const anchor of LANDING_NAV) expect(container.querySelector(anchor.href)).not.toBeNull();
  });

  it("shows the proof's figures, the Circle run and the mocks line in the footer only", () => {
    render(<Landing content={content} />);
    for (const figure of content.proof.figures) expect(screen.getByRole("heading", { level: 3, name: figure.value })).toBeTruthy();
    expect(screen.getByRole("heading", { name: content.proof.circle?.title ?? "" })).toBeTruthy();
    const mocks = screen.getAllByText(MOCKS_LINE);
    expect(mocks).toHaveLength(1);
    expect(mocks[0]?.closest("[data-section]")?.getAttribute("data-section")).toBe("footer");
    expect(screen.getByText(content.proof.label).className).toBe("label");
    expect(screen.getAllByText(/^License: Apache-2\.0$/)).toHaveLength(1);
  });

  it("shows the LP profit's exact amounts as small detail under its two-decimal headline", () => {
    render(<Landing content={content} />);
    const lp = content.proof.figures.find((figure) => figure.label === "LP profit");
    expect(lp?.detail).toBeDefined();
    const tile = screen.getByRole("heading", { level: 3, name: lp?.value ?? "" }).closest("article");
    expect(tile?.querySelector(".tile__detail")?.textContent).toBe(lp?.detail);
    expect(document.querySelectorAll(".tile__detail")).toHaveLength(content.proof.figures.filter((figure) => figure.detail !== undefined).length);
  });

  it("adds no links: every href is the content's, a route, or an in-page anchor", () => {
    const { container } = render(<Landing content={content} />);
    const allowed = new Set([...hrefsIn(content), routeHref("landing"), routeHref("app"), ...LANDING_NAV.map((link) => link.href)]);
    const links = [...container.querySelectorAll("a")];
    expect(links.length).toBeGreaterThan(20);
    for (const link of links) {
      const href = link.getAttribute("href") ?? "";
      expect(allowed.has(href), `${href} is not from the content`).toBe(true);
      expect(link.getAttribute("target")).toBe(/^https?:/.test(href) ? "_blank" : null);
    }
    expect(screen.getAllByRole("link", { name: "Launch app" }).map((link) => link.getAttribute("href"))).toEqual(["/app/", "/app/"]);
    expect(screen.getAllByRole("link", { name: "Run it in your browser" }).map((link) => link.getAttribute("href"))).toEqual(["/app/#run", "/app/#run"]);
  });

  it("adds no numbers: every figure on the page is read from the evidence", () => {
    const { container } = render(<Landing content={content} />);
    const allowed = evidenceNumbers(proof);
    const dates = evidenceDates(proof);
    for (const text of textNodes(container)) {
      for (const n of numbersIn(text, dates)) expect(allowed.has(n), `"${n}" in "${text}" is not read from the evidence`).toBe(true);
    }
  });

  it("uses only its own drawn imagery: no image files and no third-party marks", () => {
    const { container } = render(<Landing content={content} />);
    expect(container.querySelector("img, image, picture, video, iframe")).toBeNull();
    for (const svg of container.querySelectorAll("svg")) expect(svg.getAttribute("aria-hidden")).toBe("true");
    expect(container.querySelectorAll("svg.art")).toHaveLength(3);
  });

  it("leaves the Circle run out when none is bundled", () => {
    const { container } = render(<Landing content={landingContent(proofOf(parseSnapshot(story)))} />);
    expect(container.textContent).not.toContain("Circle");
  });

  it("builds from the committed evidence by default", () => {
    render(<Landing />);
    expect(screen.getByRole("heading", { level: 1 }).textContent).toBe("Dollar exits for tokenized-fund shares, any day, any hour.");
    expect(screen.getByRole("heading", { level: 3, name: "SellerNotAuthorized" })).toBeTruthy();
    expect(screen.getByRole("heading", { level: 3, name: "14.40" }).closest("article")?.querySelector(".tile__detail")?.textContent).toBe(
      "Exact amounts: profit 14.3999999 TESTUSD, withdrawn 25,014.3999999 TESTUSD.",
    );
  });
});
```

- [ ] **Step 7: Run them and watch them fail**

Run: `npm --prefix web run test -- test/ui/run-panel.test.tsx test/ui/app.test.tsx test/ui/masthead.test.tsx test/landing/top.test.tsx test/landing/landing.test.tsx`
Where: Windows, repo root
Expected: FAIL: `run-panel.test.tsx` cannot resolve `../../src/ui/RunPanel`; the app, masthead, hero and landing tests find no run panel, no "Run the story" link, no `APP_LEDE` and no "Run it in your browser" pill

- [ ] **Step 8: Replace `web/src/ui/Cell.tsx` (adds `RunSource`, `Band`'s `id` and the solid `PillButton`; every other cell renders as before)**

```tsx
import type { ReactNode } from "react";
import type { PanelSource } from "../data/types";
import { formatUtc, sourceLine, sourceTag } from "./format";
import "./cell.css";

export type Tone = "black" | "white" | "paper" | "ink";

/** A full-bleed band; its tone sets the hairline, label, meta and status colours of every cell inside it. `id` makes it an in-page anchor (`#run`). */
export function Band({ tone, label, id, children }: { tone: Tone; label: string; id?: string | undefined; children: ReactNode }) {
  return (
    <section className={`band band--${tone}`} id={id} aria-label={label}>
      {children}
    </section>
  );
}

/** A panel that always shows the recorded reference run (spec section 8.3): tagged Snapshot, with no fallback reason. */
export interface RecordSource {
  kind: "record";
  recordedAt: string;
}

/** The run panel's own label (spec section 8.6): its state as the tag, the run's label as the source line. */
export interface RunSource {
  kind: "run";
  tag: "Ready" | "Live" | "Failed" | "Cancelled";
  line: string;
}

interface CellProps {
  /** Stable id (`data-panel`) used by the tests and the visual check. */
  panel: string;
  /** The panel's name, shown top left. */
  name: string;
  /** `undefined` until the first load finishes; `"static"` for content that never changes; a `RecordSource` for the recorded run; a `RunSource` for the run panel. */
  source: PanelSource | RecordSource | RunSource | "static" | undefined;
  /** An optional warning state (`data-state`), such as `stale` or `revoked`. */
  state?: string | undefined;
  className?: string | undefined;
  children: ReactNode;
}

/** One ruled cell: the panel name top left, its source tag top right, then the source line and the body. */
export function Cell({ panel, name, source, state, className, children }: CellProps) {
  let tag: string;
  let meta: string | undefined;
  if (source === "static") tag = "Static";
  else if (source?.kind === "record") {
    tag = "Snapshot";
    meta = `Snapshot · reference run of ${formatUtc(source.recordedAt)}`;
  } else if (source?.kind === "run") {
    tag = source.tag;
    meta = source.line;
  } else {
    tag = sourceTag(source);
    meta = source === undefined ? "Reading testnet…" : sourceLine(source);
  }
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

/** The reference's pill button: outline, or solid (filled with the band's text colour) for the panel's main action. */
export function PillButton({
  onClick,
  disabled = false,
  variant = "outline",
  children,
}: {
  onClick: () => void;
  disabled?: boolean;
  variant?: "outline" | "solid";
  children: ReactNode;
}) {
  return (
    <button type="button" className={variant === "solid" ? "pill pill--solid" : "pill"} onClick={onClick} disabled={disabled}>
      {children}
    </button>
  );
}
```

- [ ] **Step 9: Create `web/src/ui/RunPanel.tsx`**

```tsx
import { amountFigure, exactAmount, lpFigures } from "../data/figures";
import { type StartRun, startInBrowser, useStoryRun } from "../hooks/useStoryRun";
import { fallbackOffer, RUN_ACTIONS, RUN_DISCLOSURE, RUN_LABEL, RUN_TITLE } from "../run/copy";
import { downloadRecord } from "../run/download";
import type { RunFailure } from "../run/failure";
import type { RunState, RunStep, StepState } from "../run/machine";
import type { RunSummary } from "../run/summary";
import { EditorialTile, PillLink, Tiles } from "../site/blocks";
import { Cell, PillButton, type RunSource } from "./Cell";
import { formatUtc } from "./format";
import { BeatRow, LpFacts } from "./ReferencePanel";
import "./run.css";

/** Each step's state as the step list words it. */
export const STEP_TEXT: Record<StepState, string> = {
  pending: "Pending",
  running: "Running",
  success: "Success",
  "failed-as-expected": "Failed as expected",
  failed: "Failed",
};

/** The panel's state as one word (`data-state`): the run states of spec section 8.6, with Cancel's two moments told apart. */
export type PanelState = "idle" | "running" | "cancelling" | "done" | "failed" | "cancelled";

export function panelState(state: RunState): PanelState {
  if (state.status === "running") return state.cancelling ? "cancelling" : "running";
  if (state.status === "failed") return state.failure.kind === "cancelled" ? "cancelled" : "failed";
  return state.status;
}

/** The cell's tag: Ready before Run, Live while the run sends and once it passed, Failed or Cancelled after a stop. Never Live for a failed run. */
function sourceOf(state: RunState): RunSource {
  const tag = state.status === "idle" ? "Ready" : state.status === "failed" ? (state.failure.kind === "cancelled" ? "Cancelled" : "Failed") : "Live";
  return { kind: "run", tag, line: RUN_LABEL };
}

/** The one-line account of the run under the actions, announced as it changes. */
function statusLine(state: RunState): string {
  if (state.status === "running") {
    if (state.cancelling) return "Cancelling…";
    const step = state.steps.find((row) => row.state === "running");
    if (step === undefined) return "Loading the committed contract code…";
    return `Running · ${step.number === undefined ? step.title : `${step.number} · ${step.title}`}`;
  }
  if (state.status === "done") return `${state.summary.transactions} transactions · recorded ${formatUtc(state.summary.recordedAt)}`;
  return "";
}

/**
 * One step row: its number (none for the setup), title and state on the left third, its transactions on the right as they confirm.
 * In a run the visitor cancelled, the step Cancel interrupted reads Cancelled, in grey: the machine ends it failed, but nothing went wrong.
 */
function StepRow({ step, cancelled }: { step: RunStep; cancelled: boolean }) {
  const stopped = cancelled && step.state === "failed";
  return (
    <li className="run__step" data-state={step.state}>
      <div className="run__heading">
        {step.number === undefined ? null : <span className="run__number">{step.number}</span>}
        <h3 className="run__title">{step.title}</h3>
        <span className={`status run__mark run__mark--${stopped ? "cancelled" : step.state}`}>{stopped ? "Cancelled" : STEP_TEXT[step.state]}</span>
      </div>
      {step.beats.length === 0 ? null : (
        <ol className="ref__beats">
          {step.beats.map((beat) => (
            <BeatRow key={beat.txHash} beat={beat} />
          ))}
        </ol>
      )}
    </li>
  );
}

/** A finished run's result, read only from its own record (`summaryOf`). */
function Result({ summary }: { summary: RunSummary }) {
  const payout = amountFigure(summary.exit.payout, "TESTUSD");
  const unaffected = amountFigure(summary.unaffected.payout, "TESTUSD");
  const lp = lpFigures(summary.lp);
  return (
    <div className="run__result">
      <Tiles columns={2}>
        <EditorialTile source="Holder A's exit" category={payout.unit} title={payout.value} link={{ label: "Exit transaction", href: summary.exit.url }}>
          <p>
            {exactAmount(summary.exit.shares)} shares at NAV {exactAmount(summary.exit.nav)} · ledger {summary.exit.ledger}
          </p>
          {payout.exact === undefined ? null : <p className="amount__exact">{payout.exact}</p>}
        </EditorialTile>
        <EditorialTile source="The frozen holder's exit" category="Refused" title={summary.refused.name} link={{ label: "Refused transaction", href: summary.refused.url }}>
          <p className="status status--danger">
            Failed on-chain · code {summary.refused.code} · ledger {summary.refused.ledger}
          </p>
        </EditorialTile>
        <EditorialTile source="Holder C, unaffected" category={unaffected.unit} title={unaffected.value} link={{ label: "Exit transaction", href: summary.unaffected.url }}>
          <p>
            {exactAmount(summary.unaffected.shares)} shares · ledger {summary.unaffected.ledger}
          </p>
          {unaffected.exact === undefined ? null : <p className="amount__exact">{unaffected.exact}</p>}
        </EditorialTile>
        <EditorialTile source="The LP's result" category={lp.profit.unit} title={lp.profit.value} link={{ label: "Withdrawal transaction", href: summary.lp.url }}>
          <LpFacts figures={lp} />
        </EditorialTile>
      </Tiles>
      <p className="run__desk">
        <PillLink href={summary.desk.url}>This run&apos;s desk contract</PillLink>
      </p>
    </div>
  );
}

/** A stopped run: the reason, the offer of the recorded reference run (labelled as not this run), and the error's own words. */
function Stopped({ failure }: { failure: RunFailure }) {
  return (
    <div className="run__failure" data-failure={failure.kind} role={failure.kind === "cancelled" ? "status" : "alert"}>
      <p className="run__reason">{fallbackOffer(failure.reason)}</p>
      {failure.detail === "" ? null : <p className="run__detail">{failure.detail}</p>}
    </div>
  );
}

/**
 * The "Run the story" panel (spec section 8.6): runs the story's nine chapters live on Stellar testnet
 * from this browser, only when the visitor presses Run. `start` is the engine (tests and the visual
 * check pass their own); `reference` is the Reference run panel's anchor, offered when a run stops.
 */
export function RunPanel({ start = startInBrowser, reference }: { start?: StartRun; reference?: string | undefined }) {
  const story = useStoryRun(start);
  const { state } = story;
  const line = statusLine(state);
  const cancelled = state.status === "failed" && state.failure.kind === "cancelled";
  return (
    <Cell panel="run" name={RUN_TITLE} source={sourceOf(state)} state={panelState(state)} className="run">
      <div className="run__intro">
        <p className="run__disclosure">{RUN_DISCLOSURE}</p>
        <div className="run__actions">
          {state.status === "idle" ? (
            <PillButton variant="solid" onClick={story.run}>
              {RUN_ACTIONS.run}
            </PillButton>
          ) : null}
          {state.status === "running" ? (
            <PillButton onClick={story.cancel} disabled={!story.canCancel}>
              {RUN_ACTIONS.cancel}
            </PillButton>
          ) : null}
          {state.status === "done" ? (
            <PillButton variant="solid" onClick={() => downloadRecord(state.record)}>
              {RUN_ACTIONS.download}
            </PillButton>
          ) : null}
          {state.status === "failed" && reference !== undefined ? (
            <PillLink href={reference} variant="solid">
              {RUN_ACTIONS.reference}
            </PillLink>
          ) : null}
          {state.status === "done" || state.status === "failed" ? <PillButton onClick={story.run}>{RUN_ACTIONS.again}</PillButton> : null}
        </div>
        <p className="run__status" role="status">
          {line}
        </p>
      </div>
      {state.status === "failed" ? <Stopped failure={state.failure} /> : null}
      {state.status === "done" ? <Result summary={state.summary} /> : null}
      <ol className="run__steps">
        {state.steps.map((step) => (
          <StepRow key={step.step} step={step} cancelled={cancelled} />
        ))}
      </ol>
    </Cell>
  );
}
```

- [ ] **Step 10: Create `web/src/ui/run.css`**

```css
/* Visual source: docs/design/frontend-reference.md (A8). The run on paper: a heading cell with the disclosure and pills, the result as editorial tiles, the steps as ruled rows. */
.run__intro {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: var(--space-8);
}

.run__disclosure {
  max-width: 720px;
  font-size: var(--text-step);
  line-height: var(--lh-step);
}

.run__actions {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-3);
}

/* The solid pill fills with the band's text colour, here as on the landing. */
.run .pill.pill--solid {
  border-color: var(--pill-hover-bg);
  background: var(--pill-hover-bg);
  color: var(--pill-hover-fg);
}

.run .pill.pill--solid:hover:not(:disabled) {
  opacity: 0.85;
}

.run__status {
  font-family: var(--font-mono);
  font-size: var(--text-small);
  line-height: var(--lh-small);
  color: var(--meta);
  overflow-wrap: anywhere;
}

.run__status:empty {
  display: none;
}

/* A stopped run is never styled as a success: a danger rule on the left, the reason in ink, the error in mono. */
.run__failure {
  display: grid;
  gap: var(--space-3);
  max-width: 880px;
  margin-top: var(--space-8);
  padding: var(--space-4) 0 var(--space-4) var(--space-4);
  border-left: 2px solid var(--danger);
}

.run__failure[data-failure="cancelled"] {
  border-left-color: var(--meta);
}

.run__reason {
  font-size: var(--text-body);
  line-height: var(--lh-body);
}

.run__detail {
  font-family: var(--font-mono);
  font-size: var(--text-small);
  line-height: var(--lh-small);
  color: var(--meta);
  overflow-wrap: anywhere;
}

.run__result {
  display: grid;
  gap: var(--space-4);
  margin-top: var(--space-8);
}

.run__result .tiles {
  border-bottom: 1px solid var(--rule);
}

.run__result .tile--editorial {
  padding: var(--space-8);
}

.run__result .fact {
  font-size: var(--text-small);
}

.run__desk {
  margin-top: var(--space-4);
}

/* The steps: ruled rows like the Reference run's chapters, number, title and state left, transactions right. */
.run__steps {
  display: grid;
  margin: var(--space-8) 0 0;
  padding: 0;
  list-style: none;
  border-bottom: 1px solid var(--rule);
}

.run__step {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: var(--space-4);
  padding-block: var(--space-8);
  border-top: 1px solid var(--rule);
}

@media (min-width: 900px) {
  .run__step {
    grid-template-columns: minmax(0, 1fr) minmax(0, 2fr);
    gap: var(--space-16);
  }
}

.run__heading {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: var(--space-2);
}

.run__number {
  font-size: var(--text-step);
  line-height: var(--lh-step);
  font-variant-numeric: tabular-nums;
  color: var(--tag);
}

.run__title {
  font-size: var(--text-step);
  line-height: var(--lh-step);
  font-weight: var(--weight-regular);
}

.run__step[data-state="pending"] .run__number,
.run__step[data-state="pending"] .run__title {
  color: var(--meta);
}

.run__mark--pending {
  color: var(--meta);
}

.run__mark--running {
  color: var(--tag);
}

.run__mark--success {
  color: var(--ok);
}

/* Holder B's refused exit: the failure the story requires, in bronze, never in the success green. */
.run__mark--failed-as-expected {
  color: var(--tag);
}

.run__mark--failed {
  color: var(--danger);
}

.run__mark--cancelled {
  color: var(--meta);
}

.run__mark--running::before {
  animation: run-pulse 1.2s ease-in-out infinite;
}

@keyframes run-pulse {
  50% {
    opacity: 0.25;
  }
}

@media (prefers-reduced-motion: reduce) {
  .run__mark--running::before {
    animation: none;
  }
}
```

- [ ] **Step 11: Replace `web/src/App.tsx`**

```tsx
import { useMemo } from "react";
import { liveLoader } from "./data/load";
import { bundledReferenceRun } from "./data/reference-run";
import { bundledSnapshot } from "./data/snapshot";
import type { ExitWindowModel } from "./data/types";
import { useExitWindow } from "./hooks/useExitWindow";
import type { StartRun } from "./hooks/useStoryRun";
import { RUN_ANCHOR } from "./routes";
import { RUN_TITLE } from "./run/copy";
import { Band, Cell } from "./ui/Cell";
import { AuthorizationPanel, IdentityPanel } from "./ui/DeskPanels";
import { Disclosure } from "./ui/Disclosure";
import { ExitsPanel } from "./ui/ExitsPanel";
import { CapacityPanel, NavPanel, ReservesPanel, ShareValuePanel } from "./ui/FigurePanels";
import { Masthead } from "./ui/Masthead";
import { ReferencePanel } from "./ui/ReferencePanel";
import { RunPanel } from "./ui/RunPanel";
import { SourceBanner } from "./ui/SourceBanner";

type Load = () => Promise<ExitWindowModel>;

/** The Reference run panel's anchor: a stopped run offers it. */
const REFERENCE_ANCHOR = "reference-run";

function defaultLoad(): Load | undefined {
  const snapshot = bundledSnapshot();
  return snapshot === undefined ? undefined : liveLoader(snapshot);
}

/**
 * The exit window at `/app/` (mounted by `app-main.tsx`). `load` defaults to live testnet reads with the bundled reference run as the
 * fallback; `start` to the browser run on testnet (spec section 8.6), which starts only when the visitor presses Run.
 */
export function App({ load, start }: { load?: Load; start?: StartRun }) {
  const loader = useMemo(() => load ?? defaultLoad(), [load]);
  return loader === undefined ? <NoReferenceRun /> : <ExitWindow load={loader} start={start} />;
}

function ExitWindow({ load, start }: { load: Load; start: StartRun | undefined }) {
  const state = useExitWindow(load);
  const run = useMemo(() => bundledReferenceRun(), []);
  const { model } = state;
  return (
    <>
      <Masthead onRefresh={state.refresh} refreshing={state.loading} runLink />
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
        <Band tone="paper" label={RUN_TITLE} id={RUN_ANCHOR}>
          <div className="grid">
            <RunPanel start={start} reference={run === undefined ? undefined : `#${REFERENCE_ANCHOR}`} />
          </div>
        </Band>
        {run === undefined ? null : (
          <Band tone="white" label="Reference run" id={REFERENCE_ANCHOR}>
            <div className="grid">
              <ReferencePanel run={run} />
            </div>
          </Band>
        )}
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

- [ ] **Step 12: Replace `web/src/ui/Masthead.tsx`**

```tsx
import { HeroArt } from "../art/Art";
import { RUN_ANCHOR, routeHref } from "../routes";
import { APP_LEDE, RUN_TITLE } from "../run/copy";
import { Hero, SiteHeader } from "../site/blocks";
import { PillButton } from "./Cell";
import "./masthead.css";

/**
 * The exit window's header and hero, in the landing's system: the wordmark and "Home" link back to `/`,
 * the Testnet tag and the Refresh pill. Without `onRefresh` (nothing to refresh) the button is hidden.
 * `runLink` adds the header anchor to the "Run the story" panel (`#run`), on the page that has it.
 */
export function Masthead({
  onRefresh,
  refreshing = false,
  runLink = false,
}: {
  onRefresh?: (() => void) | undefined;
  refreshing?: boolean;
  runLink?: boolean;
}) {
  const home = routeHref("landing");
  const nav = runLink ? [{ label: "Home", href: home }, { label: RUN_TITLE, href: `#${RUN_ANCHOR}` }] : [{ label: "Home", href: home }];
  return (
    <div className="masthead">
      <Hero
        compact
        art={<HeroArt />}
        header={
          <SiteHeader home={home} nav={nav}>
            <span className="masthead__net">Testnet</span>
            {onRefresh === undefined ? null : (
              <PillButton onClick={onRefresh} disabled={refreshing}>
                {refreshing ? "Refreshing…" : "Refresh"}
              </PillButton>
            )}
          </SiteHeader>
        }
      >
        <h1 className="hero__title">Afterhours exit window</h1>
        <p className="hero__lede">{APP_LEDE}</p>
      </Hero>
    </div>
  );
}
```

- [ ] **Step 13: Replace `web/src/ui/Disclosure.tsx`**

```tsx
import { PAGE_NOTE } from "../run/copy";
import { Cell } from "./Cell";
import "./disclosure.css";

/** The spec's mocks disclosure, verbatim (spec section 8). */
export const MOCKS_DISCLOSURE = "Every fund, issuer and dollar here is a labelled testnet mock. Not audited.";

/** The charcoal footer: the static mocks disclosure and the page note (what reads, and what the run sends) over the ghost wordmark. */
export function Disclosure() {
  return (
    <footer className="disclosure band band--ink">
      <Cell panel="disclosure" name="Mocks disclosure" source="static">
        <p className="disclosure__text">{MOCKS_DISCLOSURE}</p>
        <p className="disclosure__legal">{PAGE_NOTE}</p>
      </Cell>
      <p className="disclosure__ghost" aria-hidden="true">
        Afterhours
      </p>
    </footer>
  );
}
```

- [ ] **Step 14: Replace `web/src/landing/sections/Top.tsx`**

```tsx
import { BellArt, HeroArt, PlatesArt } from "../../art/Art";
import { CallsDiagram } from "../../art/CallsDiagram";
import { routeHref } from "../../routes";
import { Hero, Label, type NavLink, PillLink, Section, SiteHeader, Split, StepTile, TextBlock, TextLink, TickerTile, Tiles } from "../../site/blocks";
import type { LandingContent } from "../content";
import "./top.css";

/**
 * The landing's upper half (spec section 8.2): hero, the problem, how it works, who it is for, and control.
 * Every word comes from `LandingContent`; the UI adds only section structure: the section labels (the spec's
 * section names), the header's anchor labels and decorative imagery.
 */

type Props = { content: LandingContent };

/** The header's in-page anchors (navigation labels, spec section 8.2 content rule 6). */
export const LANDING_NAV: readonly NavLink[] = [
  { label: "How it works", href: "#how" },
  { label: "Who it is for", href: "#audiences" },
  { label: "Control", href: "#control" },
  { label: "Proof", href: "#proof" },
  { label: "Scope", href: "#scope" },
];

/** A small round metal glyph for a ticker tile; `turn` sets where its lit half faces. Decorative. */
export function Glyph({ turn }: { turn: number }) {
  return (
    <svg viewBox="0 0 32 32" aria-hidden="true" focusable="false">
      <circle cx="16" cy="16" r="15.5" fill="currentColor" opacity="0.12" />
      <circle cx="16" cy="16" r="11" fill="none" stroke="currentColor" strokeWidth="1.5" />
      <path d="M 5 16 A 11 11 0 0 0 27 16 Z" fill="currentColor" transform={`rotate(${turn} 16 16)`} />
    </svg>
  );
}

export function LandingHero({ content }: Props) {
  const { hero } = content;
  return (
    <section className="landing-hero" data-section="hero" aria-label="Afterhours">
      <Hero
        art={<HeroArt />}
        header={
          <SiteHeader home={routeHref("landing")} nav={LANDING_NAV}>
            <PillLink href={hero.source.href}>{hero.source.label}</PillLink>
            <PillLink href={hero.launch.href} variant="solid">
              {hero.launch.label}
            </PillLink>
          </SiteHeader>
        }
      >
        <Label>{hero.eyebrow}</Label>
        <h1 className="hero__title">{hero.promise}</h1>
        <p className="hero__lede">{hero.summary}</p>
        <div className="hero__actions">
          <PillLink href={hero.run.href} variant="solid">
            {hero.run.label}
          </PillLink>
        </div>
      </Hero>
    </section>
  );
}

export function Problem({ content }: Props) {
  const { problem } = content;
  return (
    <Section id="problem" tone="white" label="The problem">
      <Split label="The problem" title={problem.title} art={<PlatesArt />}>
        <p>{problem.body}</p>
      </Split>
      <Tiles columns={2}>
        <TickerTile glyph={<Glyph turn={180} />} name={problem.window} />
        <TickerTile glyph={<Glyph turn={0} />} name={problem.desk} />
      </Tiles>
    </Section>
  );
}

export function HowItWorks({ content }: Props) {
  const { how } = content;
  return (
    <Section id="how" tone="black" label={how.title}>
      <Split title={how.title} art={<CallsDiagram steps={how.steps} />}>
        <p>{how.intro}</p>
      </Split>
      <Tiles columns={3}>
        {how.steps.map((step) => (
          <StepTile key={step.call} kicker={step.call} title={step.title}>
            <p>{step.body}</p>
            <p>
              <TextLink href={step.link.href} className="link">
                {step.link.label}
              </TextLink>
            </p>
          </StepTile>
        ))}
      </Tiles>
    </Section>
  );
}

const TURNS = [0, 90, 180, 270];

export function Audiences({ content }: Props) {
  const { audiences } = content;
  return (
    <Section id="audiences" tone="black" label={audiences.title}>
      <TextBlock title={audiences.title} />
      <Tiles columns={2}>
        {audiences.items.map((item, index) => (
          <TickerTile key={item.who} glyph={<Glyph turn={TURNS[index % TURNS.length] ?? 0} />} name={item.who} ticker={item.call}>
            <p>{item.body}</p>
          </TickerTile>
        ))}
      </Tiles>
    </Section>
  );
}

export function Control({ content }: Props) {
  const { control } = content;
  return (
    <Section id="control" tone="white" label={control.title}>
      <Split label="Trust and control" title={control.title} art={<BellArt />}>
        <p>{control.intro}</p>
      </Split>
      <Tiles columns={2}>
        {control.items.map((item) => (
          <StepTile key={item.title} title={item.title}>
            <p>{item.body}</p>
            {item.link === undefined ? null : (
              <p>
                <TextLink href={item.link.href} className="link">
                  {item.link.label}
                </TextLink>
              </p>
            )}
          </StepTile>
        ))}
      </Tiles>
    </Section>
  );
}
```

- [ ] **Step 15: Replace `web/src/landing/sections/top.css`**

```css
/* Visual source: docs/design/frontend-reference.md. The landing's upper bands: the hero's run pill under the lede, and the problem's ticker pair centred like the reference's asset cells. */
.hero__actions {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: var(--space-3);
  margin-block: var(--space-4);
}

#problem .tile--ticker {
  align-items: center;
  justify-content: center;
  min-height: 128px;
  text-align: center;
}

#problem .ticker {
  justify-content: center;
}
```

- [ ] **Step 16: Replace `web/src/landing/sections/Lower.tsx`**

```tsx
import type { ReactNode } from "react";
import { EditorialTile, Ghost, Label, PillLink, Section, StepTile, TextBlock, TextLink, Tiles } from "../../site/blocks";
import type { LandingContent } from "../content";
import "./lower.css";

/**
 * The landing's lower half (spec section 8.2): the proof, honest scope and LP risks, the neighbours, the
 * closing call to action and the footer. Every word comes from `LandingContent`.
 */

type Props = { content: LandingContent };

/** The paper heading cell: an optional bronze label, a 40 px title, a paragraph and a row of pills. */
function Lead({ label, title, children, pills }: { label?: string; title: string; children: ReactNode; pills: ReactNode }) {
  return (
    <div className="lead">
      {label === undefined ? null : <Label>{label}</Label>}
      <h2 className="lead__title">{title}</h2>
      <div className="lead__body">{children}</div>
      <div className="lead__pills">{pills}</div>
    </div>
  );
}

export function Proof({ content }: Props) {
  const { proof } = content;
  return (
    <Section id="proof" tone="paper" label={proof.title}>
      <Lead
        label={proof.label}
        title={proof.title}
        pills={proof.links.map((link) => (
          <PillLink key={link.href} href={link.href}>
            {link.label}
          </PillLink>
        ))}
      >
        <p>{proof.intro}</p>
      </Lead>
      <Tiles columns={3}>
        {proof.figures.map((figure) => (
          <EditorialTile key={figure.label} source={figure.label} category={figure.unit} title={figure.value} link={figure.link}>
            <p>{figure.note}</p>
            {figure.detail === undefined ? null : <p className="tile__detail">{figure.detail}</p>}
          </EditorialTile>
        ))}
        {proof.circle === undefined ? null : (
          <EditorialTile title={proof.circle.title}>
            <p>{proof.circle.body}</p>
            <ul className="link-list">
              {proof.circle.links.map((link) => (
                <li key={link.href}>
                  <TextLink href={link.href} className="link">
                    {link.label}
                  </TextLink>
                </li>
              ))}
            </ul>
          </EditorialTile>
        )}
      </Tiles>
    </Section>
  );
}

export function Scope({ content }: Props) {
  const { scope } = content;
  return (
    <>
      <Section id="scope" tone="white" label={scope.title}>
        <TextBlock title={scope.title}>
          <ul className="rows">
            {scope.items.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </TextBlock>
      </Section>
      <Section id="risks" tone="black" label={scope.risksTitle}>
        <TextBlock title={scope.risksTitle} />
        <Tiles columns={3}>
          {scope.risks.map((risk) => (
            <StepTile key={risk.title} title={risk.title}>
              <p>{risk.body}</p>
            </StepTile>
          ))}
        </Tiles>
      </Section>
    </>
  );
}

export function Neighbours({ content }: Props) {
  const { neighbours } = content;
  return (
    <Section id="neighbours" tone="white" label={neighbours.title}>
      <TextBlock title={neighbours.title}>
        <p>{neighbours.intro}</p>
      </TextBlock>
      <Tiles columns={2}>
        {neighbours.items.map((item) => (
          <StepTile key={item.title} title={item.title}>
            <p>{item.body}</p>
          </StepTile>
        ))}
      </Tiles>
      <p className="position">{neighbours.position}</p>
    </Section>
  );
}

export function Closing({ content }: Props) {
  const { closing } = content;
  return (
    <Section id="closing" tone="paper" label={closing.title}>
      <Lead
        title={closing.title}
        pills={
          <>
            <PillLink href={closing.launch.href} variant="solid">
              {closing.launch.label}
            </PillLink>
            <PillLink href={closing.run.href}>{closing.run.label}</PillLink>
            <PillLink href={closing.source.href}>{closing.source.label}</PillLink>
          </>
        }
      >
        <p>{closing.line}</p>
      </Lead>
    </Section>
  );
}

export function LandingFooter({ content }: Props) {
  const { footer } = content;
  return (
    <footer className="site-footer band band--ink" data-section="footer">
      <div className="site-footer__top">
        <nav className="site-footer__links" aria-label="Links">
          <Label>Afterhours</Label>
          <ul>
            {footer.links.map((link) => (
              <li key={link.href}>
                <TextLink href={link.href}>{link.label}</TextLink>
              </li>
            ))}
          </ul>
        </nav>
        <p className="site-footer__statement">{footer.mocks}</p>
      </div>
      <p className="site-footer__legal">License: {footer.license}</p>
      <Ghost />
    </footer>
  );
}
```

- [ ] **Step 17: Run the gate (the copy test now runs its "once the run ships" case: no file in web/ says the page sends no transactions)**

Run: `npm --prefix web run test -- test/ui/run-panel.test.tsx test/ui/app.test.tsx test/ui/cell.test.tsx test/ui/masthead.test.tsx test/run/copy.test.tsx test/landing/top.test.tsx test/landing/landing.test.tsx test/typecheck.test.ts`
Where: Windows, repo root
Expected: Test Files  8 passed (8)

- [ ] **Step 18: Commit (orchestrator-performed; no agent runs this)**

The orchestrator re-runs the gate, scope-checks the worktree against `Files:`, and commits exactly those paths with this message.
Message: `feat(web-ui): Run the story panel at /app/#run, the page's words about transactions, and the landing's run actions`

### Task 23: Visual check of /, /app/ and the run panel's five states at 1440 px and 390 px

**Files:**
- Modify: `web/scripts/visual-check.mjs`
- Create: `web/test/visual/run-states.html`
- Create: `web/test/visual/run-states.tsx`
- Modify: `docs/design/build/landing-desktop.png`
- Modify: `docs/design/build/landing-mobile.png`
- Modify: `docs/design/build/exit-window-desktop.png`
- Modify: `docs/design/build/exit-window-mobile.png`
- Create: `docs/design/build/run-idle-desktop.png`
- Create: `docs/design/build/run-idle-mobile.png`
- Create: `docs/design/build/run-running-desktop.png`
- Create: `docs/design/build/run-running-mobile.png`
- Create: `docs/design/build/run-done-desktop.png`
- Create: `docs/design/build/run-done-mobile.png`
- Create: `docs/design/build/run-cancelled-desktop.png`
- Create: `docs/design/build/run-cancelled-mobile.png`
- Create: `docs/design/build/run-failed-desktop.png`
- Create: `docs/design/build/run-failed-mobile.png`

**Depends on:** Task 21, Task 22, Task 24, frontend-run:6, demo:9, optionals:7
**Effort:** medium
**Provides:** `npm --prefix web run visual (docs/design/build/landing-{desktop,mobile}.png, docs/design/build/exit-window-{desktop,mobile}.png, docs/design/build/run-{idle,running,done,cancelled,failed}-{desktop,mobile}.png); web/test/visual/run-states.html (dev server only, never built)`
**Requires:** `npm --prefix web run visual after frontend-ui:19 and :20 (docs/design/build/landing-desktop.png, docs/design/build/landing-mobile.png, docs/design/build/exit-window-desktop.png, docs/design/build/exit-window-mobile.png)`, `RunPanel({ start, reference }: { start?: StartRun; reference?: string | undefined }) in the exit window's band id="run"; STEP_TEXT: Record<StepState, string>; type PanelState; panelState(state: RunState): PanelState; interface RunSource { kind: "run"; tag; line }; Cell source: PanelSource | RecordSource | RunSource | "static" | undefined; Band({ tone, label, id, children }); PillButton({ onClick, disabled, variant, children }); App({ load, start }) with the run panel; Masthead({ onRefresh, refreshing, runLink }) with APP_LEDE; Disclosure() with PAGE_NOTE; LandingHero and Closing link to runHref() ("Run it in your browser"); web/test/support/run-events.ts: stepOf(id: string): number, recordedEvents(record: BrowserRun, until?: string): RunEvent[]`, `web/scripts/sync-wasm.mjs (npm predev and prebuild: copies wasm/*.wasm into web/public/wasm/, which git ignores, after checking wasm/SHA256SUMS; prints WASM SYNC OK); BUNDLED_SUMS: WasmSums; WASM_FILES; class WasmMismatch; wasmUrl(file: string, sha256: string, base?: string): string; type WasmFetch; loadWasm(fetchFn: WasmFetch, sums?: WasmSums, base?: string, signal?: AbortSignal): Promise<WasmFiles>`, `deployments/testnet.json and docs/evidence/demo-run-testnet.md (must-have reference run, tag reference-musthave)`, `deployments/testnet-circle.json and docs/evidence/demo-run-circle.md`

Visual source: docs/design/frontend-reference.md. Build to it exactly; do not restyle.

Upstream interfaces this task uses (provided by the tasks it depends on):

```text
npm --prefix web run visual after frontend-ui:19 and :20 (docs/design/build/landing-desktop.png, docs/design/build/landing-mobile.png, docs/design/build/exit-window-desktop.png, docs/design/build/exit-window-mobile.png)
RunPanel({ start, reference }: { start?: StartRun; reference?: string | undefined }) in the exit window's band id="run"; STEP_TEXT: Record<StepState, string>; type PanelState; panelState(state: RunState): PanelState; interface RunSource { kind: "run"; tag; line }; Cell source: PanelSource | RecordSource | RunSource | "static" | undefined; Band({ tone, label, id, children }); PillButton({ onClick, disabled, variant, children }); App({ load, start }) with the run panel; Masthead({ onRefresh, refreshing, runLink }) with APP_LEDE; Disclosure() with PAGE_NOTE; LandingHero and Closing link to runHref() ("Run it in your browser"); web/test/support/run-events.ts: stepOf(id: string): number, recordedEvents(record: BrowserRun, until?: string): RunEvent[]
web/scripts/sync-wasm.mjs (npm predev and prebuild: copies wasm/*.wasm into web/public/wasm/, which git ignores, after checking wasm/SHA256SUMS; prints WASM SYNC OK); BUNDLED_SUMS: WasmSums; WASM_FILES; class WasmMismatch; wasmUrl(file: string, sha256: string, base?: string): string; type WasmFetch; loadWasm(fetchFn: WasmFetch, sums?: WasmSums, base?: string, signal?: AbortSignal): Promise<WasmFiles>
deployments/testnet.json and docs/evidence/demo-run-testnet.md (must-have reference run, tag reference-musthave)
deployments/testnet-circle.json and docs/evidence/demo-run-circle.md
```

Spec section 8.6, group 2 (removed if W2 is cut): the visual check re-run with the run panel, at 1440 px and 390 px. Besides `/` and `/app/` (now eleven panels, the run panel tagged Ready), it captures the `#run` band in each of the panel's five states and checks each: the state, the tag, the failure kind, ten step rows, the transactions and the result tiles, and no sideways scroll.
- **idle, cancelled, failed**: on the built `/app/` (`vite preview`, with the wasm `frontend-run:6` syncs into the build). Playwright holds every Friendbot request unanswered, presses Run, waits until the run asks Friendbot, and presses Cancel (cancelled). It then refuses Friendbot's connection and presses Run again: after Friendbot's own retries the run fails with the `network` reason (failed). Friendbot is the run's first network call after the wasm check, so no account is funded and nothing is signed or sent.
- **running, done**: no offline gate can finish a testnet run, so `test/visual/run-states.html`, a page only the dev server serves (not a build input), mounts the real `RunPanel` with an engine that replays the committed must-have reference run (`deployments/testnet.json`, `demo:9`) as events through the panel's own hook and state machine: up to holder B's freeze (`?state=running`), or to the end (`?state=done`). It sends nothing. The screenshots are design captures of the panel's states, not evidence of a browser run; `frontend-run:13` records that.
Screenshots are taken with reduced motion and with the mouse moved off the pills.

- [ ] **Step 1: Create `web/test/visual/run-states.html`**

```html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Run the story panel states (visual check only)</title>
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="./run-states.tsx"></script>
  </body>
</html>
```

- [ ] **Step 2: Create `web/test/visual/run-states.tsx`**

```tsx
import "@fontsource-variable/inter";
import "@fontsource/roboto-mono/400.css";
import "../../src/styles/tokens.css";
import "../../src/styles/base.css";
import reference from "../../../deployments/testnet.json";
import transcript from "../../../docs/evidence/demo-run-testnet.md?raw";
import type { StartRun } from "../../src/hooks/useStoryRun";
import { mount } from "../../src/mount";
import { RUN_TITLE } from "../../src/run/copy";
import { RunCancelled } from "../../src/run/failure";
import { browserRun } from "../../src/run/shared";
import { Band } from "../../src/ui/Cell";
import { RunPanel } from "../../src/ui/RunPanel";
import { recordedEvents } from "../support/run-events";

/**
 * The visual check's page for the two run states no offline gate can reach on testnet: a run part-way
 * through (`?state=running`: transactions confirmed, each with its link) and a run that passed
 * (`?state=done`). Served by the dev server only; it is not a build input and never ships. Both replay
 * the committed must-have reference run (`deployments/testnet.json`, recorded by `npm run demo -- --record`)
 * through the panel's own hook and state machine. Nothing is sent: this engine only emits events.
 */
const record = browserRun(reference as unknown as Parameters<typeof browserRun>[0], transcript, `${location.origin}${location.pathname}`, navigator.userAgent);
const until = new URLSearchParams(location.search).get("state") === "running" ? "freeze-b" : undefined;

const start: StartRun = (emit, signal) => {
  for (const event of recordedEvents(record, until)) emit(event);
  if (until === undefined) return Promise.resolve();
  return new Promise<void>((_, reject) => signal.addEventListener("abort", () => reject(new RunCancelled()), { once: true }));
};

mount(
  <main>
    <Band tone="paper" label={RUN_TITLE} id="run">
      <div className="grid">
        <RunPanel start={start} />
      </div>
    </Band>
  </main>,
);
```

- [ ] **Step 3: Replace `web/scripts/visual-check.mjs`**

```js
// Visual check for the frontend-ui plan. Serves web/dist with `vite preview` and opens both routes at 1440 px and 390 px:
// the landing `/` (every section of spec section 8.2 present, its imagery drawn, header controls inside the viewport)
// and the exit window `/app/` (after the first load ends: every panel present and labelled), then the "Run the story"
// panel in each of its states (spec section 8.6). Idle, cancelled and failed run on the built page with Friendbot held or
// refused, so the run stops before it can sign anything; running and done replay the committed reference run through the
// panel's own hook on a dev-server page (`test/visual/run-states.html`), which sends nothing. Fails on horizontal
// scrolling, and writes screenshots to docs/design/build/. Compare them with docs/design/ref/superstate-*.png.
import { mkdirSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright";
import { createServer, preview } from "vite";

const web = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const out = resolve(web, "..", "docs", "design", "build");
const SECTIONS = ["hero", "problem", "how", "audiences", "control", "proof", "scope", "risks", "neighbours", "closing", "footer"];
const PANELS = ["source", "identity", "authorization", "nav", "share-value", "capacity", "reserves", "exits", "run", "reference-run", "disclosure"];
const LABELS = ["live", "partial", "snapshot", "static"];
const RUN_STATES = ["idle", "running", "done", "cancelled", "failed"];
const FRIENDBOT = "https://friendbot.stellar.org/**";
const VIEWPORTS = [
  ["desktop", 1440, 900],
  ["mobile", 390, 844],
];

/** Measures what every route must hold: no sideways scroll, header controls on screen, every picture drawn. */
function measure() {
  const right = Math.max(0, ...[...document.querySelectorAll(".site-header *")].map((el) => el.getBoundingClientRect().right));
  return {
    sections: [...document.querySelectorAll("[data-section]")].map((el) => el.getAttribute("data-section")),
    panels: [...document.querySelectorAll("[data-panel]")].map((el) => [el.getAttribute("data-panel"), el.getAttribute("data-source")]),
    art: [...document.querySelectorAll("svg.art")].map((el) => {
      const box = el.getBoundingClientRect();
      return [el.getAttribute("class"), Math.round(box.width), Math.round(box.height)];
    }),
    overflow: document.documentElement.scrollWidth - window.innerWidth,
    header: Math.ceil(right - window.innerWidth),
  };
}

/** The run panel as the check sees it: its state, its tag, how it stopped, and what it shows. */
function runPanel() {
  const panel = document.querySelector('[data-panel="run"]');
  return {
    state: panel?.getAttribute("data-state"),
    tag: panel?.getAttribute("data-source"),
    failure: panel?.querySelector(".run__failure")?.getAttribute("data-failure") ?? null,
    steps: panel?.querySelectorAll(".run__step").length ?? 0,
    beats: panel?.querySelectorAll(".run__step .ref__beat").length ?? 0,
    tiles: panel?.querySelectorAll(".run__result .tile").length ?? 0,
    overflow: document.documentElement.scrollWidth - window.innerWidth,
  };
}

mkdirSync(out, { recursive: true });
const server = await preview({ root: web, logLevel: "silent", preview: { host: "127.0.0.1", port: 4317, strictPort: true } });
const dev = await createServer({ root: web, logLevel: "silent", server: { host: "127.0.0.1", port: 4318, strictPort: true } });
await dev.listen();
const failures = [];
const seen = new Set();
let shots = 0;
const browser = await chromium.launch();

/** Checks the run panel against what its state must show, and screenshots the #run band. */
async function shootRun(page, name, state, expected) {
  await page.waitForSelector(`[data-panel="run"][data-state="${state}"]`, { timeout: 60_000 });
  // The pill just pressed would otherwise be captured in its hover fill.
  await page.mouse.move(0, 0);
  await page.evaluate(async () => {
    await document.fonts.ready;
  });
  const run = await page.evaluate(runPanel);
  for (const [key, value] of Object.entries(expected)) {
    const ok = typeof value === "function" ? value(run[key]) : run[key] === value;
    if (!ok) failures.push(`run ${state} ${name}: ${key} is ${run[key]}`);
  }
  if (run.steps !== 10) failures.push(`run ${state} ${name}: ${run.steps} steps, expected 10`);
  if (run.overflow > 0) failures.push(`run ${state} ${name}: the page scrolls ${run.overflow}px sideways`);
  await page.locator("#run").screenshot({ path: join(out, `run-${state}-${name}.png`) });
  seen.add(state);
  shots += 1;
}

try {
  const url = server.resolvedUrls?.local[0];
  const devUrl = dev.resolvedUrls?.local[0];
  if (url === undefined || devUrl === undefined) throw new Error("vite reported no local URL");
  for (const [name, width, height] of VIEWPORTS) {
    // Reduced motion holds the hero ring and the running mark still, so the screenshots are repeatable.
    const page = await browser.newPage({ viewport: { width, height }, reducedMotion: "reduce" });

    await page.goto(url, { waitUntil: "load" });
    await page.evaluate(async () => {
      await document.fonts.ready;
    });
    const landing = await page.evaluate(measure);
    if (landing.sections.join(",") !== SECTIONS.join(",")) failures.push(`landing ${name}: sections are ${landing.sections.join(",")}`);
    if (landing.art.length !== 3) failures.push(`landing ${name}: ${landing.art.length} pictures, expected 3`);
    for (const [art, w, h] of landing.art) if (w < 100 || h < 100) failures.push(`landing ${name}: ${art} is drawn at ${w}x${h}`);
    if (landing.overflow > 0) failures.push(`landing ${name}: the page scrolls ${landing.overflow}px sideways`);
    if (landing.header > 0) failures.push(`landing ${name}: the header runs ${landing.header}px past the viewport`);
    await page.screenshot({ path: join(out, `landing-${name}.png`), fullPage: true });
    shots += 1;

    await page.goto(new URL("app/", url).href, { waitUntil: "load" });
    // The first load ends live, partial or on the snapshot; each RPC step times out after 8 s.
    await page.waitForSelector('[data-panel="source"]:not([data-source="loading"])', { timeout: 45_000 });
    await page.evaluate(async () => {
      await document.fonts.ready;
    });
    const app = await page.evaluate(measure);
    const ids = app.panels.map(([id]) => id).join(",");
    if (ids !== PANELS.join(",")) failures.push(`exit window ${name}: panels are ${ids}`);
    for (const [id, label] of app.panels) {
      const allowed = id === "run" ? ["ready"] : LABELS;
      if (!allowed.includes(label ?? "")) failures.push(`exit window ${name}: ${id} is labelled ${label}`);
    }
    if (app.art.length < 1) failures.push(`exit window ${name}: the hero picture is missing`);
    if (app.overflow > 0) failures.push(`exit window ${name}: the page scrolls ${app.overflow}px sideways`);
    if (app.header > 0) failures.push(`exit window ${name}: the header runs ${app.header}px past the viewport`);
    await page.screenshot({ path: join(out, `exit-window-${name}.png`), fullPage: true });
    shots += 1;

    // Idle, then a run whose Friendbot never answers, cancelled; then one whose Friendbot is refused. No account is ever funded.
    await shootRun(page, name, "idle", { tag: "ready", beats: 0, tiles: 0 });
    await page.route(FRIENDBOT, () => undefined);
    const held = page.waitForRequest((request) => request.url().startsWith("https://friendbot.stellar.org/"), { timeout: 60_000 });
    await page.getByRole("button", { name: "Run", exact: true }).click();
    await held;
    await page.getByRole("button", { name: "Cancel", exact: true }).click();
    await shootRun(page, name, "cancelled", { tag: "cancelled", failure: "cancelled", tiles: 0 });
    await page.unroute(FRIENDBOT);
    await page.route(FRIENDBOT, (route) => route.abort("connectionrefused"));
    await page.getByRole("button", { name: "Run again", exact: true }).click();
    await shootRun(page, name, "failed", { tag: "failed", failure: "network", tiles: 0 });
    await page.unroute(FRIENDBOT);

    // Running and done: the committed reference run replayed through the panel on the dev server's check page.
    for (const [state, expected] of [
      ["running", { tag: "live", beats: (n) => n > 0, tiles: 0 }],
      ["done", { tag: "live", beats: (n) => n > 0, tiles: 4 }],
    ]) {
      await page.goto(new URL(`test/visual/run-states.html?state=${state}`, devUrl).href, { waitUntil: "load" });
      await page.getByRole("button", { name: "Run", exact: true }).click();
      await shootRun(page, name, state, expected);
    }
    await page.close();
  }
} finally {
  await browser.close();
  await dev.close();
  await server.close();
}
for (const state of RUN_STATES) if (!seen.has(state)) failures.push(`run: the ${state} state was never shown`);
if (failures.length > 0) {
  console.error(`VISUAL CHECK FAIL\n${failures.join("\n")}`);
  process.exit(1);
}
console.log(
  `VISUAL CHECK PASS: ${shots} screenshots, ${SECTIONS.length} landing sections, ${PANELS.length} panels, ${RUN_STATES.length} run states, no horizontal overflow`,
);
```

- [ ] **Step 4: Run the gate**

Run: `Remove-Item Env:AFTERHOURS_WEB_BASE -ErrorAction SilentlyContinue; npm --prefix web run build; if ($?) { npm --prefix web run visual }`
Where: Windows, repo root, PowerShell
Expected: VISUAL CHECK PASS: 14 screenshots, 11 landing sections, 11 panels, 5 run states, no horizontal overflow

- [ ] **Step 5: Look at the fourteen screenshots beside the reference (the executor reads them; nothing is restyled here)**

Open `docs/design/build/landing-*.png`, `exit-window-*.png` and `run-{idle,running,done,cancelled,failed}-*.png` next to `docs/design/ref/superstate-landing-*.png`, and walk the Mapping tables in `docs/design/frontend-reference.md` (L1 to L11, A1 to A8). For the run panel check: idle shows the disclosure, one solid Run pill and ten Pending rows; running shows Cancel, the finished steps Success, the current one Running and its transactions with links; done shows the four result tiles (holder A's payout, `SellerNotAuthorized` in danger red, holder C, the LP's two-decimal profit with exact amounts) above the steps, step 4 Failed as expected in bronze; cancelled and failed show the reason, "it is not this run", the reference-run pill and Run again, with no result and no download; cancelled marks the interrupted step Cancelled in grey, failed marks it Failed in red. If any band or state deviates, report `RESULT: BLOCKED` with the deviation and the task that owns it; do not restyle in this task.

- [ ] **Step 6: Commit (orchestrator-performed; no agent runs this)**

The orchestrator re-runs the gate, scope-checks the worktree against `Files:`, and commits exactly those paths with this message.
Message: `test(web-ui): visual check of /, /app/ and the run panel's five states at 1440 and 390 px`

### Task 24: Landing hero fills the first screen, with the ring above the centred headline

**Files:**
- Modify: `web/src/landing/sections/top.css`
- Test: `web/test/landing/hero-height.test.ts`

**Depends on:** Task 11, Task 13, Task 14, Task 22, frontend-landing:5
**Effort:** low
**Provides:** `.landing-hero .hero { min-height: max(var(--hero-h), 100svh) } (100vh fallback): the landing's hero fills the first screen at 1440 px and 390 px, never shorter than --hero-h; below 900 px .landing-hero .art--hero keeps the picture's 1440 / 700 proportions at the band's height and centres the ring above the headline; the exit window's hero is unchanged`
**Requires:** `HeroArt({ className }); PlatesArt({ className }); BellArt({ className }); RingArt({ className }); web/src/art/art.css (.art, .art__float)`, `SiteHeader({ home, nav, children }); Hero({ art, header, children, compact }); Section({ id, tone, label, children }); Split({ label, title, art, children }); TextBlock({ title, children }); Tiles({ columns, children }); StepTile({ kicker, title, children }); TickerTile({ glyph, name, ticker, children }); EditorialTile({ source, category, title, children, link }); PillLink({ href, variant, children }); TextLink({ href, className, children }); Label({ children }); Ghost(); interface NavLink`, `LandingHero({ content }); Problem({ content }); HowItWorks({ content }); Audiences({ content }); Control({ content }); LANDING_NAV; Glyph({ turn })`, `LandingContent.hero has no mocks field and LandingHero renders no mocks line: MOCKS_LINE is footer.mocks only; the hero keeps its label hero.eyebrow "Stellar testnet · Soroban", and the proof ("Stellar testnet · labelled mocks") and the honest scope keep their mock wording (spec section 8.2, content rule 4)`

Visual source: docs/design/frontend-reference.md. Build to it exactly; do not restyle.

Upstream interfaces this task uses (provided by the tasks it depends on):

```text
HeroArt({ className }); PlatesArt({ className }); BellArt({ className }); RingArt({ className }); web/src/art/art.css (.art, .art__float)
SiteHeader({ home, nav, children }); Hero({ art, header, children, compact }); Section({ id, tone, label, children }); Split({ label, title, art, children }); TextBlock({ title, children }); Tiles({ columns, children }); StepTile({ kicker, title, children }); TickerTile({ glyph, name, ticker, children }); EditorialTile({ source, category, title, children, link }); PillLink({ href, variant, children }); TextLink({ href, className, children }); Label({ children }); Ghost(); interface NavLink
LandingHero({ content }); Problem({ content }); HowItWorks({ content }); Audiences({ content }); Control({ content }); LANDING_NAV; Glyph({ turn })
LandingContent.hero has no mocks field and LandingHero renders no mocks line: MOCKS_LINE is footer.mocks only; the hero keeps its label hero.eyebrow "Stellar testnet · Soroban", and the proof ("Stellar testnet · labelled mocks") and the honest scope keep their mock wording (spec section 8.2, content rule 4)
```

Why (user override, 2026-12-22; `docs/design/frontend-reference.md`, deviations): the user asked for the landing's black hero band to fill the viewport at 1440 px and 390 px, with the headline centred and the ring picture above it, instead of the reference's measured 701 px. `Hero` (`web/src/site/blocks.tsx`) already centres its content in the space under the header; `LandingHero` wraps it in `section.landing-hero`, so a rule scoped to `.landing-hero` changes the landing only. The exit window's compact hero keeps `calc(var(--hero-h) * 0.72)`. `min-height` becomes the larger of `--hero-h` (700 px, 520 px below 900 px) and the small viewport height, so the band never shrinks below today's height and the content can still grow it. `100vh` comes first as the fallback for browsers without `svh`. `HeroArt` is a 1440 × 700 picture drawn with `preserveAspectRatio="xMidYMin slice"`, its ring at x 900. On a 390 × 844 screen a full-height band scales the picture by 844 / 700, and the slice's centred crop then puts the ring past the right edge. So below 900 px the picture keeps its own proportions at the band's height (`aspect-ratio: 1440 / 700`) and moves left by 900 / 1440 = 62.5 % of its width from the centre line, which puts the ring on the centre line, above the headline. Above 900 px the picture keeps the slice crop, which already shows the ring above the headline. The rules go after `#problem .ticker`, the last rule of `top.css` both before and after `frontend-ui:22`. If W2 is cut, this task stays: it drops its `frontend-ui:22` edge and applies unchanged (spec section 2). jsdom lays nothing out, so the test reads the stylesheet and ties the shift to the picture's own numbers; `frontend-ui:23` screenshots the result at 1440 × 900 and 390 × 844.

- [ ] **Step 1: Create `web/test/landing/hero-height.test.ts`**

```ts
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

/**
 * The landing's hero fills the first screen (user override of the reference's measured 701 px, 2026-12-22,
 * docs/design/frontend-reference.md). jsdom lays nothing out, so this reads the stylesheet `Top.tsx` imports
 * and ties the picture's shift to `HeroArt`'s own numbers; the visual check screenshots the band in a browser.
 */
const css = readFileSync("src/landing/sections/top.css", "utf8").replace(/\r\n/g, "\n");
const art = readFileSync("src/art/Art.tsx", "utf8").replace(/\r\n/g, "\n");

/** The declarations of the first rule with exactly this selector in `source`, in order. */
function declarations(source: string, selector: string): string[] {
  const at = source.indexOf(`${selector} {`);
  if (at < 0) return [];
  const open = source.indexOf("{", at);
  return source
    .slice(open + 1, source.indexOf("}", open))
    .split(";")
    .map((declaration) => declaration.trim())
    .filter(Boolean);
}

/** `HeroArt`'s viewBox size and its ring's centre, read from the component. */
function heroArt(): { width: number; height: number; ringX: number } {
  const hero = art.slice(art.indexOf("export function HeroArt"), art.indexOf("export function PlatesArt"));
  const view = /viewBox="0 0 (\d+) (\d+)"/.exec(hero);
  const ring = /<Ring id=\{id\} cx=\{(\d+)\}/.exec(hero);
  if (view === null || ring === null) throw new Error("HeroArt has no viewBox or no ring");
  return { width: Number(view[1]), height: Number(view[2]), ringX: Number(ring[1]) };
}

describe("the landing's hero band", () => {
  it("fills the first screen: at least the small viewport's height, never shorter than --hero-h, with a 100vh fallback first", () => {
    expect(declarations(css, ".landing-hero .hero")).toEqual(["min-height: max(var(--hero-h), 100vh)", "min-height: max(var(--hero-h), 100svh)"]);
  });

  it("keeps the ring above the centred headline below 900 px: the picture keeps its proportions and puts the ring on the centre line", () => {
    const media = css.indexOf("@media (max-width: 899px) {");
    expect(media).toBeGreaterThan(-1);
    const { width, height, ringX } = heroArt();
    expect((ringX / width) * 100).toBe(62.5);
    expect(declarations(css.slice(media), ".landing-hero .art--hero")).toEqual([
      "position: absolute",
      "top: 0",
      "left: 50%",
      "width: auto",
      "height: 100%",
      `aspect-ratio: ${width} / ${height}`,
      `transform: translateX(-${(ringX / width) * 100}%)`,
    ]);
  });

  it("changes only the landing: every hero rule in this stylesheet is scoped to .landing-hero", () => {
    const selectors = [...css.matchAll(/^\s*([^\s@/{}][^{\n]*?)\s*\{/gm)].map((match) => match[1] ?? "");
    const hero = selectors.filter((selector) => /\.hero\b|\.art--hero\b/.test(selector));
    expect(hero.length).toBe(2);
    for (const selector of hero) expect(selector.startsWith(".landing-hero ")).toBe(true);
  });
});
```

- [ ] **Step 2: Run it and watch it fail**

Run: `npm --prefix web run test -- test/landing/hero-height.test.ts`
Where: Windows, repo root (PowerShell or Git Bash)
Expected: FAIL: `top.css` has no `.landing-hero .hero` rule and no narrow-screen rule for the picture

- [ ] **Step 3: Edit `web/src/landing/sections/top.css` (append the hero rules after the last rule)**

Replace:

```css
#problem .ticker {
  justify-content: center;
}
```

With:

```css
#problem .ticker {
  justify-content: center;
}

/* The landing's hero fills the first screen (user override, docs/design/frontend-reference.md): never shorter than --hero-h, else the small viewport's height; 100vh is the fallback where svh is unknown. The exit window's compact hero is unchanged. */
.landing-hero .hero {
  min-height: max(var(--hero-h), 100vh);
  min-height: max(var(--hero-h), 100svh);
}

/* Below 900 px the full-height band would crop the ring out of the picture: the picture keeps its 1440 / 700 proportions at the band's height and moves so the ring (x 900 of 1440) sits on the centre line, above the headline. */
@media (max-width: 899px) {
  .landing-hero .art--hero {
    position: absolute;
    top: 0;
    left: 50%;
    width: auto;
    height: 100%;
    aspect-ratio: 1440 / 700;
    transform: translateX(-62.5%);
  }
}
```

- [ ] **Step 4: Run the gate**

Run: `npm --prefix web run test -- test/landing/hero-height.test.ts test/landing/top.test.tsx test/landing/landing.test.tsx test/typecheck.test.ts`
Where: Windows, repo root (PowerShell or Git Bash)
Expected: Test Files  4 passed (4)

- [ ] **Step 5: Commit (orchestrator-performed; no agent runs this)**

The orchestrator re-runs the gate, scope-checks the worktree against `Files:`, and commits exactly those paths with this message.
Message: `feat(web-ui): the landing hero fills the first screen, with the ring above the centred headline`
