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
https://github.com/Dotman-Bei/afterhours

**Live link:**
https://afterhours.suitz.xyz/ (testnet only: the landing page; the exit window at https://afterhours.suitz.xyz/app/ and its Run the story panel at https://afterhours.suitz.xyz/app/#run)

Mirror: the same app, built from the same source, is also on GitHub Pages at https://dotman-bei.github.io/afterhours/.

**Demo video:** https://youtu.be/6ONSp-v8d18

**Team:** solo builder (GitHub `Dotman-Bei`), working with an AI build pipeline (architect, executor agents and reviewers, all Claude).

**Tech stack:** Soroban smart contracts in Rust on soroban-sdk 30.0.0 (Protocol 30), built with Stellar CLI 30.0.1; Stellar Asset Contracts with
issuer flags (`AUTH_REQUIRED`, `AUTH_REVOCABLE`, `AUTH_CLAWBACK_ENABLED`); a SEP-40-shaped NAV feed; TypeScript on Node 22 with
`@stellar/stellar-sdk` 17.4.0 and Soroban RPC for the one-command testnet demo; proptest property tests and vitest unit tests; a web app in
Vite and React: a landing page, a read-only exit window on the reference desk, and a Run the story panel that runs the demo's story on
testnet in the visitor's browser, on the same `@stellar/stellar-sdk` 17.4.0, with throwaway keys that Friendbot funds.

**Contract IDs (testnet reference run):**
Stellar testnet, reference run with the final wasm, recorded 2026-12-21T23:11:08.358Z (`deployments/testnet.json`):

