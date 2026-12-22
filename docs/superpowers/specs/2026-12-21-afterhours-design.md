# Afterhours: design spec

- **Status:** approved design (Section 1 and Section 2 approved by the user, 2026-12-21, with amendments folded in below).
- **Written:** 2026-12-21, architect Step 1, seat `claude-opus-5-5` (tier `top`), effort `xhigh`.
- **Amended:** 2026-12-22, frontend scope amendment, seat `claude-opus-5-5` (tier `top`), effort `xhigh`: section 8 rewritten (a landing
  page at `/`, the exit window at `/app/`); sections 2, 4, 10 and 13 updated to match.
- **Amended:** 2026-12-22, second frontend scope amendment, seat `claude-opus-5-5` (tier `top`), effort `xhigh`: "Run the story" in the
  exit window (W2, section 8.6, plan `frontend-run`) and the guide's content fixes A1 to A3 (sections 8, 8.2 and 8.3); sections 2, 4, 7.1, 9,
  10, 13 and 14 updated to match.
- **Amended:** 2026-12-22, user-directed landing amendment, seat `claude-opus-5-5` (tier `top`), effort `xhigh`: the landing's hero drops
  the mocks line (section 8.2, content rule 4; `frontend-landing:5`) and its band fills the first screen (`frontend-ui:24`, a user override
  recorded in `docs/design/frontend-reference.md`); sections 2, 10 and 13 updated to match.
- **Inputs:** `docs/idea-forge/2026-12-21-afterhours-brief.md` (the brief), `docs/resources/2026-12-21-stellar-hacks-full-orbit/` (the pack),
  `docs/guide/2026-12-21-stellar-hacks-full-orbit-runsheet.md`, `docs/tollgate/2026-12-21-tollgate.md`, and source read on 2026-12-21:
  `soroban-sdk 30.0.0`, `soroban-sdk-macros 30.1.0`, `soroban-env-host 30.0.1` (built-in Stellar Asset Contract), `@stellar/stellar-sdk 17.4.0`
  with `@stellar/stellar-base 15.0.0`.
- **One line:** Afterhours is an LP-funded, issuer-authorized exit desk. It buys tokenized-fund shares for dollars instantly at a guarded NAV,
  24/7, then refills itself through the issuer's own redemption rail.

## 1. Constraints (verbatim from the kickoff and brief)

- **Network:** Stellar **testnet** (Protocol 30 "Bell"), Soroban. Passphrase `Test SDF Network ; September 2015`. RPC
  `https://soroban-testnet.stellar.org`. No mainnet.
- **Contracts:** Rust, **`soroban-sdk = "=30.0.0"`**, built with **Stellar CLI 30.0.1** inside **WSL Ubuntu 24.04** (user decision
  2026-12-21: "WSL + SDK 30.0.0"). Contract tests also run in WSL. The Windows Rust host (`x86_64-pc-windows-gnu`, no MSVC) is not used for
  contracts.
- **Client, demo, web:** TypeScript on **Node >=22.12**, **`@stellar/stellar-sdk` 17.4.0** (exact pin), run on Windows. A judge needs only
  Node: the release wasm is committed.
- **Deadline:** 2026-12-29 20:00 UTC (21:00 WAT); the DoraHacks countdown is the official clock. Internal code freeze 2026-12-28 20:00 WAT.
- **Team:** solo + AI pipeline. The user's skills are Solidity/DeFi, TypeScript/React, Python/ML, not Rust, so the contract surface stays small
  and auditable.
- **Tracks:** none (one leaderboard). Lane: the exit/redemption half of "Put tokenized assets to work", issuer-flag-aware.
- **Dependencies on the demo path:** Friendbot XLM only. No API keys, no paid tier, no gated faucet. Circle testnet USDC is used only by
  optional #6, seeded once by hand at the gate-concierge preflight.
- **Out of scope:** mainnet; real tokenized funds (issuer, transfer agent, NAV publisher and dollar are labelled mocks); lending, Blend pools,
  liquidations, Templar; AMM, order book, SDEX, AXIS, Curve; multi-oracle aggregation; agents, x402/MPP, smart accounts, passkeys, relayer;
  Protocol-30-only features (CAP-84/85/87); KYC/identity; protocol token, governance, protocol fee; audit claims; demo video.

## 2. Scope

Three tiers. **No must-have task depends on a wanted or optional task**, so a cut never touches the demo path.

| Tier | Item | What ships |
|---|---|---|
| **Must** | M1 Contracts | `sep40` types crate, `nav-feed`, `desk` (deposit, withdraw, exit, redeem_inventory, settle, mark_overdue, accept_nav, views), unit + property tests, committed release wasm |
| **Must** | M2 One-command testnet run | `npm ci` then `npm run demo`: fresh Friendbot roles, labelled mocks, deploy from committed wasm, the story in section 7, tx hash + stellar.expert link per step, summary |
| **Must** | M3 Honest README | R2-contract-protocol schema + event overlay (section 11), mocks on the first screen, LP risks, reference-run contract IDs and tx hashes |
| **Must** | Probe | The SAC/SDK testnet probe (section 6), run first; its output is committed |
| **Wanted** | W1 Web exit window | The site (section 8, `## Frontend contract`): a landing page at `/`, then the exit window at `/app/`, whose panels are read-only views of the reference desk. Wanted by the user; cut only as a last resort |
| **Wanted** | W2 Run the story | The exit window's "Run the story" panel (section 8.6): the story's nine chapters run live on testnet from the visitor's browser, with throwaway keys funded by Friendbot, plus the landing's "Run it in your browser" action. Added 2026-12-22 (user decision); droppable (W2 cut rule below) |
| **Optional** | #5 Ballast-compatible `redeem` | Allowance-based `redeem(from, shares, min_out) -> i128` + a test where a contract caller redeems atomically |
| **Optional** | #4 Clawback reconcile | `reconcile() -> i128` writes inventory down to the desk's real fund balance, with an event |
| **Optional** | #6 Circle USDC reference deployment | A second recorded run quoting Circle testnet USDC (SAC `CBIELTK6YBZJU5UP2WWQEUCYKLPU6AUNZ2BQ4WWFEIE3USCIHMXQDAMA`) |
| **Cut** | Brief items 1, 2 | Redemption-queue tickets; utilization-based fee. Not planned |

**Cut order and triggers (user decision, 2026-12-21):**
1. Must-haves not green by **2026-12-25 20:00 WAT** → cut optionals in this order: **#5, then #6, then #4**, one at a time, re-checking after
   each.
2. Still not green by **2026-12-26 20:00 WAT** → then consider cutting **W1** (the user decides).
3. Mechanics: a cut is a one-task architect plan fix (effort `high`): remove the cut item's tasks from its plan and the manifest, drop their ids
   from any `depends_on`, re-validate the manifest. Nothing else changes.

**W2 cut rule (user decision, 2026-12-22):** W2 is dropped if it is not green by **2026-12-26 20:00 WAT**, and it goes before W1 is considered.
Nothing outside W2 depends on it. Cutting it removes `frontend-run:5` to `frontend-run:13` and Step 1.5's run tasks (section 8.6, group 2)
from the manifest, with every edge into them; no surviving task depends on one of them. These stay:
- `frontend-run:4`, the content fixes A1 and A3, which depends on no run task, and Step 1.5's content follow-ups that render it (section 8.6,
  group 1);
- `frontend-run:1` to `frontend-run:3`, which change root code without changing what `npm run demo` prints or checks, once landed.

If `frontend-run:11` (the landing's run action) or `frontend-run:12` (the run's page copy) has already landed, its commit is reverted, since
both announce the run.

The user-directed landing tasks of 2026-12-22 stay in every case. `frontend-landing:5` (the hero without the mocks line) depends on no run
task. `frontend-ui:24` (the hero fills the first screen) drops its `frontend-ui:22` edge and applies unchanged; both were replayed without
the run tasks. Reverting `frontend-run:11` after `frontend-landing:5` meets one shared line, the hero's type in
`web/src/landing/content.ts`: the result has neither `mocks` nor `run` there. `frontend-ui:23` goes with the run tasks, so the cut's plan fix
re-runs the visual check of `/` and `/app/` after `frontend-ui:24`.

## 3. Users, roles and trust (Market fit)

