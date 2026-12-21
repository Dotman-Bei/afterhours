import { Asset, Keypair, Networks, StrKey } from "@stellar/stellar-sdk";
import { describe, expect, it } from "vitest";
import { CIRCLE_SCHEMA, CIRCLE_USDC, type CircleRun, checkCircle, circleLp, renderCircleTranscript } from "../../src/demo/circle.js";

const SUMS = { desk: "a".repeat(64), navFeed: "b".repeat(64) };
const contract = (fill: number) => StrKey.encodeContract(new Uint8Array(32).fill(fill));
const beat = (id: string, n: number) => ({ id, label: id, status: "SUCCESS" as const, txHash: n.toString(16).padStart(64, "0"), ledger: n, closedAt: "2026-12-27T10:00:00.000Z" });

function passing(): CircleRun {
  return {
    schema: CIRCLE_SCHEMA,
    network: "testnet",
    recordedAt: "2026-12-27T10:00:00.000Z",
    wasm: { ...SUMS },
    contracts: { desk: contract(1), navFeed: contract(2), fundSac: contract(3), dollarSac: CIRCLE_USDC.sac },
    lp: Keypair.random().publicKey(),
    beats: [beat("lp-deposit", 1), beat("exit", 2)],
    exit: { seller: Keypair.random().publicKey(), shares: "50000000", payout: "49950000", nav: "10000000", txHash: beat("exit", 2).txHash },
  };
}

describe("Circle USDC", () => {
  it("names the SAC that Circle's classic asset derives to on testnet", () => {
    expect(new Asset(CIRCLE_USDC.code, CIRCLE_USDC.issuer).contractId(Networks.TESTNET)).toBe(CIRCLE_USDC.sac);
  });

  it("reads the burner key from the environment and refuses anything else", () => {
    const burner = Keypair.random();
    expect(circleLp({ AFTERHOURS_CIRCLE_LP_SECRET: ` ${burner.secret()} ` }).publicKey()).toBe(burner.publicKey());
    expect(() => circleLp({})).toThrow("AFTERHOURS_CIRCLE_LP_SECRET must hold");
    expect(() => circleLp({ AFTERHOURS_CIRCLE_LP_SECRET: burner.publicKey() })).toThrow("AFTERHOURS_CIRCLE_LP_SECRET must hold");
  });
});

describe("checkCircle", () => {
  it("passes a complete run whose transcript names every transaction", () => {
    const run = passing();
    expect(checkCircle(run, renderCircleTranscript(run, []), SUMS)).toEqual([]);
  });

  it("fails when the dollar is not Circle USDC or a beat is missing", () => {
    const run = { ...passing(), contracts: { ...passing().contracts, dollarSac: contract(4) }, beats: [beat("lp-deposit", 1)] };
    expect(checkCircle(run, renderCircleTranscript(run, []), SUMS)).toEqual(["the dollar is not Circle testnet USDC", "beat exit is missing or not SUCCESS"]);
  });
});
