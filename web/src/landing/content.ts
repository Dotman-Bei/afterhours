import { routeHref, runHref } from "../routes";
import { amountFigure, exactAmount } from "../data/figures";
import { explorerUrl, formatDuration, formatUnits, formatUtc } from "../ui/format";
import { REPO_URL, repoFile, repoTag } from "./links";
import { bundledProof, type Proof } from "./proof";

/**
 * The landing page's words (spec section 8.2): the single source of its copy. The landing UI renders
 * these and adds no claims of its own. Every number is read from the bundled evidence through
 * `Proof`; the copy carries no digits of its own except in the names SEP-40 and Apache-2.0, and every
 * link goes to the evidence on stellar.expert, the project repo, or one of the two routes. The tests
 * in `test/landing/content.test.ts` enforce all three.
 */

export interface Link {
  label: string;
  href: string;
}

export interface Item {
  title: string;
  body: string;
  link?: Link;
}

export interface Step {
  title: string;
  /** The contract call, as code. */
  call: string;
  body: string;
  link: Link;
}

export interface Audience {
  who: string;
  /** The contract call this audience uses, as code. */
  call: string;
  body: string;
}

export interface Figure {
  label: string;
  value: string;
  unit: string;
  note: string;
  /** Small detail text under the figure: the exact recorded amounts behind a rounded headline (spec section 8.2). */
  detail?: string;
  link: Link;
}

export interface LandingContent {
  /** `run` opens the "Run the story" panel on `/app/` (spec section 8.6). */
  hero: { eyebrow: string; promise: string; summary: string; launch: Link; run: Link; source: Link };
  problem: { title: string; body: string; window: string; desk: string };
  how: { title: string; intro: string; steps: Step[] };
  audiences: { title: string; items: Audience[] };
  control: { title: string; intro: string; items: Item[] };
  proof: {
    title: string;
    /** The section's testnet-and-mocks label (spec section 8.2, content rule 4). */
    label: string;
    intro: string;
    figures: Figure[];
    /** `undefined` when no Circle run is bundled. */
    circle: { title: string; body: string; links: Link[] } | undefined;
    links: Link[];
  };
  scope: { title: string; items: string[]; risksTitle: string; risks: Item[] };
  neighbours: { title: string; intro: string; items: Item[]; position: string };
  closing: { title: string; line: string; launch: Link; run: Link; source: Link };
  footer: { links: Link[]; mocks: string; license: string };
}

/** The mocks line of the README's first screen (spec section 11.2), in the footer (spec section 8.2, content rule 4); the hero carries only its testnet label. */
export const MOCKS_LINE =
  "Testnet demo. Every fund, issuer, transfer agent, NAV publisher and dollar here is a labelled mock (MOCKFUND, TESTUSD). Not audited, not production-ready.";

/** A 7-decimal amount exactly as recorded, without trailing zeros: `9,990`, `14.3999999`, `1.000576`. */
export function amount(base: bigint): string {
  const text = formatUnits(base, 7);
  return text.includes(".") ? text.replace(/0+$/, "").replace(/\.$/, "") : text;
}

/** A desk parameter in seconds as prose: `4 days` for whole days, else the largest two units (`36 h` reads `1 d 12 h`). */
export function span(seconds: number): string {
  if (seconds > 0 && seconds % 86_400 === 0) {
    const days = seconds / 86_400;
    return `${days} ${days === 1 ? "day" : "days"}`;
  }
  return formatDuration(seconds);
}

const tx = (hash: string): string => explorerUrl("tx", hash);
const contract = (id: string): string => explorerUrl("contract", id);

