import { xdr } from "@stellar/stellar-sdk";
import { describe, expect, it } from "vitest";
import { DEMO_PARAMS, decodeDeskParams, encodeDeskParams, paramsJson, sameParams } from "../../src/desk/params.js";

describe("encodeDeskParams", () => {
  const encoded = encodeDeskParams(DEMO_PARAMS);
  const entries = encoded.type === "scvMap" ? (encoded.map ?? []) : [];

  it("builds an scvMap with symbol keys in ascending byte order", () => {
    expect(encoded.type).toBe("scvMap");
    const keys = entries.map((entry) => (entry.key.type === "scvSymbol" ? entry.key.sym.toString() : `not a symbol: ${entry.key.type}`));
    expect(keys).toEqual(["fee_bps", "max_nav_age", "max_nav_change_bps", "max_settle_delay"]);
    const bytes = keys.map((key) => Buffer.from(key));
    for (let i = 1; i < bytes.length; i += 1) expect(Buffer.compare(bytes[i - 1]!, bytes[i]!)).toBe(-1);
  });

  it("types each value exactly as the contract struct does", () => {
    expect(entries.map((entry) => entry.val.type)).toEqual(["scvU32", "scvU64", "scvU32", "scvU64"]);
  });

  it("round-trips through XDR and the decoder", () => {
    const wire = xdr.ScVal.fromXdr(encoded.toXdr("base64"), "base64");
    expect(decodeDeskParams(wire)).toEqual(DEMO_PARAMS);
    expect(sameParams(decodeDeskParams(wire), DEMO_PARAMS)).toBe(true);
    expect(sameParams(DEMO_PARAMS, { ...DEMO_PARAMS, feeBps: 11 })).toBe(false);
  });

  it("serializes to the evidence JSON form", () => {
    expect(paramsJson(DEMO_PARAMS)).toEqual({ feeBps: 10, maxNavAge: 345600, maxNavChangeBps: 100, maxSettleDelay: 604800 });
  });
});
