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
