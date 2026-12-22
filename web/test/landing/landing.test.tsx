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
