# Idea Forge Brief: Afterhours, a 24/7 instant exit for tokenized funds on Stellar

> "Afterhours" is a working title, and the builder may rename it. This brief is the single source of truth handed
> to the architect (Step 1). It is a brief, not a spec: it fixes *what* and *why*, not *how*.

## Event + constraints

- **Date written:** 2026-12-21 (idea-forge Step 0, seat `claude-opus-5-5`, effort max)
- **Hackathon:** Stellar Hacks: Full Orbit (DoraHacks; host: Stellar Development Foundation). Virtual, $10,000
  paid in XLM to the top ten.
  - Details: https://dorahacks.io/hackathon/stellar-hacks-full-orbit/detail
  - Rules: https://dorahacks.io/hackathon/stellar-hacks-full-orbit/rules
  - Resource pack: `docs/resources/2026-12-21-stellar-hacks-full-orbit/` (read `INDEX.md` first)
- **Hard deadline:** this is a calendar fact. Idea-forge did not gate on it; the guide owns calendar fit.
  **2026-12-29 20:00 UTC** (21:00 UTC+1 = 21:00 WAT). The DoraHacks countdown is the official clock. The
  runsheet sets an internal code freeze of 2026-12-28 20:00 WAT.
- **Submission minimums:** a **public** repo with full source; a README with what it does, who it is for, and a
  "How to run" section giving the one command that starts the demo; contract IDs or tx hashes on testnet or
  mainnet. A video is optional. Only work after 2026-12-14 is scored.
- **Team:** the user plus the AI pipeline (architect → executor pool → reviewer). The user's skills are
  Solidity/DeFi, TypeScript/React and Python/ML. Rust/Soroban is **not** a strength, so the contract surface stays
  small and auditable.
- **Tracks:** none (one leaderboard). Lane: the guide's priority (a).
- **Risk posture:** `novel-wow`, capped by intrinsic buildability. **Scope rule:** the must-haves are ONE
  end-to-end demo path a judge can clone and run with one command, plus an honest README. Everything else is
  optional and cut-first.

## Problem

Stellar holds $5B+ in tokenized funds and treasuries. A holder can leave only through the issuer's redemption
window: business days, cut-off times, settlement next business day. The shares are permissioned (auth-required,
clawback), so they can't just be dumped on a thin market. So anyone who needs fund shares turned into USDC
*now* has no on-chain exit: a holder at 03:00 on a Sunday, a wallet paying out a user, or a lending protocol's
liquidator. Ballast's Blend liquidator assumes an instant redemption desk exists, and ships only a test mock of
one.

## Solution (one line)

**Afterhours: an LP-funded, issuer-authorized exit desk that buys tokenized-fund shares for USDC instantly at a
guarded NAV, 24/7, then refills itself through the issuer's own redemption rail.**

LPs supply dollars and earn the exit fee plus the fund's yield on the shares the desk holds until the issuer
settles. Holders get out at NAV minus a small fee in one transaction. The issuer's controls stay intact: the desk
holds shares only because the issuer authorized it, and a holder the issuer freezes can't exit.

## Must-have demo features (the minimum that lands the money shot)

1. **The desk and NAV-feed contracts.** These are the only custom on-chain code (Rust/Soroban), and they are kept
   small and auditable.
   - LPs deposit the dollar asset and receive shares, valued at `cash + inventory × NAV`.
   - A holder calls an exit such as `exit(from, shares, min_out)`. The holder receives dollars in the same
     transaction at NAV minus a flat fee.
   - The desk refuses with typed errors when:
     - the desk itself is not issuer-authorized;
     - the seller is frozen;
     - NAV is stale, or has moved past a set bound;
     - cash is short;
     - `min_out` is not met.
   - Sending the inventory to the issuer's redemption rail records a receivable. The issuer settles it in dollars
     at NAV, and LP share value then includes the spread earned.
   - The NAV feed is a minimal SEP-40-shaped contract: issuer-pushed NAV plus a timestamp, read through
     `lastprice`. Any SEP-40 NAV source can replace it later.
   - This is the security-sensitive core and the longest pole.
