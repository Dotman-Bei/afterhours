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
