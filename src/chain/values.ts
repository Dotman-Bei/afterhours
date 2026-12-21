import { Address, nativeToScVal, xdr } from "@stellar/stellar-sdk";

/** Typed `ScVal` builders and readers, so callers never handle `scValToNative`'s untyped output. */

export function i128Val(value: bigint): xdr.ScVal {
  return nativeToScVal(value, { type: "i128" });
}

export function u32Val(value: number): xdr.ScVal {
  return xdr.ScVal.scvU32(value);
}

export function u64Val(value: bigint | number): xdr.ScVal {
  return xdr.ScVal.scvU64(BigInt(value));
}

export function addressVal(id: string): xdr.ScVal {
  return new Address(id).toScVal();
}

export function symbolVal(name: string): xdr.ScVal {
  return xdr.ScVal.scvSymbol(name);
}

/** An integer `ScVal` (u32, i32, u64, i64, u128, i128) as a bigint. */
export function bigintOf(value: xdr.ScVal): bigint {
  switch (value.type) {
    case "scvU32":
      return BigInt(value.u32);
    case "scvI32":
      return BigInt(value.i32);
    case "scvU64":
      return value.u64;
    case "scvI64":
      return value.i64;
    case "scvU128":
      return (value.u128.hi << 64n) + value.u128.lo;
    case "scvI128":
      return (value.i128.hi << 64n) + value.i128.lo;
    default:
      throw new TypeError(`expected an integer ScVal, got ${value.type}`);
  }
}

/** A u32 or i32 `ScVal` as a number. */
export function numberOf(value: xdr.ScVal): number {
  if (value.type === "scvU32") return value.u32;
  if (value.type === "scvI32") return value.i32;
  throw new TypeError(`expected a 32-bit integer ScVal, got ${value.type}`);
}

export function boolOf(value: xdr.ScVal): boolean {
  if (value.type !== "scvBool") throw new TypeError(`expected a bool ScVal, got ${value.type}`);
  return value.b;
}

/** An address `ScVal` as a G- or C-strkey. */
export function addressOf(value: xdr.ScVal): string {
  if (value.type !== "scvAddress") throw new TypeError(`expected an address ScVal, got ${value.type}`);
  return Address.fromScVal(value).toString();
}

export function symbolOf(value: xdr.ScVal): string {
  if (value.type !== "scvSymbol") throw new TypeError(`expected a symbol ScVal, got ${value.type}`);
  return value.sym.toString();
}

/** A `#[contracttype]` struct (a map with symbol keys) as a field-name lookup. */
export function structOf(value: xdr.ScVal): Map<string, xdr.ScVal> {
  if (value.type !== "scvMap" || value.map === null) throw new TypeError(`expected a struct map ScVal, got ${value.type}`);
  const fields = new Map<string, xdr.ScVal>();
  for (const entry of value.map) fields.set(symbolOf(entry.key), entry.val);
  return fields;
}

/** One field of a struct map; throws when it is missing. */
export function field(fields: Map<string, xdr.ScVal>, name: string): xdr.ScVal {
  const value = fields.get(name);
  if (value === undefined) throw new TypeError(`struct has no field ${name}`);
  return value;
}

/** `Option<T>`: `scvVoid` is `undefined`, anything else is the value. */
export function optionOf(value: xdr.ScVal): xdr.ScVal | undefined {
  return value.type === "scvVoid" ? undefined : value;
}
