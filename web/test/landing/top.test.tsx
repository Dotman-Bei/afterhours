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
