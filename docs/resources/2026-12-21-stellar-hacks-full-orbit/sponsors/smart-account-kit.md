# Smart Account Kit + OpenZeppelin smart accounts (policies, spending limits)

Sources:
- https://github.com/stellar/smart-account-kit (README and `docs/deployments-stellar-accounts-0.8-2026-10-25.md`). Read by a web-fetch agent. The README fetch was truncated at ~40k of 79.5k chars, so the parts marked **(summary)** are unverified.
- https://developers.stellar.org/docs/build/guides/contract-accounts/smart-wallets, `.../tools/openzeppelin-relayer`, `.../build/apps/guestbook`, `.../example-contracts/delegate-auth`, https://docs.openzeppelin.com/stellar-contracts/accounts/smart-account (web-fetch agent).
- **Policy source verified directly** from github.com/OpenZeppelin/stellar-contracts at tags `v0.8.0` (2026-10-20) and `v0.9.0-rc.1` (2026-12-04) via `gh api`, 2026-12-21.

Event warning (Resources tab, verbatim): "The smart-account client kits have not completed a public audit yet. Keep demos on testnet or at small value."

## TESTNET / faucet summary
- **TESTNET deployment: yes.** The deployments doc says "The set was rehearsed on testnet, then deployed to testnet and mainnet."
  - Account WASM v0.8.0 (per-wallet instances, deployed by hash): `c514d35ea67eaea9bfc1fb3327854c0c06111bc1ddebd4fe217c504c1004b9e1`
  - **Spending-limit policy (testnet): `CC3CEYQAP6NPNFIYSWL5MVZRCPJZGWX4XO7WDEJOUVGO2FZX5OONYPA5`** (WASM `9bc17db0a804d6c82231a268c43bac1413650ea92cac0022e0d0a3b66ddc8189`)
  - Threshold policy: `CAZ2WFUDXGX265LOEARFEOYYUL6F4BYWXZLGUAWZNJY3MRFPNLSZVS4S`
  - Weighted-threshold policy: `CDBYLFLUNPAYGE3AHZSMB4TFWECFCCHX6CJFMFO6HRPKK2W5PFU2LCKE`
  - WebAuthn verifier: `CC7EKIHQP3TN4CARQDND6CEOY2UXLWWC2X5GHTD5NLAT7BG5GPZIOM3F`
  - Ed25519 verifier: `CAAVTMCBXEIBPR64EAASKFXERVPYFZA2JYP5A3BG6PESWEFUJX5IHKN4`
  - "Do not deploy the v0.7.3 policies." Use v0.8.0 policies with v0.8.0 wallets.
  - **No recipient-guard (merchant allow-list) policy is deployed.** It exists only in OZ v0.9.0-rc.1 (below), so you'd deploy it yourself.
- **Faucet:** the kit's `fundWallet(nativeTokenContract)` uses Friendbot (testnet only). Otherwise use `stellar keys generate --fund` or Lab.
- **Relayer (fee sponsorship):** OZ Channels, testnet `https://channels.openzeppelin.com/testnet`. It needs an API key from `https://channels.openzeppelin.com/testnet/gen`, which is an access-key creation step for the user. Env var `CHANNELS_API_KEY`. Client `@openzeppelin/relayer-plugin-channels` → `new ChannelsClient({ baseUrl, apiKey })`, `submitSorobanTransaction({ func, auth })`, `submitTransaction({ xdr })`. Each API key has a fee-consumption cap (`FEE_LIMIT_EXCEEDED`); `INVALID_TIME_BOUNDS` → "Set timeout to ≤30 seconds".

## Smart Account Kit (TS)
- npm `smart-account-kit`: `pnpm add smart-account-kit @stellar/stellar-sdk@^17.4.0`. Node `>=22.12.0`. Package version not captured.
- "TypeScript SDK for OpenZeppelin Stellar smart accounts with passkeys, multi-signers, authorization policies, and fee-sponsored transactions."
- Signers: passkeys (secp256r1/WebAuthn), Ed25519, delegated G-addresses (`kit.signers.addDelegated`). Helpers `createWebAuthnSigner`, `createEd25519Signer`, `createDelegatedSigner`.
- Context rule types: `Default`, `CallContract(address)`, `CreateContract(wasmHash)`, `CreateContractExternalRef(owner, tag)`. "A rule with no policies requires all its signers; a rule with policies defers to them."
- Spending limit **(summary)**: `createSpendingLimitParams(spendingLimit, periodLedgers)`, `LEDGERS_PER_HOUR` 720, `LEDGERS_PER_DAY` 17,280, `LEDGERS_PER_WEEK` 120,960. Update with `spending.setSpendingLimit(amount, rule)`.
- Quick start (verbatim lines):
```ts
const kit = new SmartAccountKit({
  rpcUrl: 'https://soroban-testnet.stellar.org',
  networkPassphrase: 'Test SDF Network ; September 2015',
  accountWasmHash: 'c514d35ea67eaea9bfc1fb3327854c0c06111bc1ddebd4fe217c504c1004b9e1',
  webauthnVerifierAddress: 'CWEBAUTHN_VERIFIER_ADDRESS',
  relayerUrl: 'https://my-relayer-proxy.example.com',
  storage: new IndexedDBStorage(),
});
const { contractId, credentialId } = await kit.createWallet('My App', 'user@example.com', { autoSubmit: true });
const result = await kit.transfer('CTOKEN...', 'GRECIPIENT...', 100);
```
- Audit, quoted: "Unaudited integration software. This SDK, demo, relayer proxy, and indexer integration have not received an independent third-party security audit."

## OpenZeppelin `stellar-accounts`: verified from source

