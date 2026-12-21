# Tracks — Stellar Hacks: Full Orbit

Fetched 2026-12-21 via Chrome from https://dorahacks.io/hackathon/stellar-hacks-full-orbit/detail and /ideas.

## There are NO tracks and NO sponsor bounties

The event has **one leaderboard**. All eligible projects are scored out of 100 on the same four criteria (see event.md). The **top 10 are paid in XLM** ($3,000 / $2,000 / $1,250 / $1,000 / $750 / 5 × $400 = $10,000). No sponsor-specific prizes, track minimums or required tech were published.

> Full Orbit is the last Stellar Hacks of the year, and it is wide open. No required theme, no required tech.

The only **minimum bar** is the general submission requirement (event.md): a public repo with full source and a README, something running on Stellar testnet or mainnet with contract IDs or transaction hashes, and clear run instructions (README "How to run" or AGENTS.md) or a live link. Rules §5 adds: "If fewer than ten eligible submissions meet the Submission Requirements, the remaining prizes are not awarded."

Everything below is a **prompt, not a track**. Picking any of it earns no extra points by itself. It only feeds Innovation and Market fit.

## Prompt set 1 — "The '26 Mixtape" (Details tab, verbatim)

> Six protocol upgrades. X-Ray, Yardstick, Zipper, Adapter, Protocol 29 and Bell brought ZK-friendly cryptography, delegated auth for smart accounts, faster ledgers and post-quantum signature verification.
> Real assets, at scale. Tokenized funds and treasuries on Stellar passed $5 billion, with new launches like SAFO, SWEEP and JQQQ.
> New dollars. USDT0, USDe, MGUSD and YLDS joined USDC, EURC and PYUSD.
> Stellar got connected. Axelar, Circle CCTP and LayerZero went live, so assets and messages now move to and from other chains.
> Agents got wallets. x402 and MPP payments are live on mainnet, and the Stellar CLI has commands built for AI agents.
> Privacy got real tools. An audited Confidential Tokens library, the Stellar Private Payments preview, and verifiers for Noir and RISC Zero proofs.
> Better data. RedStone, Pyth and Chainlink joined Reflector as price oracles.
> More to plug into. Curve, Sushi, AXIS, Zenex and Templar launched, and Blend shipped v2.1.
> Smoother building. Smart Account Kit, OpenZeppelin Contracts v0.8, Stellar Registry, Scaffold Stellar, and AI dev tools like Stellar Skills and the Raven MCP server.
> Wider reach. Freighter became Varial, and MetaMask made Stellar a default network.

The Details tab also says: "something that connects two tracks from the mixtape". Here "tracks" means mixtape lanes, not prize tracks.

## Prompt set 2 — Ideas tab (https://dorahacks.io/hackathon/stellar-hacks-full-orbit/ideas), verbatim

> Need a spark? Here are directions built around what shipped on Stellar in 2026, from mild (a focused build) to wild (a moonshot). These are prompts, not requirements. Build whatever you want.

### 🟢 Mild — start here, very buildable
> **Price guard.** A small contract that reads two or three oracles (Reflector, RedStone, Chainlink), takes the median, and refuses stale or wildly different prices. Every lending app needs one.
>
> **Deposit from any chain.** Add a Circle CCTP flow to an app so a user can arrive with USDC from another chain and land on Stellar in one step.
>
> **No seed phrase, no fees.** Passkey sign-up with a smart account and sponsored transactions, wired into an app people already use.
>
> **Paid API, your choice of dollar.** Put an endpoint behind x402 and settle it in EURC or USDT0 instead of USDC.
>
> **Name it and prove it.** Publish a contract to Stellar Registry with a reproducible build, and show a "verified source" badge for it.

### 🟡 Medium — a meatier build
> **Agent wallet with real limits.** A smart account that lets an agent pay over x402 or MPP, but only within a daily budget and only to merchants you approve.
>
> **Checkout for the CLI.** A Stellar CLI plugin that pays x402 and MPP endpoints from the command line.
>
> **Put tokenized assets to work.** Billions in tokenized funds and treasuries sit on Stellar, and very little of it is used in DeFi. Build a way to borrow against one, or a clean way to exit one, using Blend, Templar, Curve or AXIS.
>
> **Agent payments dashboard.** Public trackers don't cover x402 and MPP payments on Stellar yet. Index them and show the numbers.
>
> **Yield router.** Move a balance between vaults and lending pools (DeFindex, Blend, Spectra) based on live rates, with clear risk labels.

### 🟠 Spicy — more moving parts
> **Quantum-safe account.** A smart account that verifies ML-DSA signatures, new in Protocol 30.
>
> **Confidential token wallet.** A client for the Confidential Tokens library: generate proofs in the browser, track balances, and give an auditor a view key.
>
> **One update, whole fleet.** A contract factory that upgrades every instance at once using Protocol 28's shared executables.
>
> **One contract, a million deposit addresses.** Use muxed contract addresses to give every user their own deposit address on a single contract.

### 🔴 Wild — moonshots
> **A market Stellar doesn't have yet.** A prediction market, an options venue or a collateral-backed stablecoin, with proper oracle guards.
>
> **Pay per token.** Streaming micropayments for AI inference over MPP payment channels, metered by the second or by the token.
>
> **Cross-chain treasury agent.** An agent that moves funds between chains over CCTP, LayerZero and Axelar under a spending policy a human sets.

### Already built (a lot) — saturation list, verbatim
> These showed up many times in this year's hackathons. They can still win, but originality is judged against what already exists: shielded pools and mixers, x402 paywalls, agent registries and marketplaces, ZK KYC gates, proof-of-reserves demos, and Battleship or poker clones.

> Remember: these are prompts, not requirements. A sharp, working "mild" project beats an unfinished moonshot.

**Note for idea-forge:** The saturation list directly depresses Innovation (25). A plain "x402 paywall" is on it. The mild prompt "Paid API, your choice of dollar" is an x402 paywall with a twist, so it would need a real differentiator.

## The campaign's target lanes (from the kickoff), mapped to prompts

These are the user's chosen lanes for idea-forge. They are **not** event tracks.

| Lane | Matching Ideas-tab prompt(s) | Sponsors to read (deep) |
|---|---|---|
| 1. Tokenized assets put to work in DeFi | 🟡 "Put tokenized assets to work" (Blend, Templar, Curve, AXIS); 🟡 "Yield router" | sponsors/blend.md, sponsors/templar.md, sponsors/shallow.md (Curve, AXIS, DeFindex/Spectra) |
| 2. Agent payments with spending limits | 🟡 "Agent wallet with real limits"; 🟡 "Checkout for the CLI"; 🔴 "Pay per token" | sponsors/agent-payments-x402-mpp.md, sponsors/smart-account-kit.md (incl. OpenZeppelin smart-account policies) |
| 3. Oracle price guard | 🟢 "Price guard"; 🔴 "A market Stellar doesn't have yet … with proper oracle guards" | sponsors/oracles.md |

Cross-cutting dev tooling (all lanes): sponsors/stellar-core.md (CLI, SDKs, Scaffold Stellar, Registry).
