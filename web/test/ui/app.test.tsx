// @vitest-environment jsdom
import { cleanup, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { App } from "../../src/App";
import { parseSnapshot } from "../../src/data/snapshot";
import { snapshotModel } from "../../src/data/view-model";
import fixture from "../fixtures/reference-run.json";

afterEach(cleanup);

const model = snapshotModel(parseSnapshot(fixture), "contract-missing");
const PANELS = ["source", "identity", "authorization", "nav", "share-value", "capacity", "reserves", "exits", "reference-run", "disclosure"];
const panels = () => [...document.querySelectorAll("[data-panel]")].map((el) => [el.getAttribute("data-panel"), el.getAttribute("data-source")]);
/** The Reference run panel is the record, never live, so it is tagged Snapshot from the start (spec section 8.3). */
const FIXED: Record<string, string> = { disclosure: "static", "reference-run": "snapshot" };

describe("App", () => {
  it("renders all ten panels, the data panels tagged Loading, never live, before the first read", () => {
    render(<App load={() => new Promise(() => undefined)} />);
    expect(panels()).toEqual(PANELS.map((id) => [id, FIXED[id] ?? "loading"]));
  });

  it("labels every panel once the model arrives, and links back to the landing", async () => {
    render(<App load={async () => model} />);
    await waitFor(() => expect(document.querySelector('[data-panel="source"]')?.getAttribute("data-source")).toBe("snapshot"));
    expect(panels()).toEqual(PANELS.map((id) => [id, FIXED[id] ?? "snapshot"]));
    expect(screen.getByText("contract-missing")).toBeTruthy();
    expect(screen.getByText("Every fund, issuer and dollar here is a labelled testnet mock. Not audited.")).toBeTruthy();
    expect(screen.getByRole("link", { name: "Home" }).getAttribute("href")).toBe("/");
  });
});
