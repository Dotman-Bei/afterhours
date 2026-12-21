# Contracts Implementation Plan

**Goal:** The three Soroban crates (SEP-40 types, the issuer-pushed NAV feed, the exit desk) with unit, integration and property tests, and a reproducible release wasm committed with its SHA-256 sums.
**Architecture:** A cargo workspace in `contracts/` on soroban-sdk 30.0.0, built and tested inside WSL (Ubuntu 24.04) through `contracts/wsl.sh`, which puts the target directory on the Linux filesystem and limits cargo to two jobs. The desk is one `#[contract]` with one `#[contractimpl]` module per concern (init, nav, lp, sell, redemption); tests use real Stellar Asset Contracts with issuer flags and the real nav-feed.
**Tech Stack:** Rust (cargo 1.100.1 in WSL), target `wasm32v1-none`, soroban-sdk =30.0.0 (testutils in dev), proptest =1.12.0, Stellar CLI 30.0.1 (`stellar contract build --locked --optimize=false --out-dir`).
**Source spec:** docs/superpowers/specs/2026-12-21-afterhours-design.md

**Review mode:** checkpoint tasks: `contracts:2`, `contracts:7`, `contracts:8`, `contracts:9`. Every other task in this plan is autonomous.
**Human-gated tasks (`human_gate: true` in the manifest):** none.
**Where gates run:** every gate in this plan runs in WSL, launched from the Windows repo root as `wsl -e bash -lc 'bash contracts/wsl.sh <command>'` (PowerShell or Git Bash). `contracts/wsl.sh` exports `CARGO_TARGET_DIR=$HOME/.cache/afterhours-target` and `CARGO_BUILD_JOBS=2`: WSL here has about 7.8 GB of RAM and more parallel rustc jobs have been OOM-killed. Do not raise the job count.
**Order:** the desk tasks are sequential (each adds one `mod` line to `contracts/desk/src/lib.rs`, and Task 6 waits for Task 5's workspace manifest). Run contract tasks one at a time: they share the WSL target directory and its 7.8 GB of RAM. `contracts:8` and `contracts:9` wait for the probe run (`client:8`).

---

### Task 1: Cargo workspace, WSL runner and the SEP-40 type crate

**Files:**
- Create: `contracts/Cargo.toml`
- Create: `contracts/Cargo.lock`
- Create: `contracts/wsl.sh`
- Create: `contracts/sep40/Cargo.toml`
- Create: `contracts/sep40/src/lib.rs`

**Depends on:** client:1
**Effort:** low
**Model tier:** fast
**Provides:** `enum Asset { Stellar(Address), Other(Symbol) }`, `struct PriceData { price: i128, timestamp: u64 }`, `trait PriceFeed { fn decimals(env: Env) -> u32; fn lastprice(env: Env, asset: Asset) -> Option<PriceData>; } (client: PriceFeedClient)`

- [ ] **Step 1: Create `contracts/wsl.sh` (LF line endings (`.gitattributes` keeps them); every cargo command in the plans runs through it)**

```bash
#!/usr/bin/env bash
# Runs one command inside contracts/ with a Linux-native cargo target directory and two build jobs
# (WSL on this machine has about 7.8 GB of RAM; more parallel rustc jobs have been OOM-killed).
# Call it from the Windows repo root:  wsl -e bash -lc 'bash contracts/wsl.sh cargo test -p afterhours-desk'
set -euo pipefail
cd "$(dirname "$0")"
export CARGO_TARGET_DIR="$HOME/.cache/afterhours-target"
export CARGO_BUILD_JOBS="${CARGO_BUILD_JOBS:-2}"
exec "$@"
```

- [ ] **Step 2: Create `contracts/Cargo.toml` (the workspace grows member by member; the final shape arrives in Task 5)**

```toml
[workspace]
resolver = "2"
members = ["sep40"]

[workspace.package]
version = "0.1.0"
edition = "2021"
license = "Apache-2.0"
publish = false

[workspace.dependencies]
soroban-sdk = "=30.0.0"
afterhours-sep40 = { path = "sep40" }

[profile.release]
opt-level = "z"
overflow-checks = true
debug = 0
strip = "symbols"
debug-assertions = false
panic = "abort"
codegen-units = 1
lto = true
```

- [ ] **Step 3: Create `contracts/sep40/Cargo.toml`**

```toml
[package]
name = "afterhours-sep40"
version.workspace = true
edition.workspace = true
license.workspace = true
publish.workspace = true

[lib]
doctest = false

[features]
# Turns on the XDR conversions `#[contracttype]` generates for tests in crates that embed these types.
testutils = ["soroban-sdk/testutils"]

[dependencies]
soroban-sdk = { workspace = true }

[dev-dependencies]
soroban-sdk = { workspace = true, features = ["testutils"] }
```

- [ ] **Step 4: Create `contracts/sep40/src/lib.rs` (its two unit tests round-trip `Asset` and `PriceData` through `Val`)**

```rust
//! The SEP-40-shaped subset shared by the Afterhours contracts: the `Asset` and `PriceData`
//! types and a client for the two read functions the desk needs (`decimals`, `lastprice`).
//! This is a subset of SEP-40, not a compliant implementation of it.
#![no_std]

use soroban_sdk::{contractclient, contracttype, Address, Env, Symbol};

#[contracttype]
#[derive(Clone, Debug, Eq, PartialEq)]
pub enum Asset {
    Stellar(Address),
    Other(Symbol),
}

#[contracttype]
#[derive(Clone, Debug, Eq, PartialEq)]
pub struct PriceData {
    pub price: i128,
    pub timestamp: u64,
}

#[contractclient(name = "PriceFeedClient")]
pub trait PriceFeed {
    fn decimals(env: Env) -> u32;
    fn lastprice(env: Env, asset: Asset) -> Option<PriceData>;
}

#[cfg(test)]
mod test {
    use super::{Asset, PriceData};
    use soroban_sdk::{testutils::Address as _, Address, Env, IntoVal, Symbol, TryFromVal, Val};

    #[test]
    fn asset_round_trips_through_val() {
        let env = Env::default();
        let stellar = Asset::Stellar(Address::generate(&env));
        let other = Asset::Other(Symbol::new(&env, "USD"));
        for asset in [stellar, other] {
            let val: Val = asset.clone().into_val(&env);
            assert_eq!(Asset::try_from_val(&env, &val).unwrap(), asset);
        }
    }

    #[test]
    fn price_data_round_trips_through_val() {
        let env = Env::default();
        let data = PriceData { price: 10_002_000, timestamp: 1_766_000_000 };
        let val: Val = data.clone().into_val(&env);
        assert_eq!(PriceData::try_from_val(&env, &val).unwrap(), data);
    }
}
```

- [ ] **Step 5: Cargo.lock**

`contracts/Cargo.lock` is generated by the first cargo command below; commit it as generated (never hand-edit it). `build-wasm.sh` builds with `--locked` later.

- [ ] **Step 6: Run the gate**

Run: `wsl -e bash -lc 'bash contracts/wsl.sh cargo test -p afterhours-sep40'`
Where: WSL, launched from the Windows repo root (PowerShell or Git Bash); `contracts/wsl.sh` sets `CARGO_TARGET_DIR` and `CARGO_BUILD_JOBS=2`
Expected: test result: ok. 2 passed

- [ ] **Step 7: Commit (orchestrator-performed; no agent runs this)**

The orchestrator re-runs the gate, scope-checks the worktree against `Files:`, and commits exactly those paths with this message.
Message: `feat(contracts): cargo workspace on soroban-sdk 30.0.0, WSL runner, SEP-40 types`

### Task 2: NAV feed contract (issuer-pushed, SEP-40-shaped subset)

**Files:**
- Modify: `contracts/Cargo.toml`
- Modify: `contracts/Cargo.lock`
- Create: `contracts/nav-feed/Cargo.toml`
- Create: `contracts/nav-feed/src/lib.rs`
- Test: `contracts/nav-feed/tests/nav_feed.rs`

**Depends on:** Task 1
**Effort:** medium
**Model tier:** top
**Provides:** `NavFeed::__constructor(admin: Address, asset: Address, decimals: u32) -> Result<(), NavFeedError>`, `NavFeed::set_nav(price: i128) -> Result<PriceData, NavFeedError>`, `NavFeed::lastprice(asset: Asset) -> Option<PriceData>`
**Requires:** `enum Asset { Stellar(Address), Other(Symbol) }`, `struct PriceData { price: i128, timestamp: u64 }`

Upstream interfaces this task uses (provided by the tasks it depends on):

```text
enum Asset { Stellar(Address), Other(Symbol) }
struct PriceData { price: i128, timestamp: u64 }
```

- [ ] **Step 1: Replace `contracts/Cargo.toml` (adds the `nav-feed` member)**

```toml
[workspace]
resolver = "2"
members = ["sep40", "nav-feed"]

[workspace.package]
version = "0.1.0"
edition = "2021"
license = "Apache-2.0"
publish = false

[workspace.dependencies]
soroban-sdk = "=30.0.0"
afterhours-sep40 = { path = "sep40" }

[profile.release]
opt-level = "z"
overflow-checks = true
debug = 0
strip = "symbols"
debug-assertions = false
panic = "abort"
codegen-units = 1
lto = true
```

- [ ] **Step 2: Create `contracts/nav-feed/Cargo.toml`**

```toml
[package]
name = "afterhours-nav-feed"
version.workspace = true
edition.workspace = true
license.workspace = true
publish.workspace = true

[lib]
crate-type = ["cdylib", "rlib"]
doctest = false

[dependencies]
soroban-sdk = { workspace = true }
afterhours-sep40 = { workspace = true }

[dev-dependencies]
soroban-sdk = { workspace = true, features = ["testutils"] }
afterhours-sep40 = { workspace = true, features = ["testutils"] }
```

- [ ] **Step 3: Create `contracts/nav-feed/tests/nav_feed.rs`**

```rust
use afterhours_nav_feed::{NavFeed, NavFeedClient, NavFeedError, NavSet};
use afterhours_sep40::{Asset, PriceData};
use soroban_sdk::{
    testutils::{Address as _, Events, Ledger},
    vec, Address, Env, Event, Symbol,
};

struct Setup {
    env: Env,
    feed: NavFeedClient<'static>,
    admin: Address,
    fund: Address,
}

fn setup() -> Setup {
    let env = Env::default();
    env.ledger().set_timestamp(1_000_000);
    let admin = Address::generate(&env);
    let fund = Address::generate(&env);
    let id = env.register(NavFeed, (admin.clone(), fund.clone(), 7_u32));
    let feed = NavFeedClient::new(&env, &id);
    Setup { env, feed, admin, fund }
}

#[test]
fn constructor_stores_config_and_static_views() {
    let s = setup();
    assert_eq!(s.feed.admin(), s.admin);
    assert_eq!(s.feed.decimals(), 7);
    assert_eq!(s.feed.resolution(), 86_400);
    assert_eq!(s.feed.base(), Asset::Other(Symbol::new(&s.env, "USD")));
    assert_eq!(s.feed.assets(), vec![&s.env, Asset::Stellar(s.fund.clone())]);
    assert_eq!(s.feed.last_timestamp(), 0);
    assert_eq!(s.feed.lastprice(&Asset::Stellar(s.fund.clone())), None);
}

#[test]
#[should_panic(expected = "Error(Contract, #2)")]
fn constructor_rejects_more_than_18_decimals() {
    let env = Env::default();
    let admin = Address::generate(&env);
    let fund = Address::generate(&env);
    env.register(NavFeed, (admin, fund, 19_u32));
}

#[test]
fn set_nav_stores_price_with_ledger_time_and_emits_event() {
    let s = setup();
    s.env.mock_all_auths();
    let data = s.feed.set_nav(&10_000_000);
    assert_eq!(data, PriceData { price: 10_000_000, timestamp: 1_000_000 });
    let event = NavSet { asset: s.fund.clone(), price: 10_000_000, timestamp: 1_000_000 };
    assert_eq!(
        s.env.events().all().filter_by_contract(&s.feed.address),
        [event.to_xdr(&s.env, &s.feed.address)]
    );
    assert_eq!(s.feed.lastprice(&Asset::Stellar(s.fund.clone())), Some(data));
    assert_eq!(s.feed.last_timestamp(), 1_000_000);

    s.env.ledger().set_timestamp(1_086_400);
    let next = s.feed.set_nav(&10_002_000);
    assert_eq!(next, PriceData { price: 10_002_000, timestamp: 1_086_400 });
    assert_eq!(s.feed.lastprice(&Asset::Stellar(s.fund.clone())), Some(next));
}

#[test]
fn set_nav_requires_the_admin() {
    let s = setup();
    s.env.mock_all_auths();
    s.feed.set_nav(&10_000_000);
    let auths = s.env.auths();
    assert_eq!(auths.len(), 1);
    assert_eq!(auths[0].0, s.admin);
}

#[test]
#[should_panic(expected = "Error(Auth, InvalidAction)")]
fn set_nav_without_admin_auth_fails() {
    let s = setup();
    s.feed.set_nav(&10_000_000);
}

#[test]
fn set_nav_rejects_non_positive_prices() {
    let s = setup();
    s.env.mock_all_auths();
    assert_eq!(s.feed.try_set_nav(&0), Err(Ok(NavFeedError::InvalidPrice)));
    assert_eq!(s.feed.try_set_nav(&-1), Err(Ok(NavFeedError::InvalidPrice)));
    assert_eq!(s.feed.lastprice(&Asset::Stellar(s.fund.clone())), None);
}

#[test]
fn lastprice_is_none_for_any_other_asset() {
    let s = setup();
    s.env.mock_all_auths();
    s.feed.set_nav(&10_000_000);
    let other = Address::generate(&s.env);
    assert_eq!(s.feed.lastprice(&Asset::Stellar(other)), None);
    assert_eq!(s.feed.lastprice(&Asset::Other(Symbol::new(&s.env, "USD"))), None);
}
```

- [ ] **Step 4: Run it and watch it fail**

Run: `wsl -e bash -lc 'bash contracts/wsl.sh cargo test -p afterhours-nav-feed --test nav_feed'`
Where: WSL, launched from the Windows repo root (PowerShell or Git Bash); `contracts/wsl.sh` sets `CARGO_TARGET_DIR` and `CARGO_BUILD_JOBS=2`
Expected: FAIL: compile error, `afterhours_nav_feed::NavFeed` does not exist yet

- [ ] **Step 5: Create `contracts/nav-feed/src/lib.rs` (`set_nav` requires the admin's auth and stamps the ledger timestamp; it implements `base`, `assets`, `decimals`, `resolution`, `last_timestamp`, `lastprice`, and not `price`/`prices`)**

```rust
//! Issuer-pushed NAV feed. Serves a SEP-40-shaped read subset (`base`, `assets`, `decimals`,
//! `resolution`, `last_timestamp`, `lastprice`); `price` and `prices` are not implemented.
#![no_std]

use afterhours_sep40::{Asset, PriceData};
use soroban_sdk::{
    contract, contracterror, contractevent, contractimpl, contracttype, vec, Address, Env, Symbol,
    Vec,
};

const TTL_THRESHOLD: u32 = 501_120;
const TTL_EXTEND_TO: u32 = 518_400;
const RESOLUTION_SECONDS: u32 = 86_400;
const MAX_DECIMALS: u32 = 18;

#[contracterror]
#[derive(Copy, Clone, Debug, Eq, PartialEq, PartialOrd, Ord)]
#[repr(u32)]
pub enum NavFeedError {
    InvalidPrice = 1,
    InvalidDecimals = 2,
}

#[contracttype]
#[derive(Clone)]
enum DataKey {
    Admin,
    Asset,
    Decimals,
    Last,
}

#[contractevent]
#[derive(Clone, Debug, Eq, PartialEq)]
pub struct NavSet {
    #[topic]
    pub asset: Address,
    pub price: i128,
    pub timestamp: u64,
}

#[contract]
pub struct NavFeed;

fn bump(env: &Env) {
    env.storage().instance().extend_ttl(TTL_THRESHOLD, TTL_EXTEND_TO);
}

fn fund_asset(env: &Env) -> Address {
    env.storage().instance().get(&DataKey::Asset).unwrap()
}

fn last(env: &Env) -> Option<PriceData> {
    env.storage().instance().get(&DataKey::Last)
}

#[contractimpl]
impl NavFeed {
    pub fn __constructor(
        env: Env,
        admin: Address,
        asset: Address,
        decimals: u32,
    ) -> Result<(), NavFeedError> {
        if decimals > MAX_DECIMALS {
            return Err(NavFeedError::InvalidDecimals);
        }
        let store = env.storage().instance();
        store.set(&DataKey::Admin, &admin);
        store.set(&DataKey::Asset, &asset);
        store.set(&DataKey::Decimals, &decimals);
        bump(&env);
        Ok(())
    }

    /// Publishes a new NAV, stamped with the ledger time. Only the admin (the issuer) may call it.
    pub fn set_nav(env: Env, price: i128) -> Result<PriceData, NavFeedError> {
        Self::admin(env.clone()).require_auth();
        if price <= 0 {
            return Err(NavFeedError::InvalidPrice);
        }
        let data = PriceData { price, timestamp: env.ledger().timestamp() };
        env.storage().instance().set(&DataKey::Last, &data);
        bump(&env);
        NavSet { asset: fund_asset(&env), price, timestamp: data.timestamp }.publish(&env);
        Ok(data)
    }

    pub fn admin(env: Env) -> Address {
        env.storage().instance().get(&DataKey::Admin).unwrap()
    }

    pub fn base(env: Env) -> Asset {
        Asset::Other(Symbol::new(&env, "USD"))
    }

    pub fn assets(env: Env) -> Vec<Asset> {
        vec![&env, Asset::Stellar(fund_asset(&env))]
    }

    pub fn decimals(env: Env) -> u32 {
        env.storage().instance().get(&DataKey::Decimals).unwrap()
    }

    pub fn resolution(_env: Env) -> u32 {
        RESOLUTION_SECONDS
    }

    pub fn last_timestamp(env: Env) -> u64 {
        last(&env).map(|p| p.timestamp).unwrap_or(0)
    }

    pub fn lastprice(env: Env, asset: Asset) -> Option<PriceData> {
        if asset != Asset::Stellar(fund_asset(&env)) {
            return None;
        }
        last(&env)
    }
}
```

- [ ] **Step 6: Run the gate**

Run: `wsl -e bash -lc 'bash contracts/wsl.sh cargo test -p afterhours-nav-feed --test nav_feed'`
Where: WSL, launched from the Windows repo root (PowerShell or Git Bash); `contracts/wsl.sh` sets `CARGO_TARGET_DIR` and `CARGO_BUILD_JOBS=2`
Expected: test result: ok. 7 passed

- [ ] **Step 7: Commit (orchestrator-performed; no agent runs this)**

The orchestrator re-runs the gate, scope-checks the worktree against `Files:`, and commits exactly those paths with this message.
Message: `feat(nav-feed): issuer-pushed NAV feed, SEP-40-shaped subset`

### Task 3: Desk scaffold: types, errors, events, storage, constructor and views

**Files:**
- Modify: `contracts/Cargo.toml`
- Modify: `contracts/Cargo.lock`
- Create: `contracts/desk/Cargo.toml`
- Create: `contracts/desk/src/lib.rs`
- Create: `contracts/desk/src/errors.rs`
- Create: `contracts/desk/src/events.rs`
- Create: `contracts/desk/src/types.rs`
- Create: `contracts/desk/src/storage.rs`
- Create: `contracts/desk/src/init.rs`
- Test: `contracts/desk/tests/common/mod.rs`
- Test: `contracts/desk/tests/init.rs`

**Depends on:** Task 2
**Effort:** medium
**Model tier:** top
**Provides:** `Desk::__constructor(admin: Address, fund: Address, dollar: Address, nav_feed: Address, redemption_agent: Address, params: DeskParams) -> Result<(), DeskError>`, `struct DeskParams { fee_bps: u32, max_nav_age: u64, max_nav_change_bps: u32, max_settle_delay: u64 }`, `Desk::config() -> DeskConfig; Desk::params() -> DeskParams; Desk::state() -> DeskState; Desk::lp_balance(lp: Address) -> i128; Desk::redemption(id: u64) -> Option<Redemption>`, `enum DeskError: #[contracterror] codes 1-17 in contracts/desk/src/errors.rs`
**Requires:** `NavFeed::__constructor(admin: Address, asset: Address, decimals: u32) -> Result<(), NavFeedError>`, `NavFeed::set_nav(price: i128) -> Result<PriceData, NavFeedError>`

Upstream interfaces this task uses (provided by the tasks it depends on):

```text
NavFeed::__constructor(admin: Address, asset: Address, decimals: u32) -> Result<(), NavFeedError>
NavFeed::set_nav(price: i128) -> Result<PriceData, NavFeedError>
```

- [ ] **Step 1: Replace `contracts/Cargo.toml` (adds the `desk` member and the `afterhours-nav-feed` path dependency its tests use)**

```toml
[workspace]
resolver = "2"
members = ["sep40", "nav-feed", "desk"]

[workspace.package]
version = "0.1.0"
edition = "2021"
license = "Apache-2.0"
publish = false

[workspace.dependencies]
soroban-sdk = "=30.0.0"
afterhours-sep40 = { path = "sep40" }
afterhours-nav-feed = { path = "nav-feed" }

[profile.release]
opt-level = "z"
overflow-checks = true
debug = 0
strip = "symbols"
debug-assertions = false
panic = "abort"
codegen-units = 1
lto = true
```

- [ ] **Step 2: Create `contracts/desk/Cargo.toml` (Task 5 adds `proptest`)**

```toml
[package]
name = "afterhours-desk"
version.workspace = true
edition.workspace = true
license.workspace = true
publish.workspace = true

[lib]
crate-type = ["cdylib", "rlib"]
doctest = false

[dependencies]
soroban-sdk = { workspace = true }
afterhours-sep40 = { workspace = true }

[dev-dependencies]
soroban-sdk = { workspace = true, features = ["testutils"] }
afterhours-sep40 = { workspace = true, features = ["testutils"] }
afterhours-nav-feed = { workspace = true }
```

- [ ] **Step 3: Create `contracts/desk/tests/common/mod.rs` (the shared test world: real SACs with issuer flags, the real nav-feed, a desk; later test files reuse it unchanged)**

```rust
//! Shared test world: real Stellar Asset Contracts with issuer flags, the real nav-feed and a desk.
#![allow(dead_code)]

use afterhours_desk::{Desk, DeskClient, DeskParams};
use afterhours_nav_feed::{NavFeed, NavFeedClient};
use soroban_sdk::{
    testutils::{Address as _, EnvTestConfig, IssuerFlags, Ledger},
    token::{StellarAssetClient, TokenClient},
    Address, Env,
};

/// One whole token, or NAV 1.0, at 7 decimals.
pub const UNIT: i128 = 10_000_000;
/// The ledger time every world starts at.
pub const START_TIME: u64 = 1_700_000_000;

/// The reference run's parameters: fee 10 bps, max NAV age 4 days, max move 100 bps, 7-day settle.
pub fn demo_params() -> DeskParams {
    DeskParams { fee_bps: 10, max_nav_age: 345_600, max_nav_change_bps: 100, max_settle_delay: 604_800 }
}

pub struct WorldOptions {
    pub params: DeskParams,
    /// The issuer calls `set_authorized(desk, true)` after deployment.
    pub authorize_desk: bool,
    /// The NAV the issuer publishes before the desk is deployed, if any.
    pub initial_nav: Option<i128>,
    /// Use the fund's issuer account as the redemption agent (a transfer to it burns), instead of
    /// an authorized contract-address agent that can also settle in dollars.
    pub agent_is_fund_issuer: bool,
}

impl Default for WorldOptions {
    fn default() -> Self {
        WorldOptions { params: demo_params(), authorize_desk: true, initial_nav: Some(UNIT), agent_is_fund_issuer: false }
    }
}

pub struct World {
    pub env: Env,
    /// Desk operator (`admin`): may only call `accept_nav`.
    pub operator: Address,
    /// Fund SAC admin and NAV publisher.
    pub issuer: Address,
    /// The fund asset's issuer account.
    pub fund_issuer_account: Address,
    /// The desk's redemption agent.
    pub agent: Address,
    pub fund: StellarAssetClient<'static>,
    pub fund_token: TokenClient<'static>,
    pub dollar: StellarAssetClient<'static>,
    pub dollar_token: TokenClient<'static>,
    pub feed: NavFeedClient<'static>,
    pub desk: DeskClient<'static>,
}

impl World {
    /// Demo params, NAV 1.0000000 published at `START_TIME`, desk authorized by the issuer.
    pub fn new() -> World {
        World::with(WorldOptions::default())
    }

    pub fn with(options: WorldOptions) -> World {
        // No snapshot files: property tests build hundreds of worlds.
        let env = Env::new_with_config(EnvTestConfig { capture_snapshot_at_drop: false });
        env.mock_all_auths();
        env.ledger().set_timestamp(START_TIME);

        let operator = Address::generate(&env);
        let issuer = Address::generate(&env);

        // Fund: AUTH_REQUIRED | AUTH_REVOCABLE | AUTH_CLAWBACK_ENABLED, set before any balance exists.
        let fund_sac = env.register_stellar_asset_contract_v2(issuer.clone());
        fund_sac.issuer().set_flag(IssuerFlags::RequiredFlag);
        fund_sac.issuer().set_flag(IssuerFlags::RevocableFlag);
        fund_sac.issuer().set_flag(IssuerFlags::ClawbackEnabledFlag);
        let fund_issuer_account = fund_sac.issuer().address();
        let fund = StellarAssetClient::new(&env, &fund_sac.address());
        let fund_token = TokenClient::new(&env, &fund_sac.address());

        // Dollar: no flags.
        let dollar_admin = Address::generate(&env);
        let dollar_sac = env.register_stellar_asset_contract_v2(dollar_admin);
        let dollar = StellarAssetClient::new(&env, &dollar_sac.address());
        let dollar_token = TokenClient::new(&env, &dollar_sac.address());

        let feed_id = env.register(NavFeed, (issuer.clone(), fund_sac.address(), 7_u32));
        let feed = NavFeedClient::new(&env, &feed_id);
        if let Some(price) = options.initial_nav {
            feed.set_nav(&price);
        }

        let agent = if options.agent_is_fund_issuer {
            fund_issuer_account.clone()
        } else {
            let agent = Address::generate(&env);
            fund.set_authorized(&agent, &true);
            agent
        };

        let desk_id = env.register(
            Desk,
            (
                operator.clone(),
                fund_sac.address(),
                dollar_sac.address(),
                feed_id,
                agent.clone(),
                options.params,
            ),
        );
        let desk = DeskClient::new(&env, &desk_id);
        if options.authorize_desk {
            fund.set_authorized(&desk_id, &true);
        }

        World { env, operator, issuer, fund_issuer_account, agent, fund, fund_token, dollar, dollar_token, feed, desk }
    }

    /// A fresh holder the issuer has authorized, holding `shares` fund shares.
    pub fn holder(&self, shares: i128) -> Address {
        let holder = Address::generate(&self.env);
        self.fund.set_authorized(&holder, &true);
        if shares > 0 {
            self.fund.mint(&holder, &shares);
        }
        holder
    }

    /// A fresh address holding `dollars` dollars.
    pub fn funded(&self, dollars: i128) -> Address {
        let who = Address::generate(&self.env);
        if dollars > 0 {
            self.dollar.mint(&who, &dollars);
        }
        who
    }

    /// Gives the redemption agent dollars to settle with.
    pub fn fund_agent(&self, dollars: i128) {
        self.dollar.mint(&self.agent, &dollars);
    }

    pub fn advance(&self, seconds: u64) {
        let now = self.env.ledger().timestamp();
        self.env.ledger().set_timestamp(now + seconds);
    }

    pub fn publish_nav(&self, price: i128) {
        self.feed.set_nav(&price);
    }

    pub fn desk_address(&self) -> Address {
        self.desk.address.clone()
    }
}
```

- [ ] **Step 4: Create `contracts/desk/tests/init.rs`**

```rust
mod common;

use afterhours_desk::{Desk, DeskConfig, DeskError, DeskParams, DeskState};
use common::{demo_params, World, WorldOptions};
use soroban_sdk::{contract, contractimpl, testutils::Address as _, Address, Env};

/// A token stub whose only function is `decimals() -> 6`.
#[contract]
pub struct SixDecimalToken;

#[contractimpl]
impl SixDecimalToken {
    pub fn decimals(_env: Env) -> u32 {
        6
    }
}

/// A feed stub whose only function is `decimals() -> 19`.
#[contract]
pub struct WideFeed;

#[contractimpl]
impl WideFeed {
    pub fn decimals(_env: Env) -> u32 {
        19
    }
}

#[test]
fn constructor_stores_config_and_zero_state() {
    let w = World::new();
    let cfg: DeskConfig = w.desk.config();
    assert_eq!(cfg.admin, w.operator);
    assert_eq!(cfg.fund, w.fund.address);
    assert_eq!(cfg.dollar, w.dollar.address);
    assert_eq!(cfg.nav_feed, w.feed.address);
    assert_eq!(cfg.redemption_agent, w.agent);
    assert_eq!(cfg.params, demo_params());
    assert_eq!(cfg.nav_decimals, 7);
    assert_eq!(w.desk.params(), demo_params());
    assert_eq!(
        w.desk.state(),
        DeskState { cash: 0, inventory: 0, receivables: 0, overdue: 0, lp_supply: 0, next_redemption_id: 1 }
    );
    assert_eq!(w.desk.lp_balance(&Address::generate(&w.env)), 0);
    assert_eq!(w.desk.redemption(&1), None);
}

#[test]
fn constructor_accepts_the_boundary_params() {
    let params = DeskParams { fee_bps: 1_000, max_nav_age: 1, max_nav_change_bps: 10_000, max_settle_delay: 1 };
    let w = World::with(WorldOptions { params: params.clone(), ..WorldOptions::default() });
    assert_eq!(w.desk.params(), params);
}

/// Deploys a second desk with `params` against a fresh world's fund, dollar and feed. With
/// `same_assets`, the dollar is the fund itself.
fn deploy(params: DeskParams, same_assets: bool) {
    let w = World::new();
    let dollar = if same_assets { w.fund.address.clone() } else { w.dollar.address.clone() };
    w.env.register(
        Desk,
        (Address::generate(&w.env), w.fund.address.clone(), dollar, w.feed.address.clone(), Address::generate(&w.env), params),
    );
}

#[test]
#[should_panic(expected = "Error(Contract, #1)")]
fn rejects_fee_above_1000_bps() {
    deploy(DeskParams { fee_bps: 1_001, ..demo_params() }, false);
}

#[test]
#[should_panic(expected = "Error(Contract, #1)")]
fn rejects_zero_max_nav_change() {
    deploy(DeskParams { max_nav_change_bps: 0, ..demo_params() }, false);
}

#[test]
#[should_panic(expected = "Error(Contract, #1)")]
fn rejects_max_nav_change_above_10000_bps() {
    deploy(DeskParams { max_nav_change_bps: 10_001, ..demo_params() }, false);
}

#[test]
#[should_panic(expected = "Error(Contract, #1)")]
fn rejects_zero_max_nav_age() {
    deploy(DeskParams { max_nav_age: 0, ..demo_params() }, false);
}

#[test]
#[should_panic(expected = "Error(Contract, #1)")]
fn rejects_zero_settle_delay() {
    deploy(DeskParams { max_settle_delay: 0, ..demo_params() }, false);
}

#[test]
#[should_panic(expected = "Error(Contract, #1)")]
fn rejects_fund_equal_to_dollar() {
    deploy(demo_params(), true);
}

#[test]
#[should_panic(expected = "Error(Contract, #1)")]
fn rejects_mismatched_decimals() {
    let w = World::new();
    let six = w.env.register(SixDecimalToken, ());
    w.env.register(
        Desk,
        (Address::generate(&w.env), w.fund.address.clone(), six, w.feed.address.clone(), Address::generate(&w.env), demo_params()),
    );
}

#[test]
#[should_panic(expected = "Error(Contract, #1)")]
fn rejects_feed_with_more_than_18_decimals() {
    let w = World::new();
    let wide = w.env.register(WideFeed, ());
    w.env.register(
        Desk,
        (Address::generate(&w.env), w.fund.address.clone(), w.dollar.address.clone(), wide, Address::generate(&w.env), demo_params()),
    );
}

#[test]
fn desk_error_codes_are_stable() {
    assert_eq!(DeskError::ConfigInvalid as u32, 1);
    assert_eq!(DeskError::SellerNotAuthorized as u32, 4);
    assert_eq!(DeskError::NavMoved as u32, 8);
    assert_eq!(DeskError::MathOverflow as u32, 17);
}
```

- [ ] **Step 5: Run it and watch it fail**

Run: `wsl -e bash -lc 'bash contracts/wsl.sh cargo test -p afterhours-desk --test init'`
Where: WSL, launched from the Windows repo root (PowerShell or Git Bash); `contracts/wsl.sh` sets `CARGO_TARGET_DIR` and `CARGO_BUILD_JOBS=2`
Expected: FAIL: compile error, `afterhours_desk::Desk` does not exist yet

- [ ] **Step 6: Create `contracts/desk/src/lib.rs` (later tasks add one `mod` line each)**

```rust
//! Afterhours desk: an LP-funded, issuer-authorized exit desk for a tokenized fund.
//! Holders sell fund shares for dollars at a guarded NAV; the desk refills through the
//! issuer's redemption rail. Immutable: there is no upgrade entry point.
#![no_std]

mod errors;
mod events;
mod init;
mod storage;
mod types;

pub use errors::DeskError;
pub use events::{
    Deposit, Exit, NavAccepted, RedemptionOverdue, RedemptionRequested, RedemptionSettled,
    Withdraw,
};
pub use types::{DeskConfig, DeskParams, DeskState, Redemption};

use soroban_sdk::contract;

#[contract]
pub struct Desk;
```

- [ ] **Step 7: Create `contracts/desk/src/errors.rs`**

```rust
use soroban_sdk::contracterror;

/// Stable error codes. `src/desk/errors.ts` mirrors them and a test checks the two match.
#[contracterror]
#[derive(Copy, Clone, Debug, Eq, PartialEq, PartialOrd, Ord)]
#[repr(u32)]
pub enum DeskError {
    ConfigInvalid = 1,
    InvalidAmount = 2,
    DeskNotAuthorized = 3,
    SellerNotAuthorized = 4,
    NavUnavailable = 5,
    NavInvalid = 6,
    NavStale = 7,
    NavMoved = 8,
    InsufficientCash = 9,
    SlippageExceeded = 10,
    ZeroOutput = 11,
    InsufficientShares = 12,
    InsufficientInventory = 13,
    UnknownRedemption = 14,
    NotYetDue = 15,
    AlreadyOverdue = 16,
    MathOverflow = 17,
}
```

- [ ] **Step 8: Create `contracts/desk/src/events.rs`**

```rust
use soroban_sdk::{contractevent, Address};

#[contractevent]
#[derive(Clone, Debug, Eq, PartialEq)]
pub struct Deposit {
    #[topic]
    pub lp: Address,
    pub amount: i128,
    pub shares: i128,
}

#[contractevent]
#[derive(Clone, Debug, Eq, PartialEq)]
pub struct Withdraw {
    #[topic]
    pub lp: Address,
    pub shares: i128,
    pub amount: i128,
}

#[contractevent]
#[derive(Clone, Debug, Eq, PartialEq)]
pub struct Exit {
    #[topic]
    pub seller: Address,
    pub shares: i128,
    pub nav: i128,
    pub payout: i128,
}

#[contractevent]
#[derive(Clone, Debug, Eq, PartialEq)]
pub struct RedemptionRequested {
    #[topic]
    pub id: u64,
    pub shares: i128,
    pub nav: i128,
    pub amount_due: i128,
    pub due_by: u64,
}

#[contractevent]
#[derive(Clone, Debug, Eq, PartialEq)]
pub struct RedemptionSettled {
    #[topic]
    pub id: u64,
    pub amount: i128,
}

#[contractevent]
#[derive(Clone, Debug, Eq, PartialEq)]
pub struct RedemptionOverdue {
    #[topic]
    pub id: u64,
    pub amount_due: i128,
}

#[contractevent]
#[derive(Clone, Debug, Eq, PartialEq)]
pub struct NavAccepted {
    pub price: i128,
    pub timestamp: u64,
}
```

- [ ] **Step 9: Create `contracts/desk/src/types.rs`**

```rust
use soroban_sdk::{contracttype, Address};

#[contracttype]
#[derive(Clone, Debug, Eq, PartialEq)]
pub struct DeskParams {
    pub fee_bps: u32,
    pub max_nav_age: u64,
    pub max_nav_change_bps: u32,
    pub max_settle_delay: u64,
}

#[contracttype]
#[derive(Clone, Debug, Eq, PartialEq)]
pub struct DeskConfig {
    pub admin: Address,
    pub fund: Address,
    pub dollar: Address,
    pub nav_feed: Address,
    pub redemption_agent: Address,
    pub params: DeskParams,
    pub nav_decimals: u32,
}

#[contracttype]
#[derive(Clone, Debug, Eq, PartialEq)]
pub struct DeskState {
    pub cash: i128,
    pub inventory: i128,
    pub receivables: i128,
    pub overdue: i128,
    pub lp_supply: i128,
    pub next_redemption_id: u64,
}

#[contracttype]
#[derive(Clone, Debug, Eq, PartialEq)]
pub struct Redemption {
    pub shares: i128,
    pub nav: i128,
    pub amount_due: i128,
    pub requested_at: u64,
    pub due_by: u64,
    pub overdue: bool,
}

#[contracttype]
#[derive(Clone)]
pub(crate) enum DataKey {
    Config,
    State,
    NavAnchor,
    Lp(Address),
    Redemption(u64),
}
```

- [ ] **Step 10: Create `contracts/desk/src/storage.rs` (the NAV anchor lives under its own key: `Option<PriceData>` inside a `#[contracttype]` struct does not build with testutils)**

```rust
use crate::types::{DataKey, DeskConfig, DeskState, Redemption};
use afterhours_sep40::PriceData;
use soroban_sdk::{Address, Env};

/// About 29 days at 5 s ledgers: extend when an entry's TTL falls below this.
pub(crate) const TTL_THRESHOLD: u32 = 501_120;
/// About 30 days at 5 s ledgers.
pub(crate) const TTL_EXTEND_TO: u32 = 518_400;

pub(crate) fn bump_instance(env: &Env) {
    env.storage().instance().extend_ttl(TTL_THRESHOLD, TTL_EXTEND_TO);
}

pub(crate) fn config(env: &Env) -> DeskConfig {
    env.storage().instance().get(&DataKey::Config).unwrap()
}

pub(crate) fn set_config(env: &Env, config: &DeskConfig) {
    env.storage().instance().set(&DataKey::Config, config);
    bump_instance(env);
}

pub(crate) fn state(env: &Env) -> DeskState {
    env.storage().instance().get(&DataKey::State).unwrap()
}

pub(crate) fn set_state(env: &Env, state: &DeskState) {
    env.storage().instance().set(&DataKey::State, state);
    bump_instance(env);
}

pub(crate) fn nav_anchor(env: &Env) -> Option<PriceData> {
    env.storage().instance().get(&DataKey::NavAnchor)
}

pub(crate) fn set_nav_anchor(env: &Env, anchor: &PriceData) {
    env.storage().instance().set(&DataKey::NavAnchor, anchor);
    bump_instance(env);
}

pub(crate) fn lp_balance(env: &Env, lp: &Address) -> i128 {
    env.storage().persistent().get(&DataKey::Lp(lp.clone())).unwrap_or(0)
}

pub(crate) fn set_lp_balance(env: &Env, lp: &Address, shares: i128) {
    let key = DataKey::Lp(lp.clone());
    if shares == 0 {
        env.storage().persistent().remove(&key);
    } else {
        env.storage().persistent().set(&key, &shares);
        env.storage().persistent().extend_ttl(&key, TTL_THRESHOLD, TTL_EXTEND_TO);
    }
}

pub(crate) fn redemption(env: &Env, id: u64) -> Option<Redemption> {
    env.storage().persistent().get(&DataKey::Redemption(id))
}

pub(crate) fn set_redemption(env: &Env, id: u64, record: &Redemption) {
    let key = DataKey::Redemption(id);
    env.storage().persistent().set(&key, record);
    env.storage().persistent().extend_ttl(&key, TTL_THRESHOLD, TTL_EXTEND_TO);
}

pub(crate) fn remove_redemption(env: &Env, id: u64) {
    env.storage().persistent().remove(&DataKey::Redemption(id));
}
```

- [ ] **Step 11: Create `contracts/desk/src/init.rs`**

```rust
use crate::errors::DeskError;
use crate::storage;
use crate::types::{DeskConfig, DeskParams, DeskState, Redemption};
use crate::{Desk, DeskArgs, DeskClient};
use afterhours_sep40::PriceFeedClient;
use soroban_sdk::{contractimpl, token::TokenClient, Address, Env};

const MAX_FEE_BPS: u32 = 1_000;
const MAX_BPS: u32 = 10_000;
const MAX_NAV_DECIMALS: u32 = 18;

#[contractimpl]
impl Desk {
    pub fn __constructor(
        env: Env,
        admin: Address,
        fund: Address,
        dollar: Address,
        nav_feed: Address,
        redemption_agent: Address,
        params: DeskParams,
    ) -> Result<(), DeskError> {
        if params.fee_bps > MAX_FEE_BPS
            || params.max_nav_change_bps == 0
            || params.max_nav_change_bps > MAX_BPS
            || params.max_nav_age == 0
            || params.max_settle_delay == 0
            || fund == dollar
        {
            return Err(DeskError::ConfigInvalid);
        }
        if TokenClient::new(&env, &fund).decimals() != TokenClient::new(&env, &dollar).decimals() {
            return Err(DeskError::ConfigInvalid);
        }
        let nav_decimals = PriceFeedClient::new(&env, &nav_feed).decimals();
        if nav_decimals > MAX_NAV_DECIMALS {
            return Err(DeskError::ConfigInvalid);
        }
        storage::set_config(
            &env,
            &DeskConfig { admin, fund, dollar, nav_feed, redemption_agent, params, nav_decimals },
        );
        storage::set_state(
            &env,
            &DeskState {
                cash: 0,
                inventory: 0,
                receivables: 0,
                overdue: 0,
                lp_supply: 0,
                next_redemption_id: 1,
            },
        );
        Ok(())
    }

    pub fn config(env: Env) -> DeskConfig {
        storage::config(&env)
    }

    pub fn params(env: Env) -> DeskParams {
        storage::config(&env).params
    }

    pub fn state(env: Env) -> DeskState {
        storage::state(&env)
    }

    pub fn lp_balance(env: Env, lp: Address) -> i128 {
        storage::lp_balance(&env, &lp)
    }

    pub fn redemption(env: Env, id: u64) -> Option<Redemption> {
        storage::redemption(&env, id)
    }
}
```

- [ ] **Step 12: Run the gate**

Run: `wsl -e bash -lc 'bash contracts/wsl.sh cargo test -p afterhours-desk --test init'`
Where: WSL, launched from the Windows repo root (PowerShell or Git Bash); `contracts/wsl.sh` sets `CARGO_TARGET_DIR` and `CARGO_BUILD_JOBS=2`
Expected: test result: ok. 11 passed

- [ ] **Step 13: Commit (orchestrator-performed; no agent runs this)**

The orchestrator re-runs the gate, scope-checks the worktree against `Files:`, and commits exactly those paths with this message.
Message: `feat(desk): constructor with parameter validation, storage, events and read views`

### Task 4: Desk math: rounding toward the desk

**Files:**
- Modify: `contracts/desk/src/lib.rs`
- Create: `contracts/desk/src/math.rs`

**Depends on:** Task 3
**Effort:** high
**Model tier:** top
**Provides:** `math::exit_payout(shares: i128, nav: i128, decimals: u32, fee_bps: u32) -> Option<i128>; math::amount_due(shares: i128, nav: i128, decimals: u32) -> Option<i128>; math::value_floor(shares: i128, nav: i128, decimals: u32) -> Option<i128>; math::shares_for_deposit(amount: i128, supply: i128, assets: i128) -> Option<i128>; math::assets_for_shares(shares: i128, assets: i128, supply: i128) -> Option<i128>`

- [ ] **Step 1: Replace `contracts/desk/src/lib.rs` (adds `pub mod math;`)**

```rust
//! Afterhours desk: an LP-funded, issuer-authorized exit desk for a tokenized fund.
//! Holders sell fund shares for dollars at a guarded NAV; the desk refills through the
//! issuer's redemption rail. Immutable: there is no upgrade entry point.
#![no_std]

mod errors;
mod events;
mod init;
pub mod math;
mod storage;
mod types;

pub use errors::DeskError;
pub use events::{
    Deposit, Exit, NavAccepted, RedemptionOverdue, RedemptionRequested, RedemptionSettled,
    Withdraw,
};
pub use types::{DeskConfig, DeskParams, DeskState, Redemption};

use soroban_sdk::contract;

#[contract]
pub struct Desk;
```

- [ ] **Step 2: Create `contracts/desk/src/math.rs` (every function returns `None` on overflow or a bad domain; payouts floor and amounts due ceil. The unit tests are at the bottom of the file)**

```rust
//! Checked fixed-point arithmetic for the desk. Every function returns `None` on overflow or on
//! an input outside its domain (negative amounts, a zero denominator); callers map `None` to
//! `DeskError::MathOverflow`. Rounding always favours the desk and its existing LPs.

/// Basis points in one whole.
pub const BPS: i128 = 10_000;

/// `floor(a * b / d)` for `a >= 0`, `b >= 0`, `d > 0`.
pub fn mul_div_floor(a: i128, b: i128, d: i128) -> Option<i128> {
    if a < 0 || b < 0 || d <= 0 {
        return None;
    }
    a.checked_mul(b)?.checked_div(d)
}

/// `ceil(a * b / d)` for `a >= 0`, `b >= 0`, `d > 0`.
pub fn mul_div_ceil(a: i128, b: i128, d: i128) -> Option<i128> {
    if a < 0 || b < 0 || d <= 0 {
        return None;
    }
    let product = a.checked_mul(b)?;
    let quotient = product / d;
    if product % d == 0 {
        Some(quotient)
    } else {
        quotient.checked_add(1)
    }
}

/// `10^decimals` for `decimals <= 38`.
pub fn pow10(decimals: u32) -> Option<i128> {
    10_i128.checked_pow(decimals)
}

/// Value of `shares` fund shares at `nav` (a price with `decimals` decimals), rounded down.
pub fn value_floor(shares: i128, nav: i128, decimals: u32) -> Option<i128> {
    mul_div_floor(shares, nav, pow10(decimals)?)
}

/// Value of `shares` fund shares at `nav`, rounded up.
pub fn value_ceil(shares: i128, nav: i128, decimals: u32) -> Option<i128> {
    mul_div_ceil(shares, nav, pow10(decimals)?)
}

/// Dollars paid for `shares`: `floor(shares * nav * (10000 - fee_bps) / (10^decimals * 10000))`.
pub fn exit_payout(shares: i128, nav: i128, decimals: u32, fee_bps: u32) -> Option<i128> {
    let fee = i128::from(fee_bps);
    if fee > BPS {
        return None;
    }
    let numerator = shares.checked_mul(nav)?;
    let denominator = pow10(decimals)?.checked_mul(BPS)?;
    mul_div_floor(numerator, BPS - fee, denominator)
}

/// Dollars the issuer owes for redeeming `shares` at `nav`, rounded up.
pub fn amount_due(shares: i128, nav: i128, decimals: u32) -> Option<i128> {
    value_ceil(shares, nav, decimals)
}

/// LP shares minted for depositing `amount`: `floor(amount * (supply + 1) / (assets + 1))`.
/// `assets` is the desk's total assets with inventory valued rounding up.
pub fn shares_for_deposit(amount: i128, supply: i128, assets: i128) -> Option<i128> {
    if supply < 0 || assets < 0 {
        return None;
    }
    mul_div_floor(amount, supply.checked_add(1)?, assets.checked_add(1)?)
}

/// Dollars paid for burning `shares`: `floor(shares * (assets + 1) / (supply + 1))`.
/// `assets` is the desk's total assets with inventory valued rounding down.
pub fn assets_for_shares(shares: i128, assets: i128, supply: i128) -> Option<i128> {
    if supply < 0 || assets < 0 {
        return None;
    }
    mul_div_floor(shares, assets.checked_add(1)?, supply.checked_add(1)?)
}

/// True when `|price - anchor| * 10000 > anchor * max_change_bps`. Both prices must be positive.
pub fn moved_too_far(price: i128, anchor: i128, max_change_bps: u32) -> Option<bool> {
    if price <= 0 || anchor <= 0 {
        return None;
    }
    let delta = price.checked_sub(anchor)?.checked_abs()?;
    let moved = delta.checked_mul(BPS)?;
    let allowed = anchor.checked_mul(i128::from(max_change_bps))?;
    Some(moved > allowed)
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn mul_div_rounds_each_way() {
        assert_eq!(mul_div_floor(7, 3, 2), Some(10));
        assert_eq!(mul_div_ceil(7, 3, 2), Some(11));
        assert_eq!(mul_div_ceil(6, 3, 2), Some(9));
        assert_eq!(mul_div_floor(0, 3, 2), Some(0));
        assert_eq!(mul_div_ceil(0, 3, 2), Some(0));
    }

    #[test]
    fn mul_div_rejects_bad_domain_and_overflow() {
        assert_eq!(mul_div_floor(-1, 3, 2), None);
        assert_eq!(mul_div_floor(1, -3, 2), None);
        assert_eq!(mul_div_floor(1, 3, 0), None);
        assert_eq!(mul_div_ceil(1, 3, -2), None);
        assert_eq!(mul_div_floor(i128::MAX, 2, 1), None);
        assert_eq!(mul_div_ceil(i128::MAX, 2, 1), None);
    }

    #[test]
    fn pow10_covers_the_i128_range() {
        assert_eq!(pow10(0), Some(1));
        assert_eq!(pow10(7), Some(10_000_000));
        assert_eq!(pow10(38), Some(10_i128.pow(38)));
        assert_eq!(pow10(39), None);
    }

    #[test]
    fn exit_payout_matches_the_demo_numbers() {
        // 10,000 shares (7 decimals) at NAV 1.0000000 with a 10 bps fee pay 9,990 dollars.
        assert_eq!(exit_payout(100_000_000_000, 10_000_000, 7, 10), Some(99_900_000_000));
        // 2,000 shares pay 1,998.
        assert_eq!(exit_payout(20_000_000_000, 10_000_000, 7, 10), Some(19_980_000_000));
        // A 1-unit sale at a 10 bps fee rounds down to zero.
        assert_eq!(exit_payout(1, 10_000_000, 7, 10), Some(0));
        assert_eq!(exit_payout(1, 10_000_000, 7, 10_001), None);
    }

    #[test]
    fn amount_due_rounds_up() {
        // 12,000 shares at NAV 1.0002000 are due 12,002.4 dollars exactly.
        assert_eq!(amount_due(120_000_000_000, 10_002_000, 7), Some(120_024_000_000));
        // 1 unit at NAV 1.0002000 is 1.0002 units, rounded up to 2.
        assert_eq!(amount_due(1, 10_002_000, 7), Some(2));
        assert_eq!(value_floor(1, 10_002_000, 7), Some(1));
    }

    #[test]
    fn first_deposit_mints_one_to_one() {
        assert_eq!(shares_for_deposit(250_000_000_000, 0, 0), Some(250_000_000_000));
        assert_eq!(assets_for_shares(250_000_000_000, 250_000_000_000, 250_000_000_000), Some(250_000_000_000));
    }

    #[test]
    fn deposit_and_withdraw_round_down() {
        // supply 3, assets 4: 10 * 4 / 5 = 8
        assert_eq!(shares_for_deposit(10, 3, 4), Some(8));
        // supply 3, assets 4: 2 * 5 / 4 = 2.5 -> 2
        assert_eq!(assets_for_shares(2, 4, 3), Some(2));
        assert_eq!(shares_for_deposit(10, -1, 4), None);
        assert_eq!(assets_for_shares(2, -4, 3), None);
    }

    #[test]
    fn moved_too_far_is_strict() {
        // 100 bps band around 1.0000000: 1.0100000 is inside, 1.0100001 is outside.
        assert_eq!(moved_too_far(10_100_000, 10_000_000, 100), Some(false));
        assert_eq!(moved_too_far(10_100_001, 10_000_000, 100), Some(true));
        assert_eq!(moved_too_far(9_900_000, 10_000_000, 100), Some(false));
        assert_eq!(moved_too_far(9_899_999, 10_000_000, 100), Some(true));
        assert_eq!(moved_too_far(0, 10_000_000, 100), None);
        assert_eq!(moved_too_far(10_000_000, 0, 100), None);
    }
}
```

- [ ] **Step 3: Run the gate**

Run: `wsl -e bash -lc 'bash contracts/wsl.sh cargo test -p afterhours-desk --lib'`
Where: WSL, launched from the Windows repo root (PowerShell or Git Bash); `contracts/wsl.sh` sets `CARGO_TARGET_DIR` and `CARGO_BUILD_JOBS=2`
Expected: test result: ok. 8 passed

- [ ] **Step 4: Commit (orchestrator-performed; no agent runs this)**

The orchestrator re-runs the gate, scope-checks the worktree against `Files:`, and commits exactly those paths with this message.
Message: `feat(desk): checked mul-div math, exit payout, amount due, LP share conversion, NAV move bound`

### Task 5: Property tests for the desk math (invariants I1-I4)

**Files:**
- Modify: `contracts/Cargo.toml`
- Modify: `contracts/desk/Cargo.toml`
- Modify: `contracts/Cargo.lock`
- Test: `contracts/desk/tests/math_props.rs`

**Depends on:** Task 4
**Effort:** high
**Model tier:** top
**Requires:** `math::exit_payout(shares: i128, nav: i128, decimals: u32, fee_bps: u32) -> Option<i128>; math::amount_due(shares: i128, nav: i128, decimals: u32) -> Option<i128>; math::value_floor(shares: i128, nav: i128, decimals: u32) -> Option<i128>; math::shares_for_deposit(amount: i128, supply: i128, assets: i128) -> Option<i128>; math::assets_for_shares(shares: i128, assets: i128, supply: i128) -> Option<i128>`

Upstream interfaces this task uses (provided by the tasks it depends on):

```text
math::exit_payout(shares: i128, nav: i128, decimals: u32, fee_bps: u32) -> Option<i128>; math::amount_due(shares: i128, nav: i128, decimals: u32) -> Option<i128>; math::value_floor(shares: i128, nav: i128, decimals: u32) -> Option<i128>; math::shares_for_deposit(amount: i128, supply: i128, assets: i128) -> Option<i128>; math::assets_for_shares(shares: i128, assets: i128, supply: i128) -> Option<i128>
```

- [ ] **Step 1: Replace `contracts/Cargo.toml` (adds `proptest = "=1.12.0"`; this is the final workspace manifest)**

```toml
[workspace]
resolver = "2"
members = ["sep40", "nav-feed", "desk"]

[workspace.package]
version = "0.1.0"
edition = "2021"
license = "Apache-2.0"
publish = false

[workspace.dependencies]
soroban-sdk = "=30.0.0"
afterhours-sep40 = { path = "sep40" }
afterhours-nav-feed = { path = "nav-feed" }
proptest = "=1.12.0"

[profile.release]
opt-level = "z"
overflow-checks = true
debug = 0
strip = "symbols"
debug-assertions = false
panic = "abort"
codegen-units = 1
lto = true
```

- [ ] **Step 2: Replace `contracts/desk/Cargo.toml`**

```toml
[package]
name = "afterhours-desk"
version.workspace = true
edition.workspace = true
license.workspace = true
publish.workspace = true

[lib]
crate-type = ["cdylib", "rlib"]
doctest = false

[dependencies]
soroban-sdk = { workspace = true }
afterhours-sep40 = { workspace = true }

[dev-dependencies]
soroban-sdk = { workspace = true, features = ["testutils"] }
afterhours-sep40 = { workspace = true, features = ["testutils"] }
afterhours-nav-feed = { workspace = true }
proptest = { workspace = true }
```

- [ ] **Step 3: Create `contracts/desk/tests/math_props.rs`**

```rust
//! I1 to I4 over the pure math module, 2,000 cases per property, no failure files written.
use afterhours_desk::math::{
    amount_due, assets_for_shares, exit_payout, pow10, shares_for_deposit, value_ceil, value_floor, BPS,
};
use proptest::prelude::*;

fn config() -> ProptestConfig {
    ProptestConfig { cases: 2_000, failure_persistence: None, ..ProptestConfig::default() }
}

/// Up to 100 million whole tokens at 7 decimals.
const MAX_AMOUNT: i128 = 1_000_000_000_000_000;

prop_compose! {
    /// A NAV with `decimals` decimals between 0.01 and 100 whole units.
    fn nav_with_decimals()(decimals in 0_u32..=12)(
        decimals in Just(decimals),
        nav in 1_i128.max(10_i128.pow(decimals) / 100)..=100 * 10_i128.pow(decimals),
    ) -> (i128, u32) {
        (nav, decimals)
    }
}

proptest! {
    #![proptest_config(config())]

    /// I1: payout <= shares * nav * (1 - fee) / 10^d, and within one unit of it.
    #[test]
    fn i1_exit_payout_rounds_down_by_less_than_one(
        shares in 1_i128..=MAX_AMOUNT,
        (nav, decimals) in nav_with_decimals(),
        fee_bps in 0_u32..=1_000,
    ) {
        let payout = exit_payout(shares, nav, decimals, fee_bps).unwrap();
        let exact_numerator = shares * nav * (BPS - i128::from(fee_bps));
        let denominator = pow10(decimals).unwrap() * BPS;
        prop_assert!(payout * denominator <= exact_numerator);
        prop_assert!((payout + 1) * denominator > exact_numerator);
    }

    /// I2: amount_due >= shares * nav / 10^d, and within one unit of it.
    #[test]
    fn i2_amount_due_rounds_up_by_less_than_one(
        shares in 1_i128..=MAX_AMOUNT,
        (nav, decimals) in nav_with_decimals(),
    ) {
        let due = amount_due(shares, nav, decimals).unwrap();
        let scale = pow10(decimals).unwrap();
        prop_assert!(due * scale >= shares * nav);
        prop_assert!((due - 1) * scale < shares * nav);
    }

    /// I3: depositing then immediately withdrawing the minted shares never returns more than the
    /// deposit. `inventory_value` is the rounding gap between pricing a deposit (up) and a
    /// withdrawal (down).
    #[test]
    fn i3_deposit_then_withdraw_never_profits(
        supply in 0_i128..=MAX_AMOUNT,
        assets in 0_i128..=MAX_AMOUNT,
        amount in 1_i128..=MAX_AMOUNT,
        inventory in 0_i128..=MAX_AMOUNT,
        (nav, decimals) in nav_with_decimals(),
    ) {
        let down = assets + value_floor(inventory, nav, decimals).unwrap();
        let up = assets + value_ceil(inventory, nav, decimals).unwrap();
        let shares = shares_for_deposit(amount, supply, up).unwrap();
        prop_assume!(shares > 0);
        let out = assets_for_shares(shares, down + amount, supply + shares).unwrap();
        prop_assert!(out <= amount);
    }

    /// I4: deposit and withdraw never lower the LP share price (assets + 1) / (supply + 1).
    #[test]
    fn i4_deposit_and_withdraw_never_lower_the_share_price(
        supply in 0_i128..=MAX_AMOUNT,
        assets in 0_i128..=MAX_AMOUNT,
        amount in 1_i128..=MAX_AMOUNT,
        burn_fraction_bps in 1_i128..=10_000,
    ) {
        // Deposit.
        let shares = shares_for_deposit(amount, supply, assets).unwrap();
        let (a1, s1) = (assets + amount, supply + shares);
        prop_assert!((a1 + 1) * (supply + 1) >= (assets + 1) * (s1 + 1));
        // Withdraw a fraction of the new supply.
        let burn = (s1 * burn_fraction_bps / 10_000).max(1).min(s1);
        let out = assets_for_shares(burn, a1, s1).unwrap();
        let (a2, s2) = (a1 - out, s1 - burn);
        prop_assert!((a2 + 1) * (s1 + 1) >= (a1 + 1) * (s2 + 1));
    }

    /// I4 for exit: paying the payout and adding the shares to inventory never lowers total assets
    /// valued rounding down, so the share price cannot fall.
    #[test]
    fn i4_exit_never_lowers_total_assets(
        spare_cash in 0_i128..=MAX_AMOUNT,
        inventory in 0_i128..=MAX_AMOUNT,
        shares in 1_i128..=MAX_AMOUNT,
        (nav, decimals) in nav_with_decimals(),
        fee_bps in 0_u32..=1_000,
    ) {
        let payout = exit_payout(shares, nav, decimals, fee_bps).unwrap();
        let cash = payout + spare_cash;
        let before = cash + value_floor(inventory, nav, decimals).unwrap();
        let after = cash - payout + value_floor(inventory + shares, nav, decimals).unwrap();
        prop_assert!(after >= before);
    }
}
```

- [ ] **Step 4: Run the gate**

Run: `wsl -e bash -lc 'bash contracts/wsl.sh cargo test -p afterhours-desk --test math_props'`
Where: WSL, launched from the Windows repo root (PowerShell or Git Bash); `contracts/wsl.sh` sets `CARGO_TARGET_DIR` and `CARGO_BUILD_JOBS=2`
Expected: test result: ok. 5 passed

- [ ] **Step 5: Commit (orchestrator-performed; no agent runs this)**

The orchestrator re-runs the gate, scope-checks the worktree against `Files:`, and commits exactly those paths with this message.
Message: `test(desk): proptest invariants I1-I4 for payout, amount due and LP share conversion`

### Task 6: Guarded NAV: stale, invalid and moved-price refusals, accept_nav, quote and total assets

**Files:**
- Modify: `contracts/desk/src/lib.rs`
- Create: `contracts/desk/src/nav.rs`
- Test: `contracts/desk/tests/nav_guard.rs`

**Depends on:** Task 1, Task 4, Task 5
**Effort:** high
**Model tier:** top
**Provides:** `Desk::accept_nav() -> Result<PriceData, DeskError>; Desk::nav_anchor() -> Option<PriceData>; Desk::quote_exit(shares: i128) -> Result<i128, DeskError>; Desk::total_assets() -> Result<i128, DeskError>`
**Requires:** `trait PriceFeed { fn decimals(env: Env) -> u32; fn lastprice(env: Env, asset: Asset) -> Option<PriceData>; } (client: PriceFeedClient)`, `math::exit_payout(shares: i128, nav: i128, decimals: u32, fee_bps: u32) -> Option<i128>; math::amount_due(shares: i128, nav: i128, decimals: u32) -> Option<i128>; math::value_floor(shares: i128, nav: i128, decimals: u32) -> Option<i128>; math::shares_for_deposit(amount: i128, supply: i128, assets: i128) -> Option<i128>; math::assets_for_shares(shares: i128, assets: i128, supply: i128) -> Option<i128>`

Upstream interfaces this task uses (provided by the tasks it depends on):

```text
trait PriceFeed { fn decimals(env: Env) -> u32; fn lastprice(env: Env, asset: Asset) -> Option<PriceData>; } (client: PriceFeedClient)
math::exit_payout(shares: i128, nav: i128, decimals: u32, fee_bps: u32) -> Option<i128>; math::amount_due(shares: i128, nav: i128, decimals: u32) -> Option<i128>; math::value_floor(shares: i128, nav: i128, decimals: u32) -> Option<i128>; math::shares_for_deposit(amount: i128, supply: i128, assets: i128) -> Option<i128>; math::assets_for_shares(shares: i128, assets: i128, supply: i128) -> Option<i128>
```

- [ ] **Step 1: Create `contracts/desk/tests/nav_guard.rs`**

```rust
mod common;

use afterhours_desk::{Desk, DeskClient, DeskError, NavAccepted};
use afterhours_sep40::{Asset, PriceData};
use common::{demo_params, World, WorldOptions, START_TIME, UNIT};
use soroban_sdk::{contract, contractimpl, contracttype, testutils::Events, Env, Event};

/// A feed stub that serves whatever price and timestamp the test stores, including invalid ones.
#[contract]
pub struct StubFeed;

#[contracttype]
enum StubKey {
    Price,
}

#[contractimpl]
impl StubFeed {
    pub fn decimals(_env: Env) -> u32 {
        7
    }

    pub fn put(env: Env, price: i128, timestamp: u64) {
        env.storage().instance().set(&StubKey::Price, &PriceData { price, timestamp });
    }

    pub fn lastprice(env: Env, _asset: Asset) -> Option<PriceData> {
        env.storage().instance().get(&StubKey::Price)
    }
}

/// A second desk in `w`'s Env that reads the stub feed, which serves `price` at `timestamp`.
fn desk_on_stub(w: &World, price: i128, timestamp: u64) -> DeskClient<'static> {
    let stub = w.env.register(StubFeed, ());
    StubFeedClient::new(&w.env, &stub).put(&price, &timestamp);
    let id = w.env.register(
        Desk,
        (w.operator.clone(), w.fund.address.clone(), w.dollar.address.clone(), stub, w.agent.clone(), demo_params()),
    );
    DeskClient::new(&w.env, &id)
}

#[test]
fn quote_exit_prices_at_nav_minus_fee() {
    let w = World::new();
    assert_eq!(w.desk.quote_exit(&(10_000 * UNIT)), 9_990 * UNIT);
    assert_eq!(w.desk.try_quote_exit(&0), Err(Ok(DeskError::InvalidAmount)));
    assert_eq!(w.desk.try_quote_exit(&-1), Err(Ok(DeskError::InvalidAmount)));
}

#[test]
fn unavailable_nav_is_refused() {
    let w = World::with(WorldOptions { initial_nav: None, ..WorldOptions::default() });
    assert_eq!(w.desk.try_quote_exit(&UNIT), Err(Ok(DeskError::NavUnavailable)));
}

#[test]
fn non_positive_nav_is_invalid() {
    let w = World::new();
    let zero = desk_on_stub(&w, 0, START_TIME);
    assert_eq!(zero.try_quote_exit(&UNIT), Err(Ok(DeskError::NavInvalid)));
    let negative = desk_on_stub(&w, -5, START_TIME);
    assert_eq!(negative.try_quote_exit(&UNIT), Err(Ok(DeskError::NavInvalid)));
}

#[test]
fn nav_older_than_max_age_is_stale() {
    let w = World::new();
    w.advance(345_600);
    assert_eq!(w.desk.quote_exit(&UNIT), 9_990_000);
    w.advance(1);
    assert_eq!(w.desk.try_quote_exit(&UNIT), Err(Ok(DeskError::NavStale)));
}

#[test]
fn a_feed_timestamp_in_the_future_is_not_stale() {
    let w = World::new();
    let ahead = desk_on_stub(&w, UNIT, START_TIME + 600);
    assert_eq!(ahead.quote_exit(&UNIT), 9_990_000);
}

#[test]
fn without_an_anchor_any_move_is_accepted() {
    let w = World::new();
    assert_eq!(w.desk.nav_anchor(), None);
    w.publish_nav(2 * UNIT);
    assert_eq!(w.desk.quote_exit(&UNIT), 19_980_000);
}

#[test]
fn accept_nav_sets_the_anchor_and_the_move_guard_applies() {
    let w = World::new();
    let anchored = w.desk.accept_nav();
    // `events().all()` holds the last top-level invocation's events, so read them first.
    assert_eq!(
        w.env.events().all().filter_by_contract(&w.desk.address),
        [NavAccepted { price: UNIT, timestamp: START_TIME }.to_xdr(&w.env, &w.desk.address)]
    );
    assert_eq!(anchored, PriceData { price: UNIT, timestamp: START_TIME });
    assert_eq!(w.desk.nav_anchor(), Some(anchored));

    // 100 bps either side of the anchor is inside the band.
    w.publish_nav(10_100_000);
    assert_eq!(w.desk.quote_exit(&UNIT), 10_089_900);
    w.publish_nav(9_900_000);
    assert_eq!(w.desk.quote_exit(&UNIT), 9_890_100);
    // One unit further is outside it.
    w.publish_nav(10_100_001);
    assert_eq!(w.desk.try_quote_exit(&UNIT), Err(Ok(DeskError::NavMoved)));
    w.publish_nav(9_899_999);
    assert_eq!(w.desk.try_quote_exit(&UNIT), Err(Ok(DeskError::NavMoved)));
    assert_eq!(w.desk.try_total_assets(), Ok(Ok(0)));
}

#[test]
fn operator_re_anchors_after_a_large_legitimate_move() {
    let w = World::new();
    w.desk.accept_nav();
    w.publish_nav(10_500_000);
    assert_eq!(w.desk.try_quote_exit(&UNIT), Err(Ok(DeskError::NavMoved)));
    let anchored = w.desk.accept_nav();
    assert_eq!(anchored.price, 10_500_000);
    assert_eq!(w.desk.quote_exit(&UNIT), 10_489_500);
}

#[test]
fn accept_nav_requires_the_operator() {
    let w = World::new();
    w.desk.accept_nav();
    let auths = w.env.auths();
    assert_eq!(auths.len(), 1);
    assert_eq!(auths[0].0, w.operator);
}

#[test]
fn accept_nav_still_refuses_stale_unavailable_and_invalid_navs() {
    let w = World::new();
    w.advance(345_601);
    assert_eq!(w.desk.try_accept_nav(), Err(Ok(DeskError::NavStale)));
    let empty = World::with(WorldOptions { initial_nav: None, ..WorldOptions::default() });
    assert_eq!(empty.desk.try_accept_nav(), Err(Ok(DeskError::NavUnavailable)));
    let w2 = World::new();
    let zero = desk_on_stub(&w2, 0, START_TIME);
    assert_eq!(zero.try_accept_nav(), Err(Ok(DeskError::NavInvalid)));
}

#[test]
fn total_assets_without_inventory_needs_no_nav() {
    let w = World::with(WorldOptions { initial_nav: None, ..WorldOptions::default() });
    assert_eq!(w.desk.total_assets(), 0);
}

#[test]
fn views_do_not_store_an_anchor() {
    let w = World::new();
    w.desk.quote_exit(&UNIT);
    w.desk.total_assets();
    assert_eq!(w.desk.nav_anchor(), None);
}

```

- [ ] **Step 2: Run it and watch it fail**

Run: `wsl -e bash -lc 'bash contracts/wsl.sh cargo test -p afterhours-desk --test nav_guard'`
Where: WSL, launched from the Windows repo root (PowerShell or Git Bash); `contracts/wsl.sh` sets `CARGO_TARGET_DIR` and `CARGO_BUILD_JOBS=2`
Expected: FAIL: compile error, `DeskClient::accept_nav` does not exist yet

- [ ] **Step 3: Replace `contracts/desk/src/lib.rs` (adds `mod nav;`)**

```rust
//! Afterhours desk: an LP-funded, issuer-authorized exit desk for a tokenized fund.
//! Holders sell fund shares for dollars at a guarded NAV; the desk refills through the
//! issuer's redemption rail. Immutable: there is no upgrade entry point.
#![no_std]

mod errors;
mod events;
mod init;
pub mod math;
mod nav;
mod storage;
mod types;

pub use errors::DeskError;
pub use events::{
    Deposit, Exit, NavAccepted, RedemptionOverdue, RedemptionRequested, RedemptionSettled,
    Withdraw,
};
pub use types::{DeskConfig, DeskParams, DeskState, Redemption};

use soroban_sdk::contract;

#[contract]
pub struct Desk;
```

- [ ] **Step 4: Create `contracts/desk/src/nav.rs`**

```rust
use crate::errors::DeskError;
use crate::events::NavAccepted;
use crate::math;
use crate::storage;
use crate::types::{DeskConfig, DeskState};
use crate::{Desk, DeskArgs, DeskClient};
use afterhours_sep40::{Asset, PriceData, PriceFeedClient};
use soroban_sdk::{contractimpl, Env};

/// Reads the fund's NAV and applies the guards in order: unavailable, invalid, stale, and (when
/// an anchor is given) moved too far from it.
pub(crate) fn read_nav(
    env: &Env,
    cfg: &DeskConfig,
    anchor: Option<&PriceData>,
) -> Result<PriceData, DeskError> {
    let read = PriceFeedClient::new(env, &cfg.nav_feed)
        .lastprice(&Asset::Stellar(cfg.fund.clone()))
        .ok_or(DeskError::NavUnavailable)?;
    if read.price <= 0 {
        return Err(DeskError::NavInvalid);
    }
    let age = env.ledger().timestamp().saturating_sub(read.timestamp);
    if age > cfg.params.max_nav_age {
        return Err(DeskError::NavStale);
    }
    if let Some(anchor) = anchor {
        let moved = math::moved_too_far(read.price, anchor.price, cfg.params.max_nav_change_bps)
            .ok_or(DeskError::MathOverflow)?;
        if moved {
            return Err(DeskError::NavMoved);
        }
    }
    Ok(read)
}

/// The guarded NAV for state-changing calls: all four guards against the stored anchor; the read
/// becomes the new anchor when there is none or the read is newer.
pub(crate) fn guarded_nav(env: &Env, cfg: &DeskConfig) -> Result<i128, DeskError> {
    let anchor = storage::nav_anchor(env);
    let read = read_nav(env, cfg, anchor.as_ref())?;
    let newer = match &anchor {
        None => true,
        Some(current) => read.timestamp > current.timestamp,
    };
    if newer {
        storage::set_nav_anchor(env, &read);
    }
    Ok(read.price)
}

/// The guarded NAV for read-only views: the same four guards, nothing stored.
pub(crate) fn view_nav(env: &Env, cfg: &DeskConfig) -> Result<i128, DeskError> {
    let anchor = storage::nav_anchor(env);
    Ok(read_nav(env, cfg, anchor.as_ref())?.price)
}

/// The NAV a deposit or withdrawal needs: none while the desk holds no inventory, so LPs can
/// still move cash when the feed is stale.
pub(crate) fn lp_nav(env: &Env, cfg: &DeskConfig, state: &DeskState) -> Result<Option<i128>, DeskError> {
    if state.inventory == 0 {
        Ok(None)
    } else {
        guarded_nav(env, cfg).map(Some)
    }
}

/// LP-facing total assets: `cash + receivables + inventory at nav`. Inventory is valued rounding up
/// when `round_up` (pricing a deposit) and down otherwise (withdrawals and views). `overdue` is
/// excluded.
pub(crate) fn lp_assets(
    cfg: &DeskConfig,
    state: &DeskState,
    nav: Option<i128>,
    round_up: bool,
) -> Result<i128, DeskError> {
    let inventory_value = if state.inventory == 0 {
        0
    } else {
        let price = nav.ok_or(DeskError::NavUnavailable)?;
        let value = if round_up {
            math::value_ceil(state.inventory, price, cfg.nav_decimals)
        } else {
            math::value_floor(state.inventory, price, cfg.nav_decimals)
        };
        value.ok_or(DeskError::MathOverflow)?
    };
    state
        .cash
        .checked_add(state.receivables)
        .and_then(|sum| sum.checked_add(inventory_value))
        .ok_or(DeskError::MathOverflow)
}

#[contractimpl]
impl Desk {
    /// Operator only: re-anchor the NAV guard after verifying a large legitimate NAV move. The
    /// unavailable, invalid and stale guards still apply; the move guard does not.
    pub fn accept_nav(env: Env) -> Result<PriceData, DeskError> {
        let cfg = storage::config(&env);
        cfg.admin.require_auth();
        let read = read_nav(&env, &cfg, None)?;
        storage::set_nav_anchor(&env, &read);
        NavAccepted { price: read.price, timestamp: read.timestamp }.publish(&env);
        Ok(read)
    }

    /// The NAV the move guard compares against, if any.
    pub fn nav_anchor(env: Env) -> Option<PriceData> {
        storage::nav_anchor(&env)
    }

    /// What `exit(shares)` would pay right now, using the checked NAV without storing an anchor.
    pub fn quote_exit(env: Env, shares: i128) -> Result<i128, DeskError> {
        if shares <= 0 {
            return Err(DeskError::InvalidAmount);
        }
        let cfg = storage::config(&env);
        let nav = view_nav(&env, &cfg)?;
        math::exit_payout(shares, nav, cfg.nav_decimals, cfg.params.fee_bps)
            .ok_or(DeskError::MathOverflow)
    }

    /// LP-facing total assets, inventory valued at the checked NAV rounding down.
    pub fn total_assets(env: Env) -> Result<i128, DeskError> {
        let cfg = storage::config(&env);
        let state = storage::state(&env);
        let nav = if state.inventory == 0 { None } else { Some(view_nav(&env, &cfg)?) };
        lp_assets(&cfg, &state, nav, false)
    }
}
```

- [ ] **Step 5: Run the gate**

Run: `wsl -e bash -lc 'bash contracts/wsl.sh cargo test -p afterhours-desk --test nav_guard'`
Where: WSL, launched from the Windows repo root (PowerShell or Git Bash); `contracts/wsl.sh` sets `CARGO_TARGET_DIR` and `CARGO_BUILD_JOBS=2`
Expected: test result: ok. 12 passed

- [ ] **Step 6: Commit (orchestrator-performed; no agent runs this)**

The orchestrator re-runs the gate, scope-checks the worktree against `Files:`, and commits exactly those paths with this message.
Message: `feat(desk): guarded NAV read, operator accept_nav, quote_exit and total_assets`

### Task 7: LP deposit and withdraw

**Files:**
- Modify: `contracts/desk/src/lib.rs`
- Create: `contracts/desk/src/lp.rs`
- Test: `contracts/desk/tests/lp.rs`

**Depends on:** Task 6
**Effort:** high
**Model tier:** top
**Provides:** `Desk::deposit(lp: Address, amount: i128, min_shares: i128) -> Result<i128, DeskError>; Desk::withdraw(lp: Address, shares: i128, min_out: i128) -> Result<i128, DeskError>`
**Requires:** `Desk::accept_nav() -> Result<PriceData, DeskError>; Desk::nav_anchor() -> Option<PriceData>; Desk::quote_exit(shares: i128) -> Result<i128, DeskError>; Desk::total_assets() -> Result<i128, DeskError>`

Upstream interfaces this task uses (provided by the tasks it depends on):

```text
Desk::accept_nav() -> Result<PriceData, DeskError>; Desk::nav_anchor() -> Option<PriceData>; Desk::quote_exit(shares: i128) -> Result<i128, DeskError>; Desk::total_assets() -> Result<i128, DeskError>
```

- [ ] **Step 1: Create `contracts/desk/tests/lp.rs`**

```rust
mod common;

use afterhours_desk::{DeskError, Deposit, Withdraw};
use common::{World, WorldOptions, UNIT};
use soroban_sdk::{testutils::Events, Event};

#[test]
fn first_deposit_mints_one_to_one_and_books_cash() {
    let w = World::new();
    let lp = w.funded(25_000 * UNIT);
    let shares = w.desk.deposit(&lp, &(25_000 * UNIT), &(25_000 * UNIT));
    assert_eq!(
        w.env.events().all().filter_by_contract(&w.desk.address),
        [Deposit { lp: lp.clone(), amount: 25_000 * UNIT, shares }.to_xdr(&w.env, &w.desk.address)]
    );
    assert_eq!(shares, 25_000 * UNIT);
    assert_eq!(w.desk.lp_balance(&lp), shares);
    let state = w.desk.state();
    assert_eq!(state.cash, 25_000 * UNIT);
    assert_eq!(state.lp_supply, shares);
    assert_eq!(w.dollar_token.balance(&lp), 0);
    assert_eq!(w.dollar_token.balance(&w.desk.address), 25_000 * UNIT);
    assert_eq!(w.desk.total_assets(), 25_000 * UNIT);
}

#[test]
fn deposit_requires_the_lp() {
    let w = World::new();
    let lp = w.funded(UNIT);
    w.desk.deposit(&lp, &UNIT, &0);
    let auths = w.env.auths();
    assert_eq!(auths.len(), 1);
    assert_eq!(auths[0].0, lp);
}

#[test]
fn a_second_deposit_at_the_same_price_mints_pro_rata() {
    let w = World::new();
    let first = w.funded(1_000 * UNIT);
    let second = w.funded(500 * UNIT);
    w.desk.deposit(&first, &(1_000 * UNIT), &0);
    let shares = w.desk.deposit(&second, &(500 * UNIT), &0);
    assert_eq!(shares, 500 * UNIT);
    assert_eq!(w.desk.state().lp_supply, 1_500 * UNIT);
}

#[test]
fn deposit_refuses_bad_amounts_and_slippage() {
    let w = World::new();
    let lp = w.funded(10 * UNIT);
    assert_eq!(w.desk.try_deposit(&lp, &0, &0), Err(Ok(DeskError::InvalidAmount)));
    assert_eq!(w.desk.try_deposit(&lp, &-1, &0), Err(Ok(DeskError::InvalidAmount)));
    assert_eq!(w.desk.try_deposit(&lp, &UNIT, &(UNIT + 1)), Err(Ok(DeskError::SlippageExceeded)));
    assert_eq!(w.desk.state().cash, 0);
    assert_eq!(w.dollar_token.balance(&lp), 10 * UNIT);
}

#[test]
fn deposit_and_withdraw_need_no_nav_while_inventory_is_zero() {
    let w = World::with(WorldOptions { initial_nav: None, ..WorldOptions::default() });
    let lp = w.funded(100 * UNIT);
    let shares = w.desk.deposit(&lp, &(100 * UNIT), &0);
    assert_eq!(w.desk.withdraw(&lp, &shares, &0), 100 * UNIT);
}

#[test]
fn withdraw_returns_the_deposit_and_burns_shares() {
    let w = World::new();
    let lp = w.funded(25_000 * UNIT);
    let shares = w.desk.deposit(&lp, &(25_000 * UNIT), &0);
    let out = w.desk.withdraw(&lp, &shares, &(25_000 * UNIT));
    assert_eq!(
        w.env.events().all().filter_by_contract(&w.desk.address),
        [Withdraw { lp: lp.clone(), shares, amount: out }.to_xdr(&w.env, &w.desk.address)]
    );
    assert_eq!(out, 25_000 * UNIT);
    assert_eq!(w.desk.lp_balance(&lp), 0);
    let state = w.desk.state();
    assert_eq!(state.cash, 0);
    assert_eq!(state.lp_supply, 0);
    assert_eq!(w.dollar_token.balance(&lp), 25_000 * UNIT);
}

#[test]
fn partial_withdraw_keeps_the_rest() {
    let w = World::new();
    let lp = w.funded(1_000 * UNIT);
    w.desk.deposit(&lp, &(1_000 * UNIT), &0);
    assert_eq!(w.desk.withdraw(&lp, &(400 * UNIT), &0), 400 * UNIT);
    assert_eq!(w.desk.lp_balance(&lp), 600 * UNIT);
    assert_eq!(w.desk.state().cash, 600 * UNIT);
}

#[test]
fn withdraw_requires_the_lp() {
    let w = World::new();
    let lp = w.funded(UNIT);
    w.desk.deposit(&lp, &UNIT, &0);
    w.desk.withdraw(&lp, &UNIT, &0);
    let auths = w.env.auths();
    assert_eq!(auths.len(), 1);
    assert_eq!(auths[0].0, lp);
}

#[test]
fn withdraw_refuses_bad_amounts_missing_shares_and_slippage() {
    let w = World::new();
    let lp = w.funded(10 * UNIT);
    let other = w.funded(0);
    w.desk.deposit(&lp, &(10 * UNIT), &0);
    assert_eq!(w.desk.try_withdraw(&lp, &0, &0), Err(Ok(DeskError::InvalidAmount)));
    assert_eq!(w.desk.try_withdraw(&lp, &-1, &0), Err(Ok(DeskError::InvalidAmount)));
    assert_eq!(w.desk.try_withdraw(&lp, &(10 * UNIT + 1), &0), Err(Ok(DeskError::InsufficientShares)));
    assert_eq!(w.desk.try_withdraw(&other, &1, &0), Err(Ok(DeskError::InsufficientShares)));
    assert_eq!(w.desk.try_withdraw(&lp, &UNIT, &(UNIT + 1)), Err(Ok(DeskError::SlippageExceeded)));
    assert_eq!(w.desk.lp_balance(&lp), 10 * UNIT);
}

#[test]
fn token_donations_do_not_move_the_share_price() {
    let w = World::new();
    let lp = w.funded(1_000 * UNIT);
    w.desk.deposit(&lp, &(1_000 * UNIT), &0);
    w.dollar.mint(&w.desk.address, &(500 * UNIT));
    assert_eq!(w.desk.total_assets(), 1_000 * UNIT);
    let late = w.funded(1_000 * UNIT);
    assert_eq!(w.desk.deposit(&late, &(1_000 * UNIT), &0), 1_000 * UNIT);
}
```

- [ ] **Step 2: Run it and watch it fail**

Run: `wsl -e bash -lc 'bash contracts/wsl.sh cargo test -p afterhours-desk --test lp'`
Where: WSL, launched from the Windows repo root (PowerShell or Git Bash); `contracts/wsl.sh` sets `CARGO_TARGET_DIR` and `CARGO_BUILD_JOBS=2`
Expected: FAIL: compile error, `DeskClient::deposit` does not exist yet

- [ ] **Step 3: Replace `contracts/desk/src/lib.rs` (adds `mod lp;`)**

```rust
//! Afterhours desk: an LP-funded, issuer-authorized exit desk for a tokenized fund.
//! Holders sell fund shares for dollars at a guarded NAV; the desk refills through the
//! issuer's redemption rail. Immutable: there is no upgrade entry point.
#![no_std]

mod errors;
mod events;
mod init;
mod lp;
pub mod math;
mod nav;
mod storage;
mod types;

pub use errors::DeskError;
pub use events::{
    Deposit, Exit, NavAccepted, RedemptionOverdue, RedemptionRequested, RedemptionSettled,
    Withdraw,
};
pub use types::{DeskConfig, DeskParams, DeskState, Redemption};

use soroban_sdk::contract;

#[contract]
pub struct Desk;
```

- [ ] **Step 4: Create `contracts/desk/src/lp.rs` (books are internal; a donation to the desk's token balance never moves the LP share price)**

```rust
use crate::errors::DeskError;
use crate::events::{Deposit, Withdraw};
use crate::math;
use crate::nav;
use crate::storage;
use crate::{Desk, DeskArgs, DeskClient};
use soroban_sdk::{contractimpl, token::TokenClient, Address, Env};

#[contractimpl]
impl Desk {
    /// Deposits `amount` dollars and mints non-transferable LP shares, rounding down.
    pub fn deposit(env: Env, lp: Address, amount: i128, min_shares: i128) -> Result<i128, DeskError> {
        lp.require_auth();
        if amount <= 0 {
            return Err(DeskError::InvalidAmount);
        }
        let cfg = storage::config(&env);
        let mut state = storage::state(&env);
        let nav = nav::lp_nav(&env, &cfg, &state)?;
        let assets_up = nav::lp_assets(&cfg, &state, nav, true)?;
        let shares = math::shares_for_deposit(amount, state.lp_supply, assets_up)
            .ok_or(DeskError::MathOverflow)?;
        if shares == 0 {
            return Err(DeskError::ZeroOutput);
        }
        if shares < min_shares {
            return Err(DeskError::SlippageExceeded);
        }
        state.cash = state.cash.checked_add(amount).ok_or(DeskError::MathOverflow)?;
        state.lp_supply = state.lp_supply.checked_add(shares).ok_or(DeskError::MathOverflow)?;
        let balance = storage::lp_balance(&env, &lp)
            .checked_add(shares)
            .ok_or(DeskError::MathOverflow)?;
        storage::set_lp_balance(&env, &lp, balance);
        storage::set_state(&env, &state);
        TokenClient::new(&env, &cfg.dollar).transfer(&lp, &env.current_contract_address(), &amount);
        Deposit { lp, amount, shares }.publish(&env);
        Ok(shares)
    }

    /// Burns `shares` LP shares and pays their value in dollars, rounding down.
    pub fn withdraw(env: Env, lp: Address, shares: i128, min_out: i128) -> Result<i128, DeskError> {
        lp.require_auth();
        if shares <= 0 {
            return Err(DeskError::InvalidAmount);
        }
        let balance = storage::lp_balance(&env, &lp);
        if balance < shares {
            return Err(DeskError::InsufficientShares);
        }
        let cfg = storage::config(&env);
        let mut state = storage::state(&env);
        let nav = nav::lp_nav(&env, &cfg, &state)?;
        let assets_down = nav::lp_assets(&cfg, &state, nav, false)?;
        let out = math::assets_for_shares(shares, assets_down, state.lp_supply)
            .ok_or(DeskError::MathOverflow)?;
        if out == 0 {
            return Err(DeskError::ZeroOutput);
        }
        if out < min_out {
            return Err(DeskError::SlippageExceeded);
        }
        if out > state.cash {
            return Err(DeskError::InsufficientCash);
        }
        state.cash -= out;
        state.lp_supply -= shares;
        storage::set_lp_balance(&env, &lp, balance - shares);
        storage::set_state(&env, &state);
        TokenClient::new(&env, &cfg.dollar).transfer(&env.current_contract_address(), &lp, &out);
        Withdraw { lp, shares, amount: out }.publish(&env);
        Ok(out)
    }
}
```

- [ ] **Step 5: Run the gate**

Run: `wsl -e bash -lc 'bash contracts/wsl.sh cargo test -p afterhours-desk --test lp'`
Where: WSL, launched from the Windows repo root (PowerShell or Git Bash); `contracts/wsl.sh` sets `CARGO_TARGET_DIR` and `CARGO_BUILD_JOBS=2`
Expected: test result: ok. 10 passed

- [ ] **Step 6: Commit (orchestrator-performed; no agent runs this)**

The orchestrator re-runs the gate, scope-checks the worktree against `Files:`, and commits exactly those paths with this message.
Message: `feat(desk): LP deposit and withdraw at the guarded share price`

### Task 8: Exit: the holder sells fund shares for dollars

**Files:**
- Modify: `contracts/desk/src/lib.rs`
- Create: `contracts/desk/src/holders.rs`
- Create: `contracts/desk/src/sell.rs`
- Test: `contracts/desk/tests/exit.rs`

**Depends on:** Task 7, client:8
**Effort:** xhigh
**Model tier:** top
**Provides:** `Desk::exit(seller: Address, shares: i128, min_out: i128) -> Result<i128, DeskError>`, `event Exit { #[topic] seller: Address, shares: i128, nav: i128, payout: i128 } (topics: ["exit", seller])`
**Requires:** `Desk::deposit(lp: Address, amount: i128, min_shares: i128) -> Result<i128, DeskError>; Desk::withdraw(lp: Address, shares: i128, min_out: i128) -> Result<i128, DeskError>`, `docs/probe/sac-probe.json: P1-P5 confirmed on testnet (SAC authorization of a contract address, clawback, transfer-to-issuer burn, classic flag ops, pre-signed tx fails after a freeze)`

Upstream interfaces this task uses (provided by the tasks it depends on):

```text
Desk::deposit(lp: Address, amount: i128, min_shares: i128) -> Result<i128, DeskError>; Desk::withdraw(lp: Address, shares: i128, min_out: i128) -> Result<i128, DeskError>
docs/probe/sac-probe.json: P1-P5 confirmed on testnet (SAC authorization of a contract address, clawback, transfer-to-issuer burn, classic flag ops, pre-signed tx fails after a freeze)
```

- [ ] **Step 1: Create `contracts/desk/tests/exit.rs`**

```rust
mod common;

use afterhours_desk::{DeskError, Exit};
use afterhours_sep40::PriceData;
use common::{World, WorldOptions, START_TIME, UNIT};
use soroban_sdk::{testutils::Events, Address, Event};

/// A world whose LP has deposited `cash` dollars.
fn funded_desk(cash: i128) -> (World, Address) {
    let w = World::new();
    let lp = w.funded(cash);
    w.desk.deposit(&lp, &cash, &0);
    (w, lp)
}

#[test]
fn holder_exits_at_nav_minus_fee_in_one_call() {
    let (w, _lp) = funded_desk(25_000 * UNIT);
    let holder = w.holder(10_000 * UNIT);
    let quote = w.desk.quote_exit(&(10_000 * UNIT));
    let payout = w.desk.exit(&holder, &(10_000 * UNIT), &quote);
    assert_eq!(
        w.env.events().all().filter_by_contract(&w.desk.address),
        [Exit { seller: holder.clone(), shares: 10_000 * UNIT, nav: UNIT, payout }.to_xdr(&w.env, &w.desk.address)]
    );
    assert_eq!(payout, 9_990 * UNIT);
    assert_eq!(payout, quote);
    assert_eq!(w.fund_token.balance(&holder), 0);
    assert_eq!(w.dollar_token.balance(&holder), 9_990 * UNIT);
    assert_eq!(w.fund_token.balance(&w.desk.address), 10_000 * UNIT);
    assert_eq!(w.dollar_token.balance(&w.desk.address), 15_010 * UNIT);
    let state = w.desk.state();
    assert_eq!(state.cash, 15_010 * UNIT);
    assert_eq!(state.inventory, 10_000 * UNIT);
    // The fee stays with the LPs.
    assert_eq!(w.desk.total_assets(), 25_010 * UNIT);
}

#[test]
fn exit_requires_the_seller() {
    let (w, _lp) = funded_desk(100 * UNIT);
    let holder = w.holder(10 * UNIT);
    w.desk.exit(&holder, &(10 * UNIT), &0);
    let auths = w.env.auths();
    assert_eq!(auths.len(), 1);
    assert_eq!(auths[0].0, holder);
}

#[test]
fn exit_stores_the_first_nav_read_as_the_anchor() {
    let (w, _lp) = funded_desk(100 * UNIT);
    let holder = w.holder(10 * UNIT);
    assert_eq!(w.desk.nav_anchor(), None);
    w.desk.exit(&holder, &UNIT, &0);
    assert_eq!(w.desk.nav_anchor(), Some(PriceData { price: UNIT, timestamp: START_TIME }));
    // A newer NAV inside the band becomes the anchor on the next sale.
    w.advance(86_400);
    w.publish_nav(10_050_000);
    w.desk.exit(&holder, &UNIT, &0);
    assert_eq!(w.desk.nav_anchor(), Some(PriceData { price: 10_050_000, timestamp: START_TIME + 86_400 }));
}

#[test]
fn frozen_seller_is_refused_with_seller_not_authorized() {
    let (w, _lp) = funded_desk(25_000 * UNIT);
    let holder = w.holder(10_000 * UNIT);
    w.fund.set_authorized(&holder, &false);
    assert_eq!(
        w.desk.try_exit(&holder, &(10_000 * UNIT), &0),
        Err(Ok(DeskError::SellerNotAuthorized))
    );
    assert_eq!(DeskError::SellerNotAuthorized as u32, 4);
    assert_eq!(w.fund_token.balance(&holder), 10_000 * UNIT);
    assert_eq!(w.desk.state().cash, 25_000 * UNIT);
}

#[test]
fn seller_the_issuer_never_authorized_is_refused() {
    let (w, _lp) = funded_desk(100 * UNIT);
    let stranger = w.funded(0);
    assert_eq!(w.desk.try_exit(&stranger, &UNIT, &0), Err(Ok(DeskError::SellerNotAuthorized)));
}

#[test]
fn unauthorized_desk_is_refused_before_the_seller_check() {
    let w = World::with(WorldOptions { authorize_desk: false, ..WorldOptions::default() });
    let lp = w.funded(100 * UNIT);
    w.desk.deposit(&lp, &(100 * UNIT), &0);
    let holder = w.holder(10 * UNIT);
    assert_eq!(w.desk.try_exit(&holder, &UNIT, &0), Err(Ok(DeskError::DeskNotAuthorized)));
    w.fund.set_authorized(&holder, &false);
    assert_eq!(w.desk.try_exit(&holder, &UNIT, &0), Err(Ok(DeskError::DeskNotAuthorized)));
}

#[test]
fn issuer_deauthorizing_the_desk_is_a_kill_switch() {
    let (w, _lp) = funded_desk(100 * UNIT);
    let holder = w.holder(10 * UNIT);
    w.desk.exit(&holder, &UNIT, &0);
    w.fund.set_authorized(&w.desk.address, &false);
    assert_eq!(w.desk.try_exit(&holder, &UNIT, &0), Err(Ok(DeskError::DeskNotAuthorized)));
}

#[test]
fn exit_refuses_bad_amounts() {
    let (w, _lp) = funded_desk(100 * UNIT);
    let holder = w.holder(10 * UNIT);
    assert_eq!(w.desk.try_exit(&holder, &0, &0), Err(Ok(DeskError::InvalidAmount)));
    assert_eq!(w.desk.try_exit(&holder, &-1, &0), Err(Ok(DeskError::InvalidAmount)));
}

#[test]
fn exit_refuses_a_zero_payout() {
    let (w, _lp) = funded_desk(100 * UNIT);
    let holder = w.holder(10 * UNIT);
    // One unit at NAV 1.0 minus 10 bps rounds down to zero.
    assert_eq!(w.desk.try_exit(&holder, &1, &0), Err(Ok(DeskError::ZeroOutput)));
}

#[test]
fn exit_refuses_slippage() {
    let (w, _lp) = funded_desk(100 * UNIT);
    let holder = w.holder(10 * UNIT);
    let quote = w.desk.quote_exit(&(10 * UNIT));
    assert_eq!(w.desk.try_exit(&holder, &(10 * UNIT), &(quote + 1)), Err(Ok(DeskError::SlippageExceeded)));
}

#[test]
fn exit_refuses_more_than_the_desk_has_in_cash() {
    let (w, _lp) = funded_desk(100 * UNIT);
    let holder = w.holder(200 * UNIT);
    assert_eq!(w.desk.try_exit(&holder, &(200 * UNIT), &0), Err(Ok(DeskError::InsufficientCash)));
    // 100 shares pay 99.9, which fits.
    assert_eq!(w.desk.exit(&holder, &(100 * UNIT), &0), 999_000_000);
}

#[test]
fn exit_applies_the_stale_and_moved_guards() {
    let (w, _lp) = funded_desk(1_000 * UNIT);
    let holder = w.holder(100 * UNIT);
    w.desk.exit(&holder, &(10 * UNIT), &0);
    w.publish_nav(10_200_000);
    assert_eq!(w.desk.try_exit(&holder, &(10 * UNIT), &0), Err(Ok(DeskError::NavMoved)));
    w.publish_nav(UNIT);
    w.advance(345_601);
    assert_eq!(w.desk.try_exit(&holder, &(10 * UNIT), &0), Err(Ok(DeskError::NavStale)));
}

#[test]
fn exit_without_a_nav_is_refused() {
    let w = World::with(WorldOptions { initial_nav: None, ..WorldOptions::default() });
    let lp = w.funded(100 * UNIT);
    w.desk.deposit(&lp, &(100 * UNIT), &0);
    let holder = w.holder(10 * UNIT);
    assert_eq!(w.desk.try_exit(&holder, &UNIT, &0), Err(Ok(DeskError::NavUnavailable)));
}

#[test]
fn deposits_and_withdrawals_price_inventory_at_the_guarded_nav() {
    let (w, lp) = funded_desk(1_000 * UNIT);
    let holder = w.holder(500 * UNIT);
    w.desk.exit(&holder, &(500 * UNIT), &0);
    // cash 500.5, inventory 500 at NAV 1.0: total assets 1,000.5.
    assert_eq!(w.desk.total_assets(), 10_005_000_000);
    w.advance(345_601);
    let late = w.funded(100 * UNIT);
    assert_eq!(w.desk.try_deposit(&late, &(100 * UNIT), &0), Err(Ok(DeskError::NavStale)));
    assert_eq!(w.desk.try_withdraw(&lp, &UNIT, &0), Err(Ok(DeskError::NavStale)));
    w.publish_nav(UNIT);
    // The LP's shares are worth more than the remaining cash.
    assert_eq!(w.desk.try_withdraw(&lp, &(1_000 * UNIT), &0), Err(Ok(DeskError::InsufficientCash)));
    assert_eq!(w.desk.withdraw(&lp, &(500 * UNIT), &0), 5_002_499_999);
}

#[test]
fn a_frozen_holder_cannot_exit_but_others_still_can() {
    let (w, _lp) = funded_desk(25_000 * UNIT);
    let frozen = w.holder(10_000 * UNIT);
    let other = w.holder(2_000 * UNIT);
    w.fund.set_authorized(&frozen, &false);
    assert_eq!(w.desk.try_exit(&frozen, &(10_000 * UNIT), &0), Err(Ok(DeskError::SellerNotAuthorized)));
    assert_eq!(w.desk.exit(&other, &(2_000 * UNIT), &0), 1_998 * UNIT);
}
```

- [ ] **Step 2: Run it and watch it fail**

Run: `wsl -e bash -lc 'bash contracts/wsl.sh cargo test -p afterhours-desk --test exit'`
Where: WSL, launched from the Windows repo root (PowerShell or Git Bash); `contracts/wsl.sh` sets `CARGO_TARGET_DIR` and `CARGO_BUILD_JOBS=2`
Expected: FAIL: compile error, `DeskClient::exit` does not exist yet

- [ ] **Step 3: Replace `contracts/desk/src/lib.rs` (adds `mod holders;` and `mod sell;`)**

```rust
//! Afterhours desk: an LP-funded, issuer-authorized exit desk for a tokenized fund.
//! Holders sell fund shares for dollars at a guarded NAV; the desk refills through the
//! issuer's redemption rail. Immutable: there is no upgrade entry point.
#![no_std]

mod errors;
mod events;
mod holders;
mod init;
mod lp;
pub mod math;
mod nav;
mod sell;
mod storage;
mod types;

pub use errors::DeskError;
pub use events::{
    Deposit, Exit, NavAccepted, RedemptionOverdue, RedemptionRequested, RedemptionSettled,
    Withdraw,
};
pub use types::{DeskConfig, DeskParams, DeskState, Redemption};

use soroban_sdk::contract;

#[contract]
pub struct Desk;
```

- [ ] **Step 4: Create `contracts/desk/src/holders.rs` (asks the fund SAC `authorized(address)`; anything but `true` refuses (probe P1 and P4))**

```rust
use soroban_sdk::{token::StellarAssetClient, Address, Env};

/// True only when the fund SAC answers `authorized(holder)` with `true`. A frozen holder, a holder
/// with no trustline (where `authorized` traps in the host) and a contract address the issuer never
/// authorized all read as not authorized.
pub(crate) fn is_authorized(env: &Env, fund: &Address, holder: &Address) -> bool {
    matches!(StellarAssetClient::new(env, fund).try_authorized(holder), Ok(Ok(true)))
}
```

- [ ] **Step 5: Create `contracts/desk/src/sell.rs` (`book_sale` is shared with optional #5 `redeem`)**

```rust
use crate::errors::DeskError;
use crate::events::Exit;
use crate::holders;
use crate::math;
use crate::nav;
use crate::storage;
use crate::types::DeskConfig;
use crate::{Desk, DeskArgs, DeskClient};
use soroban_sdk::{contractimpl, token::TokenClient, Address, Env};

/// Every check a sale makes, in the spec's order, then the book update. Moves no tokens.
/// Returns `(nav, payout)`.
pub(crate) fn book_sale(
    env: &Env,
    cfg: &DeskConfig,
    seller: &Address,
    shares: i128,
    min_out: i128,
) -> Result<(i128, i128), DeskError> {
    if shares <= 0 {
        return Err(DeskError::InvalidAmount);
    }
    if !holders::is_authorized(env, &cfg.fund, &env.current_contract_address()) {
        return Err(DeskError::DeskNotAuthorized);
    }
    if !holders::is_authorized(env, &cfg.fund, seller) {
        return Err(DeskError::SellerNotAuthorized);
    }
    let nav = nav::guarded_nav(env, cfg)?;
    let payout = math::exit_payout(shares, nav, cfg.nav_decimals, cfg.params.fee_bps)
        .ok_or(DeskError::MathOverflow)?;
    if payout == 0 {
        return Err(DeskError::ZeroOutput);
    }
    if payout < min_out {
        return Err(DeskError::SlippageExceeded);
    }
    let mut state = storage::state(env);
    if payout > state.cash {
        return Err(DeskError::InsufficientCash);
    }
    state.cash -= payout;
    state.inventory = state.inventory.checked_add(shares).ok_or(DeskError::MathOverflow)?;
    storage::set_state(env, &state);
    Ok((nav, payout))
}

#[contractimpl]
impl Desk {
    /// Sells `shares` fund shares to the desk for dollars at the guarded NAV minus the fee, in one
    /// transaction. The seller must be authorized by the issuer.
    pub fn exit(env: Env, seller: Address, shares: i128, min_out: i128) -> Result<i128, DeskError> {
        seller.require_auth();
        let cfg = storage::config(&env);
        let (nav, payout) = book_sale(&env, &cfg, &seller, shares, min_out)?;
        let desk = env.current_contract_address();
        TokenClient::new(&env, &cfg.fund).transfer(&seller, &desk, &shares);
        TokenClient::new(&env, &cfg.dollar).transfer(&desk, &seller, &payout);
        Exit { seller, shares, nav, payout }.publish(&env);
        Ok(payout)
    }
}
```

- [ ] **Step 6: Run the gate**

Run: `wsl -e bash -lc 'bash contracts/wsl.sh cargo test -p afterhours-desk --test exit'`
Where: WSL, launched from the Windows repo root (PowerShell or Git Bash); `contracts/wsl.sh` sets `CARGO_TARGET_DIR` and `CARGO_BUILD_JOBS=2`
Expected: test result: ok. 15 passed

- [ ] **Step 7: Commit (orchestrator-performed; no agent runs this)**

The orchestrator re-runs the gate, scope-checks the worktree against `Files:`, and commits exactly those paths with this message.
Message: `feat(desk): exit at guarded NAV minus fee, issuer authorization of desk and seller`

### Task 9: Refill and settlement: redeem_inventory, settle, mark_overdue

**Files:**
- Modify: `contracts/desk/src/lib.rs`
- Create: `contracts/desk/src/redemption.rs`
- Test: `contracts/desk/tests/redemption.rs`

**Depends on:** Task 8, client:8
**Effort:** high
**Model tier:** top
**Provides:** `Desk::redeem_inventory(shares: i128) -> Result<u64, DeskError>; Desk::settle(id: u64) -> Result<i128, DeskError>; Desk::mark_overdue(id: u64) -> Result<i128, DeskError>`
**Requires:** `Desk::exit(seller: Address, shares: i128, min_out: i128) -> Result<i128, DeskError>`, `docs/probe/sac-probe.json: P1-P5 confirmed on testnet (SAC authorization of a contract address, clawback, transfer-to-issuer burn, classic flag ops, pre-signed tx fails after a freeze)`

Upstream interfaces this task uses (provided by the tasks it depends on):

```text
Desk::exit(seller: Address, shares: i128, min_out: i128) -> Result<i128, DeskError>
docs/probe/sac-probe.json: P1-P5 confirmed on testnet (SAC authorization of a contract address, clawback, transfer-to-issuer burn, classic flag ops, pre-signed tx fails after a freeze)
```

- [ ] **Step 1: Create `contracts/desk/tests/redemption.rs`**

```rust
mod common;

use afterhours_desk::{DeskError, Redemption, RedemptionOverdue, RedemptionRequested, RedemptionSettled};
use common::{World, WorldOptions, START_TIME, UNIT};
use soroban_sdk::{testutils::Events, Address, Event};

const DAY: u64 = 86_400;
const SETTLE_DELAY: u64 = 604_800;

/// The reference story up to the refill: the LP deposits 25,000, holders exit 10,000 and 2,000
/// at NAV 1.0, then a day later the issuer publishes NAV 1.0002.
fn story(options: WorldOptions) -> (World, Address) {
    let w = World::with(options);
    let lp = w.funded(25_000 * UNIT);
    w.desk.deposit(&lp, &(25_000 * UNIT), &0);
    let a = w.holder(10_000 * UNIT);
    let c = w.holder(2_000 * UNIT);
    w.desk.exit(&a, &(10_000 * UNIT), &0);
    w.desk.exit(&c, &(2_000 * UNIT), &0);
    w.advance(DAY);
    w.publish_nav(10_002_000);
    (w, lp)
}

#[test]
fn redeem_inventory_books_a_receivable_at_nav_rounded_up() {
    let (w, _lp) = story(WorldOptions::default());
    let id = w.desk.redeem_inventory(&(12_000 * UNIT));
    let now = START_TIME + DAY;
    assert_eq!(
        w.env.events().all().filter_by_contract(&w.desk.address),
        [RedemptionRequested { id, shares: 12_000 * UNIT, nav: 10_002_000, amount_due: 120_024_000_000, due_by: now + SETTLE_DELAY }
            .to_xdr(&w.env, &w.desk.address)]
    );
    assert_eq!(id, 1);
    assert_eq!(
        w.desk.redemption(&id),
        Some(Redemption {
            shares: 12_000 * UNIT,
            nav: 10_002_000,
            amount_due: 120_024_000_000,
            requested_at: now,
            due_by: now + SETTLE_DELAY,
            overdue: false,
        })
    );
    let state = w.desk.state();
    assert_eq!(state.inventory, 0);
    assert_eq!(state.receivables, 120_024_000_000);
    assert_eq!(state.next_redemption_id, 2);
    assert_eq!(w.fund_token.balance(&w.desk.address), 0);
    assert_eq!(w.fund_token.balance(&w.agent), 12_000 * UNIT);
}

#[test]
fn redeem_inventory_is_permissionless() {
    let (w, _lp) = story(WorldOptions::default());
    w.desk.redeem_inventory(&(12_000 * UNIT));
    assert_eq!(w.env.auths().len(), 0);
}

#[test]
fn a_transfer_to_the_fund_issuer_burns_the_shares() {
    let (w, _lp) = story(WorldOptions { agent_is_fund_issuer: true, ..WorldOptions::default() });
    assert_eq!(w.agent, w.fund_issuer_account);
    w.desk.redeem_inventory(&(12_000 * UNIT));
    assert_eq!(w.fund_token.balance(&w.desk.address), 0);
    assert_eq!(w.desk.state().receivables, 120_024_000_000);
}

#[test]
fn redeem_inventory_refuses_bad_amounts_and_missing_inventory() {
    let (w, _lp) = story(WorldOptions::default());
    assert_eq!(w.desk.try_redeem_inventory(&0), Err(Ok(DeskError::InvalidAmount)));
    assert_eq!(w.desk.try_redeem_inventory(&-1), Err(Ok(DeskError::InvalidAmount)));
    assert_eq!(w.desk.try_redeem_inventory(&(12_000 * UNIT + 1)), Err(Ok(DeskError::InsufficientInventory)));
}

#[test]
fn redeem_inventory_needs_the_desk_authorized() {
    let (w, _lp) = story(WorldOptions::default());
    w.fund.set_authorized(&w.desk.address, &false);
    assert_eq!(w.desk.try_redeem_inventory(&UNIT), Err(Ok(DeskError::DeskNotAuthorized)));
}

#[test]
fn redeem_inventory_applies_every_nav_guard() {
    let (w, _lp) = story(WorldOptions::default());
    // The anchor is NAV 1.0 from the exits; 1.0200000 is outside the 100 bps band.
    w.publish_nav(10_200_000);
    assert_eq!(w.desk.try_redeem_inventory(&UNIT), Err(Ok(DeskError::NavMoved)));
    w.publish_nav(10_002_000);
    w.advance(345_601);
    assert_eq!(w.desk.try_redeem_inventory(&UNIT), Err(Ok(DeskError::NavStale)));
}

#[test]
fn settle_pays_the_stored_amount_without_reading_nav() {
    let (w, _lp) = story(WorldOptions::default());
    let id = w.desk.redeem_inventory(&(12_000 * UNIT));
    w.fund_agent(20_000 * UNIT);
    // Even a stale, moved NAV does not change what is owed.
    w.publish_nav(5 * UNIT);
    w.advance(345_601);
    let paid = w.desk.settle(&id);
    assert_eq!(
        w.env.events().all().filter_by_contract(&w.desk.address),
        [RedemptionSettled { id, amount: 120_024_000_000 }.to_xdr(&w.env, &w.desk.address)]
    );
    assert_eq!(paid, 120_024_000_000);
    let state = w.desk.state();
    assert_eq!(state.receivables, 0);
    assert_eq!(state.cash, 130_120_000_000 + 120_024_000_000);
    assert_eq!(w.desk.redemption(&id), None);
    assert_eq!(w.dollar_token.balance(&w.agent), 20_000 * UNIT - 120_024_000_000);
}

#[test]
fn settle_requires_the_redemption_agent() {
    let (w, _lp) = story(WorldOptions::default());
    let id = w.desk.redeem_inventory(&(12_000 * UNIT));
    w.fund_agent(20_000 * UNIT);
    w.desk.settle(&id);
    let auths = w.env.auths();
    assert_eq!(auths.len(), 1);
    assert_eq!(auths[0].0, w.agent);
}

#[test]
fn settle_and_mark_overdue_refuse_unknown_ids() {
    let (w, _lp) = story(WorldOptions::default());
    assert_eq!(w.desk.try_settle(&7), Err(Ok(DeskError::UnknownRedemption)));
    assert_eq!(w.desk.try_mark_overdue(&7), Err(Ok(DeskError::UnknownRedemption)));
    let id = w.desk.redeem_inventory(&(12_000 * UNIT));
    w.fund_agent(20_000 * UNIT);
    w.desk.settle(&id);
    assert_eq!(w.desk.try_settle(&id), Err(Ok(DeskError::UnknownRedemption)));
}

#[test]
fn mark_overdue_moves_an_unpaid_receivable_out_of_lp_value() {
    let (w, _lp) = story(WorldOptions::default());
    let id = w.desk.redeem_inventory(&(12_000 * UNIT));
    let before = w.desk.total_assets();
    w.advance(SETTLE_DELAY);
    assert_eq!(w.desk.try_mark_overdue(&id), Err(Ok(DeskError::NotYetDue)));
    w.advance(1);
    let amount = w.desk.mark_overdue(&id);
    assert_eq!(
        w.env.events().all().filter_by_contract(&w.desk.address),
        [RedemptionOverdue { id, amount_due: 120_024_000_000 }.to_xdr(&w.env, &w.desk.address)]
    );
    assert_eq!(amount, 120_024_000_000);
    assert_eq!(w.env.auths().len(), 0);
    let state = w.desk.state();
    assert_eq!(state.receivables, 0);
    assert_eq!(state.overdue, 120_024_000_000);
    assert_eq!(w.desk.redemption(&id).unwrap().overdue, true);
    assert_eq!(w.desk.total_assets(), before - 120_024_000_000);
    assert_eq!(w.desk.try_mark_overdue(&id), Err(Ok(DeskError::AlreadyOverdue)));
}

#[test]
fn a_late_settlement_restores_lp_value() {
    let (w, _lp) = story(WorldOptions::default());
    let id = w.desk.redeem_inventory(&(12_000 * UNIT));
    let before = w.desk.total_assets();
    w.advance(SETTLE_DELAY + 1);
    w.desk.mark_overdue(&id);
    w.fund_agent(20_000 * UNIT);
    w.desk.settle(&id);
    let state = w.desk.state();
    assert_eq!(state.overdue, 0);
    assert_eq!(state.receivables, 0);
    assert_eq!(w.desk.total_assets(), before);
}

#[test]
fn the_lp_ends_the_story_with_the_fee_plus_accrual() {
    let (w, lp) = story(WorldOptions::default());
    let id = w.desk.redeem_inventory(&(12_000 * UNIT));
    w.fund_agent(20_000 * UNIT);
    w.desk.settle(&id);
    // cash = 25,000 - 9,990 - 1,998 + 12,002.4 = 25,014.4
    assert_eq!(w.desk.state().cash, 250_144_000_000);
    let shares = w.desk.lp_balance(&lp);
    let out = w.desk.withdraw(&lp, &shares, &0);
    // The +1/+1 virtual offset keeps one unit in the desk.
    assert_eq!(out, 250_143_999_999);
    assert!(out > 25_000 * UNIT);
    assert_eq!(w.dollar_token.balance(&lp), out);
}

#[test]
fn ids_increase_per_request() {
    let (w, _lp) = story(WorldOptions::default());
    assert_eq!(w.desk.redeem_inventory(&(5_000 * UNIT)), 1);
    assert_eq!(w.desk.redeem_inventory(&(7_000 * UNIT)), 2);
    assert_eq!(w.desk.state().next_redemption_id, 3);
}
```

- [ ] **Step 2: Run it and watch it fail**

Run: `wsl -e bash -lc 'bash contracts/wsl.sh cargo test -p afterhours-desk --test redemption'`
Where: WSL, launched from the Windows repo root (PowerShell or Git Bash); `contracts/wsl.sh` sets `CARGO_TARGET_DIR` and `CARGO_BUILD_JOBS=2`
Expected: FAIL: compile error, `DeskClient::redeem_inventory` does not exist yet

- [ ] **Step 3: Replace `contracts/desk/src/lib.rs` (adds `mod redemption;`: the must-have desk is complete)**

```rust
//! Afterhours desk: an LP-funded, issuer-authorized exit desk for a tokenized fund.
//! Holders sell fund shares for dollars at a guarded NAV; the desk refills through the
//! issuer's redemption rail. Immutable: there is no upgrade entry point.
#![no_std]

mod errors;
mod events;
mod holders;
mod init;
mod lp;
pub mod math;
mod nav;
mod redemption;
mod sell;
mod storage;
mod types;

pub use errors::DeskError;
pub use events::{
    Deposit, Exit, NavAccepted, RedemptionOverdue, RedemptionRequested, RedemptionSettled,
    Withdraw,
};
pub use types::{DeskConfig, DeskParams, DeskState, Redemption};

use soroban_sdk::contract;

#[contract]
pub struct Desk;
```

- [ ] **Step 4: Create `contracts/desk/src/redemption.rs` (a transfer to the fund issuer burns the shares (probe P3); `settle` pays exactly the stored `amount_due` and never reads the NAV again)**

```rust
use crate::errors::DeskError;
use crate::events::{RedemptionOverdue, RedemptionRequested, RedemptionSettled};
use crate::holders;
use crate::math;
use crate::nav;
use crate::storage;
use crate::types::Redemption;
use crate::{Desk, DeskArgs, DeskClient};
use soroban_sdk::{contractimpl, token::TokenClient, Env};

#[contractimpl]
impl Desk {
    /// Permissionless refill: sends `shares` of inventory to the redemption agent (a transfer to
    /// the issuer burns them) and books a receivable at the guarded NAV, rounding up.
    pub fn redeem_inventory(env: Env, shares: i128) -> Result<u64, DeskError> {
        if shares <= 0 {
            return Err(DeskError::InvalidAmount);
        }
        let cfg = storage::config(&env);
        let mut state = storage::state(&env);
        if shares > state.inventory {
            return Err(DeskError::InsufficientInventory);
        }
        if !holders::is_authorized(&env, &cfg.fund, &env.current_contract_address()) {
            return Err(DeskError::DeskNotAuthorized);
        }
        let nav = nav::guarded_nav(&env, &cfg)?;
        let amount_due = math::amount_due(shares, nav, cfg.nav_decimals).ok_or(DeskError::MathOverflow)?;
        let now = env.ledger().timestamp();
        let due_by = now.checked_add(cfg.params.max_settle_delay).ok_or(DeskError::MathOverflow)?;
        let id = state.next_redemption_id;
        state.next_redemption_id = id.checked_add(1).ok_or(DeskError::MathOverflow)?;
        state.inventory -= shares;
        state.receivables = state.receivables.checked_add(amount_due).ok_or(DeskError::MathOverflow)?;
        storage::set_redemption(
            &env,
            id,
            &Redemption { shares, nav, amount_due, requested_at: now, due_by, overdue: false },
        );
        storage::set_state(&env, &state);
        TokenClient::new(&env, &cfg.fund).transfer(
            &env.current_contract_address(),
            &cfg.redemption_agent,
            &shares,
        );
        RedemptionRequested { id, shares, nav, amount_due, due_by }.publish(&env);
        Ok(id)
    }

    /// The redemption agent pays exactly the stored `amount_due`. Never reads the NAV: the NAV
    /// stored at request time governs.
    pub fn settle(env: Env, id: u64) -> Result<i128, DeskError> {
        let cfg = storage::config(&env);
        cfg.redemption_agent.require_auth();
        let record = storage::redemption(&env, id).ok_or(DeskError::UnknownRedemption)?;
        let mut state = storage::state(&env);
        state.cash = state.cash.checked_add(record.amount_due).ok_or(DeskError::MathOverflow)?;
        if record.overdue {
            state.overdue -= record.amount_due;
        } else {
            state.receivables -= record.amount_due;
        }
        storage::remove_redemption(&env, id);
        storage::set_state(&env, &state);
        TokenClient::new(&env, &cfg.dollar).transfer(
            &cfg.redemption_agent,
            &env.current_contract_address(),
            &record.amount_due,
        );
        RedemptionSettled { id, amount: record.amount_due }.publish(&env);
        Ok(record.amount_due)
    }

    /// Permissionless after `due_by`: moves an unpaid receivable out of LP value into `overdue`.
    pub fn mark_overdue(env: Env, id: u64) -> Result<i128, DeskError> {
        let mut record = storage::redemption(&env, id).ok_or(DeskError::UnknownRedemption)?;
        if record.overdue {
            return Err(DeskError::AlreadyOverdue);
        }
        if env.ledger().timestamp() <= record.due_by {
            return Err(DeskError::NotYetDue);
        }
        let mut state = storage::state(&env);
        state.receivables -= record.amount_due;
        state.overdue = state.overdue.checked_add(record.amount_due).ok_or(DeskError::MathOverflow)?;
        record.overdue = true;
        storage::set_redemption(&env, id, &record);
        storage::set_state(&env, &state);
        RedemptionOverdue { id, amount_due: record.amount_due }.publish(&env);
        Ok(record.amount_due)
    }
}
```

- [ ] **Step 5: Run the gate**

Run: `wsl -e bash -lc 'bash contracts/wsl.sh cargo test -p afterhours-desk --test redemption'`
Where: WSL, launched from the Windows repo root (PowerShell or Git Bash); `contracts/wsl.sh` sets `CARGO_TARGET_DIR` and `CARGO_BUILD_JOBS=2`
Expected: test result: ok. 13 passed

- [ ] **Step 6: Commit (orchestrator-performed; no agent runs this)**

The orchestrator re-runs the gate, scope-checks the worktree against `Files:`, and commits exactly those paths with this message.
Message: `feat(desk): permissionless redeem_inventory, settle of the stored amount, mark_overdue`

### Task 10: Sequence property tests (invariants I5-I6)

**Files:**
- Test: `contracts/desk/tests/sequence_props.rs`

**Depends on:** Task 5, Task 9
**Effort:** high
**Model tier:** top
**Requires:** `Desk::redeem_inventory(shares: i128) -> Result<u64, DeskError>; Desk::settle(id: u64) -> Result<i128, DeskError>; Desk::mark_overdue(id: u64) -> Result<i128, DeskError>`

Upstream interfaces this task uses (provided by the tasks it depends on):

```text
Desk::redeem_inventory(shares: i128) -> Result<u64, DeskError>; Desk::settle(id: u64) -> Result<i128, DeskError>; Desk::mark_overdue(id: u64) -> Result<i128, DeskError>
```

- [ ] **Step 1: Create `contracts/desk/tests/sequence_props.rs`**

```rust
//! I5 and I6 over random sequences against the real contracts: 64 cases of up to 12 steps.
mod common;

use afterhours_desk::math::value_floor;
use common::{World, UNIT};
use proptest::prelude::*;
use soroban_sdk::Address;

fn config() -> ProptestConfig {
    ProptestConfig { cases: 64, failure_persistence: None, ..ProptestConfig::default() }
}

#[derive(Clone, Debug)]
enum Step {
    /// LP `lp` deposits `amount` whole dollars.
    Deposit { lp: usize, amount: i128 },
    /// LP `lp` withdraws `bps` basis points of its shares.
    Withdraw { lp: usize, bps: i128 },
    /// Holder `holder` sells `shares` whole fund shares.
    Exit { holder: usize, shares: i128 },
    /// Anyone redeems `bps` basis points of the inventory.
    Redeem { bps: i128 },
    /// The agent settles the oldest open redemption.
    Settle,
    /// A day passes and the issuer publishes NAV up by `bps` basis points (0 to 100).
    NavUp { bps: i128 },
}

fn step() -> impl Strategy<Value = Step> {
    prop_oneof![
        (0_usize..2, 1_i128..=50_000).prop_map(|(lp, amount)| Step::Deposit { lp, amount }),
        (0_usize..2, 1_i128..=10_000).prop_map(|(lp, bps)| Step::Withdraw { lp, bps }),
        (0_usize..3, 1_i128..=20_000).prop_map(|(holder, shares)| Step::Exit { holder, shares }),
        (1_i128..=10_000).prop_map(|bps| Step::Redeem { bps }),
        Just(Step::Settle),
        (0_i128..=100).prop_map(|bps| Step::NavUp { bps }),
    ]
}

struct Actors {
    lps: [Address; 2],
    holders: [Address; 3],
    open: std::vec::Vec<u64>,
}

fn actors(w: &World) -> Actors {
    w.fund_agent(1_000_000_000 * UNIT);
    Actors {
        lps: [w.funded(1_000_000 * UNIT), w.funded(1_000_000 * UNIT)],
        holders: [w.holder(100_000 * UNIT), w.holder(100_000 * UNIT), w.holder(100_000 * UNIT)],
        open: std::vec::Vec::new(),
    }
}

/// Runs one step; refusals (any `DeskError`) are allowed and change nothing.
fn run(w: &World, a: &mut Actors, step: &Step) {
    match step {
        Step::Deposit { lp, amount } => {
            let _ = w.desk.try_deposit(&a.lps[*lp], &(amount * UNIT), &0);
        }
        Step::Withdraw { lp, bps } => {
            let owned = w.desk.lp_balance(&a.lps[*lp]);
            let shares = owned * bps / 10_000;
            if shares > 0 {
                let _ = w.desk.try_withdraw(&a.lps[*lp], &shares, &0);
            }
        }
        Step::Exit { holder, shares } => {
            let _ = w.desk.try_exit(&a.holders[*holder], &(shares * UNIT), &0);
        }
        Step::Redeem { bps } => {
            let shares = w.desk.state().inventory * bps / 10_000;
            if shares > 0 {
                if let Ok(Ok(id)) = w.desk.try_redeem_inventory(&shares) {
                    a.open.push(id);
                }
            }
        }
        Step::Settle => {
            if !a.open.is_empty() {
                let id = a.open.remove(0);
                w.desk.settle(&id);
            }
        }
        Step::NavUp { bps } => {
            let current = w.feed.lastprice(&afterhours_sep40::Asset::Stellar(w.fund.address.clone())).unwrap().price;
            w.advance(86_400);
            w.publish_nav(current + current * bps / 10_000);
        }
    }
}

/// `(total assets valued at the feed's NAV rounding down, LP supply)`, from the books.
fn price_parts(w: &World) -> (i128, i128) {
    let state = w.desk.state();
    let nav = w.feed.lastprice(&afterhours_sep40::Asset::Stellar(w.fund.address.clone())).unwrap().price;
    let assets = state.cash + state.receivables + value_floor(state.inventory, nav, 7).unwrap();
    (assets, state.lp_supply)
}

proptest! {
    #![proptest_config(config())]

    /// I6: after every step the books never exceed the desk's real token balances, and the LP
    /// share price (assets + 1) / (supply + 1) never falls.
    #[test]
    fn i6_books_stay_backed_and_share_price_never_falls(steps in prop::collection::vec(step(), 1..=12)) {
        let w = World::new();
        let mut a = actors(&w);
        let (mut assets, mut supply) = price_parts(&w);
        for s in &steps {
            run(&w, &mut a, s);
            let state = w.desk.state();
            prop_assert!(w.dollar_token.balance(&w.desk.address) >= state.cash);
            prop_assert!(w.fund_token.balance(&w.desk.address) >= state.inventory);
            let (next_assets, next_supply) = price_parts(&w);
            prop_assert!(
                (next_assets + 1) * (supply + 1) >= (assets + 1) * (next_supply + 1),
                "share price fell after {:?}", s
            );
            assets = next_assets;
            supply = next_supply;
        }
    }

    /// I5: one actor that deposits, sells fund shares to the desk, then withdraws everything ends
    /// with no more dollars plus fund value (at NAV) than it started with.
    #[test]
    fn i5_deposit_exit_withdraw_never_extracts_value(
        other_lp in 1_i128..=100_000,
        deposit in 1_i128..=100_000,
        sell in 1_i128..=50_000,
    ) {
        let w = World::new();
        let other = w.funded(other_lp * UNIT);
        w.desk.deposit(&other, &(other_lp * UNIT), &0);
        let actor = w.holder(50_000 * UNIT);
        w.dollar.mint(&actor, &(100_000 * UNIT));
        let wealth = |w: &World| w.dollar_token.balance(&actor) + w.fund_token.balance(&actor);
        let start = wealth(&w);
        w.desk.deposit(&actor, &(deposit * UNIT), &0);
        let _ = w.desk.try_exit(&actor, &(sell * UNIT), &0);
        let shares = w.desk.lp_balance(&actor);
        let withdrew = w.desk.try_withdraw(&actor, &shares, &0);
        prop_assume!(matches!(withdrew, Ok(Ok(_))));
        // NAV is 1.0, so fund value equals share count.
        prop_assert!(wealth(&w) <= start);
    }
}
```

- [ ] **Step 2: Run the gate**

Run: `wsl -e bash -lc 'bash contracts/wsl.sh cargo test -p afterhours-desk --test sequence_props'`
Where: WSL, launched from the Windows repo root (PowerShell or Git Bash); `contracts/wsl.sh` sets `CARGO_TARGET_DIR` and `CARGO_BUILD_JOBS=2`
Expected: test result: ok. 2 passed

- [ ] **Step 3: Commit (orchestrator-performed; no agent runs this)**

The orchestrator re-runs the gate, scope-checks the worktree against `Files:`, and commits exactly those paths with this message.
Message: `test(desk): proptest sequences keep balances covering the books and the LP share price from falling`

### Task 11: Release wasm build with Stellar CLI 30.0.1 and committed hashes

**Files:**
- Create: `contracts/build-wasm.sh`
- Create: `wasm/afterhours_desk.wasm`
- Create: `wasm/afterhours_nav_feed.wasm`
- Create: `wasm/SHA256SUMS`

**Depends on:** Task 9, Task 10
**Effort:** medium
**Provides:** `wasm/afterhours_desk.wasm, wasm/afterhours_nav_feed.wasm and wasm/SHA256SUMS (sha256sum format), rebuilt by build-wasm.sh --check`
**Requires:** `Desk::redeem_inventory(shares: i128) -> Result<u64, DeskError>; Desk::settle(id: u64) -> Result<i128, DeskError>; Desk::mark_overdue(id: u64) -> Result<i128, DeskError>`

Upstream interfaces this task uses (provided by the tasks it depends on):

```text
Desk::redeem_inventory(shares: i128) -> Result<u64, DeskError>; Desk::settle(id: u64) -> Result<i128, DeskError>; Desk::mark_overdue(id: u64) -> Result<i128, DeskError>
```

- [ ] **Step 1: Run the whole contract test suite first**

Run: `wsl -e bash -lc 'bash contracts/wsl.sh cargo test --workspace'`
Where: WSL, launched from the Windows repo root (PowerShell or Git Bash); `contracts/wsl.sh` sets `CARGO_TARGET_DIR` and `CARGO_BUILD_JOBS=2`
Expected: every `test result:` line reads `ok`; no `FAILED`

- [ ] **Step 2: Create `contracts/build-wasm.sh` (LF line endings. Stellar CLI 30.0.1 flags used: `--locked`, `--optimize=false`, `--out-dir`. The optimizer's output depends on how the CLI binary was built, so the committed hash would depend on the machine; the unoptimized release build is deterministic (verified from two checkout paths))**

```bash
#!/usr/bin/env bash
# Builds the release wasm of every contract with Stellar CLI 30.0.1 and records its SHA-256.
# Run it through wsl.sh from the Windows repo root:
#   wsl -e bash -lc 'bash contracts/wsl.sh bash build-wasm.sh'          writes wasm/*.wasm and wasm/SHA256SUMS
#   wsl -e bash -lc 'bash contracts/wsl.sh bash build-wasm.sh --check'  rebuilds in a temp dir and compares
# --optimize=false: the CLI's optimizer depends on how the CLI binary was built, so the committed hash
# would depend on the machine. The unoptimized release build is deterministic and well under the size limit.
set -euo pipefail
cd "$(dirname "$0")"
expected="stellar 30.0.1"
actual="$(stellar --version | head -n 1)"
case "$actual" in
  "$expected "*) ;;
  *) echo "WASM FAIL: need $expected, found: $actual" >&2; exit 1 ;;
esac
export CARGO_TARGET_DIR="${CARGO_TARGET_DIR:-$HOME/.cache/afterhours-target}"
export CARGO_BUILD_JOBS="${CARGO_BUILD_JOBS:-2}"
tmp="$(mktemp -d)"
trap 'rm -rf "$tmp"' EXIT
stellar contract build --locked --optimize=false --out-dir "$tmp"
names="afterhours_desk.wasm afterhours_nav_feed.wasm"
(cd "$tmp" && sha256sum $names) > "$tmp/SHA256SUMS"
if [ "${1:-}" = "--check" ]; then
  for file in $names SHA256SUMS; do
    if ! cmp -s "$tmp/$file" "../wasm/$file"; then
      echo "WASM FAIL: $file differs from the committed wasm/$file" >&2
      exit 1
    fi
  done
  echo "WASM OK: rebuild matches wasm/SHA256SUMS"
else
  mkdir -p ../wasm
  cp "$tmp/afterhours_desk.wasm" "$tmp/afterhours_nav_feed.wasm" "$tmp/SHA256SUMS" ../wasm/
  echo "WASM BUILT: $(tr '\n' ' ' < ../wasm/SHA256SUMS)"
fi
```

- [ ] **Step 3: Build and record the wasm**

Run: `wsl -e bash -lc 'bash contracts/wsl.sh bash build-wasm.sh'`
Where: WSL, launched from the Windows repo root (PowerShell or Git Bash); `contracts/wsl.sh` sets `CARGO_TARGET_DIR` and `CARGO_BUILD_JOBS=2`
Expected: `WASM BUILT: <sha256>  afterhours_desk.wasm <sha256>  afterhours_nav_feed.wasm`; `wasm/` now holds both files and `SHA256SUMS`

- [ ] **Step 4: Run the gate**

Run: `wsl -e bash -lc 'bash contracts/wsl.sh bash build-wasm.sh --check'`
Where: WSL, launched from the Windows repo root (PowerShell or Git Bash); `contracts/wsl.sh` sets `CARGO_TARGET_DIR` and `CARGO_BUILD_JOBS=2`
Expected: WASM OK: rebuild matches wasm/SHA256SUMS

- [ ] **Step 5: Commit (orchestrator-performed; no agent runs this)**

The orchestrator re-runs the gate, scope-checks the worktree against `Files:`, and commits exactly those paths with this message.
Message: `build(contracts): reproducible release wasm for desk and nav-feed with SHA-256 sums`
