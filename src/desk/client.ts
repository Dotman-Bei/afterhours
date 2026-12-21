import { xdr } from "@stellar/stellar-sdk";
import { eventContractId } from "../chain/contract-errors.js";
import { type ContractCall, type RpcLike, simulateRead } from "../chain/rpc.js";
import {
  addressOf,
  addressVal,
  bigintOf,
  boolOf,
  field,
  i128Val,
  numberOf,
  optionOf,
  structOf,
  symbolOf,
  u32Val,
  u64Val,
} from "../chain/values.js";
import { type DeskParams, decodeDeskParams, encodeDeskParams } from "./params.js";

export interface DeskConfig {
  admin: string;
  fund: string;
  dollar: string;
  navFeed: string;
  redemptionAgent: string;
  params: DeskParams;
  navDecimals: number;
}

export interface DeskState {
  cash: bigint;
  inventory: bigint;
  receivables: bigint;
  overdue: bigint;
  lpSupply: bigint;
  nextRedemptionId: bigint;
}

export interface Redemption {
  shares: bigint;
  nav: bigint;
  amountDue: bigint;
  requestedAt: bigint;
  dueBy: bigint;
  overdue: boolean;
}

export interface PriceData {
  price: bigint;
  /** Ledger timestamp, seconds. */
  timestamp: bigint;
}

/** One `exit` event: topics `["exit", seller]`, data `{ nav, payout, shares }`. */
export interface ExitEvent {
  seller: string;
  shares: bigint;
  nav: bigint;
  payout: bigint;
}

export function decodeDeskConfig(value: xdr.ScVal): DeskConfig {
  const fields = structOf(value);
  return {
    admin: addressOf(field(fields, "admin")),
    fund: addressOf(field(fields, "fund")),
    dollar: addressOf(field(fields, "dollar")),
    navFeed: addressOf(field(fields, "nav_feed")),
    redemptionAgent: addressOf(field(fields, "redemption_agent")),
    params: decodeDeskParams(field(fields, "params")),
    navDecimals: numberOf(field(fields, "nav_decimals")),
  };
}

export function decodeDeskState(value: xdr.ScVal): DeskState {
  const fields = structOf(value);
  return {
    cash: bigintOf(field(fields, "cash")),
    inventory: bigintOf(field(fields, "inventory")),
    receivables: bigintOf(field(fields, "receivables")),
    overdue: bigintOf(field(fields, "overdue")),
    lpSupply: bigintOf(field(fields, "lp_supply")),
    nextRedemptionId: bigintOf(field(fields, "next_redemption_id")),
  };
}

export function decodeRedemption(value: xdr.ScVal): Redemption {
  const fields = structOf(value);
  return {
    shares: bigintOf(field(fields, "shares")),
    nav: bigintOf(field(fields, "nav")),
    amountDue: bigintOf(field(fields, "amount_due")),
    requestedAt: bigintOf(field(fields, "requested_at")),
    dueBy: bigintOf(field(fields, "due_by")),
    overdue: boolOf(field(fields, "overdue")),
  };
}

export function decodePriceData(value: xdr.ScVal): PriceData {
  const fields = structOf(value);
  return { price: bigintOf(field(fields, "price")), timestamp: bigintOf(field(fields, "timestamp")) };
}

/** The SEP-40-shaped `Asset::Stellar(address)` enum value: `vec[symbol "Stellar", address]`. */
export function stellarAssetVal(contractId: string): xdr.ScVal {
  return xdr.ScVal.scvVec([xdr.ScVal.scvSymbol("Stellar"), addressVal(contractId)]);
}

/** Decodes an `exit` event from its topics and data; `undefined` for any other event. */
export function decodeExitEvent(topics: readonly xdr.ScVal[], data: xdr.ScVal): ExitEvent | undefined {
  const [name, seller] = topics;
  if (name === undefined || seller === undefined || name.type !== "scvSymbol" || symbolOf(name) !== "exit") return undefined;
  const fields = structOf(data);
  return {
    seller: addressOf(seller),
    shares: bigintOf(field(fields, "shares")),
    nav: bigintOf(field(fields, "nav")),
    payout: bigintOf(field(fields, "payout")),
  };
}

/** The `exit` events `deskId` emitted, in order. */
export function exitEventsOf(events: readonly xdr.ContractEvent[], deskId: string): ExitEvent[] {
  const exits: ExitEvent[] = [];
  for (const event of events) {
    if (eventContractId(event) !== deskId) continue;
    const decoded = decodeExitEvent(event.body.v0.topics, event.body.v0.data);
    if (decoded !== undefined) exits.push(decoded);
  }
  return exits;
}

export interface DeskConstructor {
  admin: string;
  fund: string;
  dollar: string;
  navFeed: string;
  redemptionAgent: string;
  params: DeskParams;
}

