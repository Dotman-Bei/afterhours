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
