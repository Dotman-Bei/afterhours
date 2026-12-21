import { describe, expect, it } from "vitest";
import { bundledSnapshot, parseSnapshot } from "../../src/data/snapshot";
import fixture from "../fixtures/reference-run.json";

describe("parseSnapshot", () => {
  it("converts the reference run to typed values", () => {
    const snapshot = parseSnapshot(fixture);
    expect(snapshot.finalState.desk.cash).toBe(150_120_000_000n);
    expect(snapshot.finalState.nav).toEqual({ price: 10_000_000n, timestamp: 1_798_365_000 });
    expect(snapshot.exits[0]).toMatchObject({ shares: 100_000_000_000n, payout: 99_900_000_000n, ledger: 1005, source: "snapshot" });
    expect(snapshot.params.maxNavAge).toBe(345_600);
  });

  it("rejects another schema and malformed amounts", () => {
    expect(() => parseSnapshot({ ...fixture, schema: "other" })).toThrow("schema is not afterhours.reference-run/v1");
    expect(() => parseSnapshot({ ...fixture, finalState: { ...fixture.finalState, cash: "1.5" } })).toThrow("finalState.cash is not an integer string");
    expect(() => parseSnapshot({ ...fixture, contracts: { desk: "C" } })).toThrow("contracts.navFeed is missing");
  });
});

describe("bundledSnapshot", () => {
  it("returns the committed reference run, or undefined before one is recorded", () => {
    const snapshot = bundledSnapshot();
    if (snapshot !== undefined) expect(snapshot.contracts.desk).toMatch(/^C[A-Z2-7]{55}$/);
  });
});
