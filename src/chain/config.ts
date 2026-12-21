import { Networks } from "@stellar/stellar-sdk";

export const NETWORK_PASSPHRASE: string = Networks.TESTNET;
export const DEFAULT_RPC_URL = "https://soroban-testnet.stellar.org";
export const DEFAULT_FRIENDBOT_URL = "https://friendbot.stellar.org";

export interface ChainConfig {
  rpcUrl: string;
  friendbotUrl: string;
  networkPassphrase: string;
}

/** Testnet settings; `AFTERHOURS_RPC_URL` and `AFTERHOURS_FRIENDBOT_URL` override the endpoints. */
export function loadConfig(env: Record<string, string | undefined> = process.env): ChainConfig {
  const rpcUrl = env.AFTERHOURS_RPC_URL?.trim() || DEFAULT_RPC_URL;
  const friendbotUrl = env.AFTERHOURS_FRIENDBOT_URL?.trim() || DEFAULT_FRIENDBOT_URL;
  return { rpcUrl, friendbotUrl, networkPassphrase: NETWORK_PASSPHRASE };
}
