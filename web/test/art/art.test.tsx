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
