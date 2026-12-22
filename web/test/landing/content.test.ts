import { describe, expect, it } from "vitest";
import { bundledSnapshot, parseSnapshot } from "../../src/data/snapshot";
import type { Snapshot } from "../../src/data/types";
import { bundledCircleRun, type CircleRun, parseCircleRun } from "../../src/landing/circle-run";
import { amount, bundledLandingContent, type LandingContent, landingContent, MOCKS_LINE, span } from "../../src/landing/content";
import { REPO_URL } from "../../src/landing/links";
import { proofOf } from "../../src/landing/proof";
import { routeHref, runHref } from "../../src/routes";
import circleFixture from "../fixtures/circle-run.json";
import story from "../fixtures/story-run.json";
import { evidenceDates, evidenceIds, evidenceNumbers, hrefsIn, numbersIn, stringsIn } from "../support/provenance";

const snapshot = parseSnapshot(story);
const circle = parseCircleRun(circleFixture);
const proof = proofOf(snapshot, circle);
const content = landingContent(proof);

const EXPLORER = /^https:\/\/stellar\.expert\/explorer\/testnet\/(tx|contract)\/([0-9a-zA-Z]+)$/;

/** Claims the landing must never make (spec section 8.2, content rule 1); the copy states its negatives without these words. */
const BANNED = [
  /\bpartner/i,
  /\bcustomers?\b/i,
  /\btestimonial/i,
  /\btrusted by\b/i,
  /\bbacked by\b/i,
  /\baudited by\b/i,
  /\bsecurity audit/i,
  /\b(the|world's) first\b/i,
  /\bfirst[- ]ever\b/i,
  /\bguarantee/i,
  /\brisk[- ]free\b/i,
  /\binsured\b/i,
  /\bmainnet[- ]ready\b/i,
  /\blive on mainnet\b/i,
];

function expectOnlyEvidenceNumbers(page: LandingContent, evidence: ReturnType<typeof proofOf>): void {
  const allowed = evidenceNumbers(evidence);
  const dates = evidenceDates(evidence);
  for (const text of stringsIn(page)) {
    for (const n of numbersIn(text, dates)) expect(allowed.has(n), `"${n}" in "${text}" is not read from the evidence`).toBe(true);
  }
}

function expectOnlyEvidenceLinks(page: LandingContent, run: Snapshot, circleRun: CircleRun | undefined, base?: string): void {
  const ids = evidenceIds(run, circleRun);
  const routes = [routeHref("landing", base), routeHref("app", base), runHref(base)];
  for (const href of hrefsIn(page)) {
    const explorer = EXPLORER.exec(href);
    const allowed = routes.includes(href) || href === REPO_URL || href.startsWith(`${REPO_URL}/`) || (explorer !== null && ids.has(explorer[2] ?? ""));
    expect(allowed, `${href} is not the evidence, the repo or a route`).toBe(true);
  }
}

describe("landingContent", () => {
  it("fills the proof from the evidence, not from typed-in numbers", () => {
    const [exit, refused, profit, count] = content.proof.figures;
    expect(exit).toMatchObject({ value: "12,314.1375", unit: "TESTUSD" });
    expect(exit?.note).toContain("Holder A sold 12,345 MOCKFUND at NAV 1.0000000, less the 25 bps fee, and was paid in ledger 1012.");
    expect(refused).toMatchObject({ value: "SellerNotAuthorized", unit: "code 4" });
    expect(refused?.note).toContain("Holder C, not frozen, then sold 2,000 MOCKFUND for 1,995 TESTUSD.");
    expect(profit).toMatchObject({ value: "34.57", unit: "TESTUSD", detail: "Exact amounts: profit 34.5678901 TESTUSD, withdrawn 30,034.5678901 TESTUSD." });
    expect(profit?.note).toContain("withdrew 30,034.57 TESTUSD");
    expect(exit?.detail).toBeUndefined();
    expect(profit?.note).toContain("LP share value 1 → 1.0011522 TESTUSD.");
    expect(count).toMatchObject({ value: "20", unit: "transactions" });
    expect(content.proof.circle?.body).toContain("a holder sold 7 MOCKFUND for 6.9825 USDC in ledger 2008, in a 9-transaction run");
    expect(content.control.items[2]?.body).toContain("older than 2 days, or more than 150 bps from the last accepted price");
    expect(content.how.steps.map((step) => step.title)).toEqual(["Exit", "Refill through the issuer", "Settle"]);
    expect(content.audiences.items.map((item) => item.who)).toEqual(["Holders", "Liquidity providers", "Fund issuers and transfer agents", "Lending protocols and liquidators"]);
    expect(content.neighbours.items.map((item) => item.title)).toEqual(["Ballast", "Firebreak"]);
    expect(content.scope.risks).toHaveLength(6);
  });

  it("shows only numbers read from the evidence", () => {
    expectOnlyEvidenceNumbers(content, proof);
  });

  it("links only to the evidence, the repo and the two routes", () => {
    expectOnlyEvidenceLinks(content, snapshot, circle);
    expect(content.hero.launch).toEqual({ label: "Launch app", href: "/app/" });
    expect(content.hero.source).toEqual({ label: "View source", href: REPO_URL });
    const pages = landingContent(proof, "/afterhours/");
    expect(pages.hero.launch.href).toBe("/afterhours/app/");
    expectOnlyEvidenceLinks(pages, snapshot, circle, "/afterhours/");
  });

  it("offers the story's run in the browser from the hero and the closing", () => {
    const run = { label: "Run it in your browser", href: "/app/#run" };
    expect(content.hero.run).toEqual(run);
    expect(content.closing.run).toEqual(run);
    expect(content.closing.line).toContain("run the whole story on testnet from your browser");
    expect(landingContent(proof, "/afterhours/").closing.run.href).toBe("/afterhours/app/#run");
  });

  it("keeps the mocks line off the hero, under its testnet label, and in the footer, the proof and the scope", () => {
    expect("mocks" in content.hero).toBe(false);
    for (const text of stringsIn(content.hero)) expect(text).not.toMatch(/labelled mock|Not audited|production-ready/);
    expect(content.hero.eyebrow).toBe("Stellar testnet · Soroban");
    expect(content.footer.mocks).toBe(MOCKS_LINE);
    expect(content.proof.label).toBe("Stellar testnet · labelled mocks");
    expect(content.scope.items.some((item) => item.includes("labelled mock"))).toBe(true);
  });

  it("makes no invented claims and labels the mocks", () => {
    for (const text of stringsIn(content)) for (const banned of BANNED) expect(banned.test(text), `"${text}" matches ${banned}`).toBe(false);
    expect(content.footer.mocks).toBe(MOCKS_LINE);
    expect(MOCKS_LINE).toContain("labelled mock");
    expect(MOCKS_LINE).toContain("Not audited");
    expect(content.proof.label).toContain("testnet");
    expect(content.proof.label).toContain("mock");
    expect(content.scope.items[0]).toContain("Testnet only");
  });

  it("leaves the Circle run out when none is bundled", () => {
    const withoutCircle = landingContent(proofOf(snapshot));
    expect(withoutCircle.proof.circle).toBeUndefined();
    expect(stringsIn(withoutCircle).some((text) => text.includes("Circle"))).toBe(false);
  });
});

describe("amount and span", () => {
  it("prints recorded amounts exactly and whole-day parameters in days", () => {
    expect(amount(99_900_000_000n)).toBe("9,990");
    expect(amount(143_999_999n)).toBe("14.3999999");
    expect(amount(10_005_760n)).toBe("1.000576");
    expect(amount(0n)).toBe("0");
    expect(span(345_600)).toBe("4 days");
    expect(span(86_400)).toBe("1 day");
    expect(span(5_400)).toBe("1 h 30 m");
  });
});

describe("bundledLandingContent", () => {
  it("builds from the committed evidence with the same guarantees", () => {
    const committed = bundledLandingContent();
    const run = bundledSnapshot();
    expect(committed).toBeDefined();
    expect(run).toBeDefined();
    if (committed === undefined || run === undefined) return;
    const committedCircle = bundledCircleRun();
    expectOnlyEvidenceNumbers(committed, proofOf(run, committedCircle));
    expectOnlyEvidenceLinks(committed, run, committedCircle);
    expect(committed.proof.figures[1]?.value).toBe("SellerNotAuthorized");
  });
});
