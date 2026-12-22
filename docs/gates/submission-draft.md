# Submission draft: Afterhours (Stellar Hacks: Full Orbit, DoraHacks BUIDL)

Pre-filled by the architect (Stage 4, 2026-12-21) from the brief (`docs/idea-forge/2026-12-21-afterhours-brief.md`), the spec
(`docs/superpowers/specs/2026-12-21-afterhours-design.md`) and the resource pack (`docs/resources/2026-12-21-stellar-hacks-full-orbit/event.md`).
The Step-3 gate-concierge resolves every `TBD-post-build:` line at the closing pass and pastes this into the platform. Nothing else is deferred.

## Event requirements this submission must meet (event.md, Details tab and Rules §4)

- A **public** GitHub repository with the full source and a README covering what it does, who it is for, and how to run it, saying what is
  unfinished or mocked. The repo `Dotman-Bei/afterhours` is private today; flipping it public is a closing-pass gate.
- Something that runs on Stellar testnet or mainnet, with contract IDs or transaction hashes judges can verify.
- Clear run instructions or a live link. A demo video is optional (`mandatory_video_link: false`); the git repo link is mandatory.
- Deadline: 2026-12-29 20:00 UTC (21:00 WAT). Only work done after 2026-12-14 is scored; the repo as it stood at the deadline is judged.

## Form fields

**BUIDL name:** Afterhours

**One-liner (tagline):** An LP-funded, issuer-authorized exit desk: sell tokenized-fund shares for dollars at a guarded NAV, any hour, in one ledger.

**Track:** none. The event has one leaderboard and no tracks or bounties. Lane (for the description and tags): "Put tokenized assets to work",
the exit half.

**Tags:** Stellar, Soroban, Rust, DeFi, Stablecoins, RWA, tokenized funds