2. **A one-command testnet run** (e.g. `npm run demo`). Node ≥22.12 only, so a judge needs no Rust. The script
   creates every role fresh with Friendbot. It issues a mock fund with `AUTH_REQUIRED` + `AUTH_REVOCABLE` +
   `AUTH_CLAWBACK_ENABLED`, setting the flags before any trustline exists, plus a stand-in dollar clearly labelled
   as a test asset. It deploys from the committed wasm (uploading it if a testnet reset wiped it), then plays the
   story:
   1. An LP deposits.
   2. A holder exits instantly.
   3. The issuer freezes a second holder, and that holder's exit is refused.
   4. The issuer settles the desk's redemption. This is labelled as a simulated next-business-day settlement.
   5. LP share value goes up.

   Every step prints its tx hash and stellar.expert link, and the run ends with a summary that contrasts
   "issuer redemption: next business day" with "Afterhours: one ledger".
3. **An honest README.** It covers what the project is, who it is for, and How to run (the one command). It
   lists everything mocked: the issuer, transfer agent, NAV publisher and stand-in dollar. It gives the reference
   run's contract IDs and tx hashes, and says "not audited, not production-ready".

**Optional features, cut-first.** None of these is on the demo path. They are listed in the order they get cut,
so the first item goes first:

1. **Redemption-queue tickets** for when cash is short: first-in-first-out claims, filled at NAV when the issuer
   settles.
2. **Utilization-based exit fee** (a money-market-style liquidity fee) in place of the flat fee.
3. **Read-only web "exit window"** showing reserve, NAV and its age, LP share value, and recent exits with
   explorer links. Step 1.5 runs only if this survives.
4. **Clawback reconcile:** marks LP value down, with an event, when the desk's fund balance falls below its
   books.
5. **A Ballast-compatible `redeem(from, shares, min_out) -> i128` entry point** (allowance-based), with a test
   that a contract caller redeems atomically. Only claim compatibility if this is built and tested.
6. **A reference deployment quoting Circle testnet USDC.** It is seeded once by hand from the Circle faucet at the
   gate-concierge preflight.

## Target sponsor track(s)

**Open.** The event has no tracks or bounties; it is one leaderboard. Lane, from the guide's priority (a):
- The **exit/redemption half** of the Ideas tab's 🟡 "Put tokenized assets to work" ("…or a clean way to exit
  one"), issuer-flag-aware.
- It connects the mixtape's **"Real assets, at scale"** with **"New dollars"** (exits paid in USDC).
- A guarded NAV feed appears only as a component. The oracle lane is saturated.

## Judging criteria (published, verbatim from the Details tab and Rules §5)

| Criterion | Weight | Judge's question |
|---|---|---|
| Working product | **30** | Does it build, run and do what your README says? |
| Innovation | **25** | Is this new for Stellar, or a real twist on a known idea? |
| Market fit | **25** | Who is it for, and would they actually use it? |
| Code quality | **20** | Would another developer trust it and build on it? |

- "Anything the judges can't confirm counts as not done, so be upfront about what's finished."
- Ties go to the higher Working product score.
- Judges "clone, build and run submissions, check on-chain references".
- Hidden or misleading judge-targeted content disqualifies a project, and that includes the README and
  AGENTS.md.

## Why it wins

**White space.** Neither the pack's competitor sweep nor a 2026-12-21 GitHub check found any Stellar project that
gives holders an instant exit from a tokenized fund. The check ran seven exit, redemption and PSM queries, and none
hit. The two closest lane-1 projects stop short of an exit:
- **Ballast** prices tokenized funds at NAV for Blend collateral and liquidates through redemption. It defines a
  `Redeemer` trait that its liquidator calls, but ships only `contracts/mocks/mock-redeemer`, described as a
  "Test-only instant redemption desk".
- **Firebreak** isolates issuer freezes and clawbacks inside per-borrower lending pods. It never exits.

**Head-to-head.** Against Ballast, the strongest lane-1 prior art:
- **Innovation: Afterhours wins.** It builds, LP-funded and issuer-settled, the desk that Ballast mocks.
- **Market fit: a tie.** Afterhours serves every holder and liquidator; Ballast serves borrowers.
- **Working product: not behind.** Afterhours' demo needs no Blend pool. That matters because Blend's testnet
  tokens have no faucet and a new pool can't go active until its backstop threshold is met (pack, `blend.md`).

