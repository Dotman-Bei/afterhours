// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { App } from "../src/App";
import { parseSnapshot } from "../src/data/snapshot";
import { snapshotModel } from "../src/data/view-model";
import fixture from "./fixtures/reference-run.json";

afterEach(cleanup);

const model = snapshotModel(parseSnapshot(fixture), "rpc-unreachable");

describe("web scaffold", () => {
  it("renders the exit window with the mocks disclosure", async () => {
    render(<App load={async () => model} />);
    expect(screen.getByRole("heading", { level: 1 }).textContent).toBe("Afterhours exit window");
    expect(screen.getByText(/labelled testnet mock/)).toBeTruthy();
    expect(await screen.findByText("Snapshot", { selector: ".banner__value" })).toBeTruthy();
  });
});
