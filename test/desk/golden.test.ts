import { StrKey, xdr } from "@stellar/stellar-sdk";
import { describe, expect, it } from "vitest";
import { decodeDeskConfig, decodeDeskState, decodePriceData, exitEventsOf, stellarAssetVal } from "../../src/desk/client.js";
import { DEMO_PARAMS, encodeDeskParams } from "../../src/desk/params.js";
import { optionOf } from "../../src/chain/values.js";

/** XDR printed by soroban-sdk 30.0.0 for the contract's own types (generated contract addresses end in 1..8). */
const GOLDEN = {
  params:
    "AAAAEQAAAAEAAAAEAAAADwAAAAdmZWVfYnBzAAAAAAMAAAAKAAAADwAAAAttYXhfbmF2X2FnZQAAAAAFAAAAAAAFRgAAAAAPAAAAEm1heF9uYXZfY2hhbmdlX2JwcwAAAAAAAwAAAGQAAAAPAAAAEG1heF9zZXR0bGVfZGVsYXkAAAAFAAAAAAAJOoA=",
  state:
    "AAAAEQAAAAEAAAAGAAAADwAAAARjYXNoAAAACgAAAAAAAAAAAAAAIvKY+sAAAAAPAAAACWludmVudG9yeQAAAAAAAAoAAAAAAAAAAAAAABvwjrAAAAAADwAAAAlscF9zdXBwbHkAAAAAAAAKAAAAAAAAAAAAAAA6NSlEAAAAAA8AAAASbmV4dF9yZWRlbXB0aW9uX2lkAAAAAAAFAAAAAAAAAAEAAAAPAAAAB292ZXJkdWUAAAAACgAAAAAAAAAAAAAAAAAAAAAAAAAPAAAAC3JlY2VpdmFibGVzAAAAAAoAAAAAAAAAAAAAAAAAAAAA",
  config:
    "AAAAEQAAAAEAAAAHAAAADwAAAAVhZG1pbgAAAAAAABIAAAABAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAEAAAAPAAAABmRvbGxhcgAAAAAAEgAAAAEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAwAAAA8AAAAEZnVuZAAAABIAAAABAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAIAAAAPAAAADG5hdl9kZWNpbWFscwAAAAMAAAAHAAAADwAAAAhuYXZfZmVlZAAAABIAAAABAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAQAAAAPAAAABnBhcmFtcwAAAAAAEQAAAAEAAAAEAAAADwAAAAdmZWVfYnBzAAAAAAMAAAAKAAAADwAAAAttYXhfbmF2X2FnZQAAAAAFAAAAAAAFRgAAAAAPAAAAEm1heF9uYXZfY2hhbmdlX2JwcwAAAAAAAwAAAGQAAAAPAAAAEG1heF9zZXR0bGVfZGVsYXkAAAAFAAAAAAAJOoAAAAAPAAAAEHJlZGVtcHRpb25fYWdlbnQAAAASAAAAAQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAF",
  asset: "AAAAEAAAAAEAAAACAAAADwAAAAdTdGVsbGFyAAAAABIAAAABAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAY=",
  somePrice: "AAAAEQAAAAEAAAACAAAADwAAAAVwcmljZQAAAAAAAAoAAAAAAAAAAAAAAAAAmJ5QAAAADwAAAAl0aW1lc3RhbXAAAAAAAAAFAAAAAGVT8QA=",
  nonePrice: "AAAAAQ==",
  exitEvent:
    "AAAAAAAAAAEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABwAAAAEAAAAAAAAAAgAAAA8AAAAEZXhpdAAAABIAAAABAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAgAAAARAAAAAQAAAAMAAAAPAAAAA25hdgAAAAAKAAAAAAAAAAAAAAAAAJiWgAAAAA8AAAAGcGF5b3V0AAAAAAAKAAAAAAAAAAAAAAAXQoEHAAAAAA8AAAAGc2hhcmVzAAAAAAAKAAAAAAAAAAAAAAAXSHboAA==",
};

/** The generated test address whose last byte is `n`. */
const generated = (n: number): string => {
  const bytes = new Uint8Array(32);
  bytes[31] = n;
  return StrKey.encodeContract(bytes);
};
const scVal = (base64: string): xdr.ScVal => xdr.ScVal.fromXdr(base64, "base64");

describe("golden XDR from soroban-sdk 30.0.0", () => {
  it("DeskParams encodes byte for byte", () => {
    expect(encodeDeskParams(DEMO_PARAMS).toXdr("base64")).toBe(GOLDEN.params);
  });

  it("Asset::Stellar encodes byte for byte", () => {
    expect(stellarAssetVal(generated(6)).toXdr("base64")).toBe(GOLDEN.asset);
  });

  it("DeskState and DeskConfig decode", () => {
    expect(decodeDeskState(scVal(GOLDEN.state))).toEqual({
      cash: 150_099_000_000n,
      inventory: 120_000_000_000n,
      receivables: 0n,
      overdue: 0n,
      lpSupply: 250_000_000_000n,
      nextRedemptionId: 1n,
    });
    expect(decodeDeskConfig(scVal(GOLDEN.config))).toEqual({
      admin: generated(1),
      fund: generated(2),
      dollar: generated(3),
      navFeed: generated(4),
      redemptionAgent: generated(5),
      params: DEMO_PARAMS,
      navDecimals: 7,
    });
  });

  it("Option<PriceData> decodes both arms", () => {
    const some = optionOf(scVal(GOLDEN.somePrice));
    expect(some === undefined ? undefined : decodePriceData(some)).toEqual({ price: 10_002_000n, timestamp: 1_700_000_000n });
    expect(optionOf(scVal(GOLDEN.nonePrice))).toBeUndefined();
  });

  it("the Exit event decodes", () => {
    const event = xdr.ContractEvent.fromXdr(GOLDEN.exitEvent, "base64");
    expect(exitEventsOf([event], generated(7))).toEqual([
      { seller: generated(8), shares: 100_000_000_000n, nav: 10_000_000n, payout: 99_900_000_000n },
    ]);
  });
});
