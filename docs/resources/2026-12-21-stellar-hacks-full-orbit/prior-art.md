# Prior art: past Stellar Hacks winners and shipped competitors

Fetched 2026-12-21. Winners come from each event's DoraHacks `/winner` tab (Chrome). Competitors come from `gh search repos` (GitHub, 2026-12-21; descriptions truncated). This pack lists names and one-liners only. **Repos were not audited.** A repo's README claims aren't verified.

## The event's own "Already built (a lot)" list (Ideas tab, verbatim)
> shielded pools and mixers, x402 paywalls, agent registries and marketplaces, ZK KYC gates, proof-of-reserves demos, and Battleship or poker clones.

## This edition's submissions: GAP
https://dorahacks.io/hackathon/stellar-hacks-full-orbit/build shows **651 builds**, but "Private Builds list. Submissions are set private by the hackathon organizer." They aren't viewable. GitHub repos that self-label as Full Orbit entries are listed under the lanes below.

## Past editions (SDF org page https://dorahacks.io/org/3096, all "Winner Announced")

| Edition (slug) | Builds | Pool | Winners (place: name, one-line) |
|---|---|---|---|
| Stellar Hacks: Real-World ZK (`stellar-hacks-zk`) | 344 | $10k | 1 **Wraith**: "ZK Privacy on Stellar" · 2 **ANCHORSHIELD**: ZK proofs of KYC, sanctions-clearance and eligibility, a wallet-bound passport · 3 **Umbra Wallet**: confidential wallet with auditor key, private swap and private lending · 4 **zkProofofReserve**: on-chain solvency for issuers · 5 **Tukar**: private cross-border remittance with shielded USDC |
| Stellar Hacks: Agents (`stellar-agents-x402-stripe-mpp`) | 262 | $10k | 1 **Cards402.com**: "Stellar powered OWS wallets for Agents with full spend management and instant real Visa card issuance" · 2 **clevercon**: agent marketplace; Soroban contracts "enforce on-chain budgets"; x402/MPP streaming · 3 **RenderGate**: pay-per-render headless browser API over x402 · 4 **x402-mcp-stellar-template**: drop-in x402 middleware for Node and Python · 5 **TollPay**: "Stripe for MCP Servers", per-call USDC micropayments |
| Stellar Hacks: ZK Gaming (`stellar-hacks-zk-gaming`) | 99 | $10k | Page rendered partially. Only 2nd place captured: **xray.games**, a trustless arcade with ZK-proven skill (gap: other places) |
| Scaffold Stellar Hackathon (`scaffoldstellar`) | 63 | $10k | 1 **Splicers**: NFT battles from verifiable random oracle data · 2 **No Loss Lottery**: DeFi-yield lottery · 3 **Streamr**: payment streams and subscriptions in stablecoins · 4 **SAMPLED**: music sample marketplace · 5 **Secureflow**: freelancer escrow and disputes |
| Stellar Hacks: KALE x Reflector (`stellar-hacks-kale-reflector`) | 46 | $12k | 1 **xbid.ai**: multi-LLM trading agent, delta-neutral with AMM-hedged borrows · 2 Kale Farmers Market · 3 Not Circle of Trust (game) · 4 Kale Grab Rush (arcade) · 5 **Reflector TradeBet**: trailing stops plus prediction markets on Reflector data · 6 Top Kale (holder rankings) · 7 **Stratum**: multisig made simple · 8 Kale on Zenex (perps) · 9 **ARS Price Arena**: ARS volatility betting · 10 CouvePIX (PIX wallet) |
| Stellar Hacks: Swaps and Vaults with PaltaLabs (`stellar-hacks-paltalabs`) | 27 | n/a | 1 **DeFi Quest**: onboarding · 2 **Verbex**: MCP agentic DeFi assistant (Blend, Soroswap, DeFindex) · 3 **Soroswap Pro Trader**: limit orders |
| Stellar Hacks: Blend (`stellar-hacks-blend`) | 39 | $6k | 1 **Blend Pool Creator**: launch custom Blend pools · 2 **Comet x Hoops Finance**: backstop swap UI · 3 **YieldBack.Cash**: "Blend Coupon Bond" |
| Stellar Build Better Hackathon (`build-on-stellar`) | 84 | n/a | 1 **PayZoll_Stellar**: payroll · 2 **StellarFinance**: on-chain advisory · 3 **Soroban to MCP Server + Policy Signers Playground**: Soroban contracts as MCP servers |

