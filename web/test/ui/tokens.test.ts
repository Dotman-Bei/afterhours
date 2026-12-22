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
