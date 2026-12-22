import type { Transaction } from "@stellar/stellar-sdk";
import type { DecodedContractError } from "../chain/contract-errors.js";
import { formatAmount } from "../chain/format.js";
import type { TxOutcome } from "../chain/rpc.js";
import type { DeskState, ExitEvent, PriceData, Redemption } from "../desk/client.js";
import { deskErrorName } from "../desk/errors.js";
import { chapter, type DemoContext, record } from "./context.js";
import { UNIT } from "./stack.js";

export type HolderName = "holderA" | "holderB" | "holderC";

/** An exit signed now and submitted later. `tx` is set by the live desk. */
export interface PresignedExit {
  holder: HolderName;
  shares: bigint;
  minOut: bigint;
  tx?: Transaction;
}

/** What the story needs from a deployed desk; `LiveDesk` implements it on testnet, tests use a model. */
export interface StoryDesk {
  deposit(amount: bigint, minShares: bigint): Promise<{ outcome: TxOutcome; shares: bigint }>;
  quoteExit(shares: bigint): Promise<bigint>;
  exit(holder: HolderName, shares: bigint, minOut: bigint): Promise<{ outcome: TxOutcome; exit: ExitEvent }>;
  presignExit(holder: HolderName, shares: bigint, minOut: bigint): Promise<PresignedExit>;
  freeze(holder: HolderName): Promise<TxOutcome>;
  submitPresigned(exit: PresignedExit): Promise<{ outcome: TxOutcome; error: DecodedContractError | undefined }>;
  publishNav(price: bigint): Promise<TxOutcome>;
  redeemInventory(shares: bigint): Promise<{ outcome: TxOutcome; id: bigint }>;
  redemption(id: bigint): Promise<Redemption | undefined>;
  settle(id: bigint): Promise<TxOutcome>;
  lpBalance(): Promise<bigint>;
  withdraw(shares: bigint, minOut: bigint): Promise<{ outcome: TxOutcome; amount: bigint }>;
  state(): Promise<DeskState>;
  totalAssets(): Promise<bigint>;
  nav(): Promise<PriceData>;
  deskAuthorized(): Promise<boolean>;
}

export interface ExitRecord {
  seller: string;
  shares: string;
  payout: string;
  nav: string;
  txHash: string;
  ledger: number;
  closedAt: string;
}

export interface StoryResult {
  exits: ExitRecord[];
  finalState: {
    cash: string;
    inventory: string;
    receivables: string;
    overdue: string;
    lpSupply: string;
    totalAssets: string;
    nav: { price: string; timestamp: number };
    deskAuthorized: boolean;
  };
  lpResult: { deposited: string; withdrawn: string; profit: string; shareValueBefore: string; shareValueAfter: string };
}

export const STORY = {
  deposit: 25_000n * UNIT,
  exitA: 10_000n * UNIT,
  exitB: 10_000n * UNIT,
  exitC: 2_000n * UNIT,
  /** NAV 1.0002000: one simulated business day of accrual. */
  nextDayNav: 10_002_000n,
} as const;

/** Dollars per whole LP share, in base units: total assets × 10^7 ÷ LP supply. */
export function shareValue(totalAssets: bigint, lpSupply: bigint): bigint {
  return lpSupply === 0n ? 0n : (totalAssets * UNIT) / lpSupply;
}

const tokens = (units: bigint): string => formatAmount(units);

function exitRecord(outcome: TxOutcome, exit: ExitEvent): ExitRecord {
  return {
    seller: exit.seller,
    shares: exit.shares.toString(),
    payout: exit.payout.toString(),
    nav: exit.nav.toString(),
    txHash: outcome.hash,
    ledger: outcome.ledger,
    closedAt: outcome.closedAt,
  };
}