/** The desk constructor's arguments, in the contract's order. */
export function deskConstructorArgs(args: DeskConstructor): xdr.ScVal[] {
  return [
    addressVal(args.admin),
    addressVal(args.fund),
    addressVal(args.dollar),
    addressVal(args.navFeed),
    addressVal(args.redemptionAgent),
    encodeDeskParams(args.params),
  ];
}

/** The nav-feed constructor's arguments: admin, fund SAC, decimals. */
export function navFeedConstructorArgs(admin: string, fundSac: string, decimals: number): xdr.ScVal[] {
  return [addressVal(admin), addressVal(fundSac), u32Val(decimals)];
}

/** Desk calls that change state. */
export const deskCalls = {
  deposit: (desk: string, lp: string, amount: bigint, minShares: bigint): ContractCall => ({
    contractId: desk,
    method: "deposit",
    args: [addressVal(lp), i128Val(amount), i128Val(minShares)],
  }),
  withdraw: (desk: string, lp: string, shares: bigint, minOut: bigint): ContractCall => ({
    contractId: desk,
    method: "withdraw",
    args: [addressVal(lp), i128Val(shares), i128Val(minOut)],
  }),
  exit: (desk: string, seller: string, shares: bigint, minOut: bigint): ContractCall => ({
    contractId: desk,
    method: "exit",
    args: [addressVal(seller), i128Val(shares), i128Val(minOut)],
  }),
  redeemInventory: (desk: string, shares: bigint): ContractCall => ({
    contractId: desk,
    method: "redeem_inventory",
    args: [i128Val(shares)],
  }),
  settle: (desk: string, id: bigint): ContractCall => ({ contractId: desk, method: "settle", args: [u64Val(id)] }),
  markOverdue: (desk: string, id: bigint): ContractCall => ({ contractId: desk, method: "mark_overdue", args: [u64Val(id)] }),
  acceptNav: (desk: string): ContractCall => ({ contractId: desk, method: "accept_nav", args: [] }),
};

/** Nav-feed and Stellar Asset Contract calls that change state. */
export const feedCalls = {
  setNav: (feed: string, price: bigint): ContractCall => ({ contractId: feed, method: "set_nav", args: [i128Val(price)] }),
};

export const sacCalls = {
  setAuthorized: (sac: string, id: string, authorized: boolean): ContractCall => ({
    contractId: sac,
    method: "set_authorized",
    args: [addressVal(id), xdr.ScVal.scvBool(authorized)],
  }),
};

type Reader = Pick<RpcLike, "simulateTransaction">;

/** Read-only views of one desk, by simulation. */
export class DeskReader {
  constructor(
    private readonly server: Reader,
    private readonly networkPassphrase: string,
    readonly contractId: string,
  ) {}

  private read(method: string, args: xdr.ScVal[] = []): Promise<xdr.ScVal> {
    return simulateRead(this.server, this.networkPassphrase, { contractId: this.contractId, method, args });
  }

  async config(): Promise<DeskConfig> {
    return decodeDeskConfig(await this.read("config"));
  }

  async params(): Promise<DeskParams> {
    return decodeDeskParams(await this.read("params"));
  }

  async state(): Promise<DeskState> {
    return decodeDeskState(await this.read("state"));
  }

  async lpBalance(lp: string): Promise<bigint> {
    return bigintOf(await this.read("lp_balance", [addressVal(lp)]));
  }

  async redemption(id: bigint): Promise<Redemption | undefined> {
    const value = optionOf(await this.read("redemption", [u64Val(id)]));
    return value === undefined ? undefined : decodeRedemption(value);
  }

  async navAnchor(): Promise<PriceData | undefined> {
    const value = optionOf(await this.read("nav_anchor"));
    return value === undefined ? undefined : decodePriceData(value);
  }

  async quoteExit(shares: bigint): Promise<bigint> {
    return bigintOf(await this.read("quote_exit", [i128Val(shares)]));
  }

  async totalAssets(): Promise<bigint> {
    return bigintOf(await this.read("total_assets"));
  }
}

/** The feed's last price for the fund, or `undefined` before the first `set_nav`. */
export async function feedLastPrice(
  server: Reader,
  networkPassphrase: string,
  feed: string,
  fundSac: string,
): Promise<PriceData | undefined> {
  const value = optionOf(await simulateRead(server, networkPassphrase, { contractId: feed, method: "lastprice", args: [stellarAssetVal(fundSac)] }));
  return value === undefined ? undefined : decodePriceData(value);
}

export async function sacBalance(server: Reader, networkPassphrase: string, sac: string, id: string): Promise<bigint> {
  return bigintOf(await simulateRead(server, networkPassphrase, { contractId: sac, method: "balance", args: [addressVal(id)] }));
}

export async function sacAuthorized(server: Reader, networkPassphrase: string, sac: string, id: string): Promise<boolean> {
  return boolOf(await simulateRead(server, networkPassphrase, { contractId: sac, method: "authorized", args: [addressVal(id)] }));
}
