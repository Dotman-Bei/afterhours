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
