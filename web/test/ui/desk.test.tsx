// @vitest-environment jsdom
import { cleanup, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { parseSnapshot } from "../../src/data/snapshot";
import { composeModel, snapshotModel } from "../../src/data/view-model";
import { AuthorizationPanel, IdentityPanel } from "../../src/ui/DeskPanels";
import fixture from "../fixtures/reference-run.json";

afterEach(cleanup);

const snapshot = parseSnapshot(fixture);
const snap = snapshotModel(snapshot, "rpc-unreachable");
const revoked = composeModel(snapshot, {
  ledger: 2_000,
  now: 1_798_365_060,
  desk: { params: snapshot.params, books: snapshot.finalState.desk, nav: snapshot.finalState.nav, deskAuthorized: false },
  exits: { rows: [], expired: false },
});

describe("IdentityPanel", () => {
  it("links the desk, labels both assets as mocks and lists the parameters", () => {
    render(<IdentityPanel model={snap} />);
    const panel = screen.getByRole("article", { name: "Desk identity" });
    expect(panel.getAttribute("data-source")).toBe("snapshot");
    const desk = within(panel).getByRole("link", { name: snapshot.contracts.desk });
    expect(desk.getAttribute("href")).toBe(`https://stellar.expert/explorer/testnet/contract/${snapshot.contracts.desk}`);
    expect(within(panel).getAllByText("mock")).toHaveLength(2);
    const issuer = within(panel).getByRole("link", { name: "GACQ…KG7N" });
    expect(issuer.getAttribute("href")).toBe(`https://stellar.expert/explorer/testnet/account/${snapshot.assets.fund.issuer}`);
    expect(within(panel).getByText("testnet")).toBeTruthy();
    expect(within(panel).getByText("10 bps (0.10 %)")).toBeTruthy();
    expect(within(panel).getByText("4 d")).toBeTruthy();
    expect(within(panel).getByText("100 bps (1.00 %)")).toBeTruthy();
    expect(within(panel).getByText("7 d")).toBeTruthy();
  });

  it("is tagged Loading before the first read", () => {
    render(<IdentityPanel model={undefined} />);
    expect(screen.getByRole("article", { name: "Desk identity" }).getAttribute("data-source")).toBe("loading");
  });
});

describe("AuthorizationPanel", () => {
  it("shows the issuer's authorization over the ring picture", () => {
    render(<AuthorizationPanel model={snap} />);
    const panel = screen.getByRole("article", { name: "Issuer authorization" });
    expect(within(panel).getByText("Issuer-authorized")).toBeTruthy();
    expect(panel.getAttribute("data-state")).toBeNull();
    expect(panel.querySelector(".auth__art svg.art--ring")).not.toBeNull();
  });

  it("warns when the issuer deauthorizes the desk", () => {
    render(<AuthorizationPanel model={revoked} />);
    const panel = screen.getByRole("article", { name: "Issuer authorization" });
    expect(within(panel).getByText("Deauthorized by issuer")).toBeTruthy();
    expect(panel.getAttribute("data-state")).toBe("revoked");
    expect(panel.getAttribute("data-source")).toBe("live");
    expect(panel.className).toBe("cell auth auth--revoked");
    expect(panel.querySelector(".auth__art")).toBeNull();
  });
});