## Demo money shot (~15 seconds)

The same 10,000 fund shares exit two ways:
- The issuer's transfer agent answers **"next business day"**.
- **Afterhours pays NAV minus ~10 bps in dollars in one ledger**, and the tx hash opens on stellar.expert.

Then the issuer freezes a sanctioned holder. Her identical exit is **refused on-chain** with a typed error, such
as `SellerNotAuthorized`, while the next holder's exit still clears.

## Out of scope (explicit)

- **No mainnet.** Testnet only, and no real fund. BENJI, USTRY and the like don't exist on testnet, so the issuer,
  transfer agent and NAV publisher are scripted mocks that the README names as mocks.
- **No lending, Blend pool, liquidation keeper or Templar integration.** That is Ballast's and Firebreak's ground.
- **No AMM, order book or secondary market** (SDEX, AXIS, Curve). The desk is the only venue.
- **No multi-oracle median or aggregator.** There is one issuer NAV feed with staleness and max-change guards.
  RedStone's SEP-40 RWA feed is mainnet-only, so it goes in the README roadmap and is never on the demo path.
- **No agents, x402/MPP, smart accounts, passkeys or relayer.** In particular, no OZ Channels API key.
- **No Protocol-30-only features** (CAP-84 muxed addresses, CAP-85 fleets, CAP-87 ML-DSA). Firebreak already
  ships all three, and the desk doesn't need them.
- **No KYC or identity layer.** The issuer's trustline authorization is the compliance source of truth.
- **No protocol token, governance or protocol fee, and no audit claims.** No video either: demo-studio is
  skipped.

## Feasibility notes for the architect (primitives, not design)

Transcribed from the resource pack (`docs/resources/2026-12-21-stellar-hacks-full-orbit/`). The file is named on
each line. Anything not in the pack is marked **verify**: plan a probe for it, never memory.

**Network and toolchain (`sponsors/stellar-core.md`)**
- Protocol 30 "Bell" is live on testnet (since 2026-11-03) and mainnet. The event pins **soroban-sdk 30.0.0 ·
  Stellar CLI 30.0.1 · Stellar RPC v30.0.1 · `@stellar/stellar-sdk` 17.4.0 · Node ≥22.12**.
- Testnet passphrase: `Test SDF Network ; September 2015`. Testnet RPC: `https://soroban-testnet.stellar.org`.
- "A contract built with a Smart Contract Rust SDK for a newer protocol than a network runs fails to upload on
  that network." Also: "A 28.x contract uploads fine to a P30 network, because older SDKs are accepted."
  Afterhours uses no P30-only feature, so if the CLI upgrade is blocked, soroban-sdk 28 with CLI 28.1.0 is a
  viable fallback.
- **The local CLI is 28.1.0.** Upgrading to 30.0.1 before Step 2 is the user's call (runsheet blocker 0b).
  Ballast's README (gh, 2026-12-21, secondary) says soroban-sdk 30 "refuses to build WASM with an older CLI or with
  plain `cargo build`".
- **Windows:** the same README says to use the MSVC toolchain or WSL, because with `x86_64-pc-windows-gnu`,
  "linking the host DLLs of the contract crates fails with `export ordinal too large`". This machine is Windows,
  so check the host toolchain before planning `cargo test` gates.
- **OZ pin clash:** OZ `stellar-contracts` v0.8.0 and v0.9.0-rc.1 pin `soroban-sdk = "28.0.0"`. The desk needs no
  OZ crate. If one is used, decide the SDK per contract.
- **Testnet resets can wipe contracts.** The demo must re-upload the committed wasm when its hash is missing.

**Funds (`sponsors/stellar-core.md`, `sponsors/agent-payments-x402-mpp.md`)**
- XLM comes from Friendbot only: `stellar keys generate <name> --network testnet --fund`, or
  https://lab.stellar.org/account/fund.