| Role | Who in the real world | What it does here | Trust it requires |
|---|---|---|---|
| **LP** | Stablecoin treasuries, market makers, the fund's own distributor | Deposits dollars, receives non-transferable LP shares; earns the exit fee plus the fund's NAV accrual on inventory until it is redeemed | Bears the risks in section 11.3 |
| **Desk operator** (`admin`) | Whoever stands the desk up (an LP, a distributor) | Deploys the desk. Its **only** power is `accept_nav()`: re-anchor the NAV guard after verifying a large legitimate NAV move. It cannot move funds. Contracts are immutable | Liveness only |
| **Issuer / transfer agent** (SAC admin, `redemption_agent`, NAV publisher) | The fund issuer or its transfer agent | Authorizes the desk's contract address as a holder (`set_authorized(desk, true)`, the same act as whitelisting any KYC'd holder); publishes NAV; receives redeemed shares (a transfer to the issuer burns them); settles each receivable in dollars | Full: NAV, settlement, freeze, clawback |
| **Holder** | A wallet paying out a user, a treasury, a liquidator (Ballast's `Redeemer`), anyone needing dollars outside the redemption window | Calls `exit` and receives NAV minus a flat fee in the same transaction | None beyond the desk code |

**Why an issuer would authorize a desk:** holders get exits 24/7 without a secondary market. Shares only ever move between authorized
holders, the desk and the issuer. Freeze and clawback stay intact. The desk redeems only through the issuer's own rail, and deauthorizing the
desk (`set_authorized(desk, false)`) is a kill switch.

**Novelty claim, kept narrow:** "an LP-funded, issuer-authorized exit desk". Never "first". Named neighbours: Ballast (its liquidator assumes
a `Redeemer` and ships only a test-only mock of one) and Firebreak (isolates freezes/clawbacks in lending pods; never exits).

**Mocks, labelled everywhere:** fund asset `MOCKFUND`, dollar asset `TESTUSD`, both issued by script-generated testnet accounts. The README's
first screen, the demo's banner and the web page all say so.

## 4. Architecture

```
            Friendbot (XLM)                          Issuer (mock): SAC admin, NAV publisher, redemption agent
                 |                                      |   set_authorized(desk,true) / freeze holder
                 v                                      v
 Holder --exit(shares,min_out)--> [ desk ] <--lastprice-- [ nav-feed ]  (SEP-40-shaped subset, issuer-pushed NAV)
   ^         MOCKFUND in            |   ^                       ^
   |         TESTUSD out            |   | settle(id): TESTUSD    | set_nav(price)
   |                                v   |                       |
   |                 redeem_inventory: MOCKFUND --> Issuer (burn), receivable booked at NAV
 LP --deposit/withdraw (TESTUSD)--> [ desk ]
```

**Repo layout (all paths are repo-relative; the repo root is the project clone):**

```
.gitattributes            *.sh text eol=lf, SHA256SUMS text eol=lf, *.wasm binary (git here has core.autocrlf=true)
.gitignore                node_modules/, web/node_modules/, web/dist/, web/public/wasm/ (W2), contracts/target/, test_snapshots/, .env,
                          .env.*, *.log
.npmrc                    legacy-peer-deps=true (npm 10.9 rejects a peer range of vitest 4.1.12 / @types/node 22 otherwise)
LICENSE                   Apache-2.0
package.json              root Node package: client + probe + demo (scripts in section 7.1)
package-lock.json
tsconfig.json             strict, ESNext modules, Bundler resolution, noEmit (run through tsx)
vitest.config.ts
src/chain/                network config, formatting, RPC submit/simulate, classic ops, Friendbot, deploy, contract-error decoding
src/desk/                 DeskParams encoder, desk error names, typed desk client
src/probe/                the SAC/SDK probe and its verifier
src/demo/                 mocks, stack deploy, deploy smoke, story beats, recorder, evidence verifier, entry point, Circle run (#6); the run
                          sequence `run.ts` that `npm run demo` and the browser both call, and the browser run's record `browser-run.ts`
                          (W2). Every module but the Node entry points and `files.ts` (the only file access) also runs in a browser
test/                     vitest files mirroring src/
contracts/                Rust workspace: Cargo.toml, Cargo.lock, wsl.sh, build-wasm.sh, sep40/, nav-feed/, desk/
wasm/                     afterhours_nav_feed.wasm, afterhours_desk.wasm, SHA256SUMS (committed release builds)
deployments/              testnet.json (reference run), testnet-circle.json (#6)
docs/probe/               sac-probe.json, sac-probe.md
docs/evidence/            deploy-smoke.json, demo-run-testnet.md, demo-run-circle.md (#6), browser-run-testnet.json (W2, the first in-browser run)
web/                      the site (W1): landing at / (index.html), exit window at /app/ (app/index.html); its own package.json,
                          package-lock.json and .npmrc; Vite + React + TypeScript
web/src/run/              W2, data and logic only: the bridge to the root demo code (shared.ts), the wasm loader, failure reasons, the
                          result summary, the run's state machine, the engine, the console entry, the record download and the page copy
web/scripts/sync-wasm.mjs W2: checks wasm/*.wasm against wasm/SHA256SUMS and copies them into web/public/wasm/ (npm predev and prebuild)
```

## 5. Contracts

Three crates in one workspace (`contracts/Cargo.toml`, `resolver = "2"`), all on `soroban-sdk = "=30.0.0"`. Release profile: `opt-level = "z"`,
`overflow-checks = true`, `debug = 0`, `strip = "symbols"`, `debug-assertions = false`, `panic = "abort"`, `codegen-units = 1`, `lto = true`.
No OpenZeppelin crates (they pin soroban-sdk 28). No upgrade entry point anywhere: the contracts are immutable.

### 5.1 `afterhours-sep40` (library crate, `contracts/sep40`)

The SEP-40-shaped subset both contracts share. Docs always say **"SEP-40-shaped subset"**, never "compliant".

```rust
#[contracttype] pub enum Asset { Stellar(Address), Other(Symbol) }
#[contracttype] pub struct PriceData { pub price: i128, pub timestamp: u64 }
#[contractclient(name = "PriceFeedClient")]
pub trait PriceFeed {
    fn decimals(env: Env) -> u32;
    fn lastprice(env: Env, asset: Asset) -> Option<PriceData>;
}
```

### 5.2 `afterhours-nav-feed` (`contracts/nav-feed`)

Issuer-pushed NAV with a ledger timestamp, read through `lastprice`. Implements the SEP-40-shaped read subset `base`, `assets`, `decimals`,
`resolution`, `last_timestamp`, `lastprice`. It does **not** implement `price(asset, timestamp)` or `prices(asset, records)`; the README says
so. Any SEP-40 source that serves `decimals` and `lastprice` can replace it.

| Function | Rule |
|---|---|
| `__constructor(env, admin: Address, asset: Address, decimals: u32)` | `decimals > 18` → `InvalidDecimals` |
| `set_nav(env, price: i128) -> PriceData` | `admin.require_auth()`; `price <= 0` → `InvalidPrice`; stores `PriceData { price, timestamp: env.ledger().timestamp() }`; emits `NavSet` |
| `admin(env) -> Address` | |
| `base(env) -> Asset` | `Asset::Other("USD")` |
| `assets(env) -> Vec<Asset>` | `[Asset::Stellar(asset)]` |
| `decimals(env) -> u32` | the constructor value (7 in every deployment here) |
| `resolution(env) -> u32` | `86400` (daily NAV strikes) |
| `last_timestamp(env) -> u64` | last price's timestamp, `0` before the first `set_nav` |
| `lastprice(env, asset: Asset) -> Option<PriceData>` | `Some` only when `asset == Asset::Stellar(<configured asset>)` and a price was set |

Errors `NavFeedError`: `InvalidPrice = 1`, `InvalidDecimals = 2`. Event `NavSet { #[topic] asset: Address, price: i128, timestamp: u64 }`.

### 5.3 `afterhours-desk` (`contracts/desk`)

**Types**

```rust
#[contracttype] pub struct DeskParams { pub fee_bps: u32, pub max_nav_age: u64, pub max_nav_change_bps: u32, pub max_settle_delay: u64 }
#[contracttype] pub struct DeskConfig { pub admin: Address, pub fund: Address, pub dollar: Address, pub nav_feed: Address,
                                        pub redemption_agent: Address, pub params: DeskParams, pub nav_decimals: u32 }
#[contracttype] pub struct DeskState { pub cash: i128, pub inventory: i128, pub receivables: i128, pub overdue: i128,
                                       pub lp_supply: i128, pub next_redemption_id: u64 }
#[contracttype] pub struct Redemption { pub shares: i128, pub nav: i128, pub amount_due: i128, pub requested_at: u64,
                                        pub due_by: u64, pub overdue: bool }
```

**Books (internal, never read from token balances):** `cash` (dollars), `inventory` (fund shares held), `receivables` (dollars due from the
issuer, not overdue), `overdue` (dollars due and marked overdue), `lp_supply`. Token donations to the desk are ignored by the books, so they
cannot move the LP share price.

**LP value:** `total_assets = cash + receivables + value(inventory at guarded NAV)`. `overdue` is excluded. When `inventory == 0`, no NAV read
is needed, so LPs can still withdraw cash from a desk whose feed is stale.

**Storage:** instance: `Config`, `State`, `NavAnchor -> PriceData` (its own key, absent until the first guarded read; see decision 19).
Persistent: `Lp(Address) -> i128`, `Redemption(u64) -> Redemption`. TTL: every state-changing call
extends the instance (contract + code) to 518,400 ledgers (about 30 days at 5 s) when below 501,120; persistent entries get the same
extension on write.

**Functions** (all state-changing functions return `Result<_, DeskError>`)

| Function | Auth | Rule (in this order) |
|---|---|---|
| `__constructor(env, admin, fund, dollar, nav_feed, redemption_agent, params: DeskParams)` | none | `ConfigInvalid` if `fee_bps > 1000`, `max_nav_change_bps == 0 or > 10000`, `max_nav_age == 0`, `max_settle_delay == 0`, `fund == dollar`, fund and dollar `decimals()` differ, or feed `decimals() > 18`. Stores `nav_decimals` from the feed. State starts at zero with `next_redemption_id = 1`; no NAV anchor is stored |
| `deposit(env, lp, amount, min_shares) -> i128` | `lp` | `amount <= 0` → `InvalidAmount`; if `inventory > 0` read guarded NAV; `shares = floor(amount × (lp_supply + 1) / (assets_up + 1))`; `shares == 0` → `ZeroOutput`; `shares < min_shares` → `SlippageExceeded`; books: `cash += amount`, `lp_supply += shares`, `Lp(lp) += shares`; pull `amount` of the dollar token from `lp`; emit `Deposit` |
| `withdraw(env, lp, shares, min_out) -> i128` | `lp` | `shares <= 0` → `InvalidAmount`; `Lp(lp) < shares` → `InsufficientShares`; if `inventory > 0` read guarded NAV; `out = floor(shares × (assets_down + 1) / (lp_supply + 1))`; `out == 0` → `ZeroOutput`; `out < min_out` → `SlippageExceeded`; `out > cash` → `InsufficientCash`; books; pay `out` in the dollar token; emit `Withdraw` |
| `exit(env, seller, shares, min_out) -> i128` | `seller` | `shares <= 0` → `InvalidAmount`; desk not authorized on the fund SAC → `DeskNotAuthorized`; seller not authorized → `SellerNotAuthorized`; guarded NAV; `payout = floor(shares × nav × (10000 − fee_bps) / (10^nav_decimals × 10000))`; `payout == 0` → `ZeroOutput`; `payout < min_out` → `SlippageExceeded`; `payout > cash` → `InsufficientCash`; books: `cash −= payout`, `inventory += shares`; pull `shares` of the fund token from `seller`; pay `payout` in the dollar token; emit `Exit` |
| `redeem_inventory(env, shares) -> u64` | none (permissionless: the desk refills itself) | `shares <= 0` → `InvalidAmount`; `shares > inventory` → `InsufficientInventory`; `DeskNotAuthorized`; **guarded NAV (stale, invalid and moved guards all apply)**; `amount_due = ceil(shares × nav / 10^nav_decimals)`; record `Redemption { shares, nav, amount_due, requested_at: now, due_by: now + max_settle_delay, overdue: false }` under `next_redemption_id`; books: `inventory −= shares`, `receivables += amount_due`; transfer `shares` to `redemption_agent` (a transfer to the issuer burns them); emit `RedemptionRequested`; return the id |
| `settle(env, id) -> i128` | `redemption_agent` | unknown id → `UnknownRedemption`; **pays exactly the stored `amount_due`; never reads NAV** (the NAV stored at request time governs); books: `cash += amount_due` and `receivables −= amount_due` (or `overdue −= amount_due` if marked); delete the record; pull `amount_due` of the dollar token from the agent; emit `RedemptionSettled` |
| `mark_overdue(env, id) -> i128` | none (any LP can protect itself) | unknown id → `UnknownRedemption`; already marked → `AlreadyOverdue`; `now <= due_by` → `NotYetDue`; books: `receivables −= amount_due`, `overdue += amount_due`; set `overdue = true`; emit `RedemptionOverdue` |
| `accept_nav(env) -> PriceData` | `admin` | reads the feed; `NavUnavailable`, `NavInvalid`, `NavStale` apply; the move guard does not; sets `nav_anchor`; emits `NavAccepted` |
| `quote_exit(env, shares) -> i128` | none | `exit`'s payout using the checked NAV, without updating the anchor (read-only) |
| `total_assets(env) -> i128` | none | `assets_down` with the checked NAV (read-only) |
| `config(env) -> DeskConfig`, `params(env) -> DeskParams`, `state(env) -> DeskState`, `lp_balance(env, lp) -> i128`, `redemption(env, id) -> Option<Redemption>`, `nav_anchor(env) -> Option<PriceData>` | none | views |

**Authorization checks:** the desk calls `StellarAssetClient::try_authorized(addr)` on the fund SAC and treats anything other than
`Ok(Ok(true))` as "not authorized". This maps a frozen holder **and** a holder with no trustline (whose `authorized` traps in the host) to the
typed `SellerNotAuthorized`. Source (env-host 30.0.1 `balance.rs`): an account's authorization is its trustline's `AUTHORIZED` flag; a contract
address with no balance entry of an `AUTH_REQUIRED` asset reads as not authorized until the admin's `set_authorized(addr, true)` creates the
entry.

**The guarded NAV** (used by `deposit`/`withdraw` when `inventory > 0`, and always by `exit` and `redeem_inventory`):
1. `feed.lastprice(Asset::Stellar(fund))` is `None` → `NavUnavailable`.
2. `price <= 0` → `NavInvalid`.
3. `now.saturating_sub(timestamp) > max_nav_age` → `NavStale`. The demo uses 345,600 s (4 days), so a Friday NAV survives a weekend.
4. With an anchor: `|price − anchor.price| × 10000 > anchor.price × max_nav_change_bps` → `NavMoved`.
5. On success, a state-changing caller stores the read as the new anchor when there is none or the read is newer. Read-only views use steps
   1 to 4 without storing. After a legitimate large move the desk refuses until the operator calls `accept_nav()`.

**Rounding always favours the desk and existing LPs:** exit payouts round down; `amount_due` rounds up; inventory is valued rounding **up** when
pricing a deposit (`assets_up`) and **down** when pricing a withdrawal or a view (`assets_down`); LP share mint and burn both round down; the
+1/+1 virtual offset (ERC-4626 style) defends against the first-depositor attack, and `min_shares`/`min_out` protect the caller.

**Arithmetic:** a pure module (`contracts/desk/src/math.rs`) of checked `i128` functions returning `Option<i128>`; any `None` maps to
`MathOverflow`. Named functions: `mul_div_floor`, `mul_div_ceil`, `pow10`, `value_floor`, `value_ceil`, `exit_payout`, `amount_due`,
`shares_for_deposit`, `assets_for_shares`, `moved_too_far`.

**Errors `DeskError` (codes are stable; the TypeScript name map mirrors them and a test checks it):**

| Code | Name | Code | Name |
|---|---|---|---|
| 1 | `ConfigInvalid` | 10 | `SlippageExceeded` |
| 2 | `InvalidAmount` | 11 | `ZeroOutput` |
| 3 | `DeskNotAuthorized` | 12 | `InsufficientShares` |
| 4 | `SellerNotAuthorized` | 13 | `InsufficientInventory` |
| 5 | `NavUnavailable` | 14 | `UnknownRedemption` |
| 6 | `NavInvalid` | 15 | `NotYetDue` |
| 7 | `NavStale` | 16 | `AlreadyOverdue` |
| 8 | `NavMoved` | 17 | `MathOverflow` |
| 9 | `InsufficientCash` | | |

**Events** (`#[contractevent]`; the first topic is the snake_case struct name, the data is a map of the non-topic fields):
`Deposit { #[topic] lp, amount, shares }`, `Withdraw { #[topic] lp, shares, amount }`, `Exit { #[topic] seller, shares, nav, payout }`,
`RedemptionRequested { #[topic] id, shares, nav, amount_due, due_by }`, `RedemptionSettled { #[topic] id, amount }`,
`RedemptionOverdue { #[topic] id, amount_due }`, `NavAccepted { price, timestamp }`.

### 5.4 Optional contract features

- **#5 `redeem(env, from: Address, shares: i128, min_out: i128) -> i128`.** The same sell path as `exit`, with the same checks and the same
  `Exit` event, but no `from.require_auth()`: the fund-SAC allowance is the authorization. The desk pulls with
  `fund.transfer_from(desk, from, desk, shares)` and pays `from`. Matches Ballast's `Redeemer` signature (`from` must have approved the
  redeemer; return at least `min_out` or fail). A test-only caller contract approves and redeems in one invocation. The README claims
  compatibility only if this ships with that test.
