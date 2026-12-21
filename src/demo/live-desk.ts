import { Contract, type Keypair } from "@stellar/stellar-sdk";
import { authorizeOp } from "../chain/classic.js";
import type { DecodedContractError } from "../chain/contract-errors.js";
import {
  AUTH_VALID_LEDGERS,
  type ContractCall,
  explainFailure,
  invoke,
  PRESIGN_TIMEOUT_SECONDS,
  prepareSigned,
  send,
  submitOps,
  type TxOutcome,
} from "../chain/rpc.js";
import { bigintOf } from "../chain/values.js";
import {
  type DeskReader,
  type DeskState,
  deskCalls,
  type ExitEvent,
  exitEventsOf,
  feedCalls,
  feedLastPrice,
  type PriceData,
  type Redemption,
  sacAuthorized,
} from "../desk/client.js";
import type { DemoContext } from "./context.js";
import type { MockAssets, Roles, Stack } from "./stack.js";
import type { HolderName, PresignedExit, StoryDesk } from "./story.js";

function returned(outcome: TxOutcome, what: string): bigint {
  if (outcome.returnValue === undefined) throw new Error(`${what} ${outcome.hash} returned no value`);
  return bigintOf(outcome.returnValue);
}

/** The story's desk on testnet: every write is a signed transaction, every read a simulation. */
export class LiveDesk implements StoryDesk {
  constructor(
    private readonly ctx: DemoContext,
    private readonly roles: Roles,
    private readonly assets: MockAssets,
    private readonly stack: Stack,
    private readonly reader: DeskReader,
  ) {}

  private get passphrase(): string {
    return this.ctx.config.networkPassphrase;
  }

  private write(signer: Keypair, call: ContractCall): Promise<TxOutcome> {
    return invoke(this.ctx.server, this.passphrase, signer, call);
  }

  async deposit(amount: bigint, minShares: bigint): Promise<{ outcome: TxOutcome; shares: bigint }> {
    const outcome = await this.write(this.roles.lp, deskCalls.deposit(this.stack.deskId, this.roles.lp.publicKey(), amount, minShares));
    return { outcome, shares: returned(outcome, "deposit") };
  }

  quoteExit(shares: bigint): Promise<bigint> {
    return this.reader.quoteExit(shares);
  }

  async exit(holder: HolderName, shares: bigint, minOut: bigint): Promise<{ outcome: TxOutcome; exit: ExitEvent }> {
    const seller = this.roles[holder];
    const outcome = await this.write(seller, deskCalls.exit(this.stack.deskId, seller.publicKey(), shares, minOut));
    const exit = exitEventsOf(outcome.events, this.stack.deskId)[0];
    if (exit === undefined) throw new Error(`exit ${outcome.hash} emitted no exit event`);
    return { outcome, exit };
  }

  /** Signs the exit now: 600 s timebounds; the seller is the source, so its auth uses source-account credentials. */
  async presignExit(holder: HolderName, shares: bigint, minOut: bigint): Promise<PresignedExit> {
    const seller = this.roles[holder];
    const call = deskCalls.exit(this.stack.deskId, seller.publicKey(), shares, minOut);
    const tx = await prepareSigned(this.ctx.server, this.passphrase, seller, new Contract(call.contractId).call(call.method, ...call.args), "pre-signed exit", {
      timeoutSeconds: PRESIGN_TIMEOUT_SECONDS,
      authValidLedgers: AUTH_VALID_LEDGERS,
    });
    return { holder, shares, minOut, tx };
  }

  freeze(holder: HolderName): Promise<TxOutcome> {
    const issuer = this.roles.issuer.publicKey();
    return submitOps(this.ctx.server, this.passphrase, this.roles.issuer, [
      authorizeOp(issuer, this.roles[holder].publicKey(), this.assets.fund, false),
    ]);
  }

  async submitPresigned(exit: PresignedExit): Promise<{ outcome: TxOutcome; error: DecodedContractError | undefined }> {
    if (exit.tx === undefined) throw new Error("the pre-signed exit carries no transaction");
    const outcome = await send(this.ctx.server, exit.tx);
    if (outcome.status === "SUCCESS") return { outcome, error: undefined };
    const seller = this.roles[exit.holder].publicKey();
    const call = deskCalls.exit(this.stack.deskId, seller, exit.shares, exit.minOut);
    return { outcome, error: await explainFailure(this.ctx.server, this.passphrase, outcome, call, seller) };
  }

  publishNav(price: bigint): Promise<TxOutcome> {
    return this.write(this.roles.issuer, feedCalls.setNav(this.stack.feedId, price));
  }

  async redeemInventory(shares: bigint): Promise<{ outcome: TxOutcome; id: bigint }> {
    const outcome = await this.write(this.roles.operator, deskCalls.redeemInventory(this.stack.deskId, shares));
    return { outcome, id: returned(outcome, "redeem_inventory") };
  }

  redemption(id: bigint): Promise<Redemption | undefined> {
    return this.reader.redemption(id);
  }

  settle(id: bigint): Promise<TxOutcome> {
    return this.write(this.roles.issuer, deskCalls.settle(this.stack.deskId, id));
  }

  lpBalance(): Promise<bigint> {
    return this.reader.lpBalance(this.roles.lp.publicKey());
  }

  async withdraw(shares: bigint, minOut: bigint): Promise<{ outcome: TxOutcome; amount: bigint }> {
    const outcome = await this.write(this.roles.lp, deskCalls.withdraw(this.stack.deskId, this.roles.lp.publicKey(), shares, minOut));
    return { outcome, amount: returned(outcome, "withdraw") };
  }

  state(): Promise<DeskState> {
    return this.reader.state();
  }

  totalAssets(): Promise<bigint> {
    return this.reader.totalAssets();
  }

  async nav(): Promise<PriceData> {
    const price = await feedLastPrice(this.ctx.server, this.passphrase, this.stack.feedId, this.assets.fundSac);
    if (price === undefined) throw new Error("the feed has no price");
    return price;
  }

  deskAuthorized(): Promise<boolean> {
    return sacAuthorized(this.ctx.server, this.passphrase, this.assets.fundSac, this.stack.deskId);
  }
}
