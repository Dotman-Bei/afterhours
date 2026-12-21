// @vitest-environment jsdom
import { cleanup, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { App } from "../../src/App";
import { parseSnapshot } from "../../src/data/snapshot";
import { snapshotModel } from "../../src/data/view-model";
import fixture from "../fixtures/reference-run.json";

afterEach(cleanup);

const model = snapshotModel(parseSnapshot(fixture), "contract-missing");
const PANELS = ["source", "identity", "authorization", "nav", "share-value", "capacity", "reserves", "exits", "disclosure"];
const panels = () => [...document.querySelectorAll("[data-panel]")].map((el) => [el.getAttribute("data-panel"), el.getAttribute("data-source")]);

describe("App", () => {
  it("renders all nine panels tagged Loading, never live, before the first read", () => {
    render(<App load={() => new Promise(() => undefined)} />);
    expect(panels()).toEqual(PANELS.map((id) => [id, id === "disclosure" ? "static" : "loading"]));
  });

  it("labels every panel once the model arrives", async () => {
    render(<App load={async () => model} />);
    await waitFor(() => expect(document.querySelector('[data-panel="source"]')?.getAttribute("data-source")).toBe("snapshot"));
    expect(panels()).toEqual(PANELS.map((id) => [id, id === "disclosure" ? "static" : "snapshot"]));
    expect(screen.getByText("contract-missing")).toBeTruthy();
    expect(screen.getByText("Every fund, issuer and dollar here is a labelled testnet mock. Not audited.")).toBeTruthy();
  });
});