/** The landing page's content for one proof. `base` is the Vite base path the route links sit under. */
export function landingContent(proof: Proof, base: string = import.meta.env.BASE_URL): LandingContent {
  const { params, exit, refused, unaffected, lp, circle } = proof;
  const fee = `${params.feeBps} bps`;
  const recorded = formatUtc(proof.recordedAt);
  const profit = amountFigure(lp.profit, "TESTUSD");
  const withdrawn = amountFigure(lp.withdrawn, "TESTUSD");
  const launch: Link = { label: "Launch app", href: routeHref("app", base) };
  const run: Link = { label: "Run it in your browser", href: runHref(base) };
  const source: Link = { label: "View source", href: REPO_URL };
  const transcript: Link = { label: "Reference run transcript", href: repoFile("docs/evidence/demo-run-testnet.md") };
  const circleTranscript: Link = { label: "Circle run transcript", href: repoFile("docs/evidence/demo-run-circle.md") };
  const mustHave: Link = { label: "Must-have run (tag reference-musthave)", href: repoTag("reference-musthave") };

  return {
    hero: {
      eyebrow: "Stellar testnet · Soroban",
      promise: "Dollar exits for tokenized-fund shares, any day, any hour.",
      summary:
        "Afterhours is an LP-funded, issuer-authorized exit desk. A holder sells fund shares to the desk for dollars at a guarded NAV in one transaction; the desk then refills itself through the issuer's own redemption rail.",
      launch,
      run,
      source,
    },
    problem: {
      title: "Redemption windows keep business hours",
      body: "A tokenized fund's holder can normally leave only through the issuer's redemption window: business days, cut-off times, settlement the next business day. The shares are permissioned, with authorization required and clawback enabled, so they cannot simply be sold on a thin market.",
      window: "Issuer redemption window: next business day",
      desk: "Afterhours: one ledger",
    },
    how: {
      title: "How it works",
      intro: "Three calls on one Soroban contract. Each step links to its transaction in the reference run.",
      steps: [
        {
          title: "Exit",
          call: "exit(seller, shares, min_out)",
          body: `The holder sells fund shares to the desk and receives NAV minus a flat ${fee} fee in dollars, in the same transaction. min_out protects the holder from a worse price.`,
          link: { label: "Holder A's exit", href: tx(exit.txHash) },
        },
        {
          title: "Refill through the issuer",
          call: "redeem_inventory(shares)",
          body: `Anyone can send the desk's fund shares to the issuer, where the transfer burns them. The desk books a receivable at that moment's NAV, due within ${span(params.maxSettleDelay)}.`,
          link: { label: "The desk's redemption", href: tx(proof.refill.txHash) },
        },
        {
          title: "Settle",
          call: "settle(id)",
          body: "The issuer's transfer agent pays exactly the stored amount in dollars; settlement never reads the NAV again. If a receivable runs late, anyone can mark it overdue so it stops counting as LP value.",
          link: { label: "The issuer's settlement", href: tx(proof.settle.txHash) },
        },
      ],
    },
    audiences: {
      title: "Who it is for",
      items: [
        {
          who: "Holders",
          call: "exit",
          body: "Treasuries and wallets that need dollars outside the redemption window: a bill paid on a Sunday, a payout to a user. The desk pays NAV minus a flat fee in the same transaction.",
        },
        {
          who: "Liquidity providers",
          call: "deposit · withdraw",
          body: "Stablecoin treasuries, market makers or the fund's own distributor fund the desk with dollars and earn the exit fee plus the fund's NAV accrual on the shares in flight. LP positions are non-transferable.",
        },
        {
          who: "Fund issuers and transfer agents",
          call: "set_authorized(desk, true)",
          body: "Holders get exits at any hour without a secondary market. Shares move only between authorized holders, the desk and the issuer; freeze, clawback and the redemption rail stay with the issuer.",
        },
        {
          who: "Lending protocols and liquidators",
          call: "redeem(from, shares, min_out)",
          body: "Turn fund collateral into dollars in one transaction, authorized by a fund-token allowance instead of a signature. redeem has the signature of Ballast's Redeemer interface and is tested with a liquidator contract that approves and redeems in one invocation; it has not been run against Ballast itself.",
        },
      ],
    },
    control: {
      title: "The issuer stays in control",
      intro: "Afterhours adds an exit without taking any power away from the fund's issuer.",
      items: [
        {
          title: "Kill switch",
          body: "The desk can hold fund shares only because the issuer authorized its contract address with set_authorized(desk, true), the same act as approving any holder. Deauthorizing it stops every sale and refill with DeskNotAuthorized.",
          link: { label: "The issuer authorizes the desk", href: tx(proof.authorize.txHash) },
        },
        {
          title: "Freeze still works",
          body: `A holder the issuer freezes cannot sell to the desk. In the reference run, holder B's exit, signed before the freeze, failed on-chain with ${refused.name}.`,
          link: { label: "The refused exit", href: tx(refused.txHash) },
        },
        {
          title: "Guarded NAV",
          body: `Every sale and refill reads the issuer's NAV feed and refuses a price that is missing, not positive, older than ${span(params.maxNavAge)}, or more than ${params.maxNavChangeBps} bps from the last accepted price. After a legitimate large move the desk waits for its operator to re-anchor.`,
          link: { label: "NAV feed contract", href: contract(proof.contracts.navFeed) },
        },
        {
          title: "Immutable contracts",
          body: "There is no upgrade entry point. The operator's only power is accept_nav(), which re-anchors the NAV guard; it cannot move funds. Clawback stays with the issuer, and reconcile() writes the desk's books down after one.",
          link: { label: "Desk contract", href: contract(proof.contracts.desk) },
        },
      ],
    },
    proof: {
      title: "Proof from a recorded run",
      label: "Stellar testnet · labelled mocks",
      intro: `Every figure here is read from the committed reference run of ${recorded}: ${proof.transactions} testnet transactions, each linked to stellar.expert. The desk was deployed in ledger ${proof.deployedLedger} and the run ended in ledger ${proof.finalLedger}.`,
      figures: [
        {
          label: "Exit in one ledger",
          value: amount(exit.payout),
          unit: "TESTUSD",
          note: `Holder A sold ${amount(exit.shares)} MOCKFUND at NAV ${formatUnits(exit.nav, 7)}, less the ${fee} fee, and was paid in ledger ${exit.ledger}. The issuer's redemption window would have answered: next business day.`,
          link: { label: "Exit transaction", href: tx(exit.txHash) },
        },
        {
          label: "Frozen holder refused",
          value: refused.name,
          unit: `code ${refused.code}`,
          note: `Holder B signed an exit, then the issuer froze B. The signed transaction failed on-chain in ledger ${refused.ledger}. Holder C, not frozen, then sold ${amount(unaffected.shares)} MOCKFUND for ${amount(unaffected.payout)} TESTUSD.`,
          link: { label: "Failed transaction", href: tx(refused.txHash) },
        },
        {
          label: "LP profit",
          value: profit.value,
          unit: "TESTUSD",
          note: `The LP deposited ${amount(lp.deposited)} TESTUSD and, after the issuer settled, withdrew ${withdrawn.value} TESTUSD: the exit fees plus one simulated day of NAV accrual. LP share value ${amount(lp.shareValueBefore)} → ${amount(lp.shareValueAfter)} TESTUSD.`,
          ...(profit.exact === undefined && withdrawn.exact === undefined
            ? {}
            : { detail: `Exact amounts: profit ${exactAmount(lp.profit)} TESTUSD, withdrawn ${exactAmount(lp.withdrawn)} TESTUSD.` }),
          link: { label: "Withdrawal transaction", href: tx(proof.withdraw.txHash) },
        },
        {
          label: "Every step on-chain",
          value: String(proof.transactions),
          unit: "transactions",
          note: `Recorded ${recorded} from fresh Friendbot accounts with one command, npm run demo -- --record. The transcript links every transaction.`,
          link: transcript,
        },
      ],
      circle:
        circle === undefined
          ? undefined
          : {
              title: "Also run against Circle's testnet USDC",
              body: `The same desk wasm, with Circle's testnet USDC as the dollar: a holder sold ${amount(circle.exit.shares)} MOCKFUND for ${amount(circle.exit.payout)} USDC in ledger ${circle.exit.ledger}, in a ${circle.transactions}-transaction run recorded ${formatUtc(circle.recordedAt)}. The fund and its issuer are mocks.`,
              links: [
                { label: "Exit transaction", href: tx(circle.exit.txHash) },
                { label: "Circle-run desk", href: contract(circle.desk) },
                { label: "Circle testnet USDC contract", href: contract(circle.dollarSac) },
                circleTranscript,
              ],
            },
      links: [
        transcript,
        { label: "deployments/testnet.json", href: repoFile("deployments/testnet.json") },
        mustHave,
        { label: "Desk contract", href: contract(proof.contracts.desk) },
      ],
    },
    scope: {
      title: "Honest scope",
      items: [
        "Testnet only: no mainnet deployment, no real fund.",
        "Every fund, issuer, transfer agent, NAV publisher and dollar is a labelled mock (MOCKFUND, TESTUSD).",
        ...(circle === undefined ? [] : ["The Circle run uses Circle's testnet USDC as the dollar; its fund and issuer are mocks."]),
        "Not audited. The contracts are immutable, so a bug cannot be fixed in place.",
        "The NAV feed implements a SEP-40-shaped subset, not the complete SEP-40 interface.",
        "redeem has the signature of Ballast's Redeemer interface and is tested with a liquidator contract; it has not been run against Ballast itself.",
        "The next business day in the reference run is simulated: the issuer publishes the next NAV and settles a few ledgers later.",
      ],
      risksTitle: "LP risks",
      risks: [
        {
          title: "Issuer settlement",
          body: "A receivable counts at face value until its due date. If the issuer never settles, LPs lose it; before mark_overdue, LPs who withdraw first are paid first. After mark_overdue the loss is shared pro rata, and a late settlement restores it.",
        },
        {
          title: "NAV-publisher trust",
          body: `One issuer feed is the source of truth, because a fund's NAV is struck by its administrator. The guards are staleness (${span(params.maxNavAge)} in the demo), a per-read move bound (${params.maxNavChangeBps} bps) and an operator re-anchor. A compromised publisher can still walk the price within the bound.`,
        },
        {
          title: "Clawback exposure",
          body: "The issuer can claw back the desk's inventory. Anyone can then call reconcile(), which writes the books down to the real balance; the loss falls pro rata on the LPs in the desk at that moment, and an LP who withdraws between the clawback and the reconcile is paid at the overstated value.",
        },
        {
          title: "Immutability",
          body: "There is no upgrade path. A bug cannot be fixed in place; LPs would withdraw and the desk would be redeployed.",
        },
        {
          title: "Permissionless refill",
          body: "Anyone can call redeem_inventory, which locks the current NAV; the worst case is LPs forgoing accrual between NAV strikes.",
        },
        { title: "Mocks", body: "Every party and asset in this demo is a testnet mock." },
      ],
    },
    neighbours: {
      title: "Neighbours",
      intro: "Two Soroban projects work on tokenized funds from the lending side. They are named for context, as their public repositories describe them; Afterhours has no affiliation with either.",
      items: [
        { title: "Ballast", body: "Prices tokenized funds at NAV as Blend collateral. Its liquidator assumes a Redeemer and ships only a test mock of one." },
        { title: "Firebreak", body: "Isolates issuer freezes and clawbacks in lending pods, and never exits." },
      ],
      position: "Afterhours is the LP-funded, issuer-authorized exit desk between them.",
    },
    closing: {
      title: "Read the desk yourself",
      line: "Every number on this page comes from a recorded testnet run. Open the exit window to read the reference desk, run the whole story on testnet from your browser, or run it yourself with npm run demo.",
      launch,
      run,
      source,
    },
    footer: {
      links: [
        { label: "Source code", href: REPO_URL },
        { label: "README", href: repoFile("README.md") },
        transcript,
        ...(circle === undefined ? [] : [circleTranscript]),
        mustHave,
        { label: "Exit window", href: routeHref("app", base) },
      ],
      mocks: MOCKS_LINE,
      license: "Apache-2.0",
    },
  };
}

/** The landing content from the bundled evidence, or `undefined` before the first reference run is recorded. */
export function bundledLandingContent(base: string = import.meta.env.BASE_URL): LandingContent | undefined {
  const proof = bundledProof();
  return proof === undefined ? undefined : landingContent(proof, base);
}
