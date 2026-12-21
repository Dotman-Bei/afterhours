import { Account, Address, BASE_FEE, Contract, rpc, TransactionBuilder, type Transaction, xdr } from "@stellar/stellar-sdk";
import { addressOf, bigintOf, boolOf, field, numberOf, optionOf, stellarAssetVal, structOf } from "./scval";
import type { DeskBooks, Nav, Params, Snapshot } from "./types";

/** The RPC methods the exit window calls; `rpc.Server` satisfies it and tests pass a fake. */
export interface LiveRpc {
  getLatestLedger(): Promise<{ sequence: number }>;
  getHealth(): Promise<{ oldestLedger: number; latestLedger: number }>;
  simulateTransaction(tx: Transaction): Promise<rpc.Api.SimulateTransactionResponse>;
  getLedgerEntries(...keys: xdr.LedgerKey[]): Promise<{ entries: unknown[] }>;
  getEvents(request: rpc.Api.GetEventsRequest): Promise<rpc.Api.GetEventsResponse>;
}

/** An unfunded account: simulations need a source but never a real one. */
const NULL_ACCOUNT = "GAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAWHF";

export class RpcTimeout extends Error {
  constructor(what: string, ms: number) {
    super(`${what} timed out after ${ms} ms`);
    this.name = "RpcTimeout";
  }
}

/** Rejects with `RpcTimeout` when `promise` takes longer than `ms`. */
export function withTimeout<T>(promise: Promise<T>, ms: number, what: string): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    const timer = setTimeout(() => reject(new RpcTimeout(what, ms)), ms);
    promise.then(
      (value) => {
        clearTimeout(timer);
        resolve(value);
      },
      (error: unknown) => {
        clearTimeout(timer);
        reject(error);
      },
    );
  });
}

/** Simulates a read-only contract call and returns its value. */
export async function readContract(server: Pick<LiveRpc, "simulateTransaction">, passphrase: string, contractId: string, method: string, args: xdr.ScVal[] = []): Promise<xdr.ScVal> {
  const tx = new TransactionBuilder(new Account(NULL_ACCOUNT, "0"), { fee: BASE_FEE, networkPassphrase: passphrase })
    .addOperation(new Contract(contractId).call(method, ...args))
    .setTimeout(60)
    .build();
  const simulation = await server.simulateTransaction(tx);
  if (rpc.Api.isSimulationError(simulation)) throw new Error(`${method} on ${contractId} failed: ${simulation.error}`);
  if (simulation.result === undefined) throw new Error(`${method} on ${contractId} returned nothing`);
  return simulation.result.retval;
}

/** Whether the contract's instance entry exists (false after a testnet reset). */
export async function contractExists(server: Pick<LiveRpc, "getLedgerEntries">, contractId: string): Promise<boolean> {
  const key = xdr.LedgerKey.contractData(
    new xdr.LedgerKeyContractData({
      contract: new Address(contractId).toScAddress(),
      key: xdr.ScVal.scvLedgerKeyContractInstance(),
      durability: xdr.ContractDataDurability.persistent,
    }),
  );
  return (await server.getLedgerEntries(key)).entries.length > 0;
}

export interface LiveDesk {
  params: Params;
  books: DeskBooks;
  nav: Nav | undefined;
  deskAuthorized: boolean;
}

function decodeParams(value: xdr.ScVal): Params {
  const fields = structOf(value);
  return {
    feeBps: numberOf(field(fields, "fee_bps")),
    maxNavAge: numberOf(field(fields, "max_nav_age")),
    maxNavChangeBps: numberOf(field(fields, "max_nav_change_bps")),
    maxSettleDelay: numberOf(field(fields, "max_settle_delay")),
  };
}

function decodeBooks(value: xdr.ScVal): DeskBooks {
  const fields = structOf(value);
  return {
    cash: bigintOf(field(fields, "cash")),
    inventory: bigintOf(field(fields, "inventory")),
    receivables: bigintOf(field(fields, "receivables")),
    overdue: bigintOf(field(fields, "overdue")),
    lpSupply: bigintOf(field(fields, "lp_supply")),
  };
}

/** Reads the desk's config, books, the feed's NAV and the issuer's authorization of the desk. */
export async function readLiveDesk(server: LiveRpc, snapshot: Snapshot): Promise<LiveDesk> {
  const pass = snapshot.networkPassphrase;
  const { desk, fundSac } = snapshot.contracts;
  const config = structOf(await readContract(server, pass, desk, "config"));
  const feed = addressOf(field(config, "nav_feed"));
  const [state, price, authorized] = await Promise.all([
    readContract(server, pass, desk, "state"),
    readContract(server, pass, feed, "lastprice", [stellarAssetVal(fundSac)]),
    readContract(server, pass, fundSac, "authorized", [new Address(desk).toScVal()]),
  ]);
  const priceData = optionOf(price);
  const priceFields = priceData === undefined ? undefined : structOf(priceData);
  return {
    params: decodeParams(field(config, "params")),
    books: decodeBooks(state),
    nav: priceFields === undefined ? undefined : { price: bigintOf(field(priceFields, "price")), timestamp: numberOf(field(priceFields, "timestamp")) },
    deskAuthorized: boolOf(authorized),
  };
}
