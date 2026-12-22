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
