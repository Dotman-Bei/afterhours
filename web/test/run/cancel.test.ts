import { Keypair } from "@stellar/stellar-sdk";
import { describe, expect, it } from "vitest";
import { cancellableFetch, cancellableRpc, guarded, RPC_TIMEOUT_MS } from "../../src/run/cancel";
import { RunCancelled, RunTimeout } from "../../src/run/failure";
import { FakeRpc } from "../support/fake-run";

const never = <T>(): Promise<T> => new Promise<T>(() => undefined);

describe("guarded", () => {
  it("settles as the call when it answers in time", async () => {
    await expect(guarded(Promise.resolve(7), new AbortController().signal, 1_000, "x")).resolves.toBe(7);
    await expect(guarded(Promise.reject(new Error("no")), new AbortController().signal, 1_000, "x")).rejects.toThrow("no");
  });

  it("fails a call that hangs", async () => {
    const hanging = guarded(never(), new AbortController().signal, 10, "pollTransaction");
    await expect(hanging).rejects.toBeInstanceOf(RunTimeout);
    await expect(hanging).rejects.toThrow("pollTransaction did not answer within 0.01 s");
  });

  it("fails a call at once when the run is cancelled", async () => {
    const controller = new AbortController();
    const call = guarded(never(), controller.signal, 60_000, "x");
    controller.abort();
    await expect(call).rejects.toBeInstanceOf(RunCancelled);
    await expect(guarded(Promise.resolve(1), controller.signal, 60_000, "x")).rejects.toBeInstanceOf(RunCancelled);
  });

  it("allows 90 s per call, more than pollTransaction's own 60 s", () => {
    expect(RPC_TIMEOUT_MS).toBe(90_000);
  });
});

describe("cancellableRpc and cancellableFetch", () => {
  it("pass calls through until Cancel, then never reach the network", async () => {
    const fake = new FakeRpc();
    const controller = new AbortController();
    const server = cancellableRpc(fake, controller.signal);
    const key = Keypair.random().publicKey();
    expect((await server.getAccount(key)).accountId()).toBe(key);
    controller.abort();
    await expect(server.getLedgerEntries()).rejects.toBeInstanceOf(RunCancelled);
    await expect(server.pollTransaction("ab")).rejects.toBeInstanceOf(RunCancelled);
  });

  it("hand the run's signal to every request", async () => {
    const controller = new AbortController();
    const seen: Array<AbortSignal | undefined> = [];
    const fetchFn = cancellableFetch(async (_url, init) => {
      seen.push(init?.signal);
      return { ok: true, status: 200, text: async () => "" };
    }, controller.signal);
    await fetchFn("https://friendbot.stellar.org?addr=G");
    expect(seen).toEqual([controller.signal]);
    controller.abort();
    await expect(fetchFn("https://friendbot.stellar.org?addr=G")).rejects.toBeInstanceOf(RunCancelled);
    expect(seen).toHaveLength(1);
  });
});
