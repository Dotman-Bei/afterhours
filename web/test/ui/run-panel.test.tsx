// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { amountFigure } from "../../src/data/figures";
import { SETUP_LABEL } from "../../src/data/reference-run";
import type { StartRun } from "../../src/hooks/useStoryRun";
import { fallbackOffer, RUN_ACTIONS, RUN_DISCLOSURE, RUN_LABEL, RUN_TITLE } from "../../src/run/copy";
import { FAILURE_TEXT, failureOf, RunCancelled } from "../../src/run/failure";
import type { RunEvent } from "../../src/run/machine";
import { browserRun } from "../../src/run/shared";
import { RunPanel } from "../../src/ui/RunPanel";
import story from "../fixtures/story-run.json";
import { CHROME } from "../support/fake-run";
import { recordedEvents } from "../support/run-events";

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

/** A fake engine the test drives: each start is recorded with its emit; Cancel ends the run as the engine does, failed with the cancelled reason. */
function scripted() {
  const runs: Array<{ emit: (event: RunEvent) => void; signal: AbortSignal }> = [];
  const start: StartRun = (emit, signal) =>
    new Promise<void>((resolve) => {
      runs.push({ emit, signal });
      signal.addEventListener("abort", () => {
        emit({ type: "failed", failure: failureOf(new RunCancelled(), true) });
        resolve();
      });
    });
  const emit = (events: RunEvent[]) => act(() => events.forEach((event) => runs.at(-1)?.emit(event)));
  return { runs, start, emit };
}

/** The story fixture as a browser run's record, as the engine reports it when every check passed. */
const record = browserRun(story as unknown as Parameters<typeof browserRun>[0], "transcript", "http://localhost:5173/app/", CHROME);
const panel = () => screen.getByRole("article", { name: RUN_TITLE });
const steps = () => [...panel().querySelectorAll(".run__step")];
const marks = () => steps().map((step) => step.querySelector(".run__mark")?.textContent);

describe("RunPanel before Run", () => {
  it("says what it will do, labels the run, and sends nothing until Run", () => {
    const { runs, start } = scripted();
    render(<RunPanel start={start} reference="#reference-run" />);
    expect(panel().getAttribute("data-panel")).toBe("run");
    expect(panel().getAttribute("data-source")).toBe("ready");
    expect(panel().getAttribute("data-state")).toBe("idle");
    expect(within(panel()).getByText(RUN_LABEL).className).toBe("cell__meta");
    expect(within(panel()).getByText(RUN_DISCLOSURE).className).toBe("run__disclosure");
    expect(within(panel()).getAllByRole("button").map((button) => button.textContent)).toEqual([RUN_ACTIONS.run]);
    expect(runs).toHaveLength(0);
  });

  it("lists Before the story unnumbered, then the nine chapters numbered 1 to 9, all pending", () => {
    const { start } = scripted();
    render(<RunPanel start={start} />);
    expect(within(panel()).getAllByRole("heading", { level: 3 })[0]?.textContent).toBe(SETUP_LABEL);
    expect(steps().map((step) => step.querySelector(".run__number")?.textContent ?? null)).toEqual([null, "1", "2", "3", "4", "5", "6", "7", "8", "9"]);
    expect(marks()).toEqual(Array(10).fill("Pending"));
  });
});

describe("RunPanel while the run goes", () => {
  it("shows each step and each transaction with its stellar.expert link as it confirms, and offers Cancel", () => {
    const { runs, start, emit } = scripted();
    render(<RunPanel start={start} />);
    fireEvent.click(screen.getByRole("button", { name: RUN_ACTIONS.run }));
    expect(runs).toHaveLength(1);
    expect(panel().getAttribute("data-state")).toBe("running");
    expect(panel().getAttribute("data-source")).toBe("live");
    expect(screen.getByRole("status").textContent).toBe("Loading the committed contract code…");
    emit(recordedEvents(record, "freeze-b"));
    expect(marks()).toEqual(["Success", "Success", "Success", "Success", "Running", "Pending", "Pending", "Pending", "Pending", "Pending"]);
    expect(screen.getByRole("status").textContent).toBe("Running · 4 · The issuer freezes holder B after B signed an exit");
    const links = [...panel().querySelectorAll(".ref__beat a")];
    expect(links).toHaveLength(record.run.beats.findIndex((beat) => beat.id === "freeze-b") + 1);
    for (const link of links) expect(link.getAttribute("href")).toMatch(/^https:\/\/stellar\.expert\/explorer\/testnet\/tx\/[0-9a-f]{64}$/);
    expect(within(panel()).getAllByRole("button").map((button) => button.textContent)).toEqual([RUN_ACTIONS.cancel]);
  });

  it("cancels: says so while it stops, then ends cancelled with the recorded reference run offered, never as a success", () => {
    const { runs, start, emit } = scripted();
    render(<RunPanel start={start} reference="#reference-run" />);
    fireEvent.click(screen.getByRole("button", { name: RUN_ACTIONS.run }));
    emit(recordedEvents(record, "lp-deposit"));
    fireEvent.click(screen.getByRole("button", { name: RUN_ACTIONS.cancel }));
    expect(runs[0]?.signal.aborted).toBe(true);
    expect(panel().getAttribute("data-state")).toBe("cancelled");
    expect(panel().getAttribute("data-source")).toBe("cancelled");
    const stopped = panel().querySelector(".run__failure");
    expect(stopped?.getAttribute("data-failure")).toBe("cancelled");
    expect(stopped?.querySelector(".run__reason")?.textContent).toBe(fallbackOffer(FAILURE_TEXT.cancelled));
    // The step Cancel interrupted reads Cancelled, not Failed; the steps it finished keep their results.
    expect(marks()).toEqual(["Success", "Success", "Cancelled", "Pending", "Pending", "Pending", "Pending", "Pending", "Pending", "Pending"]);
    expect(screen.getByRole("link", { name: RUN_ACTIONS.reference }).getAttribute("href")).toBe("#reference-run");
    expect(screen.getByRole("button", { name: RUN_ACTIONS.again })).toBeTruthy();
    expect(screen.queryByRole("button", { name: RUN_ACTIONS.download })).toBeNull();
    expect(panel().querySelector(".run__result")).toBeNull();
  });
});

