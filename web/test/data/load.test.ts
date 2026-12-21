import { describe, expect, it } from "vitest";
import { loadExitWindow } from "../../src/data/load";
import { parseSnapshot } from "../../src/data/snapshot";
import fixture from "../fixtures/reference-run.json";
import { FakeLiveRpc, withDeskViews } from "../support/fake-live-rpc";

const snapshot = parseSnapshot(fixture);

function liveFake(): FakeLiveRpc {
  return withDeskViews(new FakeLiveRpc(), snapshot);
}

const now = () => 1_798_400_060;

describe("loadExitWindow", () => {
  it("reads everything live", async () => {
    const model = await loadExitWindow({ server: liveFake(), snapshot, now });
    expect(model.status).toBe("live");
    expect(model.reserves.data.cash).toBe(250_144_000_000n);
    expect(model.nav.data).toMatchObject({ price: 10_002_000n, ageSeconds: 60 });
    expect(model.identity.data.params.feeBps).toBe(10);
  });

  it("falls back to the snapshot when the RPC is unreachable", async () => {
    const fake = liveFake();
    fake.latest = new Error("network down");
    const model = await loadExitWindow({ server: fake, snapshot, now });
    expect(model.status).toBe("snapshot");
    expect(model.reserves.source).toMatchObject({ kind: "snapshot", reason: "rpc-unreachable" });
  });

  it("falls back to the snapshot when the desk no longer exists", async () => {
    const fake = liveFake();
    fake.exists = false;
    expect((await loadExitWindow({ server: fake, snapshot, now })).identity.source).toMatchObject({ reason: "contract-missing" });
  });

  it("times out a hanging read and keeps the other panels live", async () => {
    const fake = liveFake();
    fake.hang.add("getEvents");
    const model = await loadExitWindow({ server: fake, snapshot, now, timeoutMs: 50 });
    expect(model.status).toBe("partial");
    expect(model.exits.source).toMatchObject({ kind: "snapshot", reason: "rpc-unreachable" });
    expect(model.reserves.source.kind).toBe("live");
  });
});