- Circle testnet USDC: code `USDC`, issuer `GBBD47IF6LWK7P7MDEVSCWR7DPUWV3NY3DTQEVFL4NAT4AQH3ZLLFLA5`, SAC
  **`CBIELTK6YBZJU5UP2WWQEUCYKLPU6AUNZ2BQ4WWFEIE3USCIHMXQDAMA`**. To get it, add a trustline, then use
  https://faucet.circle.com → "Stellar Testnet". That is a manual web step, so it can't sit in a judge's
  one-command run. It is used only in optional item 6.
- Stellar USDC has 7 decimals; CCTP's has 6 (`sponsors/shallow.md`).

**Issuer flags: the core of the Stellar-native twist (`sponsors/blend.md`, `sponsors/shallow.md`)**
- `blend.md`, Resources tab, verbatim: "Some assets are allowlisted or have clawback enabled. Check an asset's
  flags before you build around it, and always verify the issuer as well as the asset code."
- `blend.md`: "A pool contract holding an auth-required asset needs to be authorised by the issuer. On testnet
  you'd issue your own mock RWA token."
- `shallow.md` (asset issuance stack): "clawback must be enabled before any trustline exists". The stack is SEPs
  1/8/12/40/41/57 plus the OZ RWA module.
- `shallow.md` (Confidential Tokens): "clawback of underlying SAC leaves the pool short". This is the
  pooled-clawback exposure that optional item 4 covers.
- **Verify, not in the pack:** plan a day-1 testnet probe for:
  1. the Stellar Asset Contract admin entry points and their exact behaviour for a contract-address (C…)
     balance of an `AUTH_REQUIRED` asset, including whether the admin must authorize the desk before its first
     receipt;
  2. clawback on contract balances;
  3. a SAC `transfer` to the issuer acting as the redemption burn;
  4. the JS SDK 17.4.0 classic operations that set `AUTH_REQUIRED | AUTH_REVOCABLE | AUTH_CLAWBACK_ENABLED` and
     freeze a trustline.

  For a reference pattern, Ballast's end-to-end tests ("a Stellar Asset Contract with `AUTH_REQUIRED`"; "the
  issuer authorizes the pool, liquidator and redeemer") show this working.

**NAV interface (`sponsors/oracles.md`: SEP-40 as implemented by Reflector, read from source)**
```rust
pub enum Asset { Stellar(Address), Other(Symbol) }
pub struct PriceData { pub price: i128, pub timestamp: u64 }
pub fn decimals(e: &Env) -> u32
pub fn lastprice(e: &Env, asset: Asset) -> Option<PriceData>
// also: base, resolution, assets, last_timestamp, price(asset, timestamp), prices(asset, records)
```
- Price is `price/10^decimals`.
- If a Blend pool should ever read the feed (out of scope now), Blend `panic`s with `InvalidPrice` "if
  `price_data.timestamp + 24*60*60 < ledger.timestamp()` or `price <= 0`" (`blend.md`).
- Event guidance (`oracles.md`, Resources tab, verbatim): "Never trust a single price feed for anything that
  moves money. Check freshness and the liquidity behind it." A fund's NAV is struck by its administrator, so the
  README must say why one issuer feed is the authoritative source, with staleness and max-change guards.
- The SDF security post (`blend.md`) recommends "price deviation guards, time-weighted averages, multi-source
  consensus, and circuit breakers". Label the code "not production-ready".
- **Production NAV, roadmap only:** RedStone's SEP-40 RWA oracle, mainnet `CBMGLKUQZVSAIL5CPDDAWSUY7MAKXISHMOZEVLMBUWBMFGHRJSR4WYRF`
  ("Franklin Templeton's BENJI and iBENJI, Etherfuse's CETES, … USTRY, Ondo's USDY, Centrifuge's deJAAA …").
  It is **mainnet only**, so it is not on the demo path.

**Interop reference: Ballast `contracts/interfaces/src/lib.rs`** (gh, 2026-12-21; Apache-2.0; a competitor's
code, not audited). Use it for optional item 5 only.
```rust
/// `from` must have approved the redeemer for `shares` of the share token. The call must either return at
/// least `min_out` underlying units to `from` or panic; it must never return silently with less.
#[contractclient(name = "RedeemerClient")]
pub trait Redeemer { fn redeem(e: Env, from: Address, shares: i128, min_out: i128) -> i128; }
```
Their mock uses "Issuer NAV with 7 decimals (1.0000000 = 10_000_000)". Classic Stellar assets are 7-decimal, so
the same scale avoids conversions.

