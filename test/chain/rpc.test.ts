import { Address, Keypair, nativeToScVal, Networks, Operation, rpc, StrKey, xdr } from "@stellar/stellar-sdk";
import { describe, expect, it } from "vitest";
import {
  explainFailure,
  invoke,
  NULL_ACCOUNT,
  prepareSigned,
  type RpcLike,
  send,
  SimulationFailed,
  simulateRead,
  SubmitFailed,
  submitOps,
  TxFailed,
} from "../../src/chain/rpc.js";
import { FakeRpc } from "../support/fake-rpc.js";

const PASSPHRASE = Networks.TESTNET;
const DESK = StrKey.encodeContract(new Uint8Array(32).fill(3));

function errorEvent(contractId: string, code: number): xdr.DiagnosticEvent {
  return new xdr.DiagnosticEvent({
    inSuccessfulContractCall: false,
    event: new xdr.ContractEvent({
      ext: xdr.ExtensionPoint.v0(),
      contractId: new xdr.ContractId(StrKey.decodeContract(contractId)),
      type: xdr.ContractEventType.diagnostic,
      body: xdr.ContractEventBody.v0(
        new xdr.ContractEventV0({
          topics: [xdr.ScVal.scvSymbol("error"), xdr.ScVal.scvError(xdr.ScError.sceContract(code))],
          data: xdr.ScVal.scvVoid(),
        }),
      ),
    }),
  });
}

describe("RpcLike", () => {
  it("is satisfied by rpc.Server", () => {
    const server: RpcLike = new rpc.Server("https://soroban-testnet.stellar.org");
    expect(typeof server.pollTransaction).toBe("function");
  });
});

describe("simulateRead", () => {
  it("returns the simulated value from the null account", async () => {
    const fake = new FakeRpc();
    fake.simulations.push({ retval: xdr.ScVal.scvU32(7) });
    const value = await simulateRead(fake, PASSPHRASE, { contractId: DESK, method: "decimals", args: [] });
    expect(value.type).toBe("scvU32");
    expect(fake.simulated[0]?.source).toBe(NULL_ACCOUNT);
  });

  it("throws SimulationFailed with the contract error code", async () => {
    const fake = new FakeRpc();
    fake.simulations.push({ error: "HostError: Error(Contract, #7)" });
    const failure = await simulateRead(fake, PASSPHRASE, { contractId: DESK, method: "quote_exit", args: [] }).catch(
      (e: unknown) => e,
    );
    expect(failure).toBeInstanceOf(SimulationFailed);
    expect((failure as SimulationFailed).contractErrorCode).toBe(7);
  });
});

describe("invoke", () => {
  it("simulates, signs, sends and returns the outcome", async () => {
    const fake = new FakeRpc();
    const signer = Keypair.random();
    fake.simulations.push({ retval: nativeToScVal(99_900_000_000n, { type: "i128" }) });
    const outcome = await invoke(fake, PASSPHRASE, signer, {
      contractId: DESK,
      method: "exit",
      args: [new Address(signer.publicKey()).toScVal(), nativeToScVal(1n, { type: "i128" }), nativeToScVal(0n, { type: "i128" })],
    });
    expect(outcome.status).toBe("SUCCESS");
    expect(outcome.hash).toMatch(/^[0-9a-f]{64}$/);
    expect(outcome.closedAt).toMatch(/^\d{4}-\d{2}-\d{2}T/);
    const sent = fake.sent[0];
    expect(sent?.source).toBe(signer.publicKey());
    expect(sent?.signatures).toHaveLength(1);
  });

  it("throws TxFailed with the desk's error code when the network fails the transaction", async () => {
    const fake = new FakeRpc();
    fake.results.push({ status: rpc.Api.GetTransactionStatus.FAILED, diagnosticEventsXdr: [errorEvent(DESK, 4)] });
    const failure = await invoke(fake, PASSPHRASE, Keypair.random(), { contractId: DESK, method: "exit", args: [] }).catch(
      (e: unknown) => e,
    );
    expect(failure).toBeInstanceOf(TxFailed);
    expect((failure as TxFailed).contractErrorCode).toBe(4);
  });

  it("throws SimulationFailed before sending when simulation refuses", async () => {
    const fake = new FakeRpc();
    fake.simulations.push({ error: "HostError: Error(Contract, #9)" });
    await expect(invoke(fake, PASSPHRASE, Keypair.random(), { contractId: DESK, method: "exit", args: [] })).rejects.toThrow(
      SimulationFailed,
    );
    expect(fake.sent).toHaveLength(0);
  });
});

