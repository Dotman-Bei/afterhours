// @vitest-environment jsdom
import { cleanup, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { referenceRun, SETUP_LABEL } from "../../src/data/reference-run";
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
  it("heads the run with its transactions and the ledgers of its first and last transaction", () => {
    render(<ReferencePanel run={run} />);
    const panel = screen.getByRole("article", { name: "Reference run" });
    expect(panel.getAttribute("data-panel")).toBe("reference-run");
    expect(panel.getAttribute("data-source")).toBe("snapshot");
    expect(within(panel).getByText("Snapshot · reference run of 2026-12-27 09:42 UTC")).toBeTruthy();
    // The setup runs before the deploy, so the range starts below deployedLedger (spec section 8.6, A3).
    expect(run.firstLedger).toBeLessThan(run.deployedLedger);
    expect(panel.querySelector(".ref__summary")?.textContent).toBe(`${run.transactions} transactions · ledgers ${run.firstLedger} to ${run.lastLedger}`);
  });

  it("lists the setup unnumbered as Before the story, then the chapters numbered 1 to 9", () => {
    render(<ReferencePanel run={run} />);
    const panel = screen.getByRole("article", { name: "Reference run" });
    const headings = within(panel).getAllByRole("heading", { level: 3 }).map((h) => h.textContent);
    expect(headings).toEqual([SETUP_LABEL, ...run.chapters.map((chapter) => chapter.title), "The LP's result"]);
    const groups = [...panel.querySelectorAll(".ref__group")];
    expect(groups.map((group) => group.querySelector(".ref__number")?.textContent ?? null)).toEqual([null, "1", "2", "3", "4", "5", "6", "7", "8", "9"]);
    expect(panel.textContent).not.toMatch(/Step \d/);
    expect(panel.textContent).not.toContain("Setup (mocks)");
    expect(panel.querySelectorAll(".ref__beat")).toHaveLength(run.transactions);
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

  it("ends with the LP's result: two-decimal amounts, the exact amount as detail, share value exact", () => {
    render(<ReferencePanel run={run} />);
    const fact = (term: string) => screen.getByText(term).nextElementSibling;
    expect(fact("Deposited")?.querySelector(".amount")?.textContent).toBe("30,000 TESTUSD");
    expect(fact("Deposited")?.querySelector(".amount__exact")).toBeNull();
    expect(fact("Withdrawn")?.querySelector(".amount")?.textContent).toBe("30,034.57 TESTUSD");
    expect(fact("Withdrawn")?.querySelector(".amount__exact")?.textContent).toBe("exactly 30,034.5678901 TESTUSD");
    expect(fact("Profit")?.querySelector(".amount")?.textContent).toBe("34.57 TESTUSD");
    expect(fact("Profit")?.querySelector(".amount__exact")?.textContent).toBe("exactly 34.5678901 TESTUSD");
    expect(fact("Share value")?.textContent).toBe("1 → 1.0011522 TESTUSD");
  });
});
