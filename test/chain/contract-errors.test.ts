import { StrKey, xdr } from "@stellar/stellar-sdk";
import { describe, expect, it } from "vitest";
import {
  contractErrorFromDiagnostics,
  contractErrorFromText,
  contractEventsOf,
  diagnosticEventsOf,
  eventContractId,
} from "../../src/chain/contract-errors.js";

const DESK = StrKey.encodeContract(new Uint8Array(32).fill(7));
const TOKEN = StrKey.encodeContract(new Uint8Array(32).fill(9));

function diagnostic(contractId: string | null, topics: xdr.ScVal[]): xdr.DiagnosticEvent {
  return new xdr.DiagnosticEvent({
    inSuccessfulContractCall: false,
    event: new xdr.ContractEvent({
      ext: xdr.ExtensionPoint.v0(),
      contractId: contractId === null ? null : new xdr.ContractId(StrKey.decodeContract(contractId)),
      type: xdr.ContractEventType.diagnostic,
      body: xdr.ContractEventBody.v0(new xdr.ContractEventV0({ topics, data: xdr.ScVal.scvVoid() })),
    }),
  });
}

const errorTopic = (code: number): xdr.ScVal => xdr.ScVal.scvError(xdr.ScError.sceContract(code));
const sym = (s: string): xdr.ScVal => xdr.ScVal.scvSymbol(s);

describe("contractErrorFromText", () => {
  it("reads the first contract error in a host error string", () => {
    const text =
      "HostError: Error(Contract, #4)\n\nEvent log (newest first):\n   0: [Diagnostic Event] topics:[error, Error(Contract, #13)]";
    expect(contractErrorFromText(text)).toBe(4);
  });

  it("returns undefined without a contract error", () => {
    expect(contractErrorFromText("HostError: Error(Auth, InvalidAction)")).toBeUndefined();
  });
});

describe("contractErrorFromDiagnostics", () => {
  it("finds the desk's error event", () => {
    const events = [diagnostic(DESK, [sym("fn_call"), sym("exit")]), diagnostic(DESK, [sym("error"), errorTopic(4)])];
    expect(contractErrorFromDiagnostics(events)).toBe(4);
    expect(contractErrorFromDiagnostics(events, DESK)).toBe(4);
  });

  it("ignores another contract's error when filtering by contract", () => {
    const token = diagnostic(TOKEN, [sym("error"), errorTopic(13)]);
    const desk = diagnostic(DESK, [sym("error"), errorTopic(4)]);
    expect(contractErrorFromDiagnostics([token, desk], DESK)).toBe(4);
    expect(contractErrorFromDiagnostics([token], DESK)).toBeUndefined();
  });

  it("ignores non-contract errors and non-error events", () => {
    const authError = xdr.ScVal.scvError(xdr.ScError.sceAuth(xdr.ScErrorCode.scecInvalidAction));
    expect(contractErrorFromDiagnostics([diagnostic(DESK, [sym("error"), authError])])).toBeUndefined();
    expect(contractErrorFromDiagnostics([diagnostic(DESK, [sym("exit"), errorTopic(4)])])).toBeUndefined();
    expect(contractErrorFromDiagnostics([])).toBeUndefined();
  });
});

describe("eventContractId", () => {
  it("encodes the event's contract as a C-strkey", () => {
    expect(eventContractId(diagnostic(DESK, []).event)).toBe(DESK);
    expect(eventContractId(diagnostic(null, []).event)).toBeUndefined();
  });
});

describe("diagnosticEventsOf", () => {
  it("prefers the RPC's diagnosticEventsXdr", () => {
    const events = [diagnostic(DESK, [sym("error"), errorTopic(4)])];
    expect(diagnosticEventsOf({ diagnosticEventsXdr: events })).toBe(events);
  });

  it("falls back to the v4 meta's diagnostic events", () => {
    const events = [diagnostic(DESK, [sym("error"), errorTopic(4)])];
    const meta = xdr.TransactionMeta.v4(
      new xdr.TransactionMetaV4({
        ext: xdr.ExtensionPoint.v0(),
        txChangesBefore: [],
        operations: [],
        txChangesAfter: [],
        sorobanMeta: null,
        events: [],
        diagnosticEvents: events,
      }),
    );
    expect(diagnosticEventsOf({ diagnosticEventsXdr: [], resultMetaXdr: meta })).toEqual(events);
    expect(diagnosticEventsOf({})).toEqual([]);
  });
});

describe("contractEventsOf", () => {
  it("collects every operation's contract events from a v4 meta", () => {
    const exit = diagnostic(DESK, [sym("exit")]).event;
    const transfer = diagnostic(TOKEN, [sym("transfer")]).event;
    const operation = (events: xdr.ContractEvent[]) => new xdr.OperationMetaV2({ ext: xdr.ExtensionPoint.v0(), changes: [], events });
    const meta = xdr.TransactionMeta.v4(
      new xdr.TransactionMetaV4({
        ext: xdr.ExtensionPoint.v0(),
        txChangesBefore: [],
        operations: [operation([transfer, exit])],
        txChangesAfter: [],
        sorobanMeta: null,
        events: [],
        diagnosticEvents: [],
      }),
    );
    expect(contractEventsOf({ resultMetaXdr: meta })).toEqual([transfer, exit]);
    expect(contractEventsOf({})).toEqual([]);
  });
});
