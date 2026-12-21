# Resource pack: Stellar Hacks: Full Orbit (DoraHacks)

Extracted 2026-12-21 by resource-extractor (Step 0a), seat tier `top` (claude-opus-5-5), effort high.
Event URL: https://dorahacks.io/hackathon/stellar-hacks-full-orbit/detail · Project repo: `Dotman-Bei/stellar-hacks-full-orbit-2026`

## Read this first (load-bearing facts)
- **Deadline:** 2026-12-29 21:00 UTC+1 = **20:00 UTC** = **21:00 WAT**. Cross-checked against the API `timeline_end`. "The DoraHacks countdown is the official clock. Late submissions are not accepted."
- **No tracks or bounties.** One leaderboard; top 10 paid in XLM ($3,000 / $2,000 / $1,250 / $1,000 / $750 / 5 × $400 = $10,000).
- **Judging (/100):** Working product **30** · Innovation **25** · Market fit **25** · Code quality **20**. Tie-break: Working product. "Claims the judges can't confirm count as not done."
- **Only work done during the submission period (from 2026-12-14) is scored.** The repo as it stood at the deadline is judged. It must be **public** with full source, a README "How to run" or AGENTS.md, and contract IDs or tx hashes on testnet or mainnet. Video optional.
- **Eligibility flag:** excludes Cuba, Iran, North Korea, Syria, Russian-controlled Ukraine regions, any comprehensively US-sanctioned place, sanctions-listed persons, and anyone living where holding crypto is illegal or unlicensed. Winners pass **Didit** KYC (gov ID + selfie + watchlists) within 14 days and file W-9 or **W-8BEN**. Tax may be withheld.
- **⚠ Version conflict:** the event pins **Stellar CLI 30.0.1 / soroban-sdk 30.0.0 / JS SDK 17.4.0 / Node ≥22.12** (Protocol 30 on both networks). The kickoff and local machine have **CLI 28.1.0**. **OpenZeppelin stellar-contracts v0.8.0 pins soroban-sdk 28.0.0.** The architect must resolve this (stellar-core.md).
- **⚠ Saturation:** all three target lanes already have many Full Orbit-period repos, and lanes 2 and 3 face first-party or audited incumbents (prior-art.md).

## Contents

| File | What |
|---|---|
| [event.md](event.md) | Verbatim rules: deadline, submission, judging weights, prizes, eligibility, verification, payment, tax, licence, testnet/mainnet, version pins |
| [tracks.md](tracks.md) | "No tracks" stated plainly; the '26 Mixtape lanes and the Ideas tab (mild → wild + "Already built") as prompts; kickoff lanes mapped to sponsor files |
| [sponsors/stellar-core.md](sponsors/stellar-core.md) | Versions table, faucet, CLI agent commands, Scaffold Stellar, Stellar Registry, SDK pin clash |
| [sponsors/oracles.md](sponsors/oracles.md) | Reflector / RedStone / Pyth / Chainlink (+ Band, DIA): mainnet + testnet IDs, SEP-40 and Chainlink/RedStone signatures, Blend's oracle check |
| [sponsors/agent-payments-x402-mpp.md](sponsors/agent-payments-x402-mpp.md) | x402 + MPP: packages, facilitators, testnet USDC, code, gotchas; CLI allowances |
| [sponsors/smart-account-kit.md](sponsors/smart-account-kit.md) | Smart Account Kit + OZ smart-account policies: testnet policy IDs, verified spending-limit and recipient-guard API |
| [sponsors/blend.md](sponsors/blend.md) | Blend v2/v2.1: testnet + mainnet IDs, verified `submit`/`Request`/`deploy`/`ReserveConfig`, oracle requirement |
| [sponsors/templar.md](sponsors/templar.md) | Templar Precept: Blend-lineage, testnet registry IDs, oracle aggregator (prior art for lane 3), roadmap |
| [sponsors/shallow.md](sponsors/shallow.md) | Curve, AXIS, Zenex, DeFindex, Spectra, Soroswap/Sushi, XOXNO, CCTP, LayerZero, Axelar, USDT0, issuance stack, Confidential Tokens, SPP, Noir, RISC Zero, Varial, Wallets Kit, Skills/Raven |
| [prior-art.md](prior-art.md) | 8 past SDF DoraHacks editions' winners + a GitHub competitor sweep per lane |

