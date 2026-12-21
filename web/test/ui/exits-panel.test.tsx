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
