import { Asset, StrKey, xdr } from "@stellar/stellar-sdk";
import { addressVal, symbolVal, u32Val } from "../../src/chain/values.js";
import { DEMO_PARAMS, encodeDeskParams } from "../../src/desk/params.js";
import { DOLLAR_CODE, FUND_CODE, type Roles } from "../../src/demo/stack.js";
import type { FakeRpc } from "./fake-rpc.js";

/** The feed and desk contract IDs the scripted deployment returns. */
export const FAKE_FEED = StrKey.encodeContract(new Uint8Array(32).fill(4));
export const FAKE_DESK = StrKey.encodeContract(new Uint8Array(32).fill(5));
/** Two tiny stand-ins for the release wasm; a test computes their sums with `wasmHashHex`. */
export const FAKE_WASM = { desk: new Uint8Array([0, 97, 115, 109, 1]), navFeed: new Uint8Array([0, 97, 115, 109, 2]) };

const struct = (fields: Array<[string, xdr.ScVal]>): xdr.ScVal =>
  xdr.ScVal.scvMap(fields.map(([key, val]) => new xdr.ScMapEntry({ key: symbolVal(key), val })));

/**
 * Queues the fake's answers so `runDemo`'s real setup and deploy steps succeed for `roles`: ten
 * simulations (two SAC deployments, two wasm uploads, the feed, `set_nav`, the desk, the `params()`
 * and `config()` read-backs, `set_authorized`) and eleven transaction results (five setup
 * transactions, then the six deploy transactions, two of which return the new contract's address).
 */
export function scriptDemoNetwork(fake: FakeRpc, roles: Roles, passphrase: string): void {
  const fundSac = new Asset(FUND_CODE, roles.issuer.publicKey()).contractId(passphrase);
  const dollarSac = new Asset(DOLLAR_CODE, roles.dollarIssuer.publicKey()).contractId(passphrase);
  const config = struct([
    ["admin", addressVal(roles.operator.publicKey())],
    ["dollar", addressVal(dollarSac)],
    ["fund", addressVal(fundSac)],
    ["nav_decimals", u32Val(7)],
    ["nav_feed", addressVal(FAKE_FEED)],
    ["params", encodeDeskParams(DEMO_PARAMS)],
    ["redemption_agent", addressVal(roles.issuer.publicKey())],
  ]);
  const none = { retval: xdr.ScVal.scvVoid() };
  fake.simulations.push(
    none,
    none,
    none,
    none,
    { retval: addressVal(FAKE_FEED) },
    none,
    { retval: addressVal(FAKE_DESK) },
    { retval: encodeDeskParams(DEMO_PARAMS) },
    { retval: config },
    none,
  );
  fake.results.push({}, {}, {}, {}, {}, {}, {}, { returnValue: addressVal(FAKE_FEED) }, {}, { returnValue: addressVal(FAKE_DESK) }, {});
}