**Code quality (20 pts)**
- Fuzzing guide: https://developers.stellar.org/docs/build/guides/testing/fuzzing (`stellar-core.md`).
- The share and NAV math moves money, so property-test it: rounding always favours the desk, and no
  deposit-then-exit sequence can extract value.
- RPC `queryEvents` (beta) is available if optional item 3 needs an event feed.

**Day-1 external dependency:** none on the demo path. There are no API keys, no paid tier, and no faucet
beyond Friendbot. Two user actions remain:
1. The CLI upgrade (runsheet 0b).
2. Only if optional item 6 survives, one manual Circle-faucet seeding at the gate-concierge preflight.

**Longest pole and highest-effort task:** the desk contract's exit path and share/NAV accounting. Give it the
highest reasoning effort, `checkpoint` review, and the property tests. Everything else is TypeScript against fixed
interfaces: SAC, SEP-40, and classic operations.

## Rubric mapping (why this won, for the record)

**Weights:** the rubric's four axes, re-mapped to the event's published criteria with intrinsic buildability kept
highest:

| Axis | Weight | Event criteria it mirrors |
|---|---|---|
| **Intrinsic buildability / demoability** | **32** | Working product 30 + Code quality 20 |
| **Market fit** | **25** | Market fit 25 (it stands in for track fit, since there are no tracks) |
| **Novelty** | **28** | Innovation 25, scored against prior-art evidence |
| **Demo WOW** | **15** | No presentation criterion; video optional |

`novel-wow` moved 3 points from buildability to novelty. The rubric allows up to ±5, and buildability stays the
highest single weight above its floor of 30.

**The field:** 28 candidates plus a 10-item bolder pass, over 10 seeds (the '26 Mixtape lanes × the a16z/ETHGlobal
seed pack).
- **Knocked out at the buildability gate:**
  - CCTP "any chain → T-bill" deposit: it needs a second chain's gated faucet inside the judge's run.
  - Agent-payments explorer: its money shot depends on external payment data.
- **Scored low as duplicates:**
  - per-borrower collateral pods (Firebreak);
  - liquidation through redemption (Ballast);
  - USD-denominated agent budgets (`kshsbbsn/leash-stellar-agent-wallet` and 10+ others).

| Candidate | Build ×32 | Fit ×25 | Novelty ×28 | WOW ×15 | Total /500 |
|---|:-:|:-:|:-:|:-:|:-:|
| **Afterhours: 24/7 issuer-safe exit desk** | 5 (160) | 5 (125) | 4 (112) | 4 (60) | **457** |
| Merchant sweep into a tokenized money-market fund | 5 (160) | 4 (100) | 3 (84) | 3 (45) | 389 |
| Redemption-queue ticket market | 4 (128) | 3 (75) | 5 (140) | 3 (45) | 388 |
| Yield-only agent allowance | 5 (160) | 3 (75) | 3 (84) | 4 (60) | 379 |
| Quantum-locked issuer (ML-DSA SAC admin) | 4 (128) | 3 (75) | 3 (84) | 5 (75) | 362 |

**Head-to-head results:**
- **Afterhours advances.** It wins on Innovation against Ballast, with no clear loss elsewhere.
- **The quantum-locked issuer only ties on Innovation.** `latticework-dev/soroban-ml-dsa` (2026-08-31) and
  Firebreak's ML-DSA-44 co-signed upgrades got there first.
- **The redemption-queue ticket market loses ground on Market fit.** Few Stellar funds have gated redemption
  queues, so it is folded into Afterhours as optional item 1.

**Pressure-test:** no external blocker. The residual risks are:
1. SAC contract-balance authorization details, settled by the day-1 probe.
2. The CLI upgrade, with soroban-sdk 28 as the fallback.
3. The Windows host toolchain for `cargo test`, with MSVC or WSL as the answer.

**Note for the guide:** the pack-era premise that the "Protocol-30-native features [are something] nobody has
shown" is stale. Firebreak (created 2026-12-20) ships CAP-84, CAP-85 and CAP-87 together.
