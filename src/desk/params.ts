import { xdr } from "@stellar/stellar-sdk";
import { bigintOf, field, numberOf, structOf, u32Val, u64Val } from "../chain/values.js";

/** The desk's immutable parameters, mirroring the contract's `DeskParams`. */
export interface DeskParams {
  feeBps: number;
  /** Seconds. */
  maxNavAge: bigint;
  maxNavChangeBps: number;
  /** Seconds. */
  maxSettleDelay: bigint;
}

/** The demo desk: 10 bps fee, a 4-day NAV age so a Friday NAV survives a weekend, 100 bps move bound, 7-day settlement. */
export const DEMO_PARAMS: DeskParams = { feeBps: 10, maxNavAge: 345_600n, maxNavChangeBps: 100, maxSettleDelay: 604_800n };

/**
 * `DeskParams` as the `scvMap` a `#[contracttype]` struct needs: `scvSymbol` keys in ascending byte
 * order with exactly typed values. Built by hand because `nativeToScVal` on a plain object emits
 * `scvString` keys.
 */
export function encodeDeskParams(params: DeskParams): xdr.ScVal {
  const entry = (key: string, val: xdr.ScVal) => new xdr.ScMapEntry({ key: xdr.ScVal.scvSymbol(key), val });
  return xdr.ScVal.scvMap([
    entry("fee_bps", u32Val(params.feeBps)),
    entry("max_nav_age", u64Val(params.maxNavAge)),
    entry("max_nav_change_bps", u32Val(params.maxNavChangeBps)),
    entry("max_settle_delay", u64Val(params.maxSettleDelay)),
  ]);
}

/** Reads `DeskParams` back from the contract's `params()` value. */
export function decodeDeskParams(value: xdr.ScVal): DeskParams {
  const fields = structOf(value);
  return {
    feeBps: numberOf(field(fields, "fee_bps")),
    maxNavAge: bigintOf(field(fields, "max_nav_age")),
    maxNavChangeBps: numberOf(field(fields, "max_nav_change_bps")),
    maxSettleDelay: bigintOf(field(fields, "max_settle_delay")),
  };
}

export function sameParams(a: DeskParams, b: DeskParams): boolean {
  return (
    a.feeBps === b.feeBps &&
    a.maxNavAge === b.maxNavAge &&
    a.maxNavChangeBps === b.maxNavChangeBps &&
    a.maxSettleDelay === b.maxSettleDelay
  );
}

/** The JSON form used in evidence files. */
export function paramsJson(params: DeskParams): { feeBps: number; maxNavAge: number; maxNavChangeBps: number; maxSettleDelay: number } {
  return {
    feeBps: params.feeBps,
    maxNavAge: Number(params.maxNavAge),
    maxNavChangeBps: params.maxNavChangeBps,
    maxSettleDelay: Number(params.maxSettleDelay),
  };
}
