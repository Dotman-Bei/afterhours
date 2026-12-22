// @vitest-environment jsdom
import { cleanup, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { referenceRun } from "../../src/data/reference-run";
import { parseSnapshot } from "../../src/data/snapshot";
import { Cell } from "../../src/ui/Cell";
import { ReferencePanel } from "../../src/ui/ReferencePanel";
import story from "../fixtures/story-run.json";

afterEach(cleanup);

const run = referenceRun(parseSnapshot(story));

describe("Cell with a recorded source", () => {
  it("is tagged Snapshot with the recorded time and no fallback reason", () => {
    render(
      <Cell panel="reference-run" name="Reference run" source={{ kind: "record", recordedAt: "2026-12-27T10:00:00.000Z" }}>
        <p>body</p>
      </Cell>,
    );
    const cell = screen.getByRole("article", { name: "Reference run" });
    expect(cell.getAttribute("data-source")).toBe("snapshot");
    expect(screen.getByText("Snapshot").className).toBe("cell__tag");
    expect(screen.getByText("Snapshot · reference run of 2026-12-27 10:00 UTC").className).toBe("cell__meta");
  });
});

describe("ReferencePanel", () => {
  it("lists the setup and the nine chapters with every recorded transaction", () => {
    render(<ReferencePanel run={run} />);
    const panel = screen.getByRole("article", { name: "Reference run" });
    expect(panel.getAttribute("data-panel")).toBe("reference-run");
    expect(panel.getAttribute("data-source")).toBe("snapshot");
    expect(within(panel).getByText("Snapshot · reference run of 2026-12-27 09:42 UTC")).toBeTruthy();
    expect(within(panel).getByText(`${run.transactions} transactions · ledgers ${run.deployedLedger} to ${run.finalLedger}`)).toBeTruthy();
    const headings = within(panel).getAllByRole("heading", { level: 3 }).map((h) => h.textContent);
    expect(headings).toEqual(["Setup (mocks)", ...run.chapters.map((chapter) => chapter.title), "The LP's result"]);
    expect(panel.querySelectorAll(".ref__beat")).toHaveLength(run.transactions);
    expect(within(panel).getByText("Step 10")).toBeTruthy();
  });

  it("shows the refused exit as failed with its contract error, and links every transaction", () => {
    render(<ReferencePanel run={run} />);
    const failed = document.querySelectorAll('.ref__beat[data-status="failed"]');
    expect(failed).toHaveLength(1);
    expect(failed[0]?.textContent).toContain("Failed · SellerNotAuthorized (code 4)");
    expect(failed[0]?.textContent).toContain("ledger 1014");
    const links = [...document.querySelectorAll(".ref__beat a")];
    expect(links).toHaveLength(run.transactions);
    for (const link of links) {
      expect(link.getAttribute("href")).toMatch(/^https:\/\/stellar\.expert\/explorer\/testnet\/tx\/[0-9a-f]{64}$/);
      expect(link.getAttribute("target")).toBe("_blank");
    }
  });

  it("ends with the LP's result", () => {
    render(<ReferencePanel run={run} />);
    expect(screen.getByText("Profit").nextElementSibling?.textContent).toBe("34.5678901 TESTUSD");
    expect(screen.getByText("Share value").nextElementSibling?.textContent).toBe("1 → 1.0011522 TESTUSD");
  });
});
