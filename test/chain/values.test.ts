import { Keypair, nativeToScVal, StrKey, xdr } from "@stellar/stellar-sdk";
import { describe, expect, it } from "vitest";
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
  symbolVal,
  u32Val,
  u64Val,
} from "../../src/chain/values.js";

describe("ScVal builders and readers", () => {
  it("round-trips i128 values including negatives and values above 2^64", () => {
    for (const n of [0n, 1n, 99_900_000_000n, -25n, (1n << 70n) + 3n, -(1n << 100n)]) {
      const val = i128Val(n);
      expect(val.type).toBe("scvI128");
      expect(bigintOf(val)).toBe(n);
    }
  });

  it("reads u32 and u64", () => {
    expect(numberOf(u32Val(7))).toBe(7);
    expect(bigintOf(u32Val(7))).toBe(7n);
    expect(bigintOf(u64Val(345_600))).toBe(345_600n);
    expect(u64Val(1n).type).toBe("scvU64");
  });

  it("round-trips account and contract addresses", () => {
    const g = Keypair.random().publicKey();
    const c = StrKey.encodeContract(new Uint8Array(32).fill(1));
    expect(addressOf(addressVal(g))).toBe(g);
    expect(addressOf(addressVal(c))).toBe(c);
  });

  it("reads bools, symbols and options", () => {
    expect(boolOf(xdr.ScVal.scvBool(true))).toBe(true);
    expect(symbolOf(symbolVal("exit"))).toBe("exit");
    expect(optionOf(xdr.ScVal.scvVoid())).toBeUndefined();
    expect(optionOf(u32Val(1))?.type).toBe("scvU32");
  });

  it("reads a contracttype struct map", () => {
    const struct = xdr.ScVal.scvMap([
      new xdr.ScMapEntry({ key: symbolVal("price"), val: i128Val(10_002_000n) }),
      new xdr.ScMapEntry({ key: symbolVal("timestamp"), val: u64Val(1_766_000_000n) }),
    ]);
    const fields = structOf(struct);
    expect(bigintOf(field(fields, "price"))).toBe(10_002_000n);
    expect(bigintOf(field(fields, "timestamp"))).toBe(1_766_000_000n);
    expect(() => field(fields, "missing")).toThrow("no field missing");
  });

  it("rejects the wrong types", () => {
    expect(() => bigintOf(xdr.ScVal.scvBool(true))).toThrow("integer");
    expect(() => boolOf(u32Val(1))).toThrow("bool");
    expect(() => structOf(nativeToScVal([1, 2]))).toThrow("struct map");
  });
});