- **#4 `reconcile(env) -> i128`.** Permissionless. If `fund.balance(desk) < inventory`, set `inventory` to the real balance, emit
  `Reconciled { shortfall, inventory }`, return the shortfall; otherwise return 0. LP value drops by the shortfall at NAV automatically.
  Until #4 lands, a clawback of desk inventory leaves the books overstated and the next `redeem_inventory` of the missing shares fails in the
  SAC; the README's LP risks say so.

### 5.5 Invariants the property tests check

- **I1** Exit payout ≤ the exact value `shares × nav / 10^d × (1 − fee)`, and within one unit of it.
- **I2** `amount_due` ≥ the exact value, and within one unit of it.
- **I3** Deposit then immediate withdraw of the minted shares never returns more than the deposit.
- **I4** Deposit, withdraw and exit never lower the LP share price `(total_assets + 1) / (lp_supply + 1)` (compared by cross-multiplication).
- **I5** No sequence `deposit → exit → withdraw` by one actor ends with more dollars plus fund value (at NAV) than it started with.
- **I6** Over random sequences of deposit, withdraw, exit, redeem_inventory, settle and upward NAV strikes: `dollar.balance(desk) ≥ cash` and
  `fund.balance(desk) ≥ inventory` after every step, and the LP share price never falls.

## 6. The probe (runs first; output committed)

The design rests on host source (section 5.3) and the probe confirms it on the live network before anything is built on it. The probe uses
the client's own chain helpers, fresh Friendbot keys, and **no custom wasm**. A random contract address stands in for the desk.

| # | Claim | Expected (from host source) | If contradicted |
|---|---|---|---|
| P1 | A contract address's balance of an `AUTH_REQUIRED` asset | `authorized(C)` reads false; a mint to `C` is refused; `set_authorized(C, true)` creates the entry; a mint then succeeds | The desk's authorization model changes; stop and replan |
| P2 | Clawback on a contract balance | `clawback(C, n)` succeeds when the issuer set `AUTH_CLAWBACK_ENABLED` before the entry was created | #4 and the LP-risk text change |
| P3 | A SAC `transfer` to the issuer is the redemption burn | succeeds; the holder's balance falls by exactly the amount (the issuer holds no trustline to credit) | `redeem_inventory` uses SAC `burn` instead, or a non-issuer agent account |
| P4 | JS SDK 17.4.0 classic ops | three `setOptions` ops set `AUTH_REQUIRED`, `AUTH_REVOCABLE`, `AUTH_CLAWBACK_ENABLED` (issuer flags read back as 11); `setTrustLineFlags({authorized:false})` freezes a holder and SAC `authorized` then reads false | The client's classic builders change |
| P5 | A pre-signed Soroban tx submitted after a freeze | it fails on-chain (status `FAILED`); the probe records whether the failed tx's diagnostic events carry the contract error | The demo's refusal beat decodes by re-simulation and says so |

Output: `docs/probe/sac-probe.json` (machine-readable, one record per item: claim, expected, observed, `confirmed` or `contradicted`, tx hashes)
and `docs/probe/sac-probe.md` (table). The verifier prints **`PROBE OK: 5/5 confirmed`**; any other output fails the probe-run task and the
orchestrator routes it to the architect before anything depends on a wrong assumption. Probe item P5 proves only the SAC-level failure; the
desk-level `SellerNotAuthorized` is asserted by the desk's unit tests and by the reference-run evidence gate (section 7.4).

## 7. Client and demo (TypeScript, Windows)

### 7.1 Package and commands

Root `package.json`: `"type": "module"`, `"engines": { "node": ">=22.12" }`. Dependencies: `@stellar/stellar-sdk` `17.4.0` and `tsx` `4.23.16`
(a runtime dependency, so `npm run demo` works after `npm ci`). Dev dependencies: `typescript` `5.9.3`, `vitest` `4.1.12`, `@types/node`
`22.20.8`. All exact pins; `package-lock.json` committed.

| Script | Command | Who runs it |
|---|---|---|
| `test` | `vitest run` | anyone (offline) |
| `typecheck` | `tsc -p tsconfig.json` | anyone (offline) |
| `probe` | `tsx src/probe/probe.ts` | human gate (testnet) |
| `probe:verify` | `tsx src/probe/verify.ts` | gate (offline, reads committed output) |
| `deploy:smoke` | `tsx src/demo/smoke.ts` | human gate (testnet) |
| `deploy:smoke:verify` | `tsx src/demo/verify-smoke.ts` | gate (offline) |
| `demo` | `tsx src/demo/main.ts` | judges; `--record` writes the evidence files (human gate when recording) |
| `evidence:verify` | `tsx src/demo/verify-evidence.ts` | gate (offline) |
| `demo:circle` | `tsx src/demo/circle.ts` | optional #6, human gate (added by the optionals plan) |
| `evidence:circle:verify` | `tsx src/demo/verify-circle.ts` | gate (offline), optional #6 |
| `evidence:browser:verify` | `tsx src/demo/verify-browser-run.ts` | gate (offline), W2: checks `docs/evidence/browser-run-testnet.json` (added by the `frontend-run` plan) |

The web package keeps its own scripts (section 8.4). W2 adds `predev` and `prebuild`, both `node scripts/sync-wasm.mjs` (section 8.6), so
`npm --prefix web run dev` and `npm --prefix web run build` print `WASM SYNC OK: 2 files match wasm/SHA256SUMS` first.

Environment variables (names only; none is needed for `npm run demo`): `AFTERHOURS_RPC_URL` (default the testnet RPC),
`AFTERHOURS_FRIENDBOT_URL` (default `https://friendbot.stellar.org`), `AFTERHOURS_CIRCLE_LP_SECRET` (#6 only: the burner key seeded with
Circle USDC at preflight; never committed, never printed).

### 7.2 Chain helpers (`src/chain/`)

- Config and formatting: network constants, 7-decimal amount formatting and parsing on `bigint`, stellar.expert links
  (`https://stellar.expert/explorer/testnet/{tx|contract|account}/<id>`).
- RPC: build → `prepareTransaction` → sign → `sendTransaction` → `pollTransaction`; read-only simulation for views; a **prepare-now,
  submit-later** path for the pre-signed beat (section 7.4). Every `TxOutcome` carries the contract events of the transaction
  (`TransactionMeta` v4 `operations[].events`), which is how the client reads `Exit` events.
- Contract-error decoding: parse `Error(Contract, #N)` from simulation errors and from a failed transaction's diagnostic events; when the
  failed tx carries none, re-simulate the same invocation and record `source: "resimulation"`.
- Classic ops: issuer flags as **three `setOptions` ops** (one flag each, so no cast is needed against the `AuthFlag` union type);
  `changeTrust`; `setTrustLineFlags` authorize and freeze; `payment`; multi-source transactions signed by every op source.
- Friendbot funding with retry; deploy helpers: upload wasm when its hash is not on the ledger (a testnet reset may have wiped it),
  `createCustomContract` with constructor args, `createStellarAssetContract`.

### 7.3 `DeskParams` encoding (verified 2026-12-21)

`@stellar/stellar-sdk` 17.4.0 has its own XDR layer (it no longer re-exports stellar-base). Its `nativeToScVal` on a plain object sorts map
keys by bytes but still emits `scvString` keys unless every key carries a type hint, and it picks integer widths from the value. A
`#[contracttype]` struct needs an `scvMap` whose keys are `scvSymbol` in ascending byte order with exactly typed values. So the client builds
`DeskParams` explicitly:
`scvMap([fee_bps: scvU32, max_nav_age: scvU64, max_nav_change_bps: scvU32, max_settle_delay: scvU64])`, keys as `scvSymbol` in that
(byte-ascending) order. A unit test asserts the key types, key order and value types, and a golden test compares the encoding byte for byte
with the XDR that soroban-sdk 30.0.0 prints for the same struct (also for `DeskState`, `DeskConfig`, a Stellar `Asset`, `Option<PriceData>`
and the `Exit` event). The **deploy smoke** (human gate, before the story is
built) deploys a feed and a desk on testnet from TypeScript, reads `params()` and `config()` back from the contract, and fails unless they match
what was sent; the gate prints `DEPLOY SMOKE OK: DeskParams round-trip`. Every demo run repeats that read-back right after deploying and stops
on a mismatch.

### 7.4 The story (`npm run demo`)

Every step prints a label, its tx hash and a stellar.expert link. A banner first says: testnet only; every fund, issuer, transfer agent, NAV
publisher and dollar is a labelled mock; not audited, not production-ready.