## TESTNET availability at a glance

| Component | TESTNET deployment | Faucet / access |
|---|---|---|
| Stellar network (P30) | yes | Friendbot via `stellar keys generate --fund` or Lab (XLM only) |
| Circle testnet USDC (SAC `CBIELTK6…DAMA`) | yes | https://faucet.circle.com ("Stellar Testnet") after a trustline |
| x402 (OZ facilitator) | yes | needs an API key from `channels.openzeppelin.com/testnet/gen` (user's call) |
| MPP | yes | Circle USDC faucet |
| Smart Account Kit / OZ policies v0.8.0 | yes (spending-limit, threshold, verifiers) | Friendbot; relayer needs a Channels API key |
| OZ recipient guard | **no** (v0.9.0-rc.1 source only) | self-deploy |
| Blend v2 | yes (blend-utils `testnet.contracts.json`) | **no faucet found** for its mock tokens |
| Templar Precept | yes (test-fixture set, 2026-10-05) | none documented |
| Reflector | yes (3 feeds) | free (Pulse) |
| RedStone | partial (MultiFeed adapter + BTC/ETH; **no SEP-40 on testnet**) | free |
| Chainlink Data Feeds | yes (proxy) | free; `data_id`s not captured |
| Pyth | yes (verifier) | **subscription / 14-day trial** (user's call) |
| AXIS | yes (demo) | n/a |
| Curve, Zenex, USDT0 | **no / not documented** | n/a |
| CCTP, Axelar | yes | n/a |

## Provenance (every source)

Tools: **Chrome** = claude-in-chrome rendered page (get_page_text / in-page JS) · **gh** = `gh api` read of GitHub source or README · **WF-agent** = web-fetch subagent (WebFetch), which is a secondary extraction · **WS** = WebSearch result snippets (secondary). Fetch date for all: **2026-12-21**.

| # | Source | Tool | P/S | Confidence / gaps |
|---|---|---|---|---|
| 1 | https://dorahacks.io/hackathon/stellar-hacks-full-orbit/detail | Chrome | Primary | High. Full text captured |
| 2 | …/resources | Chrome | Primary | High. Full link list captured |
| 3 | …/ideas | Chrome | Primary | High. Verbatim |
| 4 | …/rules ("Official Rules", last updated Dec 9, 2026; same page as the Details "Official Rules" link) | Chrome | Primary | High. Verbatim. Re-check before submitting (§12: rules can change) |
| 5 | https://dorahacks.io/api/v1/hub/hackathons/stellar-hacks-full-orbit | Chrome (in-page fetch) | Primary | High. Deadline cross-check |
| 6 | …/build (Builds tab) | Chrome | Primary | **Gap:** builds list private |
| 7 | https://dorahacks.io/org/3096 + `/hackathon/<slug>/winner` ×7 | Chrome | Primary | High. ZK Gaming winner page partial |
| 8 | https://developers.stellar.org/docs/networks/software-versions | Chrome | Primary | High |
| 9 | https://developers.stellar.org/docs/data/oracles/oracle-providers | Chrome | Primary | High. Chainlink `data_id`s not captured |
| 10 | github.com/reflector-network/reflector-contract (oracle/src, README) | gh | Primary | High |
| 11 | github.com/smartcontractkit/chainlink-stellar (data_feeds_proxy.rs) | gh | Primary | High |
| 12 | github.com/redstone-finance/redstone-oracles-monorepo (stellar-connector contracts) | gh | Primary | Medium. Signatures only; DECIMALS value not read |
| 13 | github.com/blend-capital/blend-contracts-v2 (contract.rs, actions.rs, pool.rs, storage.rs, pool_factory.rs) | gh | Primary | High. Read from `main`; v2.1 diff unknown |
| 14 | docs.blend.capital/mainnet-deployments, /pool-creators/general.md; blend-utils testnet.contracts.json; blend-sdk-js README | WF-agent | Secondary | Medium. v2.1 notes, backstop threshold and faucet not found |
| 15 | github.com/OpenZeppelin/stellar-contracts @v0.8.0 and @v0.9.0-rc.1 (policies, Cargo.toml, releases) | gh | Primary | High |
| 16 | github.com/stellar/smart-account-kit README + deployments doc; developers.stellar.org smart-wallets, openzeppelin-relayer, guestbook, delegate-auth; docs.openzeppelin.com smart-account; OZ Channels guide | WF-agent | Secondary | Medium. README truncated; "(summary)" items unverified; OZ agent-wallet page not read |
| 17 | developers.stellar.org agentic-payments/x402, x402/built-on-stellar, mpp, mpp/charge-guide, cli/agent-cli (+ pay-for-apis-x402, delegate-spending), plugins-list | WF-agent | Secondary | Medium. Package versions, MPP channel IDs and EURC/USDT0 testnet IDs not found |
| 18 | https://www.templarfi.org/blog/precept; docs.precept.templarfi.org (index, official-markets, developers/contracts) | Chrome | Primary | High. "Integrate with a market" page not read |
| 19 | github.com/Templar-Protocol/precept registry/testnet.jsonl, mainnet.jsonl | gh | Primary | High for IDs; medium on whether testnet is usable (fixture set) |
| 20 | github.com/stellar-registry/contracts, /cli READMEs; github.com/stellar-scaffold/cli README + latest release | gh | Primary | High. Registry contract IDs not found |
| 21 | Shallow pages (Curve, AXIS, Zenex, DeFindex, Spectra, Soroswap, XOXNO, CCTP, LayerZero, Axelar, USDT0, issuance stack, OZ Confidential, SPP, rs-soroban-ultrahonk, RISC Zero, ZK docs, Varial, Wallets Kit, Skills, Raven) | WF-agent | Secondary | Medium. XOXNO HTTP 403; LayerZero testnet ID not found |
| 22 | stellar.org/blog/ecosystem/stellar-defi-security-standards-and-best-practices | WF-agent | Secondary | Medium |
| 23 | GitHub repo search, 8 lane queries | gh | Secondary (self-descriptions) | Low–medium. Repos not audited |
| 24 | WebSearch: past Stellar Hacks winners | WS | Secondary | Low. Pointers only (São Paulo summit, Istanbul) |

## Known gaps (do not fill by guessing)
1. This event's 651 submissions are private.
2. Blend v2.1 change list; backstop activation threshold value; Blend testnet token faucet.
3. Chainlink Stellar feed `data_id` values; the Chainlink SEP-40 adapter's address; the RedStone `DECIMALS` value.
4. Package versions for `@x402/*`, `@stellar/mpp`, `mppx`, `smart-account-kit`, `@blend-capital/blend-sdk`. Check npm at build time.
5. MPP one-way-channel contract IDs; EURC testnet asset ID.
6. Whether the x402 facilitator accepts smart-account (C-address) payers.
7. OZ docs `accounts/agent-wallet` ("Agent Wallet (testnet)"), plus the policies, context-rules and authorization-flow pages.
8. Stellar Registry deployed contract IDs; the Nov 12 dev meeting notes.
9. XOXNO docs (403); Precept "Integrate with a market" page; full ZK Gaming winners.
10. Stellar Ecosystem DB (lumenloop) not mined for prior art.

## Not done, by design (read-only extraction)
No logins, no sign-ups, no API keys requested (OZ Channels, Pyth, Soroswap, Raven OAuth), no forms, no wallet connections, no funds moved. The "Unregister" button on the event page was not touched.
