# Stellar core: protocol, Soroban, CLI, SDKs, Scaffold Stellar, Stellar Registry, faucet

Fetched 2026-12-21. Confidence is marked per section.

## TESTNET / faucet summary
- **TESTNET:** yes. Testnet activated Protocol 30 on Nov 3, 2026 at ledger 5,540,313. Mainnet followed on Nov 23, 2026 at ledger 65,633,432 (software-versions page).
- **Faucet:** Friendbot. Use `stellar keys generate <name> --network testnet --fund`, or https://lab.stellar.org/account/fund (Lab: "fund testnet accounts"). This gives **XLM only**. For testnet USDC, add a trustline, then use https://faucet.circle.com and pick "Stellar Testnet" (source: MPP charge guide, via a web-fetch agent).
- Testnet resets can wipe contracts. The Axelar docs note a redeploy under a new chain name after a reset.

## Versions — the live table (Chrome, https://developers.stellar.org/docs/networks/software-versions)

Protocol 30 "Bell", **Mainnet, November 23, 2026**:

| Software | Version |
|---|---|
| Smart Contract Rust SDK (`soroban-sdk`) | **30.0.0** |
| Stellar CLI | **30.0.1** |
| Stellar RPC | v30.0.1 |
| JS Stellar SDK (`@stellar/stellar-sdk`) | **v17.4.0** |
| Smart Contract Host Environment | 30.0.1 |
| Testnet passphrase | `Test SDF Network ; September 2015` |
| Mainnet passphrase | `Public Global Stellar Network ; September 2015` |

Bell features: Muxed Contract Addresses (CAP-84), ML-DSA host functions (CAP-87), millisecond close times (CAP-88).
Page note, verbatim: "A contract built with a Smart Contract Rust SDK for a newer protocol than a network runs fails to upload on that network."

**⚠ Local toolchain vs event pin:** CLI **28.1.0** is installed (tollgate). The event says "Use Stellar CLI 30.0.1, Soroban Rust SDK 30.0.0 and JavaScript SDK 17.4.0 (Node 22.12 or later)". CLI 28.1.0 was the CLI for Protocols 28 and 29. The agent-CLI docs say "Verified against `stellar-cli` 28.1.0". Upgrading is the architect's or user's call.

**⚠ SDK pin clash (verified from source):** OpenZeppelin `stellar-contracts` **v0.8.0 and v0.9.0-rc.1 both pin `soroban-sdk = "28.0.0"`** in the workspace Cargo.toml (github.com/OpenZeppelin/stellar-contracts, tags v0.8.0 and v0.9.0-rc.1). A contract that depends on OZ crates is therefore on soroban-sdk 28.x, not 30. A 28.x contract uploads fine to a P30 network, because older SDKs are accepted. But you can't mix OZ v0.8 crates with `soroban-sdk = 30` in one crate graph without two SDK versions. Decide the SDK per contract.

## Protocol upgrades of 2026 (Resources tab)
- P25 "X-Ray" (Jan): BN254 + Poseidon host functions
- P26 "Yardstick" (May): contracts create trustlines/accounts, TTL control, more BN254 math
- P27 "Zipper" (Jul): delegated auth for smart accounts (CAP-71). Example: https://developers.stellar.org/docs/build/smart-contracts/example-contracts/delegate-auth
- P28 "Adapter" (Sep): faster ledgers, externally managed executables (CAP-85, "one update, whole fleet"), sparse maps
- P29 (Oct): security-only, no CAPs
- P30 "Bell" (Nov): muxed contract addresses, ML-DSA, ms timestamps

## Stellar CLI for agents (via web-fetch agent; source https://developers.stellar.org/docs/tools/cli/agent-cli)
Commands: `stellar skill`, `stellar doctor`, `stellar token balance|transfer|approve|allowance|transfer-from|decimals|name|symbol`, `stellar keys generate <n> --network testnet --fund`, `stellar contract id asset --asset USDC:<issuer> --network testnet`, `stellar tx fetch result|events --hash`, `stellar ledger latest --output json`.
- `token approve --amount <smallest unit> --expiration-ledger <LEDGER>` gives a native allowance with a cap and an expiry. "a day is about 17280 ledgers".
- "the `stellar` binary has no x402 command" (pay-for-apis-x402 guide). An x402 CLI plugin would be new, but see prior-art.md (`JosueBrenes/stellar-agent-pay` is listed on the plugins page).
- The plugins page lists community plugins. How to build a plugin: Scaffold and Registry ship as `stellar <name>` plugins (installed binaries named `stellar-<name>`, e.g. `stellar-registry-cli` → `stellar registry`; `stellar-scaffold-cli` → `stellar scaffold`). I inferred that naming from those two READMEs; the plugins page didn't state the mechanism.

## Scaffold Stellar (GitHub README, stellar-scaffold/cli; latest release `stellar-scaffold-cli-v0.0.34`, 2026-10-25)
- Install: `cargo binstall stellar-scaffold-cli` or `cargo install --locked stellar-scaffold-cli`. On Windows, install cargo-binstall with its PowerShell instructions.
- `stellar scaffold init my-project` → `npm install` → `npm run dev`. "`init` copies `app/.env.example` to `app/.env`". Contracts, frontend and typed clients in one project. Contract-to-registry publishing is integrated.
- Docs: https://developers.stellar.org/docs/tools/scaffold-stellar · https://scaffoldstellar.com/docs

## Stellar Registry (GitHub: stellar-registry/contracts, /cli, /ui, /indexer; Apache-2.0)
- "On-chain smart contracts for the **Stellar Registry** — the infrastructure layer between 'I wrote a smart contract' and 'the ecosystem can safely use my smart contract.'"
- Does: register names, publish Wasm with versioning, deploy named instances, fetch binaries and metadata, deploy stats, ownership and redeploy, **name accounts** (G-addresses and smart accounts).
- CLI: `cargo install --locked stellar-registry-cli`, then
  `stellar registry publish --wasm target/stellar/local/my_contract.wasm --wasm-name my-contract`
  `stellar registry deploy ...` (constructor args after `--`)
  `stellar registry create-alias my-contract-instance`
- Introduced at the Nov 12 developer meeting: https://developers.stellar.org/meetings/2026/11/12 (not fetched).
- **Gap:** Registry contract IDs on testnet/mainnet weren't found in the READMEs. The CLI presumably resolves them per network; read stellar-registry/cli source or the docs if needed.
- Ideas-tab prompt "Name it and prove it" is reproducible build + verified-source badge.

## RPC / data
- RPC `queryEvents` (beta): https://developers.stellar.org/docs/data/apis/rpc/api-reference/methods/queryEvents
- Testnet RPC: `https://soroban-testnet.stellar.org` (used in the Smart Account Kit and AXIS examples).
- Fuzzing guide: https://developers.stellar.org/docs/build/guides/testing/fuzzing (relevant to Code quality, 20 pts).

## AI dev tooling (shallow; via web-fetch agent)
- Stellar Skills: `/plugin marketplace add stellar/stellar-dev-skill` → `/plugin install stellar-dev@stellar-dev`. Docs MCP `https://developers.stellar.org/mcp` (no sign-in).
- Raven MCP: `https://raven.stellar.org/mcp` (OAuth sign-in, ToS acceptance; tools `search`, `execute`). **Not connected by this session.** Connecting it is the user's choice.
- `llms.txt`: https://developers.stellar.org/llms.txt