Other non-DoraHacks results (WebSearch, secondary):
- **Stellar Builder Summit, São Paulo** (Aug 2026, 12 winners across 6 tracks). Per the Aug 13 dev meeting notes (https://developers.stellar.org/meetings/2026/08/13, not fetched): winner "Stellar Memory"; second "a CLI plugin that lets an AI agent safely call a Soroban contract, gated by an on-chain policy".
- **Stellar Pro Hackathon (Istanbul)**, 1st place **Pera Wallet**: repo `feyyazcigim/pera-wallet`, "Agentic wallet that allows users to set spending limits, auto yield and cross-…"
- Stellar Agents hackathon: "around 600 hackers submitting over 260 projects" (Apr 23 dev meeting, via search).

**Judge-pattern note (inference, not a published rule):** Agents-edition winners skew toward products with a concrete buyer and live payments (cards, render API, MCP tolls), not pure infrastructure. The ZK winners all have compliance or real-world framing.

## Competitor sweep by target lane (GitHub, 2026-12-21)

### Lane 3: oracle price guard (**very saturated**; ≥10 Full Orbit-period repos in the last week)
- **Templar Precept proxy oracle aggregator** (mainnet, Halborn-audited): median of Chainlink, Pyth and RedStone, circuit breakers, stale rejection, plus a SEP-40 pool oracle adapter (templar.md). *The incumbent.*
- Stellar-Unified-Price-Oracle/…-Aggregator-API-Contract (2026-11-26, ★9) and …-Frontend- (2026-12-12, ★13): unified multi-source aggregator
- nauquu/median-guard (12-16): quorum median, Reflector + RedStone, circuit breaker
- eogrdmin-ops/stellar-triguard (12-20): median + staleness + deviation over Reflector…
- Scramers/orbitguard (12-19): multi-oracle median and circuit breaker with a GuardedTreasury demo
- BriefFactory/stellar-price-guard (12-14): median price guard
- vincentofweb3/parallax (12-17): "Price guard for Stellar lending pools (SEP-40). Reads Reflector, RedStone and Chainlink"
- jf-cmyk/stellar-guarded-feed (12-14): "A price oracle a Blend pool can read directly: signed stock, ETF, crypto and gold prices … guarded"
- NunaLabsDev/pulseguard (12-20): "Universal SEP-40 Multi-Oracle Aggregator & Fail-Closed Circuit Breaker … Protocol 30"
- hoanlv214/triad-guard (12-17): price guard plus a lock-after-close prediction market
- Ivylegend/guarded-markets (12-20): oracle-guarded binary prediction markets
- OltaFinance/olta-stellar-contracts (12-19): basket vaults with an oracle median
- 0xLiaru/trato-orbit (12-17): trade deals with a multi-oracle FX guard
- pulsar-oracle/pulsar-contracts (11-09), AyushmanGupta21/Parallax (04-30): prices API and oracle indexer

### Lane 2: agent payments with spending limits (**very saturated**)
- Past winners: Cards402 (1st, Agents), clevercon (2nd, "on-chain budgets"), Pera Wallet (Istanbul 1st, "spending limits"), the São Paulo 2nd (policy-gated agent CLI plugin)
- OZ is shipping the primitives: spending-limit policy (v0.8.0, deployed on testnet) and recipient guard (v0.9.0-rc.1)
- JosueBrenes/stellar-agent-pay: CLI plugin, "x402 paid HTTP resources with USDC under an auditable spending policy" (listed on the official plugins page)
- ArbitrageScanner/stellar-agent-wallet (11-06): "OpenZeppelin smart account with a 5 USDC/day spending-limit p[olicy]"
- Prasannaverse13/agent-allowance (12-20), wx123ai/orbitguard-stellar (12-21), putriwindiasty22/stellar-agent-pay (12-14, "Stellar Hacks: Full Orbit"), agusher21/agent-wallet (12-10, "Full Orbit entry"), 0xshobha/taskpurse (12-14), synacktraa/stellar-allowance (09-28)
- kshsbbsn/leash-stellar-agent-wallet (12-17): "daily USD budget, merchant allowlist, oracle price guard" (this one combines lanes 2 and 3)
- nehaiqoo-source/leash (12-21): x402 + MPP seller kit, on-chain daily limits, dashboard
- samjay8/tessera-agent-pay (12-21), kaustubh76/bestex (12-16, "2-oracle floor in `__check_auth`"), kaankacar/woxie (12-09, agentic smart wallet on Varial), Zhekinmaksim/OrbitSafe (04-12), Andy00L/x402-autopilot (04-12), mpprouter/stellar-agent-wallet-skill (10-17), DelegoLabs/Delego (11-25, ★12)

### Lane 1: tokenized assets put to work in DeFi (**less crowded, but a strong direct hit exists**)
- **Templar Precept** deJAAA/USDC market (mainnet): RWA as collateral, institutional
- **Ballast667/ballast-contracts + ballast-sdk** (2026-12-09): "Soroban contracts that let Blend accept tokenized funds as collateral and liquidate through fund redemption", plus "NAV reports and fund-collateral liquidations". *This is the Ideas-tab prompt almost verbatim.*
- CryptoZephyr/firebreak (2026-12-21): "Dedicated Soroban collateral pods and SDK for regulated Stellar RWAs, isolating issuer freezes and clawbacks"
- ossify-protocol/ossify-core (11-06): shared `RwaCollateral` trait
- Iyrah/Pledge (07-14): NFTs and RWAs as collateral; Trust-Analysis RWA CDP (07-13)
- Blend hackathon winners: Blend Pool Creator, YieldBack.Cash

**White-space hints for idea-forge (observations, not recommendations):** Few repos target the **exit** half of lane 1 ("a clean way to exit one"), RWA-specific liquidation or redemption-queue mechanics, or wiring the **issuer-flag reality** (auth-required, clawback) into DeFi. Firebreak is the closest on flags. Lanes 2 and 3 as stand-alone products are crowded and face an audited incumbent (Precept aggregator) or a first-party primitive (OZ policies).

## Gaps
- Full ZK Gaming winner list; the winner tab rendered only partially.
- The Stellar Ecosystem DB (https://github.com/lumenloop/stellar-ecosystem-db), the event's "find existing work" resource, wasn't mined.
- No repo was cloned or run, so their claimed functionality is unverified.