describe("prepareSigned", () => {
  it("uses the requested timebounds and signs the envelope", async () => {
    const fake = new FakeRpc();
    const signer = Keypair.random();
    const before = Math.floor(Date.now() / 1000);
    const tx = await prepareSigned(fake, PASSPHRASE, signer, Operation.invokeContractFunction({ contract: DESK, function: "exit", args: [] }), "exit", {
      timeoutSeconds: 600,
    });
    const maxTime = Number(tx.timeBounds?.maxTime ?? 0);
    expect(maxTime).toBeGreaterThanOrEqual(before + 600);
    expect(maxTime).toBeLessThanOrEqual(before + 605);
    expect(tx.signatures).toHaveLength(1);
    expect(fake.sent).toHaveLength(0);
  });
});

describe("send", () => {
  it("rejects ERROR send statuses", async () => {
    const fake = new FakeRpc();
    fake.sendStatus = "ERROR";
    const tx = await prepareSigned(fake, PASSPHRASE, Keypair.random(), Operation.invokeContractFunction({ contract: DESK, function: "x", args: [] }), "x");
    await expect(send(fake, tx)).rejects.toThrow(SubmitFailed);
  });

  it("returns FAILED outcomes without throwing", async () => {
    const fake = new FakeRpc();
    fake.results.push({ status: rpc.Api.GetTransactionStatus.FAILED });
    const tx = await prepareSigned(fake, PASSPHRASE, Keypair.random(), Operation.invokeContractFunction({ contract: DESK, function: "x", args: [] }), "x");
    expect((await send(fake, tx)).status).toBe("FAILED");
  });

  it("rejects NOT_FOUND after polling", async () => {
    const fake = new FakeRpc();
    fake.results.push({ status: rpc.Api.GetTransactionStatus.NOT_FOUND });
    const tx = await prepareSigned(fake, PASSPHRASE, Keypair.random(), Operation.invokeContractFunction({ contract: DESK, function: "x", args: [] }), "x");
    await expect(send(fake, tx)).rejects.toThrow("was not found");
  });
});

describe("submitOps", () => {
  it("signs with the source and every extra signer", async () => {
    const fake = new FakeRpc();
    const source = Keypair.random();
    const other = Keypair.random();
    await submitOps(fake, PASSPHRASE, source, [Operation.bumpSequence({ bumpTo: "0", source: other.publicKey() })], [other]);
    expect(fake.sent[0]?.signatures).toHaveLength(2);
  });
});

describe("explainFailure", () => {
  const call = { contractId: DESK, method: "exit", args: [] };
  const failed = (events: xdr.DiagnosticEvent[]) => ({
    hash: "ab".repeat(32),
    status: "FAILED" as const,
    ledger: 1,
    closedAt: "2026-12-27T10:00:00.000Z",
    events: [],
    diagnosticEvents: events,
  });

  it("prefers the transaction's diagnostic events", async () => {
    const fake = new FakeRpc();
    expect(await explainFailure(fake, PASSPHRASE, failed([errorEvent(DESK, 4)]), call, Keypair.random().publicKey())).toEqual({
      code: 4,
      source: "tx-diagnostics",
    });
    expect(fake.simulated).toHaveLength(0);
  });

  it("re-simulates the same call when the transaction carries no error", async () => {
    const fake = new FakeRpc();
    const seller = Keypair.random().publicKey();
    fake.simulations.push({ error: "HostError: Error(Contract, #4)" });
    expect(await explainFailure(fake, PASSPHRASE, failed([]), call, seller)).toEqual({ code: 4, source: "resimulation" });
    expect(fake.simulated[0]?.source).toBe(seller);
  });

  it("returns undefined when the re-simulation succeeds", async () => {
    const fake = new FakeRpc();
    expect(await explainFailure(fake, PASSPHRASE, failed([]), call, Keypair.random().publicKey())).toBeUndefined();
  });
});
