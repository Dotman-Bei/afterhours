import { describe, expect, it } from "vitest";
import { EvidenceFailed, FAILURE_TEXT, failureOf, RunCancelled, RunTimeout } from "../../src/run/failure";
import { SimulationFailed, SubmitFailed } from "../../src/run/shared";
import { WasmMismatch } from "../../src/run/wasm";

const kind = (error: unknown, aborted = false) => failureOf(error, aborted).kind;

describe("failureOf", () => {
  it("names each way a run can stop", () => {
    expect(kind(new WasmMismatch("afterhours_desk.wasm", "hashes to 00"))).toBe("wasm");
    expect(kind(new Error("Friendbot could not fund GABC: HTTP 400: bad request"))).toBe("friendbot");
    expect(kind(new Error("Friendbot could not fund GABC: Failed to fetch"))).toBe("network");
    expect(kind(new TypeError("Failed to fetch"))).toBe("network");
    expect(kind(new Error("Request failed with status code 503"))).toBe("network");
    expect(kind(new Error("timeout of 30000ms exceeded"))).toBe("network");
    expect(kind(new RunTimeout("pollTransaction", 90_000))).toBe("network");
    expect(kind(new SubmitFailed("sendTransaction returned ERROR (txBadSeq) for ab", "ab"))).toBe("rejected");
    expect(kind(new SimulationFailed("exit", "HostError: Error(Contract, #4)"))).toBe("rejected");
    expect(kind({ code: -32600, message: "invalid request" })).toBe("rejected");
    expect(kind(new Error("holder B's pre-signed exit cleared after the freeze: ab"))).toBe("story");
    expect(kind(new EvidenceFailed(["wasm hashes differ from wasm/SHA256SUMS"]))).toBe("evidence");
    expect(kind(new RunCancelled())).toBe("cancelled");
  });

  it("reads a cancelled run as cancelled, whatever error it ended in", () => {
    expect(kind(new Error("Friendbot could not fund GABC: the run was cancelled"), true)).toBe("cancelled");
    expect(kind(new TypeError("Failed to fetch"), true)).toBe("cancelled");
  });

  it("gives the panel a plain sentence and keeps the error for its details", () => {
    const failure = failureOf(new EvidenceFailed(["beat exit-b-refused must be FAILED"]), false);
    expect(failure).toEqual({ kind: "evidence", reason: FAILURE_TEXT.evidence, detail: "the run did not pass the evidence gate: beat exit-b-refused must be FAILED" });
    expect(failureOf({ code: -32600, message: "invalid request" }, false).detail).toBe("invalid request");
    for (const text of Object.values(FAILURE_TEXT)) expect(text).toMatch(/^[A-Z].*\.$/);
  });
});
