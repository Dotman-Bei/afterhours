import { Address, type Asset, hash, type Keypair, Operation, xdr } from "@stellar/stellar-sdk";
import { type RpcLike, submitSoroban, type TxOutcome } from "./rpc.js";

/**
 * Browser-safe (spec section 8.6): this module runs under Node (`npm run demo`) and in the browser run,
 * so it hashes with the SDK's SHA-256 and draws salts from the Web Crypto API that both provide, never
 * Node's own crypto module or byte buffers.
 */

/** Lower-case hex of some bytes. */
export function bytesToHex(bytes: Uint8Array): string {
  return Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join("");
}

/** The bytes of an even-length hex string; anything else is an error. */
export function hexToBytes(hex: string): Uint8Array {
  if (!/^(?:[0-9a-fA-F]{2})*$/.test(hex)) throw new Error(`not a hex byte string: ${JSON.stringify(hex)}`);
  const bytes = new Uint8Array(hex.length / 2);
  for (let i = 0; i < bytes.length; i += 1) bytes[i] = Number.parseInt(hex.slice(2 * i, 2 * i + 2), 16);
  return bytes;
}

/** SHA-256 of a wasm file, hex: the hash the network stores the code under. */
export function wasmHashHex(wasm: Uint8Array): string {
  return bytesToHex(hash(wasm));
}

/** 32 random bytes from the Web Crypto API (`globalThis.crypto`, in Node 22 and every browser). */
export function randomSalt(): Uint8Array {
  return globalThis.crypto.getRandomValues(new Uint8Array(32));
}

/** The ledger key of uploaded contract code. */
export function contractCodeKey(hashHex: string): xdr.LedgerKey {
  return xdr.LedgerKey.contractCode(new xdr.LedgerKeyContractCode({ hash: new xdr.Hash(hexToBytes(hashHex)) }));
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
  const hashHex = wasmHashHex(wasm);
  if (await ledgerEntryExists(server, contractCodeKey(hashHex))) return { hash: hashHex, uploaded: false };
  const outcome = await submitSoroban(server, networkPassphrase, signer, Operation.uploadContractWasm({ wasm }), "upload wasm");
  return { hash: hashHex, uploaded: true, outcome };
}

/** Deploys an instance of uploaded code, running its constructor with `constructorArgs`. */
export async function deployContract(
  server: RpcLike,
  networkPassphrase: string,
  signer: Keypair,
  wasmHash: string,
  constructorArgs: xdr.ScVal[],
  salt: Uint8Array = randomSalt(),
): Promise<{ contractId: string; outcome: TxOutcome }> {
  const operation = Operation.createCustomContract({
    address: new Address(signer.publicKey()),
    wasmHash: hexToBytes(wasmHash),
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
