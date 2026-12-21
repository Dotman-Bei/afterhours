import { Address, Asset, Keypair, Networks, StrKey, xdr } from "@stellar/stellar-sdk";
import { describe, expect, it } from "vitest";
import {
  contractCodeKey,
  contractExists,
  contractInstanceKey,
  deployAssetContract,
  deployContract,
  ensureWasm,
  wasmHashHex,
} from "../../src/chain/deploy.js";
import { FakeRpc } from "../support/fake-rpc.js";

const PASSPHRASE = Networks.TESTNET;
const WASM = new Uint8Array([0, 97, 115, 109, 1, 0, 0, 0]);
const DEPLOYED = StrKey.encodeContract(new Uint8Array(32).fill(5));

/** Any ledger entry data will do: the helpers only test presence. */
function someEntry(): xdr.LedgerEntryData {
  return xdr.LedgerEntryData.contractCode(
    new xdr.ContractCodeEntry({ ext: xdr.ContractCodeEntryExt.v0(), hash: new xdr.Hash(new Uint8Array(32)), code: WASM }),
  );
}

describe("wasmHashHex", () => {
  it("is the SHA-256 of the bytes", () => {
    expect(wasmHashHex(new Uint8Array())).toBe("e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855");
  });
});

describe("ensureWasm", () => {
  it("uploads code that is missing from the ledger", async () => {
    const fake = new FakeRpc();
    const result = await ensureWasm(fake, PASSPHRASE, Keypair.random(), WASM);
    expect(result).toMatchObject({ hash: wasmHashHex(WASM), uploaded: true });
    expect(fake.sent).toHaveLength(1);
  });

  it("skips the upload when the code is already on the ledger", async () => {
    const fake = new FakeRpc();
    fake.ledger.set(contractCodeKey(wasmHashHex(WASM)).toXdr("base64"), someEntry());
    const result = await ensureWasm(fake, PASSPHRASE, Keypair.random(), WASM);
    expect(result).toEqual({ hash: wasmHashHex(WASM), uploaded: false });
    expect(fake.sent).toHaveLength(0);
  });
});

describe("deployContract", () => {
  it("returns the new contract's address from the deploy result", async () => {
    const fake = new FakeRpc();
    const deployed = new Address(DEPLOYED).toScVal();
    fake.simulations.push({ retval: deployed });
    fake.results.push({ returnValue: deployed });
    const result = await deployContract(fake, PASSPHRASE, Keypair.random(), wasmHashHex(WASM), [xdr.ScVal.scvU32(7)]);
    expect(result.contractId).toBe(DEPLOYED);
    const op = fake.sent[0]?.operations[0];
    expect(op?.type).toBe("invokeHostFunction");
  });
});

describe("deployAssetContract", () => {
  const asset = new Asset("MOCKFUND", Keypair.random().publicKey());

  it("deploys a missing SAC at the asset's deterministic address", async () => {
    const fake = new FakeRpc();
    const result = await deployAssetContract(fake, PASSPHRASE, Keypair.random(), asset);
    expect(result.contractId).toBe(asset.contractId(PASSPHRASE));
    expect(fake.sent).toHaveLength(1);
  });

  it("skips an existing SAC", async () => {
    const fake = new FakeRpc();
    fake.ledger.set(contractInstanceKey(asset.contractId(PASSPHRASE)).toXdr("base64"), someEntry());
    const result = await deployAssetContract(fake, PASSPHRASE, Keypair.random(), asset);
    expect(result).toEqual({ contractId: asset.contractId(PASSPHRASE) });
    expect(await contractExists(fake, asset.contractId(PASSPHRASE))).toBe(true);
    expect(fake.sent).toHaveLength(0);
  });
});