- Desk (`afterhours-desk`): [CAG6KFGCBITLHHLXB52UHJGCGWZHM2EIA7RGAJNFGBL4YPHI3ROJO5IC](https://stellar.expert/explorer/testnet/contract/CAG6KFGCBITLHHLXB52UHJGCGWZHM2EIA7RGAJNFGBL4YPHI3ROJO5IC)
- NAV feed (`afterhours-nav-feed`): [CDROWEQQVPMMS3DPXOUOTZBACVYFEIZ263IZSEIR5L2RGTMSRDFPSQOC](https://stellar.expert/explorer/testnet/contract/CDROWEQQVPMMS3DPXOUOTZBACVYFEIZ263IZSEIR5L2RGTMSRDFPSQOC)
- `MOCKFUND` Stellar Asset Contract (mock fund): [CA4LIP7BT5IRYGS5KN74NBJPFALFH3Q7VKGYUKGZ6BSJIWLHMR5K6MTB](https://stellar.expert/explorer/testnet/contract/CA4LIP7BT5IRYGS5KN74NBJPFALFH3Q7VKGYUKGZ6BSJIWLHMR5K6MTB)
- `TESTUSD` Stellar Asset Contract (mock dollar): [CCIE3WR4R45VGSN75ZJDW7WW2VNN546E2HPCOEAHAP763AOKONRTCMRW](https://stellar.expert/explorer/testnet/contract/CCIE3WR4R45VGSN75ZJDW7WW2VNN546E2HPCOEAHAP763AOKONRTCMRW)

**Transaction hashes judges can open:**
Same reference run, ledgers 6374195 to 6374202 (`deployments/testnet.json`; full transcript in `docs/evidence/demo-run-testnet.md`):

- Holder A sells 10,000 MOCKFUND and receives 9,990 TESTUSD: [a5f400a3483c48b3605d542d22153f933266d28aa8fe0b852bd3025ee65c1f76](https://stellar.expert/explorer/testnet/tx/a5f400a3483c48b3605d542d22153f933266d28aa8fe0b852bd3025ee65c1f76)
- Holder B, frozen by the issuer, has a pre-signed exit fail on-chain with `SellerNotAuthorized` (a failed transaction, on purpose): [ca6f98c7d8e33250de27f4fbb94a70e4851235a2f81841391bd91de8d4d20d09](https://stellar.expert/explorer/testnet/tx/ca6f98c7d8e33250de27f4fbb94a70e4851235a2f81841391bd91de8d4d20d09)
- Holder C sells 2,000 MOCKFUND and receives 1,998 TESTUSD: [462661fffdcc86659c154795f6f1361d3d511785d044e0d3aa33ef85523aaf47](https://stellar.expert/explorer/testnet/tx/462661fffdcc86659c154795f6f1361d3d511785d044e0d3aa33ef85523aaf47)
- `redeem_inventory(12000)` burns the shares at the issuer and books 12,002.4 TESTUSD due: [48fbdb2e10d3db0cce91a6963469f5d58ff9f3dc175b91f7b3267860f580888f](https://stellar.expert/explorer/testnet/tx/48fbdb2e10d3db0cce91a6963469f5d58ff9f3dc175b91f7b3267860f580888f)
- The issuer settles the redemption, 12,002.4 TESTUSD (simulated next business day): [59cee44960e3fc8e71b440b1719c4ed9373fe0663cd6d6638c4d4d75d868330c](https://stellar.expert/explorer/testnet/tx/59cee44960e3fc8e71b440b1719c4ed9373fe0663cd6d6638c4d4d75d868330c)
- The LP withdraws 25,000 LP shares for 25,014.3999999 TESTUSD: [200bbc48176dcc1fc2bba78a8510c5d26e09ab33f64783ce3e20bddb8b34daad](https://stellar.expert/explorer/testnet/tx/200bbc48176dcc1fc2bba78a8510c5d26e09ab33f64783ce3e20bddb8b34daad)

**Optional scope that shipped:**
- #4 `reconcile()`: after an issuer clawback, writes the desk's inventory down to its real fund balance and returns the shortfall (`contracts/desk/src/reconcile.rs`, tests in `contracts/desk/tests/reconcile.rs`). Part of the final wasm the reference run deployed.
- #5 `redeem(from, shares, min_out)`: the same sale authorized by a fund-SAC allowance, with the signature of Ballast's `Redeemer` interface (`contracts/desk/src/redeem.rs`), tested with a liquidator contract that approves and redeems in one invocation (`contracts/desk/tests/redeem.rs`). Not run against Ballast itself.
- #6 a second testnet run with Circle's testnet USDC as the dollar (below; transcript in `docs/evidence/demo-run-circle.md`).
- The web app: a landing page at `/`, an exit window at `/app/` with read-only views of the reference desk, and a Run the story panel at `/app/#run` that runs the story on testnet in the visitor's browser. Recorded browser run: 18 transactions, 2026-12-22T14:57:04.244Z, in `docs/evidence/browser-run-testnet.json`, re-checked offline by `npm run evidence:browser:verify`.

**Circle USDC reference run (#6, only if it shipped):**
Stellar testnet, recorded 2026-12-21T23:26:46.326Z (`deployments/testnet-circle.json`), the same desk wasm with Circle's testnet USDC ([CBIELTK6YBZJU5UP2WWQEUCYKLPU6AUNZ2BQ4WWFEIE3USCIHMXQDAMA](https://stellar.expert/explorer/testnet/contract/CBIELTK6YBZJU5UP2WWQEUCYKLPU6AUNZ2BQ4WWFEIE3USCIHMXQDAMA)) as the dollar. A burner LP deposits 10 USDC; a holder sells 5 MOCKFUND for 4.995 USDC.

- Desk: [CAGNZIDORMKUKPYKFM7664MUJULHHTECQZ7OI7A465W2ATYMOTPK7HPQ](https://stellar.expert/explorer/testnet/contract/CAGNZIDORMKUKPYKFM7664MUJULHHTECQZ7OI7A465W2ATYMOTPK7HPQ)
- Exit: [75f255293870ed914c18aa00103012c8e192c21ac5cc0721de73be0db50d811d](https://stellar.expert/explorer/testnet/tx/75f255293870ed914c18aa00103012c8e192c21ac5cc0721de73be0db50d811d)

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