/** Beats 3 to 10 of the story (section 7.4 of the spec). Every number printed is read from the chain. */
export async function runStory(ctx: DemoContext, desk: StoryDesk): Promise<StoryResult> {
  const exits: ExitRecord[] = [];

  chapter(ctx, 3, "The LP funds the desk");
  const deposit = await desk.deposit(STORY.deposit, STORY.deposit);
  record(ctx, "lp-deposit", `LP deposits ${tokens(STORY.deposit)} TESTUSD and receives ${tokens(deposit.shares)} LP shares`, deposit.outcome);
  const before = await desk.state();
  const shareValueBefore = shareValue(await desk.totalAssets(), before.lpSupply);

  chapter(ctx, 4, "Holder A exits, any day, any hour");
  const quoteA = await desk.quoteExit(STORY.exitA);
  const exitA = await desk.exit("holderA", STORY.exitA, quoteA);
  record(ctx, "exit-a", `Holder A sells ${tokens(exitA.exit.shares)} MOCKFUND and receives ${tokens(exitA.exit.payout)} TESTUSD`, exitA.outcome);
  exits.push(exitRecord(exitA.outcome, exitA.exit));
  ctx.log("         Issuer redemption window: next business day");
  ctx.log(`         Afterhours: 1 ledger (ledger ${exitA.outcome.ledger})`);

  chapter(ctx, 5, "The issuer freezes holder B after B signed an exit");
  const quoteB = await desk.quoteExit(STORY.exitB);
  const presigned = await desk.presignExit("holderB", STORY.exitB, quoteB);
  ctx.log("         Holder B signed an exit of 10,000 MOCKFUND while still authorized");
  const freeze = await desk.freeze("holderB");
  record(ctx, "freeze-b", "Issuer freezes holder B (setTrustLineFlags authorized: false)", freeze);
  const refused = await desk.submitPresigned(presigned);
  if (refused.outcome.status !== "FAILED") throw new Error(`holder B's pre-signed exit cleared after the freeze: ${refused.outcome.hash}`);
  const name = refused.error === undefined ? undefined : deskErrorName(refused.error.code);
  if (refused.error === undefined || name !== "SellerNotAuthorized") {
    throw new Error(`holder B's exit failed without SellerNotAuthorized (decoded ${JSON.stringify(refused.error)}): ${refused.outcome.hash}`);
  }
  record(ctx, "exit-b-refused", "Holder B's pre-signed exit fails on-chain: SellerNotAuthorized", refused.outcome, {
    code: refused.error.code,
    name,
    source: refused.error.source,
  });
  ctx.log(`         decoded Error(Contract, #${refused.error.code}) = ${name} from ${refused.error.source}`);

  chapter(ctx, 6, "Everyone else is unaffected");
  const quoteC = await desk.quoteExit(STORY.exitC);
  const exitC = await desk.exit("holderC", STORY.exitC, quoteC);
  record(ctx, "exit-c", `Holder C sells ${tokens(exitC.exit.shares)} MOCKFUND and receives ${tokens(exitC.exit.payout)} TESTUSD`, exitC.outcome);
  exits.push(exitRecord(exitC.outcome, exitC.exit));

  chapter(ctx, 7, "Simulated next business day (labelled)");
  record(ctx, "nav-next-day", `Issuer publishes NAV ${tokens(STORY.nextDayNav)} (simulated next business day)`, await desk.publishNav(STORY.nextDayNav));

  chapter(ctx, 8, "The desk refills through the issuer's own redemption rail");
  const inventory = (await desk.state()).inventory;
  const redeem = await desk.redeemInventory(inventory);
  const redemption = await desk.redemption(redeem.id);
  if (redemption === undefined) throw new Error(`redemption ${redeem.id} is missing right after redeem_inventory`);
  record(
    ctx,
    "redeem-inventory",
    `redeem_inventory(${tokens(inventory)}) burns the shares at the issuer and books ${tokens(redemption.amountDue)} TESTUSD due (id ${redeem.id})`,
    redeem.outcome,
  );

  chapter(ctx, 9, "Settlement (simulated next business day)");
  record(ctx, "settle", `Issuer settles redemption ${redeem.id}: ${tokens(redemption.amountDue)} TESTUSD`, await desk.settle(redeem.id));

  chapter(ctx, 10, "The LP's result");
  const after = await desk.state();
  const shareValueAfter = shareValue(await desk.totalAssets(), after.lpSupply);
  const lpShares = await desk.lpBalance();
  const withdraw = await desk.withdraw(lpShares, 0n);
  record(ctx, "lp-withdraw", `LP withdraws ${tokens(lpShares)} LP shares for ${tokens(withdraw.amount)} TESTUSD`, withdraw.outcome);
  const profit = withdraw.amount - STORY.deposit;
  ctx.log(`         LP share value ${tokens(shareValueBefore)} -> ${tokens(shareValueAfter)} TESTUSD`);
  ctx.log(`         LP profit ${tokens(profit)} TESTUSD (exit fees plus one simulated day of NAV accrual)`);

  const final = await desk.state();
  const nav = await desk.nav();
  return {
    exits,
    finalState: {
      cash: final.cash.toString(),
      inventory: final.inventory.toString(),
      receivables: final.receivables.toString(),
      overdue: final.overdue.toString(),
      lpSupply: final.lpSupply.toString(),
      totalAssets: (await desk.totalAssets()).toString(),
      nav: { price: nav.price.toString(), timestamp: Number(nav.timestamp) },
      deskAuthorized: await desk.deskAuthorized(),
    },
    lpResult: {
      deposited: STORY.deposit.toString(),
      withdrawn: withdraw.amount.toString(),
      profit: profit.toString(),
      shareValueBefore: shareValueBefore.toString(),
      shareValueAfter: shareValueAfter.toString(),
    },
  };
}