1. **Setup (mocks):** Friendbot funds seven fresh roles (operator, issuer, dollar issuer, LP, holders A, B, C). The issuer sets
   `AUTH_REQUIRED | AUTH_REVOCABLE | AUTH_CLAWBACK_ENABLED` **before any trustline exists**. SACs are created for `MOCKFUND` and `TESTUSD`.
   Holders and the LP add trustlines; the issuer authorizes the holders and pays each 10,000 MOCKFUND (C gets 2,000); the LP, the fund issuer
   and the holders add TESTUSD trustlines; the dollar issuer pays the LP 25,000 TESTUSD and the fund issuer, who is also the redemption agent,
   20,000 TESTUSD to settle with.
2. **Deploy:** upload the committed wasm if missing; deploy the feed (issuer as admin, 7 decimals); the issuer pushes NAV 1.0000000; deploy the
   desk with fee 10 bps, max NAV age 345,600 s, max move 100 bps, settle delay 604,800 s; read `params()` back; **the issuer authorizes the desk**
   (`set_authorized(desk, true)`).
3. **LP deposits** 25,000 TESTUSD.
4. **Money shot:** holder A exits 10,000 MOCKFUND with `min_out = quote_exit(...)` and receives 9,990 TESTUSD in one ledger. Printed side by
   side: "Issuer redemption window: next business day" and "Afterhours: 1 ledger".
5. **Freeze:** holder B prepares and signs an identical exit while still authorized. The transaction's timebounds are 600 s; B is the
   transaction source, so its auth uses source-account credentials, and any address-credential auth entry is signed to expire at
   `latest ledger + 720`. The issuer then freezes B (`setTrustLineFlags authorized: false`). B's pre-signed exit is submitted, **fails on-chain**,
   and the script prints the failed tx hash and the decoded `SellerNotAuthorized` (code 4) with its source (`tx-diagnostics` or `resimulation`).
6. **Surgical:** holder C exits 2,000 MOCKFUND and it clears.
7. **Simulated next business day (labelled):** the issuer publishes NAV 1.0002000.
8. **Refill:** `redeem_inventory(12,000)` books a receivable of 12,002.4 TESTUSD at the stored NAV; the shares burn at the issuer.
9. **Settlement (labelled simulated next-business-day):** the issuer calls `settle(id)` and pays 12,002.4 TESTUSD.
10. **LP result:** LP share value before and after; the LP withdraws everything; the script prints the profit (fee plus one simulated day of
    accrual). Numbers are read from chain state, never hard-coded.
11. **Summary:** contract IDs, every tx link, the "next business day vs 1 ledger" contrast.

**Evidence (`--record`):** writes `deployments/testnet.json` and the transcript `docs/evidence/demo-run-testnet.md` (a table of every beat
with its tx hash link, plus the console summary). `deployments/testnet.json` schema `afterhours.reference-run/v1`:

```json
{
  "schema": "afterhours.reference-run/v1",
  "network": "testnet",
  "networkPassphrase": "Test SDF Network ; September 2015",
  "rpcUrl": "https://soroban-testnet.stellar.org",
  "recordedAt": "2026-12-27T10:00:00.000Z",
  "deployedLedger": 0,
  "finalLedger": 0,
  "wasm": { "desk": "<sha256 hex>", "navFeed": "<sha256 hex>" },
  "contracts": { "desk": "C…", "navFeed": "C…", "fundSac": "C…", "dollarSac": "C…" },
  "assets": { "fund": { "code": "MOCKFUND", "issuer": "G…" }, "dollar": { "code": "TESTUSD", "issuer": "G…" } },
  "accounts": { "operator": "G…", "issuer": "G…", "dollarIssuer": "G…", "lp": "G…", "holderA": "G…", "holderB": "G…", "holderC": "G…" },
  "params": { "feeBps": 10, "maxNavAge": 345600, "maxNavChangeBps": 100, "maxSettleDelay": 604800 },
  "paramsRoundTrip": true,
  "beats": [ { "id": "exit-b-refused", "label": "…", "status": "FAILED", "txHash": "<64 hex>", "ledger": 0, "closedAt": "…",
               "contractError": { "code": 4, "name": "SellerNotAuthorized", "source": "tx-diagnostics" } } ],
  "exits": [ { "seller": "G…", "shares": "100000000000", "payout": "99900000000", "nav": "10000000", "txHash": "<64 hex>", "ledger": 0, "closedAt": "…" } ],
  "finalState": { "cash": "…", "inventory": "…", "receivables": "…", "overdue": "…", "lpSupply": "…", "totalAssets": "…",
                  "nav": { "price": "…", "timestamp": 0 }, "deskAuthorized": true },
  "lpResult": { "deposited": "…", "withdrawn": "…", "profit": "…", "shareValueBefore": "…", "shareValueAfter": "…" }
}
```

All i128 amounts are decimal strings. **The evidence gate** (`npm run evidence:verify`, offline) fails unless: the schema matches; every
contract ID is a valid C-strkey; every tx hash is 64 hex characters; the wasm hashes match `wasm/SHA256SUMS`; `paramsRoundTrip` is true;
beat `exit-b-refused` has `status: "FAILED"`, a tx hash, and `contractError.name === "SellerNotAuthorized"` with `code === 4` (**the desk-level
error, not only the SAC-level failure the probe proves**); beats `exit-a`, `exit-c`, `redeem-inventory`, `settle`, `lp-withdraw` are `SUCCESS`;
`lpResult.profit > 0`; and the transcript names every tx hash. It prints `EVIDENCE OK: <n> transactions, SellerNotAuthorized asserted`.

### 7.5 Reference runs and the `reference-musthave` tag

- The **must-have reference run** (human gate) records the evidence with the must-have wasm. Right after committing it, the orchestrator
  creates the annotated tag **`reference-musthave`** on that commit and pushes the tag. The README links the tag, so it always points at a valid
  run.
- The **final re-run** (optional tail, after #5/#4 rebuild the wasm) first checks that the tag exists, then overwrites
  `deployments/testnet.json` and the transcript only on a passing evidence gate.
- **Optional #6:** `npm run demo:circle` runs a shortened story (LP deposits 10 USDC from the faucet-seeded burner; one holder exits) against
  Circle testnet USDC and writes `deployments/testnet-circle.json` and `docs/evidence/demo-run-circle.md`.

## 8. Frontend contract

**Wanted** (W1, and W2 for section 8.6). No wallet, no forms, no secrets and no server. Every panel is a read-only view of the reference desk,
except the Run the story panel (W2, section 8.6), which sends real testnet transactions only when the visitor presses Run, from throwaway keys
held in memory in the visitor's own browser; no wallet is connected and nothing is stored. Visual decisions belong to Step 1.5 (frontend-taste,
seesaw.website); this section fixes WHAT only.

**What the page says about transactions (guide addendum A2, 2026-12-22).** Until the run panel ships, the exit window says it is read-only and
sends no transactions, which is true. From the task that ships the panel on, it says what section 8.6 gives under "Copy", and "sends no
transactions" appears nowhere in the web source. The mocks and testnet wording stays as it is.

**Amended 2026-12-22 (frontend scope amendment; architect seat `claude-opus-5-5`, effort `xhigh`).** The user rejected the built one-page
window against the Superstate reference, which is a product landing page that explains the product, then an app. The site is now two routes:
a landing page at `/` and the exit window at `/app/`. The exit window keeps its data and states and gains one panel, the Reference run. Data
and routes are planned in `frontend-data` Task 7 and the new `frontend-landing` plan; Step 1.5 re-skins the app and writes the landing UI plan
(section 8.5).

### 8.1 Routes and hosting

| Route | Page | HTML file | Entry module |
|---|---|---|---|
| `/` | Landing: explains the product to a judge, a fund issuer, an LP and a lender (section 8.2) | `web/index.html` | `web/src/main.tsx` |
| `/app/` | Exit window: the read-only reference desk (section 8.3) | `web/app/index.html` | `web/src/app-main.tsx` |

**Router: none. Each route is its own static page (a Vite multi-page build).** Both HTML files are build inputs
(`build.rolldownOptions.input` in `web/vite.config.ts`, with `appType: "mpa"`). The build writes `dist/index.html` and `dist/app/index.html`,
so any static host serves each route as a real file with HTTP 200. Each page loads only its own entry: the landing's bundle carries React but
not the Stellar SDK. Two options were rejected:
- **Hash routing (`/#/app`):** the links are not clean URLs, the router takes the URL fragment that the landing's in-page anchors need, and both
  pages ship as one bundle with the SDK.
- **History routing with a `404.html` fallback:** GitHub Pages answers every deep link with HTTP 404 before the fallback script re-routes it,
  so crawlers and link previews see an error page.

**Base path:** `AFTERHOURS_WEB_BASE` still sets Vite's `base` at build time (default `/`; `/afterhours/` for the GitHub Pages project site).
Every in-site link comes from `routeHref(route, base = import.meta.env.BASE_URL)` (`web/src/routes.ts`), which adds a missing trailing slash
to the base, so the links read `/afterhours/` and `/afterhours/app/`.

**Trailing slash:** `/app/` is the canonical form, and links always use it. GitHub Pages redirects `/afterhours/app` to `/afterhours/app/`.
Vite's dev and preview servers answer `/app` and unknown paths with 404 instead of falling back to the landing (`appType: "mpa"`). That is the
intended local behaviour.

**Cross-navigation:** the landing links to `/app/` ("Launch app", in the hero and the closing section), and the exit window links back to `/`
from its masthead. W2: the landing also links to the run panel at `/app/#run` ("Run it in your browser", in the hero and the closing section),
built by `runHref(base)` in `web/src/routes.ts`; the panel's element has `id="run"`.

**Hosting:** a static build (`npm --prefix web run build`) that holds both pages. The live link is published at the gate-concierge closing pass
(consent-gated) and is `TBD-post-build` until then.

**Responsive needs (both pages):** usable at 390 px wide (mobile) and 1440 px (desktop), with no horizontal scrolling of the page body.

**Wallet/auth touchpoints (both pages):** none. The run panel's throwaway keys are not a wallet: the page draws them for one run, holds them in
memory and never shows, stores or sends a secret (section 8.6).

### 8.2 Landing (`/`)

The landing says what Afterhours does, for whom, who controls it, what was proven, and what was not. All of its words come from one
module, `web/src/landing/content.ts` (`landingContent(proof)`). That module reads every figure from `web/src/landing/proof.ts`
(`proofOf(snapshot, circle)`), which reads the evidence bundled at build time. The landing UI renders this content and adds no claims of its
own. The landing is static: it has no loading or live state, and nothing on it is read from the network.

