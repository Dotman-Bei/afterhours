// @vitest-environment jsdom
import { readdirSync, readFileSync } from "node:fs";
import { cleanup, render } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { FAILURE_TEXT } from "../../src/run/failure";
import { APP_LEDE, fallbackOffer, PAGE_NOTE, RUN_ACTIONS, RUN_DISCLOSURE, RUN_LABEL, RUN_TITLE } from "../../src/run/copy";
import { Disclosure } from "../../src/ui/Disclosure";
import { Masthead } from "../../src/ui/Masthead";

afterEach(cleanup);

/** The web source, as paths from web/ (where the tests run). */
const SOURCES = [
  ...readdirSync("src", { recursive: true, encoding: "utf8" })
    .map((path) => `src/${path.replaceAll("\\", "/")}`)
    .filter((path) => /\.(ts|tsx|css)$/.test(path)),
  "index.html",
  "app/index.html",
  "package.json",
];
const read = (path: string): string => readFileSync(path, "utf8");
const OLD_CLAIMS = [/sends no transactions/i, /A read-only view of the reference exit desk/, /Read-only exit window/];
/** The run ships once a page component uses the run hook: the Step 1.5 run panel (spec section 8.6). */
const runShips = SOURCES.some((path) => path.endsWith(".tsx") && !path.startsWith("src/run/") && /\buseStoryRun\b/.test(read(path)));

describe("the run's copy", () => {
  it("says the panels only read and the run panel sends real testnet transactions only on Run", () => {
    expect(APP_LEDE).toContain("Read-only views of the reference exit desk on Stellar testnet");
    expect(APP_LEDE).toContain("only when you press Run");
    expect(PAGE_NOTE).toContain("are read-only views of the reference desk");
    expect(PAGE_NOTE).toContain("Only when you press Run does the Run the story panel send real testnet transactions");
    expect(PAGE_NOTE).toContain("from throwaway keys held in memory in your own browser");
    expect(PAGE_NOTE).toContain("No wallet is connected and nothing is stored");
    expect(RUN_DISCLOSURE).toBe("Creates a fresh mock fund and desk on testnet in your browser. Throwaway keys are held in memory only; nothing is stored.");
    expect(RUN_LABEL).toContain("testnet");
    expect(RUN_LABEL).toContain("mocks");
    expect(fallbackOffer(FAILURE_TEXT.network)).toBe(`${FAILURE_TEXT.network} The recorded reference run of the same story is shown instead; it is not this run.`);
  });

  it("carries no number of its own and none of the old claims", () => {
    const copy = [APP_LEDE, PAGE_NOTE, RUN_TITLE, RUN_DISCLOSURE, RUN_LABEL, ...Object.values(RUN_ACTIONS), fallbackOffer("")];
    for (const text of copy) {
      expect(/\d/.test(text), text).toBe(false);
      for (const claim of OLD_CLAIMS) expect(claim.test(text), text).toBe(false);
    }
  });
});

describe("the page's claims about transactions", () => {
  it("names the web package without calling it read-only", () => {
    expect(read("package.json")).not.toMatch(/Read-only/i);
  });

  it.runIf(runShips)("once the run ships: no file in web/ says the page sends no transactions, and the hero and footer say what the run does", () => {
    for (const path of SOURCES) for (const claim of OLD_CLAIMS) expect(claim.test(read(path)), `${path} matches ${claim}`).toBe(false);
    expect(render(<Masthead />).container.textContent).toContain(APP_LEDE);
    cleanup();
    expect(render(<Disclosure />).container.textContent).toContain(PAGE_NOTE);
  });

  it.runIf(!runShips)("until the run ships: the page keeps its read-only wording and shows none of the run's copy", () => {
    for (const path of SOURCES.filter((source) => !source.startsWith("src/run/"))) {
      expect(/\b(APP_LEDE|PAGE_NOTE)\b/.test(read(path)), path).toBe(false);
    }
    expect(render(<Disclosure />).container.textContent).toContain("sends no transactions");
  });
});