**GitHub repository:**
TBD-post-build:public-repo-url (expected https://github.com/Dotman-Bei/afterhours once it is public)

**Live link:**
TBD-post-build:live-link (the deployed web app: the landing page at /, the exit window at /app/ and its Run the story panel at /app/#run, published at the closing pass)

**Demo video:** optional, not produced (Step 2.5 skipped by strategy).

**Team:** solo builder (GitHub `Dotman-Bei`), working with an AI build pipeline (architect, executor agents and reviewers, all Claude).

**Tech stack:** Soroban smart contracts in Rust on soroban-sdk 30.0.0 (Protocol 30), built with Stellar CLI 30.0.1; Stellar Asset Contracts with
issuer flags (`AUTH_REQUIRED`, `AUTH_REVOCABLE`, `AUTH_CLAWBACK_ENABLED`); a SEP-40-shaped NAV feed; TypeScript on Node 22 with
`@stellar/stellar-sdk` 17.4.0 and Soroban RPC for the one-command testnet demo; proptest property tests and vitest unit tests; a web app in
Vite and React: a landing page, a read-only exit window on the reference desk, and a Run the story panel that runs the demo's story on
testnet in the visitor's browser, on the same `@stellar/stellar-sdk` 17.4.0, with throwaway keys that Friendbot funds.

**Contract IDs (testnet reference run):**
TBD-post-build:reference-run-contract-ids (desk, NAV feed, MOCKFUND SAC, TESTUSD SAC, from `deployments/testnet.json`)

**Transaction hashes judges can open:**
TBD-post-build:reference-run-tx-hashes (exit-a, exit-b-refused, exit-c, redeem-inventory, settle, lp-withdraw, from `deployments/testnet.json`)

**Optional scope that shipped:**
TBD-post-build:shipped-optionals (list only what landed: #4 `reconcile()`, #5 `redeem()`, #6 the Circle USDC run, the web exit window, the landing page, the Run the story panel's in-browser run on testnet with its record in `docs/evidence/browser-run-testnet.json`)

**Circle USDC reference run (#6, only if it shipped):**
TBD-post-build:circle-reference-ids (desk contract ID and exit tx hash, from `deployments/testnet-circle.json`)

## Description (long form)

**The problem.** Stellar holds billions of dollars in tokenized funds and treasuries, and their holders can leave only through the issuer's
redemption window: business days, cut-off times, settlement the next business day. The shares are permissioned (auth-required, clawback),
so they cannot simply be sold on a thin market. A treasury that needs dollars on a Sunday, a wallet paying out a user, or a lending
protocol's liquidator has no on-chain exit.

**What Afterhours does.** Afterhours is a Soroban contract that stands between the holder and that window.

- A holder calls `exit(seller, shares, min_out)` and receives NAV minus a flat fee (10 bps in the demo) in dollars, in the same transaction.
- Liquidity providers deposit dollars. They earn the exit fee plus the fund's NAV accrual on the shares the desk holds until the issuer settles.
- The desk refills itself: `redeem_inventory` sends its shares to the issuer, where the transfer burns them, and books a receivable at that
  moment's NAV. The issuer's transfer agent pays it with `settle`, which pays exactly the stored amount.
- The issuer keeps control. The desk holds shares only because the issuer authorized its contract address. A holder the issuer freezes
  cannot exit, and deauthorizing the desk stops it.
- Every sale reads an issuer-pushed NAV (a SEP-40-shaped subset: `lastprice` plus a timestamp). The desk refuses a missing, non-positive or
  stale price, and refuses a price that moved past a bound until the operator re-anchors it.

**The demo (one command, no keys).** `npm ci && npm run demo` runs the whole story on testnet from fresh Friendbot accounts. It prints a
stellar.expert link for every transaction.

1. An LP deposits 25,000 TESTUSD.
2. Holder A sells 10,000 MOCKFUND and receives 9,990 TESTUSD in one ledger.
3. The issuer freezes holder B, and B's exit, signed before the freeze, fails on-chain with the desk's `SellerNotAuthorized`.
4. Holder C sells 2,000 MOCKFUND.
5. The desk redeems its 12,000 shares through the issuer.
6. The issuer settles on a simulated next business day.
7. The LP withdraws at a profit.

The same 10,000 shares that the issuer's window answers "next business day" exit in one ledger.

**Try it in the browser.** The web app has a landing page at `/` and an exit window at `/app/` with read-only views of the reference desk
on testnet. Its Run the story panel (`/app/#run`) plays the same story, with the same checks, on a fresh mock fund and desk when the
visitor presses Run: real testnet transactions, signed in the visitor's browser by throwaway keys that Friendbot funds. The keys are held in
memory only, nothing is stored and no wallet is connected. A recorded browser run (18 transactions, 2026-12-22T14:57:04.244Z)
is committed in `docs/evidence/browser-run-testnet.json` and is re-checked offline by `npm run evidence:browser:verify`.

**Honest scope.** Testnet only. Every fund, issuer, transfer agent, NAV publisher and dollar is a labelled mock (`MOCKFUND`, `TESTUSD`).
The contracts are immutable and not audited. The in-browser run is a scripted story on a fresh mock fund and desk: the same nine chapters
every time, on testnet, with no choice of amounts or parties. The README lists the LP risks: issuer settlement, NAV-publisher trust,
clawback exposure, immutability, permissionless refill, deposits and withdrawals pausing on a bad NAV while the desk holds inventory,
no minimum redemption size, the open redeem() allowance, and mocks. The testnet probe that checked the SAC behaviour the design relies on
is committed in `docs/probe/`. The recorded reference run is committed in `docs/evidence/` and is re-checked offline by
`npm run evidence:verify`.

**Who it is for.**

- Holders of tokenized funds who need dollars outside the redemption window.
- Lending protocols and their liquidators.
- Stablecoin treasuries and market makers who want to earn the exit fee and the fund's yield.
- Fund issuers who want 24/7 exits for their holders without giving up freeze, clawback or their redemption rail.

**Neighbours.** Ballast prices tokenized funds at NAV for Blend collateral, and its liquidator assumes a `Redeemer` but ships only a test
mock of one. Firebreak isolates freezes and clawbacks in lending pods and never exits. Afterhours is the LP-funded, issuer-authorized exit
desk between them.

**What's next.** Cross-check the issuer NAV against RedStone's SEP-40 RWA feed on mainnet, a redemption-queue ticket market and a
utilization-based fee, and mainnet with a real fund issuer and Circle USDC.