Versions: **v0.8.0** (2026-10-20) is the latest stable release. **v0.9.0-rc.1** (2026-12-04) is a release candidate. Both pin `soroban-sdk = "28.0.0"` (see stellar-core.md for the clash with SDK 30).

`Policy` trait (`packages/accounts/src/policies/mod.rs`, v0.8.0; doc comments stripped):
```rust
pub trait Policy {
    type AccountParams: FromVal<Env, Val>;
    fn enforce(e: &Env, context: Context, authenticated_signers: Vec<Signer>,
               context_rule: ContextRule, smart_account: Address);
    fn install(e: &Env, install_params: Self::AccountParams,
               context_rule: ContextRule, smart_account: Address);
    // + uninstall (per the deployments doc: verify/install/enforce/uninstall)
}
```
Spending limit (`policies/spending_limit.rs`, v0.8.0):
- Module doc, verbatim: "This policy implements spending limit functionality where transactions above the specified amount are blocked. It intersects transfer operations and enforces spending limits over a configurable rolling time window."
- `pub struct SpendingLimitAccountParams { pub spending_limit: i128, pub period_ledgers: u32 }`. Example: `spending_limit: 10_000_000, // 10 XLM in stroops`, `period_ledgers: 17280, // ~1 day in ledgers`.
- `pub fn install(e: &Env, params: &SpendingLimitAccountParams, context_rule: &ContextRule, smart_account: &Address)`
- `pub fn enforce(e: &Env, context: &Context, authenticated_signers: &Vec<Signer>, context_rule: &ContextRule, smart_account: &Address)`. It only acts on `fn_name == "transfer"`.
- `pub fn set_spending_limit(e: &Env, spending_limit: i128, context_rule: &ContextRule, smart_account: &Address)`
- `pub fn get_spending_limit_data(e: &Env, context_rule_id: u32, smart_account: &Address) -> SpendingLimitData` (fields: `spending_limit`, `period_ledgers`, `spending_history: Vec<SpendingEntry{amount, ledger_sequence}>`, `cached_total_spent`)
- Events: `SpendingLimitEnforced`, `SpendingLimitInstalled`, `SpendingLimitChanged`, `SpendingLimitUninstalled`. You can index these for a dashboard.
- Errors: `SmartAccountNotInstalled = 3220`, `SpendingLimitExceeded = 3221`, `InvalidLimitOrPeriod = 3222`, `NotAllowed = 3223`, `HistoryCapacityExceeded = 3224`, `AlreadyInstalled = 3225`, `LessThanZero = 3226`, `OnlyCallContractAllowed = 3227`.
- Constants: `MAX_HISTORY_ENTRIES = 815` (cap on transfers per window). TTL extend is 30 days.
- **The limit is in token base units of one token** (per `CallContract(token)` rule), **not fiat**. A USD-denominated budget across tokens would need an oracle. That's where lanes 2 and 3 meet.

**Recipient guard: v0.9.0-rc.1 only** (`policies/recipient_guard.rs`; not in v0.8.0). This is the "only to merchants you approve" piece:
- Verbatim: "Restricts a context rule to token transfers to an allowlist of recipients, for example a rule that lets an AI agent pay with a token. One deployment serves any number of smart accounts."
- `pub struct RecipientGuardAccountParams { pub recipients: Vec<MuxedAddress> }`. "Entries match `to` exactly, muxed ID included."
- Security warnings, verbatim excerpts: "**Only the agent's rule.** A signer that is also in another rule, such as a `Default` rule without this policy, can pay anyone through that rule." and "**Removal.** After `remove_policy`, a rule with no other policy falls back to plain signer matching."
- v0.9.0-rc.1 also adds `social_recovery.rs`.
- Not deployed by SDF/OZ on testnet as far as found. It's a release candidate, so use it at your own risk.

## Protocol 27 delegated auth (example contract)
```rust
pub fn __constructor(env: Env, signers: Vec<Address>)
fn __check_auth(env: Env, _signature_payload: Hash<32>, _signatures: (), _auth_contexts: Vec<Context>) -> Result<(), Error>
let delegates = env.custom_account().get_delegated_signers();
env.custom_account().delegate_auth(&delegate);
```
JS: `buildWithDelegatesEntry({ entry, validUntilLedgerSeq, delegates })`. Simulate, then re-simulate after adding delegates.

## Gotchas
- **Passkey RP ID**: `rpId` is the WebAuthn relying-party domain. `allowedOrigins` is "Required outside a browser". A demo on localhost vs a deployed domain needs matching config.
- **Verifier address is part of signer identity.** Changing the verifier breaks existing passkeys.
- **Shared default deployer key is public.** "Do not fund them." Use `relayerUrl`, `autoSubmit: false`, or your own `deployerSecret`.
- **v0.8.0 changed the auth digest.** v0.7.x clients can't authorize v0.8.0 accounts.
- `signatureExpirationLedgers` defaults to 720 (~1h). `timeoutInSeconds` defaults to 30.
- Policy state is keyed by `(smart_account, context_rule_id)`.
- Recording-mode simulation doesn't run `__check_auth`. Sign, then simulate again.
- "Testnet resource fees exceeded the 32-bit transaction fee limit on 2026-10-25. Each policy upload therefore used a fee bump." Deploying your own policy WASM on testnet may need a fee bump.
- OZ library: "deliberately does not manage the TTL for instance storage items".
- **Not fetched (gap):** OZ docs pages `accounts/agent-wallet` (titled "Agent Wallet (testnet)", directly relevant), `policies`, `context-rules`, `authorization-flow`. Read these first if lane 2 is chosen.
