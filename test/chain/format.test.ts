import { describe, expect, it } from "vitest";
import { DEFAULT_FRIENDBOT_URL, DEFAULT_RPC_URL, loadConfig, NETWORK_PASSPHRASE } from "../../src/chain/config.js";
import { explorerLink, formatAmount, parseAmount, shortId } from "../../src/chain/format.js";

describe("loadConfig", () => {
  it("defaults to the public testnet endpoints", () => {
    expect(loadConfig({})).toEqual({
      rpcUrl: DEFAULT_RPC_URL,
      friendbotUrl: DEFAULT_FRIENDBOT_URL,
      networkPassphrase: "Test SDF Network ; September 2015",
    });
    expect(NETWORK_PASSPHRASE).toBe("Test SDF Network ; September 2015");
  });

  it("honours the AFTERHOURS_ overrides", () => {
    const cfg = loadConfig({ AFTERHOURS_RPC_URL: " http://localhost:8000 ", AFTERHOURS_FRIENDBOT_URL: "http://fb" });
    expect(cfg.rpcUrl).toBe("http://localhost:8000");
    expect(cfg.friendbotUrl).toBe("http://fb");
  });
});

describe("amounts", () => {
  it("formats base units with 7 decimals", () => {
    expect(formatAmount(120_024_000_000n)).toBe("12002.4");
    expect(formatAmount(99_900_000_000n)).toBe("9990");
    expect(formatAmount(1n)).toBe("0.0000001");
    expect(formatAmount(0n)).toBe("0");
    expect(formatAmount(-25_000_000n)).toBe("-2.5");
  });

  it("parses decimal strings into base units", () => {
    expect(parseAmount("12002.4")).toBe(120_024_000_000n);
    expect(parseAmount("10000")).toBe(100_000_000_000n);
    expect(parseAmount("0.0000001")).toBe(1n);
    expect(parseAmount("-2.5")).toBe(-25_000_000n);
    expect(() => parseAmount("1.00000001")).toThrow("more than 7 decimals");
    expect(() => parseAmount("abc")).toThrow("not a decimal amount");
  });

  it("round-trips", () => {
    for (const units of [0n, 1n, 9_990n, 250_143_999_999n]) {
      expect(parseAmount(formatAmount(units))).toBe(units);
    }
  });
});

describe("links", () => {
  it("builds stellar.expert testnet links", () => {
    expect(explorerLink("tx", "ab".repeat(32))).toBe(`https://stellar.expert/explorer/testnet/tx/${"ab".repeat(32)}`);
    expect(explorerLink("contract", "CABC")).toBe("https://stellar.expert/explorer/testnet/contract/CABC");
    expect(explorerLink("account", "GABC")).toBe("https://stellar.expert/explorer/testnet/account/GABC");
  });

  it("shortens ids", () => {
    expect(shortId("GABCDEFGHIJKLMNOPQRSTUVWXYZ")).toBe("GABC…WXYZ");
    expect(shortId("short")).toBe("short");
  });
});
