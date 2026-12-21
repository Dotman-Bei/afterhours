import { Asset, Keypair, Operation, Transaction, TransactionBuilder, Account, Networks } from "@stellar/stellar-sdk";
import { describe, expect, it } from "vitest";
import { authorizeOp, ISSUER_FLAGS, issuerFlagOps, paymentOp, trustOp } from "../../src/chain/classic.js";
import { type FetchLike, fundAccount } from "../../src/chain/friendbot.js";

const issuer = Keypair.random().publicKey();
const holder = Keypair.random().publicKey();
const FUND = new Asset("MOCKFUND", issuer);

/** Decodes operations by building them into a transaction and reading them back. */
function decode(ops: ReturnType<typeof trustOp>[]): Transaction["operations"] {
  const builder = new TransactionBuilder(new Account(issuer, "1"), { fee: "100", networkPassphrase: Networks.TESTNET });
  for (const op of ops) builder.addOperation(op);
  return builder.setTimeout(30).build().operations;
}

describe("classic operations", () => {
  it("sets the three issuer flags in three setOptions operations", () => {
    const ops = decode(issuerFlagOps(issuer));
    expect(ops.map((op) => op.type)).toEqual(["setOptions", "setOptions", "setOptions"]);
    const flags = ops.map((op) => (op.type === "setOptions" ? op.setFlags : undefined));
    expect(flags).toEqual([1, 2, 8]);
    expect(flags.reduce((a, b) => (a ?? 0) | (b ?? 0), 0)).toBe(ISSUER_FLAGS);
    expect(ops.every((op) => op.source === issuer)).toBe(true);
  });

  it("builds trustline, authorize, freeze and payment operations", () => {
    const [trust, auth, freeze, pay] = decode([
      trustOp(holder, FUND),
      authorizeOp(issuer, holder, FUND, true),
      authorizeOp(issuer, holder, FUND, false),
      paymentOp(issuer, holder, FUND, 100_000_000_000n),
    ]);
    expect(trust?.type).toBe("changeTrust");
    expect(trust?.source).toBe(holder);
    expect(auth?.type === "setTrustLineFlags" && auth.flags.authorized).toBe(true);
    expect(freeze?.type === "setTrustLineFlags" && freeze.flags.authorized).toBe(false);
    expect(freeze?.type === "setTrustLineFlags" && freeze.flags.authorizedToMaintainLiabilities).toBe(false);
    expect(pay?.type === "payment" && pay.amount).toBe("10000.0000000");
    expect(pay?.type === "payment" && pay.destination).toBe(holder);
  });

  it("keeps Operation importable for callers", () => {
    expect(typeof Operation.payment).toBe("function");
  });
});

describe("fundAccount", () => {
  const ok: FetchLike = async () => ({ ok: true, status: 200, text: async () => "{}" });

  it("calls Friendbot with the address", async () => {
    const urls: string[] = [];
    const fetchFn: FetchLike = async (url) => {
      urls.push(url);
      return ok(url);
    };
    expect(await fundAccount(fetchFn, "https://friendbot.stellar.org", holder)).toBe("funded");
    expect(urls).toEqual([`https://friendbot.stellar.org?addr=${holder}`]);
  });

  it("treats an existing account as funded", async () => {
    const fetchFn: FetchLike = async () => ({ ok: false, status: 400, text: async () => '{"detail":"createAccountAlreadyExist"}' });
    expect(await fundAccount(fetchFn, "https://fb", holder)).toBe("already-funded");
  });

  it("retries server errors, then succeeds", async () => {
    let calls = 0;
    const fetchFn: FetchLike = async (url) => {
      calls += 1;
      if (calls < 3) return { ok: false, status: 502, text: async () => "bad gateway" };
      return ok(url);
    };
    expect(await fundAccount(fetchFn, "https://fb", holder, { backoffMs: () => 0 })).toBe("funded");
    expect(calls).toBe(3);
  });

  it("gives up after the last attempt", async () => {
    const fetchFn: FetchLike = async () => {
      throw new Error("ECONNRESET");
    };
    await expect(fundAccount(fetchFn, "https://fb", holder, { attempts: 2, backoffMs: () => 0 })).rejects.toThrow(
      /could not fund .*ECONNRESET/,
    );
  });

  it("does not retry client errors", async () => {
    let calls = 0;
    const fetchFn: FetchLike = async () => {
      calls += 1;
      return { ok: false, status: 404, text: async () => "nope" };
    };
    await expect(fundAccount(fetchFn, "https://fb", holder, { backoffMs: () => 0 })).rejects.toThrow("HTTP 404");
    expect(calls).toBe(1);
  });
});
