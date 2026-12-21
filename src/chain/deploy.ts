import { createHash, randomBytes } from "node:crypto";
import { Address, type Asset, type Keypair, Operation, xdr } from "@stellar/stellar-sdk";
import { type RpcLike, submitSoroban, type TxOutcome } from "./rpc.js";

/** SHA-256 of a wasm file, hex: the hash the network stores the code under. */
export function wasmHashHex(wasm: Uint8Array): string {
  return createHash("sha256").update(wasm).digest("hex");
}

/** The ledger key of uploaded contract code. */
export function contractCodeKey(hashHex: string): xdr.LedgerKey {
  return xdr.LedgerKey.contractCode(new xdr.LedgerKeyContractCode({ hash: new xdr.Hash(Buffer.from(hashHex, "hex")) }));
}

/** The ledger key of a contract's instance entry (present while the contract exists). */
export function contractInstanceKey(contractId: string): xdr.LedgerKey {
  return xdr.LedgerKey.contractData(
    new xdr.LedgerKeyContractData({
      contract: new Address(contractId).toScAddress(),
      key: xdr.ScVal.scvLedgerKeyContractInstance(),
      durability: xdr.ContractDataDurability.persistent,
    }),
  );
}

export async function ledgerEntryExists(server: Pick<RpcLike, "getLedgerEntries">, key: xdr.LedgerKey): Promise<boolean> {
  return (await server.getLedgerEntries(key)).entries.length > 0;
}

export async function contractExists(server: Pick<RpcLike, "getLedgerEntries">, contractId: string): Promise<boolean> {
  return ledgerEntryExists(server, contractInstanceKey(contractId));
}

/** Uploads `wasm` unless its code is already on the ledger (a testnet reset may have wiped it). */
export async function ensureWasm(
  server: RpcLike,
  networkPassphrase: string,
  signer: Keypair,
  wasm: Uint8Array,
): Promise<{ hash: string; uploaded: boolean; outcome?: TxOutcome }> {
  const hash = wasmHashHex(wasm);
  if (await ledgerEntryExists(server, contractCodeKey(hash))) return { hash, uploaded: false };
  const outcome = await submitSoroban(server, networkPassphrase, signer, Operation.uploadContractWasm({ wasm }), "upload wasm");
  return { hash, uploaded: true, outcome };
}

/** Deploys an instance of uploaded code, running its constructor with `constructorArgs`. */
export async function deployContract(
  server: RpcLike,
  networkPassphrase: string,
  signer: Keypair,
  wasmHash: string,
  constructorArgs: xdr.ScVal[],
  salt: Uint8Array = randomBytes(32),
): Promise<{ contractId: string; outcome: TxOutcome }> {
  const operation = Operation.createCustomContract({
    address: new Address(signer.publicKey()),
    wasmHash: Buffer.from(wasmHash, "hex"),
    constructorArgs,
    salt,
  });
  const outcome = await submitSoroban(server, networkPassphrase, signer, operation, "deploy contract");
  if (outcome.returnValue === undefined) throw new Error(`deploy ${outcome.hash} returned no contract address`);
  return { contractId: Address.fromScVal(outcome.returnValue).toString(), outcome };
}

/** Deploys the Stellar Asset Contract for a classic asset unless it already exists. */
export async function deployAssetContract(
  server: RpcLike,
  networkPassphrase: string,
  signer: Keypair,
  asset: Asset,
): Promise<{ contractId: string; outcome?: TxOutcome }> {
  const contractId = asset.contractId(networkPassphrase);
  if (await contractExists(server, contractId)) return { contractId };
  const operation = Operation.createStellarAssetContract({ asset });
  const outcome = await submitSoroban(server, networkPassphrase, signer, operation, `deploy SAC for ${asset.getCode()}`);
  return { contractId, outcome };
}