| Section | What it says | Where every fact comes from |
|---|---|---|
| Hero | The small label "Stellar testnet · Soroban", the one-line promise ("Dollar exits for tokenized-fund shares, any day, any hour."), a one-paragraph summary, a "Launch app" action (`/app/`), a "Run it in your browser" action (`/app/#run`, W2) and a "View source" link (the repo) | README first screen and "What it does" |
| The problem | Redemption windows are business-day only: cut-off times and settlement the next business day. The shares are permissioned, so a holder cannot simply sell them on a thin market. The section contrasts "Issuer redemption window: next business day" with "Afterhours: one ledger" | README "What it does"; the brief |
| How it works | Three steps: exit (`exit(seller, shares, min_out)`), refill through the issuer (`redeem_inventory(shares)`) and settle (`settle(id)`), each with a link to its reference-run transaction | README "How it works"; beats `exit-a`, `redeem-inventory` and `settle`; the fee and settle delay from `params` |
| Who it is for | Holders (`exit`), LPs (`deposit` and `withdraw`), fund issuers and transfer agents (`set_authorized(desk, true)`), and lending protocols and liquidators (`redeem(from, shares, min_out)`, with the caveat that it was never run against Ballast) | README "Who it is for"; section 5 |
| Trust and control | Issuer kill switch (the desk's authorization), freeze still works (the refused exit), guarded NAV (staleness and a bound on each price move), immutable contracts (no upgrade entry point; the operator can only re-anchor the NAV guard) | README "Authorization", "The guarded NAV" and "Security notes"; `params`; beats `authorize-desk` and `exit-b-refused`; contract IDs |
| The proof | Labelled "Stellar testnet · labelled mocks". Holder A's exit (shares, NAV, fee, payout, ledger). The frozen holder's signed exit failing on-chain with `SellerNotAuthorized` (code and ledger), and holder C unaffected. The LP's deposit, withdrawal, profit (rule 9) and share value. The transaction count, the recording time and the ledger range. Each has its tx link. Then the Circle USDC run: its exit, desk, USDC contract and transcript | `deployments/testnet.json` (`exits`, `beats`, `lpResult`, `params`, `recordedAt`, `deployedLedger`, `finalLedger`); `deployments/testnet-circle.json` |
| Honest scope and risks | Testnet only, every party a mock, not audited, a SEP-40-shaped subset, `redeem` not run against Ballast, a simulated next business day. Then the README's LP risks: issuer settlement, NAV-publisher trust, clawback exposure, immutability, permissionless refill, mocks | README "LP risks" and "What this repo does not claim" |
| Neighbours | Ballast and Firebreak, named for context as their public repositories describe them, with no affiliation claimed, and where Afterhours sits between them | README; `docs/resources/2026-12-21-stellar-hacks-full-orbit/prior-art.md` |
| Closing call to action | "Launch app", "Run it in your browser" (`/app/#run`, W2) and "View source", plus the `npm run demo` command; the line says the story can run on testnet from the browser or with `npm run demo` | none: no facts |
| Footer | Links to the repo, the README, the reference-run transcript, the Circle-run transcript, the `reference-musthave` tag and the exit window; the mocks line; the license (Apache-2.0) | the repo |

**Content rules.** The event disqualifies misleading content. `web/test/landing/content.test.ts` enforces rules 2 to 5, 7 and 9, both on synthetic
fixtures and on the committed evidence.
1. Nothing invented: no partners, logos, customers, testimonials, metrics, audits or affiliations. No third-party logos appear at all.
   Ballast and Firebreak appear as text only, as neighbours, and never as partners.
2. Every number on the landing is read from the bundled evidence (`deployments/testnet.json`, `deployments/testnet-circle.json`) at build
   time. The copy itself carries no digits except in the names SEP-40 and Apache-2.0. The tests run the copy on fixtures whose numbers differ
   from the real run's, so a number typed into the copy fails.
3. Every link goes to one of three places: a stellar.expert testnet transaction or contract that the evidence names, the project repo (files on
   `main`, the `reference-musthave` tag), or one of the two routes, the run panel's anchor `/app/#run` included (W2).
4. The proof is labelled testnet and mock ("Stellar testnet · labelled mocks"), the mocks line is in the footer, and the honest scope keeps its
   testnet and mock items. The hero carries its testnet label ("Stellar testnet · Soroban") and not the mocks line (user decision,
   2026-12-22; `frontend-landing:5`). The exit window's masthead lede and the run panel's copy (section 8.6) are unchanged.
5. No banned claims: partner, customer, testimonial, "trusted by", "backed by", "audited by", "security audit", claims to be first, guarantee,
   risk-free, insured, mainnet-ready, "live on mainnet".
6. `web/src/landing/content.ts` is the only source of the landing's copy. Changing the words means changing that module and its tests; the UI
   may add section structure (navigation labels, alt text) but no claims.
7. Without a bundled Circle run, the Circle block, its scope line and its footer link are left out, not shown empty.
8. Any imagery is original, such as a diagram of the three calls. No stock art and no third-party marks.
9. Amounts (guide addendum A1, 2026-12-22): an amount recorded with more than two decimals shows two as its headline, rounded half up, and the
   exact recorded amount follows as small detail text. The committed run's LP profit of 143999999 base units reads `14.40`, with the detail
   "Exact amounts: profit 14.3999999 TESTUSD, withdrawn 25,014.3999999 TESTUSD." Whole amounts (the exit's 9,990) and counts (the 19
   transactions) show as recorded, and the LP share value stays exact, because it is a price and two decimals would hide its accrual. All
   rounding is `headlineAmount` and `amountFigure` in `web/src/data/figures.ts` (`frontend-run:4`); the exit window uses the same functions.

### 8.3 Exit window (`/app/`)

The exit window shows the reference desk in `deployments/testnet.json`, imported at build time so a static build carries the snapshot. Its
data, sources and states are unchanged from the original contract. It gains the Reference run panel and the link back to `/`.

**Panels and the data each shows:**

| Panel | Data | Live source | Snapshot source |
|---|---|---|---|
| Source banner | which source each panel is showing, the ledger or the recorded time, and the fallback reason | `getLatestLedger` | `recordedAt`, `finalLedger` |
| Desk identity | desk contract ID (explorer link), network "testnet", fund and dollar asset codes with issuers, each labelled "mock", fee bps, max NAV age, max NAV move, settle delay | desk `config()` view | `contracts`, `assets`, `params` |
| Issuer authorization | whether the issuer currently authorizes the desk ("issuer-authorized" or "deauthorized by issuer") | fund SAC `authorized(desk)` | `finalState.deskAuthorized` |
| Reserves | cash, inventory (shares and value at NAV), receivables, overdue, total assets (`cash + receivables + floor(inventory × nav)`, derived client-side so a stale NAV never blanks it) | desk `state()` view + feed price | `finalState` |
| NAV | price, timestamp, age, and status: fresh, or stale when age exceeds the desk's max NAV age | feed `lastprice(Asset::Stellar(fund))` | `finalState.nav` |
| LP share value | total assets ÷ LP supply ("–" when the supply is 0) | derived from the views | derived from `finalState` |
| Exit capacity | the most fund shares the desk can buy right now: `floor(cash ÷ (nav × (1 − fee)))` | derived | derived |
| Recent exits | the last 20 `exit` events: time, seller (shortened, explorer link), shares, payout, NAV, tx link | RPC `getEvents` (desk contract, first topic `exit`) from `max(deployedLedger, oldestLedger)` | `exits` |
| Reference run (added 2026-12-22) | the recorded run, grouped as the setup beats, labelled "Before the story" and unnumbered, followed by the story's nine chapters, numbered 1 to 9 (guide addendum A3): deploy, the LP's deposit, holder A's exit, the freeze and the refused exit, holder C, the next-day NAV, the desk's redemption, settlement, and the LP's result. Each transaction shows its label, status, ledger and tx link; the refused exit shows as failed with its contract error (`SellerNotAuthorized`). Its headline gives the transaction count and the ledger range from the first transaction's ledger to the last (`firstLedger` to `lastLedger`, A3), not from `deployedLedger`. The panel ends with the LP's result: deposited, withdrawn, profit, share value before and after, the amounts under rule 9 of section 8.2 (A1) | never live | `beats`, `lpResult`, `recordedAt`, `deployedLedger`, `finalLedger`, through `referenceRun(snapshot)` |
| Run the story (added 2026-12-22, W2) | a live run of the story from the visitor's browser, only when the visitor presses Run: the controls, the step list with each transaction's stellar.expert link, the result summary, the disclosure, and on failure the reason with the recorded run (section 8.6) | the visitor's own run on testnet | none: on failure the panel offers the Reference run panel, labelled as not this run |
| Mocks disclosure | "Every fund, issuer and dollar here is a labelled testnet mock. Not audited." Under it, the page note: once W2's panel ships, `PAGE_NOTE` (section 8.6) replaces the read-only line | static | static |

The kickoff's "nine beats" are these nine chapters (section 7.4, steps 2 to 10), titled with the headings `npm run demo` prints. The page numbers
them 1 to 9 (`Chapter.number`); `step` keeps the number `npm run demo` prints. The committed
run records 19 transactions in all, and the panel lists each one under its chapter. The Reference run panel is the record, not a fallback, so
its source label is always "Snapshot · reference run of <recordedAt>" and carries no fallback reason.

**Sources and labelling (must survive RPC event retention and testnet resets):** each panel carries its own source label. "Live · testnet ·
ledger N" when the RPC read succeeded; "Snapshot · reference run of <recordedAt>" otherwise, with the reason:
- `rpc-unreachable`: the RPC request failed or timed out (8 s).
- `contract-missing`: `getLedgerEntries` finds no instance entry for the desk (a testnet reset). All contract panels show the snapshot.
- `events-expired`: the RPC's `oldestLedger` is newer than `deployedLedger`, so some exits are past retention. The exits panel shows the
  snapshot's exits plus any live exits newer than `finalLedger`, labelled per row.

**User flows:** open the page and read it; a manual refresh control; automatic refresh every 30 s; open any explorer link in a new tab; go
back to the landing; run the story in the browser (W2, section 8.6).

**States:** loading (the first fetch; the snapshot is not shown as live), live, partial (some panels on the snapshot), snapshot (everything on
the snapshot), empty exits ("No exits recorded"), stale NAV (a warning state on the NAV panel), desk deauthorized (a warning state on the
authorization panel). There is no state in which the page shows nothing: the snapshot is always bundled. The run panel's own states are in
section 8.6.

### 8.4 Data layer

**Exit window (planned by the architect in `frontend-data`):** `web/package.json` (Vite 8.4.5, React 19.3.1, TypeScript 5.9.3, Vitest 4.1.12,
jsdom 31.3.0, `@stellar/stellar-sdk` 17.4.0; `engines.node >= 22.22.2`, which jsdom 31.3.0 requires). Data tests run in vitest's node
environment because the SDK's XDR checks reject jsdom's `Uint8Array` (another realm); React tests opt into jsdom per file; `web/src/data/` types, snapshot loader, live readers (simulated view calls, `getLedgerEntries` instance check, `getEvents` with
retention handling), a view-model composer that picks the source per panel and computes the derived values; `web/src/hooks/` a polling hook
exposing the view model plus loading, error and refresh. No markup, layout or styling: the frontend-ui tasks are written at Step 1.5.

**Added by the 2026-12-22 amendment:**
- `frontend-data` Task 7 adds the Reference run panel's data. `web/src/data/json.ts` holds `JsonReader`, the typed JSON reads that the
  snapshot and the Circle run share. `Snapshot.beats` and `Snapshot.lpResult` are new fields. `web/src/data/reference-run.ts` provides
  `referenceRun(snapshot)`, which groups the beats into setup and the nine chapters and fails on a beat that belongs to no chapter or a chapter
  with no transactions.
- The `frontend-landing` plan has four tasks:
  - Task 1, routes: `web/src/routes.ts`, `web/src/mount.tsx`, the two entries, the two HTML pages, the Vite multi-page config and a
    placeholder `Landing`.
  - Task 2: `parseCircleRun` (`web/src/landing/circle-run.ts`).
  - Task 3: `proofOf` (`web/src/landing/proof.ts`), which fails when the evidence lacks a figure the landing claims.
  - Task 4: the landing content (`web/src/landing/content.ts`, `web/src/landing/links.ts`) with the provenance tests of section 8.2.
  The plan adds no dependency and no styling.

**Added by the second 2026-12-22 amendment:** the `frontend-run` plan (W2 and the content fixes A1 to A3, section 8.6). It adds no dependency
and no markup or styling.

### 8.5 Step 1.5 rework (frontend-taste)

Step 1.5 re-skins the exit window against the new reference. It also writes the landing UI plan, appends that plan's tasks to the manifest
and re-runs the six manifest checks. The architect does not edit the `frontend-ui` plan. These done tasks will need rework:

| Task | Rework |
|---|---|
| `frontend-ui:1` tokens and fonts | Re-skin. The four font and stylesheet imports now sit in both entries, `web/src/main.tsx` and `web/src/app-main.tsx` (`frontend-landing:1`), and `test/ui/tokens.test.ts` checks only `main.tsx` |
| `frontend-ui:2` formatting | Keep every exported signature: `frontend-landing:4` uses `formatUnits`, `explorerUrl`, `formatUtc` and `formatDuration` |
| `frontend-ui:3` cell primitives | Re-skin, and extend the primitives or add new ones for the landing's sections |
| `frontend-ui:4` masthead and Source banner | Re-skin; the masthead links back to `/` through `routeHref("landing")` |
| `frontend-ui:5`, `:6`, `:7` panels | Re-skin only; their data does not change |
| `frontend-ui:8` disclosure and the assembled window | Add the Reference run panel from `bundledReferenceRun()` (`frontend-data:7`). The panel list in `test/ui/app.test.tsx` grows by one. `App` now mounts from `web/src/app-main.tsx` at `/app/` |
| `frontend-ui:9` visual check | `scripts/visual-check.mjs` opens the base URL, which is now the landing, so it fails after `frontend-landing:1` until it opens `/app/` for the exit window. It must also capture `/` at 1440 px and 390 px |
| new landing UI tasks | Replace the placeholder `web/src/landing/Landing.tsx` and its test `web/test/landing/landing.test.tsx` with the landing built from `bundledLandingContent()` |
| `docs/design/frontend-reference.md` | Re-record the mapping against the new reference (Superstate's landing page followed by its app) |

That rework is done (`frontend-ui:1` to `frontend-ui:18`). The second amendment's follow-up edits to those done tasks, and the run panel, are
in section 8.6 under "Step 1.5 tasks needed".

### 8.6 Run the story (W2)

**Added 2026-12-22 (second frontend scope amendment; user decision, option B).** A judge cannot test the product end to end from read-only
panels, so the exit window gains one panel that runs the story itself. Plan: `docs/superpowers/plans/2026-12-22-frontend-run.md`
(`frontend-run`, 13 tasks), which also carries the guide's content fixes A1 to A3.

**What it does.** The panel, at `/app/#run`, runs the story's nine chapters (section 7.4) live on Stellar testnet from the visitor's browser,
only when the visitor presses Run. The browser draws throwaway keypairs for the mock issuer, the holders and the LP, funds them through
Friendbot, issues fresh mock assets (the fund and the dollar), deploys a fresh nav-feed and desk from the committed wasm, and signs every
transaction itself. No wallet, no secrets, no server: the keys live in memory for one run, and no event, record or log line carries a secret.
Nothing is written to web storage, IndexedDB, cookies or the Cache API.

**Same story, same checks.**
- The browser and `npm run demo` call one sequence, `runDemo` (`src/demo/run.ts`), over the same story code (`src/demo/story.ts`).
- Before the browser reports success it applies the same gates: `evidenceOf` (the checks `npm run demo -- --record` applies) and
  `checkBrowserRun` (the checks of the committed browser record).
- The web package imports the root modules through one bridge, `web/src/run/shared.ts`; there is no copy of the story.
- The root's chain, desk and demo modules are browser-safe (no Node built-in, no `Buffer`). File access lives only in `src/demo/files.ts`,
  which only the Node entry points import. Nothing `npm run demo` prints or checks changes.
- One `@stellar/stellar-sdk` 17.4.0 serves both: Vite and vitest dedupe it (`resolve.dedupe`) and TypeScript maps it (`paths`) to the web
  package's copy. The web package still builds and tests on its own `node_modules`, and the landing's bundle still carries no SDK.

**Wasm delivery.** `wasm/` stays the one committed copy. `web/scripts/sync-wasm.mjs` runs before every dev server and build (`predev`,
`prebuild`). It checks `wasm/afterhours_nav_feed.wasm` and `wasm/afterhours_desk.wasm` against `wasm/SHA256SUMS` and copies them into
`web/public/wasm/`, which git ignores and Vite serves at `<base>wasm/` and copies into `dist/`. At run time the page fetches each file at
`<base>wasm/<file>?sha256=<hash>`, hashes it and compares it with the sums bundled from `wasm/SHA256SUMS`. A missing or changed file stops
the run before any transaction.

**CORS (probed 2026-12-22 from origins `https://dotman-bei.github.io` and `http://localhost:5173`; the same answer for both):**

| Endpoint | Request | Answer |
|---|---|---|
| Friendbot, `https://friendbot.stellar.org` | `GET ?addr=<G...>` (200 for a new account, 400 for a funded one) | `access-control-allow-origin: *` on both |
| Friendbot | `OPTIONS` preflight | 204, allowing `x-client-name` and `x-client-version` |
| Soroban RPC, `https://soroban-testnet.stellar.org` | `POST` JSON-RPC | `access-control-allow-origin` echoes the page's origin |
| Soroban RPC | `OPTIONS` preflight | 204, allowing `content-type`, `x-client-name` and `x-client-version`, with `*` |

Neither blocks a page on either origin, so the browser calls both directly, with no proxy and no server. If either stops sending these headers,
the run fails with the `network` or `friendbot` reason and the panel shows the recorded reference run.

**The panel (WHAT; the look is Step 1.5's):**
- Controls: Run; Cancel while a run is going; Run again after a run ends; "Download the record" after a run passes. Nothing runs until Run,
  and leaving the page cancels a run.
- Run states: idle, running, done, and failed with the reason. A cancelled run is failed with the `cancelled` reason.
- Step list: "Before the story" (the setup, unnumbered), then the nine chapters numbered 1 to 9 with the headings `npm run demo` prints. Each
  step is pending, running, success, failed-as-expected or failed. Holder B's refused exit is the story's required failure: its step ends
  failed-as-expected only when the transaction failed on-chain with the desk's `SellerNotAuthorized` (code 4).
- Each transaction shows its label, status, ledger and stellar.expert testnet link as soon as it is recorded.
- Result summary, read only from the run's own record (`summaryOf`): holder A's exit (shares, payout and the ledger; in the committed run,
  10,000 shares paid 9,990 TESTUSD in one ledger), the frozen holder's pre-signed exit failing with `SellerNotAuthorized` (code 4), holder C
  unaffected, and the LP's result (deposited, withdrawn, profit, share value before and after, amounts under rule 9 of section 8.2).
- Disclosure: the label "Stellar testnet · labelled mocks" and the run disclosure (copy below), shown before Run.
- A failed run is never shown as a success. `done` needs every step finished, the refused exit present and all three checks passed (the
  story, `evidenceOf`, `checkBrowserRun`); otherwise the run ends failed. On any failure the panel gives the reason and offers the recorded
  reference run (the Reference run panel), labelled as not this run.

**Failure reasons** (`FailureKind` in `web/src/run/failure.ts`, each with fixed plain-words text):

| Kind | When |
|---|---|
| `wasm` | a wasm file is missing, or its hash differs from `wasm/SHA256SUMS` |
| `friendbot` | Friendbot answered and refused to fund an account (an HTTP status) |
| `network` | a request failed (offline, or a CORS refusal) or timed out: 90 s per call, above `pollTransaction`'s own 60 s |
| `rejected` | the RPC refused a submission or a simulation, or a transaction the story needs failed |
| `story` | one of the story's own checks failed, or the run ended with a step unfinished |
| `evidence` | the run finished but failed `evidenceOf` or `checkBrowserRun` |
| `cancelled` | the visitor pressed Cancel; every later RPC and Friendbot call of that run fails at once |

**The record and the human gate.** A passed run's record is `afterhours.browser-run/v1`: exactly what `npm run demo -- --record` writes (the
reference run, `afterhours.reference-run/v1`, and its transcript), plus the page it ran on and the browser's user agent. It holds public keys
only. The visitor can download it as `browser-run-testnet.json`; the page itself stores nothing. `frontend-run:13` is the first real run,
human-gated because it deploys contracts and signs testnet transactions. The user opens `http://localhost:5173/app/` on
`npm --prefix web run dev` and enters `(await import("/src/run/console.ts")).runFromConsole()` in the devtools console, which runs the panel's
engine and downloads the record. The record is committed as `docs/evidence/browser-run-testnet.json`, and the gate
`npm run evidence:browser:verify` checks it offline (`EVIDENCE OK (browser): <n> transactions, SellerNotAuthorized asserted`), refusing a
record made by Node, jsdom or a headless browser. The gate runs from the console, so it does not wait for Step 1.5's panel.

**Copy (guide addendum A2; `web/src/run/copy.ts`, `frontend-run:12`).** Once the panel ships, the exit window's masthead lede ("A read-only
view of the reference exit desk ...") and the disclosure's read-only line ("... holds no wallet and sends no transactions ...") become false,
and so does "Read-only" in the web package's description. The exact copy:
- Masthead lede (`APP_LEDE`): "Read-only views of the reference exit desk on Stellar testnet: LP cash buys tokenized-fund shares at the
  published NAV, at any hour, while the fund's issuer authorizes the desk. Only the Run the story panel sends transactions, and only when you
  press Run."
- Page note under the mocks disclosure (`PAGE_NOTE`): "The desk, exits and reference-run panels are read-only views of the reference desk.
  Only when you press Run does the Run the story panel send real testnet transactions, from throwaway keys held in memory in your own browser.
  No wallet is connected and nothing is stored. Each panel says whether it shows live testnet data or a recorded run."
- Panel title (`RUN_TITLE`): "Run the story". Label (`RUN_LABEL`): "Stellar testnet · labelled mocks".
- Run disclosure (`RUN_DISCLOSURE`): "Creates a fresh mock fund and desk on testnet in your browser. Throwaway keys are held in memory only;
  nothing is stored."
- Actions (`RUN_ACTIONS`): "Run", "Cancel", "Run again", "Download the record", "Show the recorded reference run".
- On failure (`fallbackOffer(reason)`): the reason, then "The recorded reference run of the same story is shown instead; it is not this run."
- Web package description: "Exit window for the Afterhours reference desk on Stellar testnet."

`MOCKS_DISCLOSURE` is unchanged. `web/test/run/copy.test.tsx` holds the page to this both ways. Once any page component uses
`useStoryRun`, "sends no transactions" and the old read-only claims appear nowhere in `web/src`, `web/index.html`, `web/app/index.html` or
`web/package.json`, and the masthead and disclosure render `APP_LEDE` and `PAGE_NOTE`. Until then, no page component uses the new copy.

**Step 1.5 tasks needed** (frontend-taste writes them; the architect writes no markup or styling). Two groups, so the W2 cut removes group 2
and keeps group 1; no task of group 1 depends on a task of group 2.

Group 1, content follow-ups (stay if W2 is cut):

| Done task | Follow-up edit | Data from |
|---|---|---|
| `frontend-ui:17` Reference run panel | The headline range reads `firstLedger` to `lastLedger`. The setup group is labelled `SETUP_LABEL` ("Before the story") with no number, and the chapters `chapter.number` (1 to 9). Withdrawn and profit come from `lpFigures`: the two-decimal headline with its `exact` text as small detail. `web/test/ui/reference-panel.test.tsx` pins the old headline and the "Step" labels, so it changes in the same task | `frontend-run:4` |
| `frontend-ui:15` landing lower sections | The proof's LP profit tile renders `figure.detail` (the exact amounts) as small text | `frontend-run:4` |
| `frontend-ui:18` visual check | Re-run at 1440 px and 390 px on `/` and `/app/` after these edits | none |

Group 2, run tasks (removed if W2 is cut):

| Task | What | Data from |
|---|---|---|
| new: the run panel | A section with `id="run"` in the exit window (`App`, assembled in `frontend-ui:8`), driven by `useStoryRun()`: the controls and run states, the step list with each step's number and state, each transaction's `url`, the result summary from `RunSummary` (LP figures through `lpFigures`), `RUN_TITLE`, `RUN_LABEL` and `RUN_DISCLOSURE`, on failure `fallbackOffer(failure.reason)` with the Reference run panel, and `downloadRecord` after a pass. Its gate includes `web/test/run/copy.test.tsx`, and `test/ui/app.test.tsx`'s panel list grows by one | `frontend-run:7`, `:8`, `:10`, `:12` |
| `frontend-ui:4` and `frontend-ui:16` masthead | The lede becomes `APP_LEDE`. It lands in the run panel's task: `copy.test.tsx` fails the panel without this edit, and fails this edit without the panel | `frontend-run:12` |
| `frontend-ui:8` disclosure | The read-only line becomes `PAGE_NOTE`; `MOCKS_DISCLOSURE` stays. Same task as the panel, for the same reason | `frontend-run:12` |
| `frontend-ui:14` landing top | The hero renders `hero.run` ("Run it in your browser") with "Launch app" | `frontend-run:11` |
| `frontend-ui:15` landing lower sections | The closing renders `closing.run` | `frontend-run:11` |
| `frontend-ui:18` visual check | Re-run with the run panel idle on `/app/`, at 1440 px and 390 px | none |

**Cut:** section 2, W2 cut rule.

## 9. Testing, and where every gate runs

Every task's gate step carries a `Where:` line.

- **WSL** (contracts): launched from the Windows repo root (PowerShell or Git Bash) as `wsl -e bash -lc 'bash contracts/wsl.sh <command>'`.
  Verified 2026-12-21: `wsl -e` starts in the Windows working directory (`/mnt/c/...`), and the login shell (`-l`) puts cargo and `stellar` on
  `PATH`. `contracts/wsl.sh` changes into `contracts/` and sets `CARGO_TARGET_DIR=$HOME/.cache/afterhours-target` (a Linux-native, shared
  target directory: building on `/mnt/c` is slow and parallel worktrees would each rebuild from scratch) and **`CARGO_BUILD_JOBS=2`**: WSL here
  has about 7.8 GB of RAM and 8 cores, and a parallel build was OOM-killed once; no command raises it. `.gitattributes` keeps `*.sh` at LF
  because `core.autocrlf=true` here. The exact gate forms:
  - a test gate: `wsl -e bash -lc 'bash contracts/wsl.sh cargo test -p afterhours-desk --test exit'` → `test result: ok. 15 passed`;
  - the wasm gate: `wsl -e bash -lc 'bash contracts/wsl.sh bash build-wasm.sh --check'` → `WASM OK: rebuild matches wasm/SHA256SUMS`;
  - the full suite (a step, not a gate): `wsl -e bash -lc 'bash contracts/wsl.sh cargo test --workspace'`.
  - Unit tests: `cargo test -p <crate> <filter>` against the real host SAC (`register_stellar_asset_contract_v2` with `IssuerFlags`
    `RequiredFlag`, `RevocableFlag`, `ClawbackEnabledFlag`), the real nav-feed, and `env.ledger()` time control.
  - Property tests (`proptest = "1.12.0"`, dev-dependency): the pure-math suite runs 2,000 cases per property (I1 to I4); the contract-sequence
    suite runs 64 cases of up to 12 steps (I5, I6). Failure persistence is **off** (`failure_persistence: None`), so a failing run writes no files
    outside the task's `Files:`.
  - The wasm build (`contracts/build-wasm.sh`, the only gate that needs the `stellar` CLI) checks `stellar --version` is 30.0.1, runs
    `stellar contract build --locked --optimize=false --out-dir <temp dir>`, and either records `wasm/SHA256SUMS` (no argument) or compares the
    rebuild byte for byte with the committed files (`--check`). `--optimize=false` because the optimizer's output depends on how the CLI binary
    was built, so a committed hash would depend on the machine; the unoptimized release build (`opt-level = "z"`, LTO) is deterministic:
    verified 2026-12-21 from two checkout paths (desk 24,035 B, nav-feed 5,331 B).
- **Windows** (client, demo, web): `npx vitest run <file>` at the repo root; `npm --prefix web run test -- <file>` for the web package;
  `npx tsc -p tsconfig.json` for type checks. Offline unit tests inject fakes for the RPC server and `fetch`; no test touches the network.
- **Drift guard:** a vitest test parses `contracts/desk/src/errors.rs` and checks the TypeScript error-name map matches it code for code.
- **Human gates** (Windows, run by the user or the gate-concierge with per-gate consent; the gate itself is the offline verifier over the
  committed output):

| Task | The human runs | Gate prints |
|---|---|---|
| Probe run | `npm run probe` | `PROBE OK: 5/5 confirmed` |
| Deploy smoke | `npm run deploy:smoke` | `DEPLOY SMOKE OK: DeskParams round-trip` |
| Must-have reference run | `npm run demo -- --record` | `EVIDENCE OK: <n> transactions, SellerNotAuthorized asserted` |
| Final reference re-run (optional tail) | tag check, then `npm run demo -- --record` | same as above |
| Circle reference run (#6) | `npm run demo:circle -- --record` with `AFTERHOURS_CIRCLE_LP_SECRET` set | `EVIDENCE OK (circle): <n> transactions` |
| First in-browser run (W2, `frontend-run:13`) | `npm --prefix web run dev`, then `(await import("/src/run/console.ts")).runFromConsole()` in the devtools console of `http://localhost:5173/app/` in their own browser, then moves the downloaded `browser-run-testnet.json` to `docs/evidence/` | `EVIDENCE OK (browser): <n> transactions, SellerNotAuthorized asserted` |

## 10. Build plan

**Plans (one per subsystem):** `client`, `contracts`, `demo`, `frontend-data` (wanted), `optionals`; Step 1.5 adds `frontend-ui`. The
2026-12-22 frontend scope amendment (section 8) adds `frontend-landing` (wanted: the landing's routes, evidence readers and words) and
`frontend-data` Task 7 (the Reference run panel's data). Step 1.5 then adds the landing UI plan and reworks `frontend-ui` (section 8.5).
The second 2026-12-22 amendment adds `frontend-run` (W2 and the content fixes A1 to A3, section 8.6); Step 1.5 then writes the run panel and
the follow-up edits listed there.

**DAG outline:** `client` scaffold and chain helpers → probe script → **probe run (human)** → the desk's authorization-dependent tasks and the
demo story. `contracts` starts in parallel (workspace, sep40, nav-feed, math, property tests); desk `exit` and `redeem_inventory` depend on the
probe run. `contracts` wasm build → `demo` stack deploy → **deploy smoke (human)** → story → recorder → **must-have reference run (human)** →
README. `frontend-data` depends on the recorder (the snapshot schema); its Task 7 and `frontend-landing` depend on the evidence of the final
re-run (`optionals:4`) and the Circle run (`optionals:7`), and `frontend-landing:1` on the done `frontend-ui` tokens and exit window. `optionals` depend only on must-have tasks; each optional's tasks are
independent of the others until the final wasm rebuild and the final re-run. Optionals plan order: #4 `reconcile`, #5 `redeem`, wasm rebuild,
final re-run (human), README re-fill, #6 script, Circle run (human), README additions for #6 and #5. The plan header spells out what each cut
removes; only cutting #5 edits a surviving task (the wasm rebuild drops its `optionals:2` dependency).

**`frontend-run` in the DAG (second 2026-12-22 amendment):** Tasks 1 to 3 (root: browser-safe modules, the
shared run sequence, the browser record) depend on done `client`, `demo` and `optionals` tasks; Task 4 (A1, A3) on `frontend-data:7` and
`frontend-landing:4`; the web run tasks chain bridge (5) → wasm (6) → failure and summary (7) → state machine (8) → engine (9) → entry
points (10); Task 11 (the landing's run action) on Task 4 and `frontend-landing:1` and `:4`; Task 12 (A2 copy) on Tasks 7 and 10 and the
done `frontend-ui:8` and `:16`; the human gate, Task 13, on Tasks 3, 6, 9 and 10.

**The landing hero (user-directed, 2026-12-22):** `frontend-landing:5` (the hero without the mocks line) depends on done landing and UI tasks
only. The hero's three edits run in one line: `frontend-landing:5` → `frontend-ui:22` (the run pill; its replacements of the hero files keep
the line off) → `frontend-ui:24` (the band fills the first screen) → `frontend-ui:23` (the visual check), so the final screenshots show the
final hero.

**Effort and model tier policy:** the desk's `exit` path is `xhigh` (tier `top`); desk math, NAV guard, deposit/withdraw,
redeem/settle/overdue, both property-test suites and optional #5 are `high`, tier `top` (security-sensitive); the browser run's engine
(`frontend-run:9`, which holds the throwaway keys) is `high`, tier `top`; `nav-feed` is `medium`, tier `top`;
TypeScript helpers and the story `medium` to `high`, tier `standard`; scaffolds `low`, tier `fast`; the README `medium`, `standard`; every
human-gated task tier `top` (pin rule).

**Review mode for the orchestrator kickoff (user decision, 2026-12-21):** `checkpoint` (the user sees the gate-passed diff before commit) only
for the `nav-feed` task, the deposit/withdraw task, the exit task, the redeem/settle/overdue task, and the contract-touching optional tasks
(#5 `redeem`, #4 `reconcile`). `autonomous` for everything else: scaffolds, math helpers, the NAV-guard module, property tests, the wasm build,
and all TypeScript, the `frontend-run` plan included. The plan header of each plan lists its checkpoint task ids.

**Human gates in the manifest:** probe run, deploy smoke, must-have reference run, final re-run, Circle run, first in-browser run (W2,
`frontend-run:13`). **Outside the manifest:** Stellar CLI
30.0.1 and `rustup target add wasm32v1-none` inside WSL (runsheet 0b/0d, before Step 2); Circle-faucet seeding of the #6 burner (preflight);
web hosting, repo public flip and the DoraHacks submission (closing pass).

**Calendar (user decision, 2026-12-21):** spec 2026-12-21; plans + manifest by 2026-12-22; **Step 1.5 (frontend-taste) runs immediately after
the plans and manifest land (2026-12-22 evening), in parallel with the gate-concierge preflight**; build 2026-12-23 to 2026-12-27; cut triggers in
section 2; freeze 2026-12-28 20:00 WAT.

## 11. README and submission

### 11.1 README schema

`R2-contract-protocol v1 + event-overlay` (the contracts and the one-command run are the pitch; the web window is a viewer). Stamp on line 1:
`<!-- readme-schema: R2-contract-protocol v1 + event-overlay -->`. Resolved headings, in order:

```
# Afterhours
## Demo
## What it does
## Quickstart
## Built at Stellar Hacks: Full Orbit
## Contract addresses
## How it works
## Security notes
## Build & test
## Deploy
## Who it is for
## How to run
## Roadmap
## License
```

`## Who it is for` and `## How to run` are the event overlay: the event requires a README covering "what it does, who it is for, and how to
run it", with setup, environment variables (no secrets) and the one command in a "How to run" section.

### 11.2 First screen

Directly under the one-liner: "Testnet demo. Every fund, issuer, transfer agent, NAV publisher and dollar in this repo is a labelled mock
(`MOCKFUND`, `TESTUSD`). Not audited, not production-ready." The novelty line says "an LP-funded, issuer-authorized exit desk", names Ballast and
Firebreak as neighbours, and never says "first".

### 11.3 `### LP risks` (inside `## Security notes`)

1. **Issuer settlement:** a receivable counts at face value until `due_by`. If the issuer never settles, LPs lose it; before `mark_overdue`,
   LPs who withdraw first are paid first. After `mark_overdue` the loss is shared pro rata; a late settlement restores it.
2. **NAV-publisher trust:** one issuer feed is the authoritative source because a fund's NAV is struck by its administrator. Guards: staleness
   (4 days in the demo), a per-read move bound (100 bps), and an operator re-anchor. A compromised publisher can still walk the price within the
   bound. Production would cross-check RedStone's SEP-40 RWA feed (mainnet only; roadmap).
3. **Clawback exposure:** the issuer can claw back the desk's inventory. Until #4 lands the books overstate inventory after a clawback; with #4,
   `reconcile()` writes it down.
4. **Immutability:** no upgrade path. A bug cannot be fixed in place; LPs would withdraw and redeploy.
5. **Permissionless refill:** anyone can call `redeem_inventory`, which locks the current NAV; the worst case is LPs forgoing accrual between
   strikes.
6. **Mocks:** every party and asset in this repo is a testnet mock.

### 11.4 Submission draft

`docs/gates/submission-draft.md`, pre-filled from the brief and this spec. Build-time facts are `TBD-post-build:<what>`: the public repo URL,
the reference-run contract IDs and tx hashes, the **live link (deployed read-only page, closing pass)**, and the Circle reference IDs (#6). The
demo video is marked "optional, not produced (Step 2.5 skipped by strategy)", so the closing pass does not wait for it.

## 12. Stack requirements (appended to the tollgate report at Stage 4)

| Tool | Version the plans assume | Where | Probe | 2026-12-21 |
|---|---|---|---|---|
| cargo / rustc | ≥ 1.91 (soroban-sdk 30.0.0 `rust-version`) | WSL | `wsl -e bash -lc 'cargo --version'` | 1.100.1 |
| `wasm32v1-none` target | installed | WSL | `wsl -e bash -lc 'rustup target list --installed'` lists `wasm32v1-none` | installed |
| Stellar CLI | 30.0.1 | WSL | `wsl -e bash -lc 'stellar --version'` prints `stellar 30.0.1` | 30.0.1 (stellar-xdr 30.0.0) |
| Cargo build jobs | 2 | WSL | `contracts/wsl.sh` exports `CARGO_BUILD_JOBS=2` (7.8 GB RAM) | n/a |
| Node | ≥ 22.12 (root); ≥ 22.22.2 (web, jsdom 31.3.0) | Windows | `node --version` | 22.23.4 |
| npm | 10.x, with `legacy-peer-deps=true` from the committed `.npmrc` | Windows | `npm --version` | 10.9.9 |

The guide installed the two WSL rows that were missing at the first probe (`wasm32v1-none`, Stellar CLI 30.0.1) and verified them on
2026-12-21 with a scratch soroban-sdk 30.0.0 crate (`cargo test` and `stellar contract build`). The orchestrator's boot re-probes every row
and stops on a FAIL.

## 13. Design decisions

| # | Question | Answer | Source |
|---|---|---|---|
| 1 | Contract host and SDK | WSL + soroban-sdk 30.0.0 + Stellar CLI 30.0.1 | user, 2026-12-21 |
| 2 | Which optionals to plan | #3 (web window), #4, #5, #6; items 1 and 2 cut | user, 2026-12-21 |
| 3 | Web window status | Wanted, not optional; cut last, only as a last resort | user, 2026-12-21 |
| 4 | Cut order and triggers | #5, #6, #4 after 12-25 20:00 WAT; consider the web window after 12-26 20:00 WAT | user, 2026-12-21 |
| 5 | Architecture | Approach A: two small contracts + a shared types crate, internal books, non-transferable LP positions | user approved Section 1 |
| 6 | NAV used by `settle` | The NAV stored at `redeem_inventory` time; `settle` never reads NAV | user amendment |
| 7 | What LPs bear on non-settlement | Face value until `due_by`; then `mark_overdue` (permissionless) moves it out of LP value; a late settle restores it | derived; user asked for a definition |
| 8 | Guards on `redeem_inventory` | All NAV guards plus `DeskNotAuthorized` | user amendment |
| 9 | SEP-40 wording | "SEP-40-shaped subset", never "compliant" | user amendment |
| 10 | `DeskParams` from TypeScript | Explicit `scvMap` of `scvSymbol` keys in byte order with `scvU32`/`scvU64` values; unit test, golden XDR test, deploy-smoke read-back | user amendment; `@stellar/stellar-sdk` 17.4.0 XDR layer, soroban-sdk 30.0.0 XDR |
| 11 | Pre-signed freeze beat | 600 s timebounds; source-account auth; any address-credential entry expires at latest + 720 ledgers; evidence gate asserts the desk-level `SellerNotAuthorized` | user amendment |
| 12 | Keep a valid run for the README | Annotated tag `reference-musthave` on the must-have reference-run commit, before the final re-run | user amendment |
| 13 | README schema | R2-contract-protocol v1 + event overlay | readme-schemas.md tie-breaker; event.md |
| 14 | Authorization check | `try_authorized` on the fund SAC, anything but `Ok(Ok(true))` = not authorized | env-host 30.0.1 source |
| 15 | Fee model | Flat `fee_bps`, set at construction, immutable | brief (utilization fee cut) |
| 16 | Review mode | `checkpoint` only for nav-feed, deposit/withdraw, exit, redeem/settle/overdue, #5, #4; everything else autonomous | user, 2026-12-21 |
| 17 | Step 1.5 timing | Immediately after plans + manifest (2026-12-22 evening), parallel with preflight | user, 2026-12-21 |
| 18 | Web base path | Vite `base` from `AFTERHOURS_WEB_BASE`, default `/` | user, 2026-12-21 |
| 19 | Where the NAV anchor lives | Its own instance key `NavAnchor` with a `nav_anchor()` view, not a `DeskState` field: an `Option<PriceData>` inside a `#[contracttype]` struct does not build with the testutils feature | architect, verified against soroban-sdk 30.0.0 |
| 20 | Release wasm build | `stellar contract build --locked --optimize=false --out-dir`; the hash is checked by rebuilding | architect; CLI 30.0.1 help, verified build |
| 21 | Frontend scope | Two routes, following Superstate's pattern: a landing page at `/` that explains the product, then the exit window at `/app/`, unchanged in data and states, plus a Reference run panel | user, 2026-12-22 |
| 22 | Router | None: one static page per route (Vite multi-page build, `appType: "mpa"`), links from `routeHref` under `AFTERHOURS_WEB_BASE`; hash routing and history routing with a `404.html` fallback rejected (section 8.1) | architect; Vite 8.4.5 build and preview, verified 2026-12-22 |
| 23 | The Reference run's "nine beats" | The story's nine chapters (section 7.4, steps 2 to 10), each listing its recorded transactions; setup listed apart | architect; `src/demo/main.ts`, `src/demo/story.ts` |
| 24 | Landing numbers | Read only from the bundled evidence at build time; tests run the copy on synthetic fixtures so a typed-in number fails | user (hard constraint), architect (mechanism) |
| 25 | Landing copy | One content module, `web/src/landing/content.ts`, written from the README; the landing UI adds no claims | architect |
| 26 | In-browser run (W2) | "Run the story" in `/app/`: throwaway browser keys funded by Friendbot, the committed wasm, the nine chapters live with tx links, the recorded run on any failure; dropped if not green by 2026-12-26 20:00 WAT | user, 2026-12-22 (option B) |
| 27 | Shared code | The browser calls the root package's `runDemo`, `evidenceOf` and `checkBrowserRun` through one bridge (`web/src/run/shared.ts`) on one deduped SDK; no copy of the story | architect; Vite 8.4.5 `resolve.dedupe`, verified 2026-12-22 (without it, a second SDK copy fails `instanceof rpc.Server`) |
| 28 | Wasm in the browser | Copied from `wasm/` into the gitignored `web/public/wasm/` by `sync-wasm.mjs` after a `SHA256SUMS` check, and hashed again in the browser against the bundled sums | architect |
| 29 | Friendbot and RPC access | Called directly from the page, with no proxy: both allow both origins (section 8.6) | architect; CORS probe, 2026-12-22 |
| 30 | First browser run | A human gate run from the devtools console (`runFromConsole`), committed as `docs/evidence/browser-run-testnet.json` and verified offline; Node, jsdom and headless records refused | architect |
| 31 | Amounts (A1) | Two-decimal headline, rounded half up, only for amounts with more than two decimals, and the exact amount as detail text; whole amounts, counts and the LP share value unchanged | guide addendum A1, 2026-12-22 |
| 32 | Reference run labels (A3) | Headline range from the first to the last transaction ledger; the setup "Before the story", unnumbered; chapters 1 to 9 | guide addendum A3, 2026-12-22 |
| 33 | Page copy (A2) | The panels are read-only views; only the run panel sends transactions, and only on Run. The words change in the task that ships the panel, held both ways by `copy.test.tsx` | guide addendum A2, 2026-12-22; architect (mechanism) |
| 34 | Landing hero and the mocks line | The hero keeps its "Stellar testnet · Soroban" label and drops the mocks line; the footer, the proof and the honest scope keep the mock labelling | user, 2026-12-22 |
| 35 | Landing hero height | The black hero band fills the first screen at 1440 px and 390 px (`max(--hero-h, 100svh)`), headline centred, ring above it; a user override of the reference's measured 701 px, recorded in `docs/design/frontend-reference.md` | user, 2026-12-22 |

## 14. Risks

1. **Stellar CLI 30.0.1 flags: closed 2026-12-21.** The guide confirmed CLI 30.0.1's `stellar contract build` flags on the live machine
   (`--out-dir`, `--optimize[=false]`, `--manifest-path`, `--package`, `--profile`, `--locked`, `--features`, `--meta`,
   `--print-commands-only`, container options, and a new `build archive` subcommand). `build-wasm.sh` uses `--locked --optimize=false
   --out-dir`, and the architect built both crates with it in WSL and rebuilt them byte-identical from a second checkout path. The gate stays.
2. **Failed-tx diagnostics:** if the testnet RPC returns no diagnostic events for a failed tx, the refusal is decoded by re-simulation and the
   evidence says so (probe P5 decides which).
3. **Testnet reset before judging:** contracts vanish; the README's committed evidence, the `reference-musthave` tag and the web snapshot remain,
   and `npm run demo` redeploys from the committed wasm.
4. **Executor familiarity with SDK 30:** the plans paste complete code checked against the 30.0.0 sources (`#[contractevent]`, `env.register`
   with constructor args, `register_stellar_asset_contract_v2`, `IssuerFlags`, `MuxedAddress` in `transfer`).
5. **The browser run's network (W2):** Friendbot or the RPC could drop their CORS headers, Friendbot could refuse or rate-limit a visitor, or
   testnet could be slow or reset. The run deploys fresh contracts each time, so a reset does not break it. Any other of these ends the run
   with the `friendbot` or `network` reason, and the panel shows the recorded reference run, labelled as not this run. A failed run is never
   shown as a success.
