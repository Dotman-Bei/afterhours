import { Keypair } from "@stellar/stellar-sdk";
import type { DecodedContractError } from "../../src/chain/contract-errors.js";
import type { TxOutcome } from "../../src/chain/rpc.js";
import type { DeskState, ExitEvent, PriceData, Redemption } from "../../src/desk/client.js";
import type { HolderName, PresignedExit, StoryDesk } from "../../src/demo/story.js";

const SCALE = 10_000_000n;
const BPS = 10_000n;

/**
 * An in-memory desk with the contract's arithmetic (fee 10 bps, 7 decimals, +1/+1 virtual offset),
 * for testing the story offline. `ignoreFreeze` makes a frozen holder's pre-signed exit clear, and
 * `refusalCode` changes the error a frozen exit fails with.
 */
export class ModelDesk implements StoryDesk {
  cash = 0n;
  inventory = 0n;
  receivables = 0n;
  lpSupply = 0n;
  lpShares = 0n;
  nextId = 1n;
  price = SCALE;
  timestamp = 1_766_000_000n;
  ledger = 1_000;
  readonly frozen = new Set<HolderName>();
  readonly redemptions = new Map<bigint, Redemption>();
  readonly sellers: Record<HolderName, string> = {
    holderA: Keypair.random().publicKey(),
    holderB: Keypair.random().publicKey(),
    holderC: Keypair.random().publicKey(),
  };

  constructor(private readonly options: { ignoreFreeze?: boolean; refusalCode?: number } = {}) {}

  private outcome(status: "SUCCESS" | "FAILED" = "SUCCESS"): TxOutcome {
    this.ledger += 1;
    return {
      hash: Buffer.from(Keypair.random().rawPublicKey()).toString("hex"),
      status,
      ledger: this.ledger,
      closedAt: new Date(Number(this.timestamp) * 1000).toISOString(),
      events: [],
      diagnosticEvents: [],
    };
  }

  private value(shares: bigint, roundUp: boolean): bigint {
    const product = shares * this.price;
    return roundUp ? (product + SCALE - 1n) / SCALE : product / SCALE;
  }

  private assets(roundUp: boolean): bigint {
    return this.cash + this.receivables + this.value(this.inventory, roundUp);
  }

  async deposit(amount: bigint, minShares: bigint) {
    const shares = (amount * (this.lpSupply + 1n)) / (this.assets(true) + 1n);
    if (shares < minShares) throw new Error("SlippageExceeded");
    this.cash += amount;
    this.lpSupply += shares;
    this.lpShares += shares;
    return { outcome: this.outcome(), shares };
  }

  async quoteExit(shares: bigint): Promise<bigint> {
    return (shares * this.price * (BPS - 10n)) / (SCALE * BPS);
  }

  async exit(holder: HolderName, shares: bigint, minOut: bigint): Promise<{ outcome: TxOutcome; exit: ExitEvent }> {
    if (this.frozen.has(holder)) throw new Error("SellerNotAuthorized");
    const payout = await this.quoteExit(shares);
    if (payout < minOut) throw new Error("SlippageExceeded");
    this.cash -= payout;
    this.inventory += shares;
    return { outcome: this.outcome(), exit: { seller: this.sellers[holder], shares, nav: this.price, payout } };
  }

  async presignExit(holder: HolderName, shares: bigint, minOut: bigint): Promise<PresignedExit> {
    return { holder, shares, minOut };
  }

  async freeze(holder: HolderName): Promise<TxOutcome> {
    this.frozen.add(holder);
    return this.outcome();
  }

  async submitPresigned(exit: PresignedExit): Promise<{ outcome: TxOutcome; error: DecodedContractError | undefined }> {
    if (this.frozen.has(exit.holder) && this.options.ignoreFreeze !== true) {
      return { outcome: this.outcome("FAILED"), error: { code: this.options.refusalCode ?? 4, source: "tx-diagnostics" } };
    }
    this.frozen.delete(exit.holder);
    return { outcome: (await this.exit(exit.holder, exit.shares, exit.minOut)).outcome, error: undefined };
  }

  async publishNav(price: bigint): Promise<TxOutcome> {
    this.price = price;
    this.timestamp += 86_400n;
    return this.outcome();
  }

  async redeemInventory(shares: bigint): Promise<{ outcome: TxOutcome; id: bigint }> {
    const amountDue = this.value(shares, true);
    const id = this.nextId;
    this.nextId += 1n;
    this.redemptions.set(id, { shares, nav: this.price, amountDue, requestedAt: this.timestamp, dueBy: this.timestamp + 604_800n, overdue: false });
    this.inventory -= shares;
    this.receivables += amountDue;
    return { outcome: this.outcome(), id };
  }

  async redemption(id: bigint): Promise<Redemption | undefined> {
    return this.redemptions.get(id);
  }

  async settle(id: bigint): Promise<TxOutcome> {
    const redemption = this.redemptions.get(id);
    if (redemption === undefined) throw new Error("UnknownRedemption");
    this.cash += redemption.amountDue;
    this.receivables -= redemption.amountDue;
    this.redemptions.delete(id);
    return this.outcome();
  }

  async lpBalance(): Promise<bigint> {
    return this.lpShares;
  }

  async withdraw(shares: bigint, minOut: bigint): Promise<{ outcome: TxOutcome; amount: bigint }> {
    const amount = (shares * (this.assets(false) + 1n)) / (this.lpSupply + 1n);
    if (amount < minOut) throw new Error("SlippageExceeded");
    this.cash -= amount;
    this.lpSupply -= shares;
    this.lpShares -= shares;
    return { outcome: this.outcome(), amount };
  }

  async state(): Promise<DeskState> {
    return {
      cash: this.cash,
      inventory: this.inventory,
      receivables: this.receivables,
      overdue: 0n,
      lpSupply: this.lpSupply,
      nextRedemptionId: this.nextId,
    };
  }

  async totalAssets(): Promise<bigint> {
    return this.assets(false);
  }

  async nav(): Promise<PriceData> {
    return { price: this.price, timestamp: this.timestamp };
  }

  async deskAuthorized(): Promise<boolean> {
    return true;
  }
}
