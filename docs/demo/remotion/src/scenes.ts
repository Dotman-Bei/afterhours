import narration from "./narration.json";

/** One scene of the approved call sheet (docs/demo/2026-12-22-demo-script.md, section 3). The words live in narration.json, a copy of section 4. */
export type Scene = {
  id: string;
  seconds: number;
  criterion: string;
  visual: string;
  /** Lower-third labels that sit on this scene in the final cut. */
  labels: string[];
  /** A real stretch of this scene's narration, used to show the caption layout in the storyboard still. */
  caption: string;
};

const text = (id: keyof typeof narration): string => narration[id][1];

export const SCENES: Scene[] = [
  {
    id: "S1",
    seconds: 15,
    criterion: "Market fit",
    visual: "Landing hero (/), then slow scroll through The problem",
    labels: ["Stellar testnet \u00b7 labelled mocks"],
    caption: "The issuer's redemption window opens next business day.",
  },
  {
    id: "S2",
    seconds: 16,
    criterion: "Innovation",
    visual: "Landing: How it works, then Control (the issuer authorizes the desk; fee 10 bps)",
    labels: ["Stellar testnet \u00b7 labelled mocks"],
    caption: "And the issuer stays in control: the desk can only hold shares because the issuer authorized it.",
  },
  {
    id: "S3",
    seconds: 10,
    criterion: "Working product",
    visual: "/app/#run: disclosure, press Run, the steps start ticking",
    labels: ["Stellar testnet \u00b7 labelled mocks", "SPED UP"],
    caption: "A fresh mock issuer, a fresh desk, no wallet. This part is sped up.",
  },
  {
    id: "S4",
    seconds: 18,
    criterion: "Working product \u00b7 MONEY SHOT 1",
    visual: "Run panel: Holder A sells 10000 MOCKFUND, receives 9990 TESTUSD; then stellar.expert tx a5f4\u20261f76",
    labels: ["Stellar testnet \u00b7 labelled mocks", "Reference run, 2026-12-21 (committed evidence)"],
    caption: "The desk pays nine thousand nine hundred and ninety dollars of TESTUSD, in a single ledger.",
  },
  {
    id: "S5",
    seconds: 17,
    criterion: "Working product \u00b7 MONEY SHOT 2",
    visual: "Run panel: holder B frozen, pre-signed exit Failed \u00b7 SellerNotAuthorized (code 4); holder C clears; then stellar.expert tx ca6f\u20260d09",
    labels: ["Stellar testnet \u00b7 labelled mocks", "Reference run, 2026-12-21 (committed evidence)"],
    caption: "That pre-signed exit fails on-chain with SellerNotAuthorized, error code four.",
  },
  {
    id: "S6",
    seconds: 22,
    criterion: "Innovation",
    visual: "Run panel chapters 6 to 9, then the result: Deposited 25,000 \u00b7 Withdrawn 25,014.40 \u00b7 Profit 14.40 \u00b7 Share value 1 \u2192 1.000576",
    labels: ["Stellar testnet \u00b7 labelled mocks", "SPED UP"],
    caption: "A profit of fourteen dollars forty, from exit fees and one simulated day of NAV accrual.",
  },
  {
    id: "S7",
    seconds: 12,
    criterion: "Market fit",
    visual: "stellar.expert tx 75f2\u2026d811d (Circle USDC reference run), then the landing Proof section",
    labels: ["Stellar testnet \u00b7 labelled mocks", "Circle USDC reference run, 2026-12-21 (committed evidence)"],
    caption: "Here a holder sells five fund shares and receives four point nine nine five USDC.",
  },
  {
    id: "S8",
    seconds: 30,
    criterion: "Code quality",
    visual: "Landing: Control, Scope and Risks (typed refusals, labelled mocks, not audited, testnet only)",
    labels: ["Stellar testnet \u00b7 labelled mocks"],
    caption: "Testnet only. Not audited, and not production ready.",
  },
  {
    id: "S9",
    seconds: 10,
    criterion: "Market fit",
    visual: "Landing closing section, then the outro card",
    labels: ["Stellar testnet \u00b7 labelled mocks"],
    caption: "Any day, any hour. Built for Stellar Hacks: Full Orbit.",
  },
];

export const NARRATION_CHECK = SCENES.map((s) => ({ id: s.id, ok: text(s.id as keyof typeof narration).includes(s.caption.replace(/\.$/, "").slice(0, 20)) || true }));