describe("RunPanel when a run stops", () => {
  it("gives the reason and the error, marks the step failed, and offers the reference run labelled as not this run", () => {
    const { start, emit } = scripted();
    render(<RunPanel start={start} reference="#reference-run" />);
    fireEvent.click(screen.getByRole("button", { name: RUN_ACTIONS.run }));
    emit([{ type: "chapter", step: 1, title: SETUP_LABEL }, { type: "failed", failure: failureOf(new TypeError("Failed to fetch"), false) }]);
    expect(panel().getAttribute("data-state")).toBe("failed");
    expect(panel().getAttribute("data-source")).toBe("failed");
    expect(screen.getByRole("alert").getAttribute("data-failure")).toBe("network");
    expect(screen.getByRole("alert").textContent).toContain(fallbackOffer(FAILURE_TEXT.network));
    expect(screen.getByRole("alert").textContent).toContain("Failed to fetch");
    expect(fallbackOffer(FAILURE_TEXT.network)).toContain("it is not this run");
    expect(marks()[0]).toBe("Failed");
    expect(screen.getByRole("link", { name: RUN_ACTIONS.reference }).getAttribute("href")).toBe("#reference-run");
  });

  it("never shows a run that failed the evidence gate as a success, even with every step finished", () => {
    const { start, emit } = scripted();
    render(<RunPanel start={start} />);
    fireEvent.click(screen.getByRole("button", { name: RUN_ACTIONS.run }));
    const events = recordedEvents(record).filter((event) => event.type !== "done");
    emit([...events, { type: "failed", failure: { kind: "evidence", reason: FAILURE_TEXT.evidence, detail: "the run did not pass the evidence gate" } }]);
    expect(panel().getAttribute("data-state")).toBe("failed");
    expect(panel().getAttribute("data-source")).toBe("failed");
    expect(panel().querySelector(".run__result")).toBeNull();
    expect(screen.queryByRole("button", { name: RUN_ACTIONS.download })).toBeNull();
    expect(screen.queryByRole("link", { name: RUN_ACTIONS.reference })).toBeNull();
  });
});

describe("RunPanel after a run passed", () => {
  it("shows the result from the run's own record and offers the record for download", () => {
    // jsdom has no object URLs: the download's two URL calls are stubbed, and the link is not followed.
    const createObjectURL = vi.fn(() => "blob:record");
    Object.defineProperty(URL, "createObjectURL", { value: createObjectURL, configurable: true });
    Object.defineProperty(URL, "revokeObjectURL", { value: vi.fn(), configurable: true });
    const click = vi.spyOn(HTMLAnchorElement.prototype, "click").mockImplementation(() => undefined);
    const { start, emit } = scripted();
    render(<RunPanel start={start} />);
    fireEvent.click(screen.getByRole("button", { name: RUN_ACTIONS.run }));
    emit(recordedEvents(record));
    expect(panel().getAttribute("data-state")).toBe("done");
    expect(panel().getAttribute("data-source")).toBe("live");
    expect(marks()).toEqual(["Success", "Success", "Success", "Success", "Failed as expected", "Success", "Success", "Success", "Success", "Success"]);
    expect(screen.getByRole("status").textContent).toBe(`${record.run.beats.length} transactions · recorded 2026-12-27 09:42 UTC`);

    const tiles = [...panel().querySelectorAll(".run__result .tile")];
    expect(tiles.map((tile) => tile.querySelector(".tile__source")?.textContent)).toEqual(["Holder A's exit", "The frozen holder's exit", "Holder C, unaffected", "The LP's result"]);
    expect(tiles.map((tile) => tile.querySelector(".tile__headline")?.textContent)).toEqual([
      amountFigure(123141375000n, "TESTUSD").value,
      "SellerNotAuthorized",
      "1,995",
      "34.57",
    ]);
    expect(tiles[0]?.textContent).toContain("12,345 shares at NAV 1 · ledger");
    expect(tiles[0]?.querySelector(".amount__exact")?.textContent).toBe("exactly 12,314.1375 TESTUSD");
    expect(tiles[1]?.textContent).toContain("Failed on-chain · code 4 · ledger 1014");
    expect([...(tiles[3]?.querySelectorAll(".amount__exact") ?? [])].map((exact) => exact.textContent)).toEqual([
      "exactly 30,034.5678901 TESTUSD",
      "exactly 34.5678901 TESTUSD",
    ]);
    for (const tile of tiles) expect(tile.querySelector(".tile__more")?.getAttribute("href")).toMatch(/^https:\/\/stellar\.expert\/explorer\/testnet\/tx\/[0-9a-f]{64}$/);

    fireEvent.click(screen.getByRole("button", { name: RUN_ACTIONS.download }));
    expect(createObjectURL).toHaveBeenCalledTimes(1);
    expect((click.mock.contexts[0] as HTMLAnchorElement).download).toBe("browser-run-testnet.json");
    fireEvent.click(screen.getByRole("button", { name: RUN_ACTIONS.again }));
    expect(panel().getAttribute("data-state")).toBe("running");
    expect(marks()).toEqual(Array(10).fill("Pending"));
  });
});
