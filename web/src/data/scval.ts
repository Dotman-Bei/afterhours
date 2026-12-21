import { Address, xdr } from "@stellar/stellar-sdk";

/** Typed readers for the few `ScVal` shapes the exit window decodes. */

export function bigintOf(value: xdr.ScVal): bigint {
  switch (value.type) {
    case "scvU32":
      return BigInt(value.u32);
    case "scvU64":
      return value.u64;
    case "scvI128":
      return (value.i128.hi << 64n) + value.i128.lo;
    default:
      throw new TypeError(`expected an integer ScVal, got ${value.type}`);
  }
}

export function numberOf(value: xdr.ScVal): number {
  return Number(bigintOf(value));
}

export function boolOf(value: xdr.ScVal): boolean {
  if (value.type !== "scvBool") throw new TypeError(`expected a bool ScVal, got ${value.type}`);
  return value.b;
}

export function addressOf(value: xdr.ScVal): string {
  if (value.type !== "scvAddress") throw new TypeError(`expected an address ScVal, got ${value.type}`);
  return Address.fromScVal(value).toString();
}

export function symbolOf(value: xdr.ScVal): string {
  if (value.type !== "scvSymbol") throw new TypeError(`expected a symbol ScVal, got ${value.type}`);
  return value.sym.toString();
}

/** A `#[contracttype]` struct as a field lookup; `field` throws when a field is missing. */
export function structOf(value: xdr.ScVal): Map<string, xdr.ScVal> {
  if (value.type !== "scvMap" || value.map === null) throw new TypeError(`expected a struct map ScVal, got ${value.type}`);
  return new Map(value.map.map((entry) => [symbolOf(entry.key), entry.val]));
}

export function field(fields: Map<string, xdr.ScVal>, name: string): xdr.ScVal {
  const value = fields.get(name);
  if (value === undefined) throw new TypeError(`struct has no field ${name}`);
  return value;
}

export function optionOf(value: xdr.ScVal): xdr.ScVal | undefined {
  return value.type === "scvVoid" ? undefined : value;
}

/** The SEP-40-shaped `Asset::Stellar(address)` argument. */
export function stellarAssetVal(contractId: string): xdr.ScVal {
  return xdr.ScVal.scvVec([xdr.ScVal.scvSymbol("Stellar"), new Address(contractId).toScVal()]);
}
