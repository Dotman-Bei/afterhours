import {
  type Asset,
  AuthClawbackEnabledFlag,
  AuthRequiredFlag,
  AuthRevocableFlag,
  Operation,
  type xdr,
} from "@stellar/stellar-sdk";
import { formatAmount } from "./format.js";

/** AUTH_REQUIRED | AUTH_REVOCABLE | AUTH_CLAWBACK_ENABLED, as the issuer account's flags read back. */
export const ISSUER_FLAGS = 11;

/**
 * The issuer's three `setOptions` operations, one flag each: AUTH_REQUIRED, AUTH_REVOCABLE,
 * AUTH_CLAWBACK_ENABLED. They must land before any trustline to the asset exists, because clawback is
 * fixed on a trustline when it is created.
 */
export function issuerFlagOps(issuer: string): xdr.Operation[] {
  return [
    Operation.setOptions({ source: issuer, setFlags: AuthRequiredFlag }),
    Operation.setOptions({ source: issuer, setFlags: AuthRevocableFlag }),
    Operation.setOptions({ source: issuer, setFlags: AuthClawbackEnabledFlag }),
  ];
}

/** `holder` adds a trustline to `asset`. */
export function trustOp(holder: string, asset: Asset): xdr.Operation {
  return Operation.changeTrust({ source: holder, asset });
}

/** The issuer authorizes (`true`) or freezes (`false`) `trustor`'s trustline to `asset`. */
export function authorizeOp(issuer: string, trustor: string, asset: Asset, authorized: boolean): xdr.Operation {
  return Operation.setTrustLineFlags({
    source: issuer,
    trustor,
    asset,
    flags: authorized ? { authorized: true } : { authorized: false, authorizedToMaintainLiabilities: false },
  });
}

/** `from` pays `amount` base units of `asset` to `to`. */
export function paymentOp(from: string, to: string, asset: Asset, amount: bigint): xdr.Operation {
  return Operation.payment({ source: from, destination: to, asset, amount: formatAmount(amount) });
}
