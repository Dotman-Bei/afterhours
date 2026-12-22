# Optionals Implementation Plan

**Goal:** The optional scope in cut order: #4 `reconcile()` and #5 `redeem()` on the desk, the wasm rebuild and the final testnet re-run that carry them, the README updates, and #6 a second reference run against Circle testnet USDC.
**Architecture:** Each optional adds one `#[contractimpl]` module to the desk (or one script to `src/demo/`) with its own test file. One rebuild of the release wasm and one human re-run carry every shipped contract optional; the README is re-filled from that run, then extended per optional.
**Tech Stack:** As the contracts and demo plans: soroban-sdk 30.0.0 in WSL, Stellar CLI 30.0.1, Node >=22.12, @stellar/stellar-sdk 17.4.0; README gates in Windows PowerShell 5.1.
**Source spec:** docs/superpowers/specs/2026-12-21-afterhours-design.md

**Review mode:** checkpoint tasks: `optionals:1`, `optionals:2`. Every other task in this plan is autonomous.
**Human-gated tasks (`human_gate: true` in the manifest):** `optionals:4`, `optionals:7`.
**Where gates run:** contract gates in WSL via `wsl -e bash -lc 'bash contracts/wsl.sh ...'` (`CARGO_BUILD_JOBS=2`); everything else on Windows from the repo root.
**Cut order (user decision, spec section 2):** #5 first, then #6, then #4; the web window (`frontend-data`, `frontend-ui`) only as a last resort. Trigger: the must-have tasks are not all green by 2026-12-25 20:00 WAT. A cut task is never dispatched; cut it in this plan and in the manifest together, so the two stay equal:

- **Cut #5:** drop Tasks 2 and 9. In Task 3, delete `Task 2, ` from its `**Depends on:**` line and the `Desk::redeem(...)` entry from its `**Requires:**` line and upstream-interfaces block; in the manifest, delete `"optionals:2"` from `optionals:3`'s `depends_on` and the same `Desk::redeem(...)` string from its `requires`. Nothing else references them.
- **Cut #6 (after #5):** drop Tasks 6, 7 and 8. No other task depends on them.
- **Cut #4 (after #5 and #6):** drop Tasks 1, 3, 4 and 5. The must-have README (`demo:10`) and its `reference-musthave` run stand as they are.

Tasks 1 and 2 edit different lines of `contracts/desk/src/lib.rs`, so they can land in either order; they are not dispatched in parallel (they share a file). Tasks 8 and 9 both edit `README.md` and are not dispatched in parallel either; they carry no dependency edge on each other, so either can be cut alone.

**Amended 2026-12-22 (user-directed content amendment, plans and manifest only):** Tasks 10 to 13 bring the web app into the README and the submission draft: Task 10 the `## Try it in your browser` section and the live-link wording, Task 11 how to run the web app, the repository layout and the web scripts, Task 12 three LP risks, Task 13 the submission draft. Tasks 10 to 12 edit `README.md` in a chain (each depends on the one before); Task 13 follows them. From Task 10 on, the README heading gate expects 15 headings (`## Try it in your browser` after `## Demo`); the 14-heading gate of `demo:10` and Tasks 5, 8 and 9 is history and is not re-run. Tasks 10 and 13 depend on the shipped browser run (`frontend-run:13`, `frontend-ui:22`); no task is human-gated.

**Amended 2026-12-22 (fresh-clone fix, plans and manifest only):** Task 14 changes the README's two `npm --prefix web install` lines to `npm --prefix web ci`. Run from the repo root with npm 10, `npm --prefix web install` adds `"afterhours": "file:.."` to `web/package.json` and `web/package-lock.json` and leaves the clone dirty; `npm --prefix web ci` installs from the lockfile, leaves the tree clean and builds (guide-verified in a fresh clone). Task 14 follows Task 13 and is not human-gated; its gate also runs the 15-heading README gate.

---

### Task 1: #4 reconcile(): write inventory down after a clawback

**Files:**
- Modify: `contracts/desk/src/lib.rs`
- Modify: `contracts/desk/src/events.rs`
- Create: `contracts/desk/src/reconcile.rs`
- Test: `contracts/desk/tests/reconcile.rs`

**Depends on:** contracts:9
**Effort:** high
**Model tier:** top
**Provides:** `Desk::reconcile() -> Result<i128, DeskError>; event Reconciled { shortfall: i128, inventory: i128 }`
**Requires:** `Desk::redeem_inventory(shares: i128) -> Result<u64, DeskError>; Desk::settle(id: u64) -> Result<i128, DeskError>; Desk::mark_overdue(id: u64) -> Result<i128, DeskError>`

Upstream interfaces this task uses (provided by the tasks it depends on):

```text
Desk::redeem_inventory(shares: i128) -> Result<u64, DeskError>; Desk::settle(id: u64) -> Result<i128, DeskError>; Desk::mark_overdue(id: u64) -> Result<i128, DeskError>
```

- [ ] **Step 1: Create `contracts/desk/tests/reconcile.rs`**

```rust
mod common;

use afterhours_desk::Reconciled;
use common::{World, UNIT};
use soroban_sdk::{testutils::Events as _, Event as _};

/// LP cash 25,000; holder sold 1,000 shares, so the books hold 1,000 shares of inventory.
fn world_with_inventory() -> World {
    let w = World::new();
    let lp = w.funded(25_000 * UNIT);
    w.desk.deposit(&lp, &(25_000 * UNIT), &0);
    let holder = w.holder(1_000 * UNIT);
    w.desk.exit(&holder, &(1_000 * UNIT), &0);
    w
}

#[test]
fn reconcile_writes_inventory_down_after_a_clawback() {
    let w = world_with_inventory();
    let desk = w.desk_address();
    let before = w.desk.total_assets();
    w.fund.clawback(&desk, &(400 * UNIT));
    assert_eq!(w.desk.reconcile(), 400 * UNIT);
    assert_eq!(
        w.env.events().all().filter_by_contract(&desk),
        [Reconciled { shortfall: 400 * UNIT, inventory: 600 * UNIT }.to_xdr(&w.env, &desk)]
    );
    assert_eq!(w.desk.state().inventory, 600 * UNIT);
    assert_eq!(w.desk.total_assets(), before - 400 * UNIT);
}

#[test]
fn reconcile_is_a_no_op_when_the_books_match() {
    let w = world_with_inventory();
    assert_eq!(w.desk.reconcile(), 0);
    assert_eq!(w.desk.state().inventory, 1_000 * UNIT);
    w.fund.clawback(&w.desk_address(), &(1_000 * UNIT));
    assert_eq!(w.desk.reconcile(), 1_000 * UNIT);
    assert_eq!(w.desk.reconcile(), 0);
    assert_eq!(w.desk.state().inventory, 0);
}

#[test]
fn donated_shares_never_raise_inventory() {
    let w = world_with_inventory();
    let donor = w.holder(500 * UNIT);
    w.fund_token.transfer(&donor, &w.desk_address(), &(500 * UNIT));
    assert_eq!(w.desk.reconcile(), 0);
    assert_eq!(w.desk.state().inventory, 1_000 * UNIT);
}
```

- [ ] **Step 2: Run it and watch it fail**

Run: `wsl -e bash -lc 'bash contracts/wsl.sh cargo test -p afterhours-desk --test reconcile'`
Where: WSL, launched from the Windows repo root (PowerShell or Git Bash); `contracts/wsl.sh` sets `CARGO_TARGET_DIR` and `CARGO_BUILD_JOBS=2`
Expected: FAIL: compile error, `DeskClient::reconcile` does not exist yet

- [ ] **Step 3: Modify `contracts/desk/src/lib.rs`**

Replace this text (it occurs exactly once in the file):

```rust
mod nav;
```

with:

```rust
mod nav;
mod reconcile;
```

- [ ] **Step 4: Modify `contracts/desk/src/lib.rs`**

Replace this text (it occurs exactly once in the file):

```rust
pub use errors::DeskError;
```

with:

```rust
pub use errors::DeskError;
pub use events::Reconciled;
```

- [ ] **Step 5: Modify `contracts/desk/src/events.rs`**

Replace this text (it occurs exactly once in the file):

```rust
pub struct NavAccepted {
    pub price: i128,
    pub timestamp: u64,
}
```

with:

```rust
pub struct NavAccepted {
    pub price: i128,
    pub timestamp: u64,
}

#[contractevent]
#[derive(Clone, Debug, Eq, PartialEq)]
pub struct Reconciled {
    pub shortfall: i128,
    pub inventory: i128,
}
```

- [ ] **Step 6: Create `contracts/desk/src/reconcile.rs`**

```rust
use crate::errors::DeskError;
use crate::events::Reconciled;
use crate::storage;
use crate::{Desk, DeskArgs, DeskClient};
use soroban_sdk::{contractimpl, token::TokenClient, Env};

#[contractimpl]
impl Desk {
    /// Permissionless. When the desk holds fewer fund shares than its books say (the issuer clawed
    /// some back), writes `inventory` down to the real balance, emits `Reconciled` and returns the
    /// shortfall; otherwise returns 0. LP value then drops by the shortfall at NAV.
    pub fn reconcile(env: Env) -> Result<i128, DeskError> {
        let cfg = storage::config(&env);
        let held = TokenClient::new(&env, &cfg.fund).balance(&env.current_contract_address());
        let mut state = storage::state(&env);
        if held >= state.inventory {
            return Ok(0);
        }
        let shortfall = state.inventory - held;
        state.inventory = held;
        storage::set_state(&env, &state);
        Reconciled { shortfall, inventory: held }.publish(&env);
        Ok(shortfall)
    }
}
```

- [ ] **Step 7: Run the gate**

Run: `wsl -e bash -lc 'bash contracts/wsl.sh cargo test -p afterhours-desk --test reconcile'`
Where: WSL, launched from the Windows repo root (PowerShell or Git Bash); `contracts/wsl.sh` sets `CARGO_TARGET_DIR` and `CARGO_BUILD_JOBS=2`
Expected: test result: ok. 3 passed

- [ ] **Step 8: Commit (orchestrator-performed; no agent runs this)**

The orchestrator re-runs the gate, scope-checks the worktree against `Files:`, and commits exactly those paths with this message.
Message: `feat(desk): permissionless reconcile() writes inventory down after a clawback`

### Task 2: #5 redeem(from, shares, min_out): the Ballast Redeemer signature

**Files:**
- Modify: `contracts/desk/src/lib.rs`
- Create: `contracts/desk/src/redeem.rs`
- Test: `contracts/desk/tests/redeem.rs`

**Depends on:** contracts:8, contracts:9
**Effort:** high
**Model tier:** top
**Provides:** `Desk::redeem(from: Address, shares: i128, min_out: i128) -> Result<i128, DeskError>`
**Requires:** `Desk::exit(seller: Address, shares: i128, min_out: i128) -> Result<i128, DeskError>`

Upstream interfaces this task uses (provided by the tasks it depends on):

```text
Desk::exit(seller: Address, shares: i128, min_out: i128) -> Result<i128, DeskError>
```

- [ ] **Step 1: Create `contracts/desk/tests/redeem.rs` (a test-only liquidator contract approves the desk and redeems in one invocation; no auth is mocked)**

```rust
mod common;

use afterhours_desk::{DeskClient, DeskError, Exit};
use common::{World, UNIT};
use soroban_sdk::{
    contract, contractimpl,
    testutils::{Address as _, Events as _},
    token::TokenClient,
    Address, Env, Event as _,
};

/// A test-only liquidator: approves the desk and redeems in one invocation, like Ballast's.
#[contract]
pub struct Liquidator;

#[contractimpl]
impl Liquidator {
    pub fn liquidate(env: Env, fund: Address, desk: Address, shares: i128, min_out: i128) -> i128 {
        let me = env.current_contract_address();
        TokenClient::new(&env, &fund).approve(&me, &desk, &shares, &(env.ledger().sequence() + 1));
        DeskClient::new(&env, &desk).redeem(&me, &shares, &min_out)
    }
}

/// A world with 25,000 dollars of LP cash and an authorized liquidator contract holding 10,000 shares.
fn liquidator_world() -> (World, Address) {
    let w = World::new();
    let lp = w.funded(25_000 * UNIT);
    w.desk.deposit(&lp, &(25_000 * UNIT), &0);
    let liquidator = w.env.register(Liquidator, ());
    w.fund.set_authorized(&liquidator, &true);
    w.fund.mint(&liquidator, &(10_000 * UNIT));
    (w, liquidator)
}

#[test]
fn a_contract_caller_approves_and_redeems_atomically_without_mocked_auth() {
    let (w, liquidator) = liquidator_world();
    w.env.mock_auths(&[]);
    let caller = LiquidatorClient::new(&w.env, &liquidator);
    let payout = caller.liquidate(&w.fund.address, &w.desk_address(), &(10_000 * UNIT), &(9_990 * UNIT));
    assert_eq!(payout, 9_990 * UNIT);
    assert_eq!(w.dollar_token.balance(&liquidator), 9_990 * UNIT);
    assert_eq!(w.fund_token.balance(&liquidator), 0);
    assert_eq!(w.fund_token.balance(&w.desk_address()), 10_000 * UNIT);
    let state = w.desk.state();
    assert_eq!(state.inventory, 10_000 * UNIT);
    assert_eq!(state.cash, 25_000 * UNIT - 9_990 * UNIT);
}

#[test]
fn redeem_emits_the_exit_event() {
    let w = World::new();
    let lp = w.funded(25_000 * UNIT);
    w.desk.deposit(&lp, &(25_000 * UNIT), &0);
    let holder = w.holder(1_000 * UNIT);
    let fund = TokenClient::new(&w.env, &w.fund.address);
    fund.approve(&holder, &w.desk_address(), &(1_000 * UNIT), &(w.env.ledger().sequence() + 10));
    w.desk.redeem(&holder, &(1_000 * UNIT), &0);
    let desk = w.desk_address();
    assert_eq!(
        w.env.events().all().filter_by_contract(&desk),
        [Exit { seller: holder, shares: 1_000 * UNIT, nav: UNIT, payout: 999 * UNIT }.to_xdr(&w.env, &desk)]
    );
}

#[test]
fn redeem_without_an_allowance_fails_and_changes_nothing() {
    let w = World::new();
    let lp = w.funded(25_000 * UNIT);
    w.desk.deposit(&lp, &(25_000 * UNIT), &0);
    let holder = w.holder(1_000 * UNIT);
    assert!(w.desk.try_redeem(&holder, &(1_000 * UNIT), &0).is_err());
    assert_eq!(w.desk.state().inventory, 0);
    assert_eq!(w.fund_token.balance(&holder), 1_000 * UNIT);
}

#[test]
fn redeem_applies_the_exit_checks() {
    let w = World::new();
    let lp = w.funded(25_000 * UNIT);
    w.desk.deposit(&lp, &(25_000 * UNIT), &0);
    let holder = w.holder(1_000 * UNIT);
    let fund = TokenClient::new(&w.env, &w.fund.address);
    fund.approve(&holder, &w.desk_address(), &(1_000 * UNIT), &(w.env.ledger().sequence() + 10));
    w.fund.set_authorized(&holder, &false);
    assert_eq!(w.desk.try_redeem(&holder, &(1_000 * UNIT), &0), Err(Ok(DeskError::SellerNotAuthorized)));
    w.fund.set_authorized(&holder, &true);
    assert_eq!(w.desk.try_redeem(&holder, &(1_000 * UNIT), &(1_000 * UNIT)), Err(Ok(DeskError::SlippageExceeded)));
    assert_eq!(w.desk.try_redeem(&holder, &0, &0), Err(Ok(DeskError::InvalidAmount)));
    let stranger = Address::generate(&w.env);
    assert_eq!(w.desk.try_redeem(&stranger, &UNIT, &0), Err(Ok(DeskError::SellerNotAuthorized)));
}
```

- [ ] **Step 2: Run it and watch it fail**

Run: `wsl -e bash -lc 'bash contracts/wsl.sh cargo test -p afterhours-desk --test redeem'`
Where: WSL, launched from the Windows repo root (PowerShell or Git Bash); `contracts/wsl.sh` sets `CARGO_TARGET_DIR` and `CARGO_BUILD_JOBS=2`
Expected: FAIL: compile error, `DeskClient::redeem` does not exist yet

- [ ] **Step 3: Modify `contracts/desk/src/lib.rs`**

This edit and Task 1's edits touch different lines, so the result is the same whichever task runs first.

Replace this text (it occurs exactly once in the file):

```rust
mod redemption;
```

with:

```rust
mod redeem;
mod redemption;
```

- [ ] **Step 4: Create `contracts/desk/src/redeem.rs` (the same sale as `exit` through `book_sale`, authorized by the fund-SAC allowance (`transfer_from`) instead of `from.require_auth()`)**

```rust
use crate::errors::DeskError;
use crate::events::Exit;
use crate::sell::book_sale;
use crate::storage;
use crate::{Desk, DeskArgs, DeskClient};
use soroban_sdk::{contractimpl, token::TokenClient, Address, Env};

#[contractimpl]
impl Desk {
    /// Ballast-compatible `Redeemer`: the same sale as `exit`, with the same checks and the same
    /// `Exit` event, but authorized by the fund-SAC allowance `from` gave the desk instead of by
    /// `from`'s signature. Pulls `shares` with `transfer_from` and pays `from` at least `min_out`.
    /// Approve exactly the amount and redeem in the same transaction: while an allowance to the desk
    /// is open, anyone can trigger this sale for `from` (paid to `from`, at NAV minus the fee).
    pub fn redeem(env: Env, from: Address, shares: i128, min_out: i128) -> Result<i128, DeskError> {
        let cfg = storage::config(&env);
        let (nav, payout) = book_sale(&env, &cfg, &from, shares, min_out)?;
        let desk = env.current_contract_address();
        TokenClient::new(&env, &cfg.fund).transfer_from(&desk, &from, &desk, &shares);
        TokenClient::new(&env, &cfg.dollar).transfer(&desk, &from, &payout);
        Exit { seller: from, shares, nav, payout }.publish(&env);
        Ok(payout)
    }
}
```

- [ ] **Step 5: Run the gate**

Run: `wsl -e bash -lc 'bash contracts/wsl.sh cargo test -p afterhours-desk --test redeem'`
Where: WSL, launched from the Windows repo root (PowerShell or Git Bash); `contracts/wsl.sh` sets `CARGO_TARGET_DIR` and `CARGO_BUILD_JOBS=2`
Expected: test result: ok. 4 passed

- [ ] **Step 6: Commit (orchestrator-performed; no agent runs this)**

The orchestrator re-runs the gate, scope-checks the worktree against `Files:`, and commits exactly those paths with this message.
Message: `feat(desk): allowance-authorized redeem() with the Ballast Redeemer signature`

### Task 3: Rebuild the release wasm with the shipped optionals

**Files:**
- Modify: `wasm/afterhours_desk.wasm`
- Modify: `wasm/SHA256SUMS`

**Depends on:** Task 1, Task 2, contracts:11, demo:9
**Effort:** medium
**Provides:** `wasm/ rebuilt with reconcile() and redeem(); wasm/SHA256SUMS updated`
**Requires:** `Desk::reconcile() -> Result<i128, DeskError>; event Reconciled { shortfall: i128, inventory: i128 }`, `Desk::redeem(from: Address, shares: i128, min_out: i128) -> Result<i128, DeskError>`, `wasm/afterhours_desk.wasm, wasm/afterhours_nav_feed.wasm and wasm/SHA256SUMS (sha256sum format), rebuilt by build-wasm.sh --check`, `deployments/testnet.json and docs/evidence/demo-run-testnet.md (must-have reference run, tag reference-musthave)`

Upstream interfaces this task uses (provided by the tasks it depends on):

```text
Desk::reconcile() -> Result<i128, DeskError>; event Reconciled { shortfall: i128, inventory: i128 }
Desk::redeem(from: Address, shares: i128, min_out: i128) -> Result<i128, DeskError>
wasm/afterhours_desk.wasm, wasm/afterhours_nav_feed.wasm and wasm/SHA256SUMS (sha256sum format), rebuilt by build-wasm.sh --check
deployments/testnet.json and docs/evidence/demo-run-testnet.md (must-have reference run, tag reference-musthave)
```

- [ ] **Step 1: Check the order**

`deployments/testnet.json` and the tag `reference-musthave` exist (`demo:9`). From this commit until Task 4 lands, `npm run evidence:verify` fails by design: the committed run names the must-have wasm.

- [ ] **Step 2: Run the whole contract test suite**

Run: `wsl -e bash -lc 'bash contracts/wsl.sh cargo test --workspace'`
Where: WSL, launched from the Windows repo root (PowerShell or Git Bash); `contracts/wsl.sh` sets `CARGO_TARGET_DIR` and `CARGO_BUILD_JOBS=2`
Expected: every `test result:` line reads `ok`; no `FAILED`

- [ ] **Step 3: Rebuild**

Run: `wsl -e bash -lc 'bash contracts/wsl.sh bash build-wasm.sh'`
Where: WSL, launched from the Windows repo root (PowerShell or Git Bash); `contracts/wsl.sh` sets `CARGO_TARGET_DIR` and `CARGO_BUILD_JOBS=2`
Expected: `WASM BUILT: ...`; only `wasm/afterhours_desk.wasm` and the desk line of `wasm/SHA256SUMS` change (the nav-feed wasm is byte-identical)

- [ ] **Step 4: Run the gate**

Run: `wsl -e bash -lc 'bash contracts/wsl.sh bash build-wasm.sh --check'`
Where: WSL, launched from the Windows repo root (PowerShell or Git Bash); `contracts/wsl.sh` sets `CARGO_TARGET_DIR` and `CARGO_BUILD_JOBS=2`
Expected: WASM OK: rebuild matches wasm/SHA256SUMS

- [ ] **Step 5: Commit (orchestrator-performed; no agent runs this)**

The orchestrator re-runs the gate, scope-checks the worktree against `Files:`, and commits exactly those paths with this message.
Message: `build(contracts): rebuild desk wasm with the shipped optional entry points`

### Task 4: Final re-run on testnet with the final wasm (human gate)

**Files:**
- Modify: `deployments/testnet.json`
- Modify: `docs/evidence/demo-run-testnet.md`

**Depends on:** Task 3
**Effort:** medium
**Model tier:** top
**Provides:** `deployments/testnet.json and docs/evidence/demo-run-testnet.md re-recorded with the final wasm`
**Requires:** `wasm/ rebuilt with reconcile() and redeem(); wasm/SHA256SUMS updated`

**Human gate.** This task broadcasts signed testnet transactions, so the orchestrator never dispatches it to an agent. A human runs the steps on Stellar testnet only. Every key is a fresh Friendbot keypair generated in memory and discarded; no secret is read, printed or committed. The orchestrator re-runs the gate and commits the files below.

Upstream interfaces this task uses (provided by the tasks it depends on):

```text
wasm/ rebuilt with reconcile() and redeem(); wasm/SHA256SUMS updated
```

- [ ] **Step 1: Check the fallback tag exists**

Run: `git rev-parse -q --verify refs/tags/reference-musthave`
Where: Windows, repo root (PowerShell or Git Bash)
Expected: a 40-character commit id. If it prints nothing, stop: the README's fallback link would be broken

- [ ] **Step 2: Run and record the story**

Run: `npm run demo -- --record`
Where: Windows, repo root (PowerShell or Git Bash)
Expected: ends with `EVIDENCE OK: <n> transactions, SellerNotAuthorized asserted`; the evidence files are overwritten only after that check passes

- [ ] **Step 3: Run the gate**

Run: `npm run evidence:verify`
Where: Windows, repo root (PowerShell or Git Bash)
Expected: transactions, SellerNotAuthorized asserted

- [ ] **Step 4: Commit (orchestrator-performed; no agent runs this)**

The orchestrator re-runs the gate, scope-checks the worktree against `Files:`, and commits exactly those paths with this message.
Message: `docs(evidence): final reference run with the final wasm`

### Task 5: README from the final run, with reconcile()

**Files:**
- Modify: `README.md`

**Depends on:** Task 4, demo:10
**Effort:** medium
**Model tier:** standard
**Provides:** `README.md re-filled from the final run, with reconcile()`
**Requires:** `deployments/testnet.json and docs/evidence/demo-run-testnet.md re-recorded with the final wasm`, `README.md (R2-contract-protocol v1 + event-overlay), filled from deployments/testnet.json`

Upstream interfaces this task uses (provided by the tasks it depends on):

```text
deployments/testnet.json and docs/evidence/demo-run-testnet.md re-recorded with the final wasm
README.md (R2-contract-protocol v1 + event-overlay), filled from deployments/testnet.json
```

- [ ] **Step 1: Replace `README.md` (the whole file, back to tokens: the README template plus `reconcile()` in How it works and LP risk 3, its roadmap line removed, and the Demo section now naming the final run)**

````markdown
<!-- readme-schema: R2-contract-protocol v1 + event-overlay -->
# Afterhours

An LP-funded, issuer-authorized exit desk for tokenized-fund shares on Stellar. Holders sell fund shares for dollars instantly at a guarded NAV, any day and any hour; the desk then refills itself through the issuer's own redemption rail.

> **Testnet demo.** Every fund, issuer, transfer agent, NAV publisher and dollar in this repo is a labelled mock (`MOCKFUND`, `TESTUSD`). Not audited, not production-ready.

## Demo

One command runs the whole story on Stellar testnet from fresh Friendbot accounts and prints a stellar.expert link for every transaction:

```bash
npm ci
npm run demo
```

The same 10,000 fund shares exit two ways. The issuer's redemption window answers "next business day"; Afterhours pays NAV minus 10 bps in dollars in one ledger.

Reference run with the final wasm, recorded {recordedAt} (full transcript in [docs/evidence/demo-run-testnet.md](docs/evidence/demo-run-testnet.md); the earlier must-have run stays at git tag [`reference-musthave`](https://github.com/Dotman-Bei/afterhours/tree/reference-musthave)):

| Beat | Transaction |
|---|---|
| Holder A sells 10,000 MOCKFUND and receives 9,990 TESTUSD in one ledger | [{tx:exit-a}](https://stellar.expert/explorer/testnet/tx/{tx:exit-a}) |
| The issuer freezes holder B; B's exit, signed before the freeze, fails on-chain with the desk's `SellerNotAuthorized` (code 4) | [{tx:exit-b-refused}](https://stellar.expert/explorer/testnet/tx/{tx:exit-b-refused}) |
| Holder C, unaffected, sells 2,000 MOCKFUND | [{tx:exit-c}](https://stellar.expert/explorer/testnet/tx/{tx:exit-c}) |
| The desk redeems its 12,000 shares through the issuer (the shares burn) and books 12,002.4 TESTUSD due | [{tx:redeem-inventory}](https://stellar.expert/explorer/testnet/tx/{tx:redeem-inventory}) |
| The issuer settles the receivable (simulated next business day) | [{tx:settle}](https://stellar.expert/explorer/testnet/tx/{tx:settle}) |
| The LP withdraws everything at a profit | [{tx:lp-withdraw}](https://stellar.expert/explorer/testnet/tx/{tx:lp-withdraw}) |

TBD-post-build:live-link (read-only exit window, published at the closing pass)

## What it does

A tokenized fund's holder can normally leave only through the issuer's redemption window: business days, cut-off times, settlement the next business day. The shares are permissioned (`AUTH_REQUIRED`, clawback), so they cannot simply be sold on a thin market.

Afterhours is a Soroban contract that stands between the holder and that window:

- **Holders** call `exit(seller, shares, min_out)` and receive NAV minus a flat fee in dollars in the same transaction.
- **LPs** deposit dollars and earn the exit fee plus the fund's NAV accrual on the shares the desk holds until the issuer settles.
- **The desk refills itself**: `redeem_inventory` sends its shares to the issuer (a transfer to the issuer burns them) and books a receivable at the NAV of that moment; the issuer's transfer agent pays it with `settle`.
- **The issuer keeps control**: the desk holds shares only because the issuer authorized its contract address, a holder the issuer freezes cannot exit, and deauthorizing the desk stops it.

Neighbours: Ballast prices tokenized funds at NAV for Blend collateral and its liquidator assumes a `Redeemer`, shipping only a test mock of one; Firebreak isolates freezes and clawbacks in lending pods and never exits. Afterhours is the LP-funded, issuer-authorized exit desk between them.

## Quickstart

Requirements: Node 22.12 or newer. No API keys, no accounts, no wallet: the demo creates its own testnet accounts with Friendbot.

```bash
git clone https://github.com/Dotman-Bei/afterhours.git
cd afterhours
npm ci
npm run demo
```

The run takes a few minutes (each step waits for a testnet ledger). `npm run demo` deploys from the committed release wasm in `wasm/`, so you need no Rust toolchain.

## Built at Stellar Hacks: Full Orbit

Built during Stellar Hacks: Full Orbit (DoraHacks, December 2026) by a solo builder with an AI pipeline. Every line in this repo was written during the submission period. Lane: "Put tokenized assets to work", the exit half: a dollar exit for issuer-controlled fund shares that keeps the issuer's freeze and clawback powers intact.

## Contract addresses

Stellar testnet (`Test SDF Network ; September 2015`), reference run of {recordedAt}, ledgers {deployedLedger} to {finalLedger}:

| Contract | Address |
|---|---|
| Desk (`afterhours-desk`) | [{contracts.desk}](https://stellar.expert/explorer/testnet/contract/{contracts.desk}) |
| NAV feed (`afterhours-nav-feed`) | [{contracts.navFeed}](https://stellar.expert/explorer/testnet/contract/{contracts.navFeed}) |
| `MOCKFUND` Stellar Asset Contract (mock fund) | [{contracts.fundSac}](https://stellar.expert/explorer/testnet/contract/{contracts.fundSac}) |
| `TESTUSD` Stellar Asset Contract (mock dollar) | [{contracts.dollarSac}](https://stellar.expert/explorer/testnet/contract/{contracts.dollarSac}) |

Release wasm SHA-256 (`wasm/SHA256SUMS`): desk `{wasm.desk}`, NAV feed `{wasm.navFeed}`. A testnet reset wipes these contracts; `npm run demo` redeploys the same wasm, and the evidence above stays in the repo.

## How it works

```
 Holder --exit(shares, min_out)--> [ desk ] <--lastprice-- [ nav-feed ]  (issuer-pushed NAV)
         MOCKFUND in, TESTUSD out     |   ^                       ^
                                      |   | settle(id): TESTUSD    | set_nav(price)
                                      v   |                       |
                     redeem_inventory: MOCKFUND --> issuer (burn), receivable booked at NAV
 LP --deposit / withdraw (TESTUSD)--> [ desk ]
```

### Contracts

- `contracts/desk`: the desk. Books are internal (`cash`, `inventory`, `receivables`, `overdue`, `lp_supply`), never read from token balances, so a donation cannot move the LP share price. LP positions are non-transferable.
- `contracts/nav-feed`: the issuer-pushed NAV with a ledger timestamp. It implements a **SEP-40-shaped subset** (`base`, `assets`, `decimals`, `resolution`, `last_timestamp`, `lastprice`); it does not implement `price(asset, timestamp)` or `prices(asset, records)`. Any source that serves `decimals` and `lastprice` can replace it.
- `contracts/sep40`: the shared `Asset`, `PriceData` and `PriceFeed` client types.

### The guarded NAV

Every sale and every refill reads the feed and refuses when the price is missing (`NavUnavailable`), non-positive (`NavInvalid`), older than the desk's maximum age (`NavStale`; 4 days in the demo, so a Friday NAV survives a weekend), or more than the maximum move from the last accepted price (`NavMoved`; 100 bps in the demo). After a legitimate large move the desk refuses until its operator calls `accept_nav()`, the operator's only power.

### Exit, refill, settlement

- `exit` pays `floor(shares × NAV × (1 − fee))`. Rounding always favours the desk and existing LPs.
- `redeem_inventory(shares)` is permissionless. It records a receivable of `ceil(shares × NAV)` due within the settle delay and burns the shares at the issuer.
- `settle(id)` pays exactly the stored amount; it never reads the NAV again.
- `mark_overdue(id)` (permissionless) moves a late receivable out of LP value, so LPs who withdraw later are not paid out of money that may never arrive.
- `reconcile()` (permissionless) compares the desk's real fund balance with its booked inventory after an issuer clawback, writes the inventory down to the balance, emits `Reconciled { shortfall, inventory }` and returns the shortfall. LP value falls by the shortfall at NAV.

### Authorization

The desk asks the fund's Stellar Asset Contract `authorized(address)` for itself and for the seller on every sale. Anything but `true`, including a holder with no trustline, refuses with `DeskNotAuthorized` (code 3) or `SellerNotAuthorized` (code 4). The SAC/SDK behaviour this relies on was probed on testnet before anything was built: [docs/probe/sac-probe.md](docs/probe/sac-probe.md).

## Security notes

The contracts are immutable (no upgrade entry point) and unaudited. Testnet only.

### LP risks

1. **Issuer settlement:** a receivable counts at face value until its due date. If the issuer never settles, LPs lose it; before `mark_overdue`, LPs who withdraw first are paid first. After `mark_overdue` the loss is shared pro rata; a late settlement restores it.
2. **NAV-publisher trust:** one issuer feed is the source of truth, because a fund's NAV is struck by its administrator. The guards are staleness (4 days in the demo), a per-read move bound (100 bps) and an operator re-anchor. A compromised publisher can still walk the price within the bound. Production would cross-check RedStone's SEP-40 RWA feed (mainnet only; roadmap).
3. **Clawback exposure:** the issuer can claw back the desk's inventory. Anyone can then call `reconcile()`, which writes the books down to the real balance; the loss falls pro rata on the LPs in the desk at that moment, and an LP who withdraws between the clawback and the reconcile is paid at the overstated value.
4. **Immutability:** there is no upgrade path. A bug cannot be fixed in place; LPs would withdraw and the desk would be redeployed.
5. **Permissionless refill:** anyone can call `redeem_inventory`, which locks the current NAV; the worst case is LPs forgoing accrual between NAV strikes.
6. **Mocks:** every party and asset in this repo is a testnet mock.

### What this repo does not claim

No audit, no mainnet deployment, no real fund. The NAV feed is a SEP-40-shaped subset, not a complete SEP-40 implementation.

## Build & test

The release wasm is committed, so running the demo needs only Node. To rebuild and test the contracts you need Rust (cargo 1.91 or newer), the `wasm32v1-none` target and Stellar CLI 30.0.1. This repo builds them inside WSL on Windows:

```bash
# contract tests (sep40, nav-feed, desk: unit, integration and property tests)
wsl -e bash -lc 'bash contracts/wsl.sh cargo test --workspace'
# rebuild the release wasm and check it matches wasm/SHA256SUMS
wsl -e bash -lc 'bash contracts/wsl.sh bash build-wasm.sh --check'
```

On Linux or macOS, run the same commands from `contracts/` without the `wsl -e bash -lc` wrapper. TypeScript client and demo:

```bash
npm ci
npm test            # offline unit tests; no test touches the network
npm run typecheck
```

## Deploy

`npm run demo` is the deployment: it uploads the committed wasm when its hash is not on the ledger, deploys the NAV feed and the desk with constructor arguments, reads `params()` and `config()` back and stops on any mismatch, and has the issuer authorize the desk. `npm run demo -- --record` also writes `deployments/testnet.json` and `docs/evidence/demo-run-testnet.md` after checking them, and `npm run evidence:verify` re-checks the committed evidence offline.

## Who it is for

- **Holders of tokenized funds** who need dollars outside the redemption window: a treasury paying a bill on a Sunday, a wallet paying out a user.
- **Lending protocols and their liquidators**, which need to turn fund collateral into dollars in one transaction.
- **Liquidity providers** (stablecoin treasuries, market makers, the fund's own distributor) who want to earn the exit fee and the fund's yield on the shares in flight.
- **Fund issuers and transfer agents**, who get 24/7 exits for their holders without a secondary market and without giving up freeze, clawback or the redemption rail.

## How to run

1. Install Node 22.12 or newer.
2. Clone the repo and run `npm ci`.
3. Run `npm run demo`.

Environment variables (all optional; no secrets are needed):

| Variable | Default | Purpose |
|---|---|---|
| `AFTERHOURS_RPC_URL` | `https://soroban-testnet.stellar.org` | Soroban RPC endpoint |
| `AFTERHOURS_FRIENDBOT_URL` | `https://friendbot.stellar.org` | Friendbot for the fresh demo accounts |

The one command that starts the demo: `npm run demo`.

## Roadmap

- Cross-check the issuer NAV against RedStone's SEP-40 RWA feed (mainnet).
- A redemption-queue ticket market and a utilization-based fee (designed, not built).
- A Ballast-compatible `redeem(from, shares, min_out)` so liquidators can exit through the desk atomically.
- Mainnet with a real fund issuer and Circle USDC.

## License

Apache-2.0. See [LICENSE](LICENSE).
````

- [ ] **Step 2: Fill the tokens from the final run**

It reads `deployments/testnet.json` and replaces every `{recordedAt}`, `{deployedLedger}`, `{finalLedger}`, `{contracts.*}`, `{wasm.*}` and `{tx:<beat id>}` token in `README.md` (UTF-8, no BOM). It reads `recordedAt` from the raw text because PowerShell 7's `ConvertFrom-Json` turns ISO dates into local-time `DateTime` values. If it prints `UNFILLED: <token>`, the run file lacks that value: stop and report BLOCKED with the token.

Run: `$raw = Get-Content deployments/testnet.json -Raw -Encoding UTF8; $run = $raw | ConvertFrom-Json; if ($raw -notmatch '"recordedAt":\s*"([^"]+)"') { throw 'deployments/testnet.json has no recordedAt' }; $t = (Get-Content README.md -Raw -Encoding UTF8).Replace('{recordedAt}', $Matches[1]).Replace('{deployedLedger}', [string]$run.deployedLedger).Replace('{finalLedger}', [string]$run.finalLedger); foreach ($k in 'desk', 'navFeed', 'fundSac', 'dollarSac') { $t = $t.Replace('{contracts.' + $k + '}', $run.contracts.$k) }; foreach ($k in 'desk', 'navFeed') { $t = $t.Replace('{wasm.' + $k + '}', $run.wasm.$k) }; foreach ($b in $run.beats) { $t = $t.Replace('{tx:' + $b.id + '}', $b.txHash) }; [IO.File]::WriteAllText((Join-Path (Get-Location) 'README.md'), $t, (New-Object Text.UTF8Encoding $false)); if ($t -match '\{(recordedAt|deployedLedger|finalLedger|contracts\.|wasm\.|tx:)[^}]*\}') { 'UNFILLED: ' + $Matches[0] } else { 'FILLED' }`
Where: Windows, repo root, PowerShell
Expected: FILLED

- [ ] **Step 3: Run the gate**

Run: `$want = @('# Afterhours','## Demo','## What it does','## Quickstart','## Built at Stellar Hacks: Full Orbit','## Contract addresses','## How it works','## Security notes','## Build & test','## Deploy','## Who it is for','## How to run','## Roadmap','## License'); $stamp = '<!-- readme-schema: R2-contract-protocol v1 + event-overlay -->'; $lines = Get-Content README.md -Encoding UTF8; $inFence = $false; $got = foreach ($l in $lines) { if ($l -match '^\x60{3}') { $inFence = -not $inFence } elseif (-not $inFence -and $l -cmatch '^#{1,2} ') { $l } }; $ok = ($got.Count -eq $want.Count); if ($ok) { for ($i = 0; $i -lt $want.Count; $i++) { if ($got[$i] -cne $want[$i]) { $ok = $false } } }; if ($ok -and ($lines[0] -ceq $stamp)) { 'PASS' } else { 'FAIL' }`
Where: Windows, repo root, PowerShell
Expected: PASS

- [ ] **Step 4: Commit (orchestrator-performed; no agent runs this)**

The orchestrator re-runs the gate, scope-checks the worktree against `Files:`, and commits exactly those paths with this message.
Message: `docs: README from the final reference run, reconcile() documented`

### Task 6: #6 Circle USDC run script

**Files:**
- Create: `src/demo/circle.ts`
- Create: `src/demo/verify-circle.ts`
- Modify: `package.json`
- Test: `test/demo/circle.test.ts`

**Depends on:** demo:8
**Effort:** high
**Model tier:** top
**Provides:** `npm run demo:circle -- --record (reads AFTERHOURS_CIRCLE_LP_SECRET); npm run evidence:circle:verify prints EVIDENCE OK (circle)`
**Requires:** `interface ReferenceRun (schema afterhours.reference-run/v1, deployments/testnet.json); checkEvidence(value: unknown, transcript: string, sums): string[]; npm run demo -- --record; npm run evidence:verify`

Upstream interfaces this task uses (provided by the tasks it depends on):

```text
interface ReferenceRun (schema afterhours.reference-run/v1, deployments/testnet.json); checkEvidence(value: unknown, transcript: string, sums): string[]; npm run demo -- --record; npm run evidence:verify
```

- [ ] **Step 1: Create `test/demo/circle.test.ts`**

```ts
import { Asset, Keypair, Networks, StrKey } from "@stellar/stellar-sdk";
import { describe, expect, it } from "vitest";
import { CIRCLE_SCHEMA, CIRCLE_USDC, type CircleRun, checkCircle, circleLp, renderCircleTranscript } from "../../src/demo/circle.js";

const SUMS = { desk: "a".repeat(64), navFeed: "b".repeat(64) };
const contract = (fill: number) => StrKey.encodeContract(new Uint8Array(32).fill(fill));
const beat = (id: string, n: number) => ({ id, label: id, status: "SUCCESS" as const, txHash: n.toString(16).padStart(64, "0"), ledger: n, closedAt: "2026-12-27T10:00:00.000Z" });

function passing(): CircleRun {
  return {
    schema: CIRCLE_SCHEMA,
    network: "testnet",
    recordedAt: "2026-12-27T10:00:00.000Z",
    wasm: { ...SUMS },
    contracts: { desk: contract(1), navFeed: contract(2), fundSac: contract(3), dollarSac: CIRCLE_USDC.sac },
    lp: Keypair.random().publicKey(),
    beats: [beat("lp-deposit", 1), beat("exit", 2)],
    exit: { seller: Keypair.random().publicKey(), shares: "50000000", payout: "49950000", nav: "10000000", txHash: beat("exit", 2).txHash },
  };
}

describe("Circle USDC", () => {
  it("names the SAC that Circle's classic asset derives to on testnet", () => {
    expect(new Asset(CIRCLE_USDC.code, CIRCLE_USDC.issuer).contractId(Networks.TESTNET)).toBe(CIRCLE_USDC.sac);
  });

  it("reads the burner key from the environment and refuses anything else", () => {
    const burner = Keypair.random();
    expect(circleLp({ AFTERHOURS_CIRCLE_LP_SECRET: ` ${burner.secret()} ` }).publicKey()).toBe(burner.publicKey());
    expect(() => circleLp({})).toThrow("AFTERHOURS_CIRCLE_LP_SECRET must hold");
    expect(() => circleLp({ AFTERHOURS_CIRCLE_LP_SECRET: burner.publicKey() })).toThrow("AFTERHOURS_CIRCLE_LP_SECRET must hold");
  });
});

describe("checkCircle", () => {
  it("passes a complete run whose transcript names every transaction", () => {
    const run = passing();
    expect(checkCircle(run, renderCircleTranscript(run, []), SUMS)).toEqual([]);
  });

  it("fails when the dollar is not Circle USDC or a beat is missing", () => {
    const run = { ...passing(), contracts: { ...passing().contracts, dollarSac: contract(4) }, beats: [beat("lp-deposit", 1)] };
    expect(checkCircle(run, renderCircleTranscript(run, []), SUMS)).toEqual(["the dollar is not Circle testnet USDC", "beat exit is missing or not SUCCESS"]);
  });
});
```

- [ ] **Step 2: Run it and watch it fail**

Run: `npx vitest run test/demo/circle.test.ts`
Where: Windows, repo root (PowerShell or Git Bash)
Expected: FAIL: vitest cannot load `src/demo/circle.ts`, which the next steps create

- [ ] **Step 3: Create `src/demo/circle.ts` (the burner LP comes from `AFTERHOURS_CIRCLE_LP_SECRET`; only its public key is ever printed or recorded)**

````ts
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";
import { pathToFileURL } from "node:url";
import { Asset, Keypair, StrKey } from "@stellar/stellar-sdk";
import { authorizeOp, issuerFlagOps, paymentOp, trustOp } from "../chain/classic.js";
import { deployAssetContract } from "../chain/deploy.js";
import { explorerLink, formatAmount } from "../chain/format.js";
import { invoke, submitOps } from "../chain/rpc.js";
import { bigintOf } from "../chain/values.js";
import { DeskReader, deskCalls, exitEventsOf, sacBalance } from "../desk/client.js";
import { type Beat, type DemoContext, liveContext, record } from "./context.js";
import { MOCK_BANNER } from "./evidence.js";
import { deployStack, FUND_CODE, fundRoles, type MockAssets, readWasm, readWasmSums, UNIT } from "./stack.js";

/** Circle's testnet USDC: classic asset and its Stellar Asset Contract. */
export const CIRCLE_USDC = {
  code: "USDC",
  issuer: "GBBD47IF6LWK7P7MDEVSCWR7DPUWV3NY3DTQEVFL4NAT4AQH3ZLLFLA5",
  sac: "CBIELTK6YBZJU5UP2WWQEUCYKLPU6AUNZ2BQ4WWFEIE3USCIHMXQDAMA",
} as const;
export const CIRCLE_SCHEMA = "afterhours.circle-run/v1";
export const CIRCLE_JSON = "deployments/testnet-circle.json";
export const CIRCLE_TRANSCRIPT = "docs/evidence/demo-run-circle.md";
/** The env var naming the burner LP seeded with Circle USDC at preflight. Its value is never printed. */
export const LP_SECRET_VAR = "AFTERHOURS_CIRCLE_LP_SECRET";

export const CIRCLE_STORY = { deposit: 10n * UNIT, holderShares: 10n * UNIT, exit: 5n * UNIT } as const;

export interface CircleRun {
  schema: typeof CIRCLE_SCHEMA;
  network: "testnet";
  recordedAt: string;
  wasm: { desk: string; navFeed: string };
  contracts: { desk: string; navFeed: string; fundSac: string; dollarSac: string };
  lp: string;
  beats: Beat[];
  exit: { seller: string; shares: string; payout: string; nav: string; txHash: string };
}

/** The burner LP from `AFTERHOURS_CIRCLE_LP_SECRET`. */
export function circleLp(env: Record<string, string | undefined> = process.env): Keypair {
  const secret = env[LP_SECRET_VAR]?.trim();
  if (secret === undefined || secret === "" || !StrKey.isValidEd25519SecretSeed(secret)) {
    throw new Error(`${LP_SECRET_VAR} must hold the Stellar secret key of the burner seeded with Circle testnet USDC`);
  }
  return Keypair.fromSecret(secret);
}

/**
 * The shortened story against Circle testnet USDC: mock fund and issuer, a fresh holder, the burner
 * LP deposits 10 USDC, the holder sells 5 MOCKFUND for about 4.995 USDC.
 */
export async function runCircle(ctx: DemoContext, lp: Keypair): Promise<CircleRun> {
  const passphrase = ctx.config.networkPassphrase;
  const operator = Keypair.random();
  const issuer = Keypair.random();
  const holder = Keypair.random();
  await fundRoles(ctx, { operator, issuer, holderA: holder });
  const usdc = new Asset(CIRCLE_USDC.code, CIRCLE_USDC.issuer);
  const held = await sacBalance(ctx.server, passphrase, CIRCLE_USDC.sac, lp.publicKey());
  if (held < CIRCLE_STORY.deposit) {
    throw new Error(`the burner LP ${lp.publicKey()} holds ${formatAmount(held)} USDC; seed at least ${formatAmount(CIRCLE_STORY.deposit)} from the Circle faucet first`);
  }

  const flags = await submitOps(ctx.server, passphrase, issuer, issuerFlagOps(issuer.publicKey()));
  record(ctx, "issuer-flags", "Issuer sets AUTH_REQUIRED, AUTH_REVOCABLE, AUTH_CLAWBACK_ENABLED (mock fund issuer)", flags);
  const fund = new Asset(FUND_CODE, issuer.publicKey());
  const fundSac = await deployAssetContract(ctx.server, passphrase, issuer, fund);
  if (fundSac.outcome !== undefined) record(ctx, "fund-sac", `Stellar Asset Contract for ${FUND_CODE}`, fundSac.outcome);
  const setup = await submitOps(
    ctx.server,
    passphrase,
    issuer,
    [
      trustOp(holder.publicKey(), fund),
      trustOp(holder.publicKey(), usdc),
      authorizeOp(issuer.publicKey(), holder.publicKey(), fund, true),
      paymentOp(issuer.publicKey(), holder.publicKey(), fund, CIRCLE_STORY.holderShares),
    ],
    [holder],
  );
  record(ctx, "holder-funded", "Holder trusts MOCKFUND and Circle USDC, is authorized, and receives 10 MOCKFUND", setup);

  const assets: MockAssets = { fund, dollar: usdc, fundSac: fundSac.contractId, dollarSac: CIRCLE_USDC.sac };
  const stack = await deployStack(ctx, { operator, issuer }, assets, readWasm());

  const deposit = await invoke(ctx.server, passphrase, lp, deskCalls.deposit(stack.deskId, lp.publicKey(), CIRCLE_STORY.deposit, 0n));
  record(ctx, "lp-deposit", `Burner LP deposits ${formatAmount(CIRCLE_STORY.deposit)} Circle USDC`, deposit);
  const quote = await new DeskReader(ctx.server, passphrase, stack.deskId).quoteExit(CIRCLE_STORY.exit);
  const exitTx = await invoke(ctx.server, passphrase, holder, deskCalls.exit(stack.deskId, holder.publicKey(), CIRCLE_STORY.exit, quote));
  const exit = exitEventsOf(exitTx.events, stack.deskId)[0];
  if (exit === undefined) throw new Error(`exit ${exitTx.hash} emitted no exit event`);
  record(ctx, "exit", `Holder sells ${formatAmount(exit.shares)} MOCKFUND for ${formatAmount(exit.payout)} Circle USDC`, exitTx);
  if (exitTx.returnValue !== undefined && bigintOf(exitTx.returnValue) !== exit.payout) throw new Error("exit's return value and event disagree");

  return {
    schema: CIRCLE_SCHEMA,
    network: "testnet",
    recordedAt: new Date().toISOString(),
    wasm: stack.wasmHashes,
    contracts: { desk: stack.deskId, navFeed: stack.feedId, fundSac: assets.fundSac, dollarSac: CIRCLE_USDC.sac },
    lp: lp.publicKey(),
    beats: ctx.beats,
    exit: { seller: exit.seller, shares: exit.shares.toString(), payout: exit.payout.toString(), nav: exit.nav.toString(), txHash: exitTx.hash },
  };
}

export function renderCircleTranscript(run: CircleRun, consoleLines: readonly string[]): string {
  return [
    "# Afterhours reference run against Circle testnet USDC",
    "",
    `> ${MOCK_BANNER} The dollar in this run is Circle's testnet USDC (\`${CIRCLE_USDC.sac}\`); the fund and its issuer are mocks.`,
    "",
    `Recorded ${run.recordedAt}. Desk [${run.contracts.desk}](${explorerLink("contract", run.contracts.desk)}).`,
    "",
    "| # | Beat | Result | Ledger | Transaction |",
    "|---|---|---|---|---|",
    ...run.beats.map((beat, i) => `| ${i + 1} | ${beat.label} | ${beat.status} | ${beat.ledger} | [${beat.txHash}](${explorerLink("tx", beat.txHash)}) |`),
    "",
    "```text",
    ...consoleLines,
    "```",
    "",
  ].join("\n");
}

const HASH = /^[0-9a-f]{64}$/;

export function checkCircle(value: unknown, transcript: string, sums: { desk: string; navFeed: string }): string[] {
  if (typeof value !== "object" || value === null) return ["run is not an object"];
  const run = value as Partial<CircleRun>;
  const problems: string[] = [];
  if (run.schema !== CIRCLE_SCHEMA) problems.push(`schema is ${String(run.schema)}`);
  for (const [name, id] of Object.entries(run.contracts ?? {})) if (!StrKey.isValidContract(id)) problems.push(`contracts.${name} is not a contract ID: ${id}`);
  if (run.contracts?.dollarSac !== CIRCLE_USDC.sac) problems.push("the dollar is not Circle testnet USDC");
  if (run.wasm?.desk !== sums.desk || run.wasm?.navFeed !== sums.navFeed) problems.push("wasm hashes differ from wasm/SHA256SUMS");
  const beats = run.beats ?? [];
  for (const id of ["lp-deposit", "exit"]) if (beats.find((beat) => beat.id === id)?.status !== "SUCCESS") problems.push(`beat ${id} is missing or not SUCCESS`);
  if (!(BigInt(run.exit?.payout ?? "0") > 0n)) problems.push("the exit paid nothing");
  for (const beat of beats) {
    if (!HASH.test(beat.txHash)) problems.push(`malformed tx hash ${beat.txHash}`);
    else if (!transcript.includes(beat.txHash)) problems.push(`the transcript does not name ${beat.txHash}`);
  }
  return problems;
}

async function main(argv: readonly string[]): Promise<void> {
  const lp = circleLp();
  const lines: string[] = [];
  const ctx = liveContext((line) => {
    lines.push(line);
    console.log(line);
  });
  ctx.log(`AFTERHOURS (Circle USDC run): ${MOCK_BANNER}`);
  ctx.log(`  burner LP ${lp.publicKey()}`);
  const run = await runCircle(ctx, lp);
  if (!argv.includes("--record")) {
    ctx.log("\nNot recorded. Run `npm run demo:circle -- --record` to write the evidence files.");
    return;
  }
  const transcript = renderCircleTranscript(run, lines);
  const problems = checkCircle(run, transcript, readWasmSums());
  if (problems.length > 0) {
    for (const problem of problems) console.error(`EVIDENCE FAIL (circle): ${problem}`);
    throw new Error("the Circle run did not pass its evidence gate; nothing was written");
  }
  for (const path of [CIRCLE_JSON, CIRCLE_TRANSCRIPT]) mkdirSync(dirname(path), { recursive: true });
  writeFileSync(CIRCLE_JSON, `${JSON.stringify(run, null, 2)}\n`);
  writeFileSync(CIRCLE_TRANSCRIPT, transcript);
  console.log(`wrote ${CIRCLE_JSON} and ${CIRCLE_TRANSCRIPT}`);
  console.log(`EVIDENCE OK (circle): ${run.beats.length} transactions`);
}

if (process.argv[1] !== undefined && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main(process.argv.slice(2)).catch((error: unknown) => {
    console.error(error instanceof Error ? error.message : error);
    process.exitCode = 1;
  });
}
````

- [ ] **Step 4: Create `src/demo/verify-circle.ts`**

```ts
import { readFileSync } from "node:fs";
import { CIRCLE_JSON, CIRCLE_TRANSCRIPT, type CircleRun, checkCircle } from "./circle.js";
import { readWasmSums } from "./stack.js";

let problems: string[];
let run: unknown;
try {
  run = JSON.parse(readFileSync(CIRCLE_JSON, "utf8"));
  problems = checkCircle(run, readFileSync(CIRCLE_TRANSCRIPT, "utf8"), readWasmSums());
} catch (error) {
  problems = [`cannot read ${CIRCLE_JSON}, ${CIRCLE_TRANSCRIPT} or wasm/SHA256SUMS: ${String(error)}`];
}
if (problems.length === 0) {
  console.log(`EVIDENCE OK (circle): ${(run as CircleRun).beats.length} transactions`);
} else {
  for (const problem of problems) console.error(`EVIDENCE FAIL (circle): ${problem}`);
  process.exitCode = 1;
}
```

- [ ] **Step 5: Replace `package.json` (adds `demo:circle` and `evidence:circle:verify`; the dependencies are unchanged, so `package-lock.json` does not change)**

```json
{
  "name": "afterhours",
  "version": "0.1.0",
  "private": true,
  "description": "An LP-funded, issuer-authorized exit desk for tokenized funds on Stellar testnet.",
  "license": "Apache-2.0",
  "type": "module",
  "engines": {
    "node": ">=22.12"
  },
  "scripts": {
    "test": "vitest run",
    "typecheck": "tsc -p tsconfig.json",
    "probe": "tsx src/probe/probe.ts",
    "probe:verify": "tsx src/probe/verify.ts",
    "deploy:smoke": "tsx src/demo/smoke.ts",
    "deploy:smoke:verify": "tsx src/demo/verify-smoke.ts",
    "demo": "tsx src/demo/main.ts",
    "evidence:verify": "tsx src/demo/verify-evidence.ts",
    "demo:circle": "tsx src/demo/circle.ts",
    "evidence:circle:verify": "tsx src/demo/verify-circle.ts"
  },
  "dependencies": {
    "@stellar/stellar-sdk": "17.4.0",
    "tsx": "4.23.16"
  },
  "devDependencies": {
    "@types/node": "22.20.8",
    "typescript": "5.9.3",
    "vitest": "4.1.12"
  }
}
```

- [ ] **Step 6: Run the gate**

Run: `npx vitest run test/demo/circle.test.ts test/typecheck.test.ts`
Where: Windows, repo root (PowerShell or Git Bash)
Expected: Test Files  2 passed (2)

- [ ] **Step 7: Commit (orchestrator-performed; no agent runs this)**

The orchestrator re-runs the gate, scope-checks the worktree against `Files:`, and commits exactly those paths with this message.
Message: `feat(demo): optional reference run against Circle testnet USDC`

### Task 7: Circle USDC run on testnet (human gate, secret)

**Files:**
- Create: `deployments/testnet-circle.json`
- Create: `docs/evidence/demo-run-circle.md`

**Depends on:** Task 6, Task 3
**Effort:** medium
**Model tier:** top
**Provides:** `deployments/testnet-circle.json and docs/evidence/demo-run-circle.md`
**Requires:** `npm run demo:circle -- --record (reads AFTERHOURS_CIRCLE_LP_SECRET); npm run evidence:circle:verify prints EVIDENCE OK (circle)`, `wasm/ rebuilt with reconcile() and redeem(); wasm/SHA256SUMS updated`

**Human gate (secret).** This task reads a burner's secret key from `AFTERHOURS_CIRCLE_LP_SECRET` and broadcasts signed testnet transactions, so the orchestrator never dispatches it to an agent. A human runs it on Stellar testnet only. The orchestrator re-runs the gate (it reads only the committed files, never the secret) and commits the files below.

Upstream interfaces this task uses (provided by the tasks it depends on):

```text
npm run demo:circle -- --record (reads AFTERHOURS_CIRCLE_LP_SECRET); npm run evidence:circle:verify prints EVIDENCE OK (circle)
wasm/ rebuilt with reconcile() and redeem(); wasm/SHA256SUMS updated
```

- [ ] **Step 1: Prepare the burner (human only)**

The burner account was seeded with Circle testnet USDC at preflight. In the shell that runs the next step only, set `AFTERHOURS_CIRCLE_LP_SECRET` to its secret key. Never paste it into a file, a prompt, a commit or a log; the script prints only the public key.

- [ ] **Step 2: Run and record**

Run: `npm run demo:circle -- --record`
Where: Windows, repo root (PowerShell or Git Bash)
Expected: ends with `wrote deployments/testnet-circle.json and docs/evidence/demo-run-circle.md` and `EVIDENCE OK (circle): <n> transactions`

- [ ] **Step 3: Clear the secret**

Remove `AFTERHOURS_CIRCLE_LP_SECRET` from the shell (`Remove-Item Env:AFTERHOURS_CIRCLE_LP_SECRET` in PowerShell, `unset AFTERHOURS_CIRCLE_LP_SECRET` in Git Bash).

- [ ] **Step 4: Run the gate**

Run: `npm run evidence:circle:verify`
Where: Windows, repo root (PowerShell or Git Bash)
Expected: EVIDENCE OK (circle):

- [ ] **Step 5: Commit (orchestrator-performed; no agent runs this)**

The orchestrator re-runs the gate, scope-checks the worktree against `Files:`, and commits exactly those paths with this message.
Message: `docs(evidence): reference run against Circle testnet USDC`

### Task 8: README: the Circle USDC run

**Files:**
- Modify: `README.md`

**Depends on:** Task 5, Task 7
**Effort:** medium
**Model tier:** standard
**Requires:** `README.md re-filled from the final run, with reconcile()`, `deployments/testnet-circle.json and docs/evidence/demo-run-circle.md`

Upstream interfaces this task uses (provided by the tasks it depends on):

```text
README.md re-filled from the final run, with reconcile()
deployments/testnet-circle.json and docs/evidence/demo-run-circle.md
```

- [ ] **Step 1: Modify `README.md`**

Replace this text (it occurs exactly once in the file):

```markdown
TBD-post-build:live-link (read-only exit window, published at the closing pass)
```

with:

```markdown
Second run, against Circle's testnet USDC, recorded {circle.recordedAt}: the same desk wasm with Circle USDC ([{circle.dollarSac}](https://stellar.expert/explorer/testnet/contract/{circle.dollarSac})) as the dollar. A burner LP deposits 10 USDC and a holder sells 5 MOCKFUND in [{circle.exitTx}](https://stellar.expert/explorer/testnet/tx/{circle.exitTx}); desk [{circle.desk}](https://stellar.expert/explorer/testnet/contract/{circle.desk}). Transcript: [docs/evidence/demo-run-circle.md](docs/evidence/demo-run-circle.md).

TBD-post-build:live-link (read-only exit window, published at the closing pass)
```

- [ ] **Step 2: Modify `README.md`**

Replace this text (it occurs exactly once in the file):

```markdown
The one command that starts the demo: `npm run demo`.
```

with:

```markdown
The one command that starts the demo: `npm run demo`.

The optional Circle USDC run is `npm run demo:circle -- --record`. It reads `AFTERHOURS_CIRCLE_LP_SECRET`, the secret key of a testnet burner account you seeded from Circle's faucet. Set it in your shell for that one command; never commit it or paste it into a file in the repo.
```

- [ ] **Step 3: Fill the Circle tokens**

It reads `deployments/testnet-circle.json` and replaces `{circle.recordedAt}`, `{circle.dollarSac}`, `{circle.desk}` and `{circle.exitTx}`. If it prints `UNFILLED: <token>`, stop and report BLOCKED with the token.

Run: `$raw = Get-Content deployments/testnet-circle.json -Raw -Encoding UTF8; $run = $raw | ConvertFrom-Json; if ($raw -notmatch '"recordedAt":\s*"([^"]+)"') { throw 'deployments/testnet-circle.json has no recordedAt' }; $t = (Get-Content README.md -Raw -Encoding UTF8).Replace('{circle.recordedAt}', $Matches[1]).Replace('{circle.dollarSac}', $run.contracts.dollarSac).Replace('{circle.desk}', $run.contracts.desk).Replace('{circle.exitTx}', $run.exit.txHash); [IO.File]::WriteAllText((Join-Path (Get-Location) 'README.md'), $t, (New-Object Text.UTF8Encoding $false)); if ($t -match '\{circle\.[^}]*\}') { 'UNFILLED: ' + $Matches[0] } else { 'FILLED' }`
Where: Windows, repo root, PowerShell
Expected: FILLED

- [ ] **Step 4: Run the gate**

Run: `$want = @('# Afterhours','## Demo','## What it does','## Quickstart','## Built at Stellar Hacks: Full Orbit','## Contract addresses','## How it works','## Security notes','## Build & test','## Deploy','## Who it is for','## How to run','## Roadmap','## License'); $stamp = '<!-- readme-schema: R2-contract-protocol v1 + event-overlay -->'; $lines = Get-Content README.md -Encoding UTF8; $inFence = $false; $got = foreach ($l in $lines) { if ($l -match '^\x60{3}') { $inFence = -not $inFence } elseif (-not $inFence -and $l -cmatch '^#{1,2} ') { $l } }; $ok = ($got.Count -eq $want.Count); if ($ok) { for ($i = 0; $i -lt $want.Count; $i++) { if ($got[$i] -cne $want[$i]) { $ok = $false } } }; if ($ok -and ($lines[0] -ceq $stamp)) { 'PASS' } else { 'FAIL' }`
Where: Windows, repo root, PowerShell
Expected: PASS

- [ ] **Step 5: Commit (orchestrator-performed; no agent runs this)**

The orchestrator re-runs the gate, scope-checks the worktree against `Files:`, and commits exactly those paths with this message.
Message: `docs: README links the Circle USDC reference run`

### Task 9: README: redeem() for lending protocols

**Files:**
- Modify: `README.md`

**Depends on:** Task 5, Task 2
**Effort:** medium
**Model tier:** standard
**Requires:** `README.md re-filled from the final run, with reconcile()`, `Desk::redeem(from: Address, shares: i128, min_out: i128) -> Result<i128, DeskError>`

Upstream interfaces this task uses (provided by the tasks it depends on):

```text
README.md re-filled from the final run, with reconcile()
Desk::redeem(from: Address, shares: i128, min_out: i128) -> Result<i128, DeskError>
```

- [ ] **Step 1: Modify `README.md`**

Replace this text (it occurs exactly once in the file):

```markdown
- **Holders** call `exit(seller, shares, min_out)` and receive NAV minus a flat fee in dollars in the same transaction.
```

with:

```markdown
- **Holders** call `exit(seller, shares, min_out)` and receive NAV minus a flat fee in dollars in the same transaction.
- **Lending protocols and liquidators** call `redeem(from, shares, min_out)`: the same sale, authorized by a fund-SAC allowance from `from` instead of its signature. It has the signature of Ballast's `Redeemer` interface and is tested with a liquidator contract that approves and redeems in one invocation (`contracts/desk/tests/redeem.rs`); it has not been run against Ballast itself.
```

- [ ] **Step 2: Modify `README.md`**

Removes the roadmap line for `redeem`, which has shipped.

Replace this text (it occurs exactly once in the file):

```markdown
- A redemption-queue ticket market and a utilization-based fee (designed, not built).
- A Ballast-compatible `redeem(from, shares, min_out)` so liquidators can exit through the desk atomically.
```

with:

```markdown
- A redemption-queue ticket market and a utilization-based fee (designed, not built).
```

- [ ] **Step 3: Run the gate**

Run: `$want = @('# Afterhours','## Demo','## What it does','## Quickstart','## Built at Stellar Hacks: Full Orbit','## Contract addresses','## How it works','## Security notes','## Build & test','## Deploy','## Who it is for','## How to run','## Roadmap','## License'); $stamp = '<!-- readme-schema: R2-contract-protocol v1 + event-overlay -->'; $lines = Get-Content README.md -Encoding UTF8; $inFence = $false; $got = foreach ($l in $lines) { if ($l -match '^\x60{3}') { $inFence = -not $inFence } elseif (-not $inFence -and $l -cmatch '^#{1,2} ') { $l } }; $ok = ($got.Count -eq $want.Count); if ($ok) { for ($i = 0; $i -lt $want.Count; $i++) { if ($got[$i] -cne $want[$i]) { $ok = $false } } }; if ($ok -and ($lines[0] -ceq $stamp)) { 'PASS' } else { 'FAIL' }`
Where: Windows, repo root, PowerShell
Expected: PASS

- [ ] **Step 4: Commit (orchestrator-performed; no agent runs this)**

The orchestrator re-runs the gate, scope-checks the worktree against `Files:`, and commits exactly those paths with this message.
Message: `docs: README documents redeem() and its Ballast Redeemer signature`

### Task 10: README: Try it in your browser, the run panel and its recorded browser run

**Files:**
- Modify: `README.md`

**Depends on:** Task 8, Task 9, frontend-run:13, frontend-ui:22
**Effort:** low
**Model tier:** standard
**Provides:** `README.md: ## Try it in your browser after ## Demo (the Run the story panel at /app/#run, the recorded browser run filled from docs/evidence/browser-run-testnet.json, npm run evidence:browser:verify, the limits), the live-link line naming the landing page and the exit window; the README heading gate expects 15 headings from here on`
**Requires:** `docs/evidence/browser-run-testnet.json (the first in-browser run of the story on testnet, afterhours.browser-run/v1)`

User-directed content amendment (2026-12-22): the README never mentioned the web app, and its live-link line still said "read-only exit window". This task adds `## Try it in your browser` right after `## Demo`: what the Run the story panel does (`frontend-ui:22`), the recorded browser run (`frontend-run:13`) with its offline verifier, and the honest limit. The live-link line keeps its `TBD-post-build:live-link` token for the closing pass and now names the landing page and the exit window. **The README heading gate changes here:** the gate of `demo:10` and of Tasks 5, 8 and 9 (`$want` with 14 headings) gains `'## Try it in your browser'` after `'## Demo'`; Tasks 10 to 12 use the 15-heading form below. The done tasks are not re-run. Every figure comes from `docs/evidence/browser-run-testnet.json` through the fill step, never typed by hand.

Upstream interfaces this task uses (provided by the tasks it depends on):

```text
docs/evidence/browser-run-testnet.json (the first in-browser run of the story on testnet, afterhours.browser-run/v1)
```

- [ ] **Step 1: Modify `README.md`**

Replaces the live-link line and adds the section before `## What it does`. The `{browser.*}` tokens are filled by the next step.

Replace this text (it occurs exactly once in the file):

```markdown
TBD-post-build:live-link (read-only exit window, published at the closing pass)

## What it does
```

with:

````markdown
TBD-post-build:live-link (the landing page at `/` and the exit window at `/app/` with its Run the story panel, published at the closing pass)

## Try it in your browser

The web app's exit window has a **Run the story** panel at `/app/#run`. Press Run and your browser plays the story of `npm run demo`, with the same checks, on a fresh mock fund and desk of its own:

- It sends real Stellar testnet transactions, signed in your browser by throwaway keys that Friendbot funds. The keys are held in the page's memory only: nothing is stored and no wallet is connected.
- Each transaction is listed with its stellar.expert link, and the panel ends with the LP's result and a record of the run you can download.
- If a step fails, or you cancel, the panel says why and shows the recorded reference run instead, saying it is not your run.

Recorded browser run, {browser.recordedAt}: {browser.transactions} transactions, from setting up the mock fund to the LP's withdrawal, on desk [{browser.desk}](https://stellar.expert/explorer/testnet/contract/{browser.desk}). The record is [docs/evidence/browser-run-testnet.json](docs/evidence/browser-run-testnet.json); re-check it offline with:

```bash
npm run evidence:browser:verify
```

The limit: it is a scripted story, the same nine chapters every time with no choice of amounts or parties, on labelled mocks (`MOCKFUND`, `TESTUSD`), on testnet only. To run the web app on your own machine, see [How to run](#how-to-run).

## What it does
````

- [ ] **Step 2: Fill the tokens from the browser run record**

It reads `docs/evidence/browser-run-testnet.json` and replaces `{browser.recordedAt}` (read from the raw text, as Task 5 does), `{browser.transactions}` (the number of distinct transaction hashes, the count `npm run evidence:browser:verify` prints) and `{browser.desk}`. If it prints `UNFILLED: <token>`, stop and report BLOCKED with the token.

Run: `$raw = Get-Content docs/evidence/browser-run-testnet.json -Raw -Encoding UTF8; $rec = $raw | ConvertFrom-Json; if ($raw -notmatch '"recordedAt":\s*"([^"]+)"') { throw 'docs/evidence/browser-run-testnet.json has no recordedAt' }; $at = $Matches[1]; $n = @($rec.run.beats | ForEach-Object { $_.txHash } | Sort-Object -Unique).Count; $t = (Get-Content README.md -Raw -Encoding UTF8).Replace('{browser.recordedAt}', $at).Replace('{browser.transactions}', [string]$n).Replace('{browser.desk}', $rec.run.contracts.desk); [IO.File]::WriteAllText((Join-Path (Get-Location) 'README.md'), $t, (New-Object Text.UTF8Encoding $false)); if ($t -match '\{browser\.[^}]*\}') { 'UNFILLED: ' + $Matches[0] } else { 'FILLED' }`
Where: Windows, repo root, PowerShell
Expected: FILLED

- [ ] **Step 3: Check the content against the record**

It re-runs the offline verifier and checks the README's transaction count against it, the live-link line, and the section's honest-scope words.

Run: `$t = Get-Content README.md -Raw -Encoding UTF8; $ok = $true; $v = npm run -s evidence:browser:verify | Out-String; if ($v -match 'EVIDENCE OK \(browser\): (\d+) transactions') { if (-not $t.Contains(': ' + $Matches[1] + ' transactions, from setting up')) { $ok = $false } } else { $ok = $false }; if ($t -match 'TBD-post-build:live-link \(([^)]*)\)') { if ($Matches[1].Contains('read-only')) { $ok = $false } } else { $ok = $false }; foreach ($s in @('## Try it in your browser', '/app/#run', 'throwaway keys', 'no wallet is connected', 'docs/evidence/browser-run-testnet.json', 'npm run evidence:browser:verify', 'scripted story', 'labelled mocks', 'testnet only')) { if (-not $t.Contains($s)) { $ok = $false } }; if ($t -match '\{browser\.') { $ok = $false }; if ($ok) { 'CONTENT OK' } else { 'CONTENT FAIL' }`
Where: Windows, repo root, PowerShell
Expected: CONTENT OK

- [ ] **Step 4: Run the gate**

Run: `$want = @('# Afterhours','## Demo','## Try it in your browser','## What it does','## Quickstart','## Built at Stellar Hacks: Full Orbit','## Contract addresses','## How it works','## Security notes','## Build & test','## Deploy','## Who it is for','## How to run','## Roadmap','## License'); $stamp = '<!-- readme-schema: R2-contract-protocol v1 + event-overlay -->'; $lines = Get-Content README.md -Encoding UTF8; $inFence = $false; $got = foreach ($l in $lines) { if ($l -match '^\x60{3}') { $inFence = -not $inFence } elseif (-not $inFence -and $l -cmatch '^#{1,2} ') { $l } }; $ok = ($got.Count -eq $want.Count); if ($ok) { for ($i = 0; $i -lt $want.Count; $i++) { if ($got[$i] -cne $want[$i]) { $ok = $false } } }; if ($ok -and ($lines[0] -ceq $stamp)) { 'PASS' } else { 'FAIL' }`
Where: Windows, repo root, PowerShell
Expected: PASS

- [ ] **Step 5: Commit (orchestrator-performed; no agent runs this)**

The orchestrator re-runs the gate, scope-checks the worktree against `Files:`, and commits exactly those paths with this message.
Message: `docs: README gains Try it in your browser, the run panel and its recorded browser run`

### Task 11: README: run the web app locally, the repository layout, the web scripts

**Files:**
- Modify: `README.md`

**Depends on:** Task 10
**Effort:** low
**Model tier:** standard
**Provides:** `README.md: the web app in How to run (npm --prefix web install, npm --prefix web run dev, /, /app/, /app/#run), ### Repository layout in How it works, the web scripts in Build & test, npm run evidence:browser:verify in Deploy`
**Requires:** `README.md: ## Try it in your browser after ## Demo (the Run the story panel at /app/#run, the recorded browser run filled from docs/evidence/browser-run-testnet.json, npm run evidence:browser:verify, the limits), the live-link line naming the landing page and the exit window; the README heading gate expects 15 headings from here on`

User-directed content amendment (2026-12-22), the README's "how to run" for the web app: `npm --prefix web install` and `npm --prefix web run dev`, the routes `/`, `/app/` and `/app/#run`, the web package's scripts, and a repository layout that includes `web/`. The README had no layout section, so it becomes `### Repository layout` under `## How it works`; the new subsections are `###`, so the heading gate is the 15-heading form of Task 10. The content check confirms every path in the layout exists and the web scripts and Node engine are the ones in `web/package.json`.

Upstream interfaces this task uses (provided by the tasks it depends on):

```text
README.md: ## Try it in your browser after ## Demo (the Run the story panel at /app/#run, the recorded browser run filled from docs/evidence/browser-run-testnet.json, npm run evidence:browser:verify, the limits), the live-link line naming the landing page and the exit window; the README heading gate expects 15 headings from here on
```

- [ ] **Step 1: Modify `README.md`**

Adds the repository layout at the end of `## How it works`.

Replace this text (it occurs exactly once in the file):

```markdown
[docs/probe/sac-probe.md](docs/probe/sac-probe.md).

## Security notes
```

with:

```markdown
[docs/probe/sac-probe.md](docs/probe/sac-probe.md).

### Repository layout

| Path | What it holds |
|---|---|
| `contracts/` | The Soroban contracts (`desk`, `nav-feed`, `sep40`) with their unit, integration and property tests |
| `wasm/` | The committed release wasm and `SHA256SUMS` |
| `src/chain/`, `src/desk/` | The TypeScript client: RPC, deploys, Friendbot and the typed desk client |
| `src/demo/` | The demo story that `npm run demo` and the browser both run, the run records and their offline verifiers |
| `src/probe/` | The testnet probe of the SAC behaviour the design relies on |
| `test/` | Offline unit tests of the client and the demo |
| `web/` | The web app (Vite and React): two static pages |
| `web/src/landing/` | The landing page at `/` |
| `web/src/ui/`, `web/src/data/`, `web/src/hooks/` | The exit window at `/app/`: read-only panels on the reference desk, and the Run the story panel |
| `web/src/run/` | The in-browser run: the committed wasm checked against `wasm/SHA256SUMS`, cancel and failure handling, the downloadable record |
| `web/test/` | The web app's offline unit tests and its screenshot check |
| `deployments/` | The recorded reference runs (`testnet.json`, `testnet-circle.json`) |
| `docs/evidence/` | Transcripts and records of the testnet runs, re-checked offline by the `evidence:*:verify` scripts |

## Security notes
```

- [ ] **Step 2: Modify `README.md`**

Adds the web app's tests and build to `## Build & test`.

Replace this text (it occurs exactly once in the file):

````markdown
npm run typecheck
```

## Deploy
````

with:

````markdown
npm run typecheck
```

Web app (in `web/`, Node 22.22.2 or newer):

```bash
npm --prefix web install
npm --prefix web test            # offline unit tests; no test touches the network
npm --prefix web run typecheck
npm --prefix web run build       # checks the wasm against wasm/SHA256SUMS, writes web/dist/
```

## Deploy
````

- [ ] **Step 3: Modify `README.md`**

Names the browser run's offline verifier in `## Deploy`.

Replace this text (it occurs exactly once in the file):

```markdown
`npm run evidence:verify` re-checks the committed evidence offline.
```

with:

```markdown
`npm run evidence:verify` re-checks the committed evidence offline. The record of the in-browser run, `docs/evidence/browser-run-testnet.json`, is re-checked offline by `npm run evidence:browser:verify`.
```

- [ ] **Step 4: Modify `README.md`**

Adds the web app to `## How to run`, after the Circle run.

Replace this text (it occurs exactly once in the file):

```markdown
paste it into a file in the repo.

## Roadmap
```

with:

````markdown
paste it into a file in the repo.

### The web app

The landing page and the exit window are a Vite and React app in `web/`. It needs Node 22.22.2 or newer and no keys:

```bash
npm --prefix web install
npm --prefix web run dev
```

Open the address Vite prints (`http://localhost:5173/` by default):

- `/` is the landing page.
- `/app/` is the exit window: read-only views of the reference desk on testnet.
- `/app/#run` is the Run the story panel, which sends testnet transactions only when you press Run (see [Try it in your browser](#try-it-in-your-browser)).

`npm --prefix web run build` writes the two static pages to `web/dist/`. Set `AFTERHOURS_WEB_BASE` (for example `/afterhours/`) at build time to serve them under a sub-path, such as a GitHub Pages project site.

## Roadmap
````

- [ ] **Step 5: Check the content against the repo**

It checks the new commands are in the README, every layout path exists, and `web/package.json` has the scripts and the Node engine the README names.

Run: `$t = Get-Content README.md -Raw -Encoding UTF8; $ok = $true; foreach ($s in @('### Repository layout', '### The web app', 'npm --prefix web install', 'npm --prefix web run dev', 'http://localhost:5173/', 'npm --prefix web test', 'npm --prefix web run typecheck', 'npm --prefix web run build', 'The record of the in-browser run', 'npm run evidence:browser:verify')) { if (-not $t.Contains($s)) { $ok = $false } }; foreach ($p in @('contracts/desk', 'contracts/nav-feed', 'contracts/sep40', 'wasm/SHA256SUMS', 'src/chain', 'src/desk', 'src/demo', 'src/probe', 'test', 'web/src/landing', 'web/src/ui', 'web/src/data', 'web/src/hooks', 'web/src/run', 'web/test', 'deployments/testnet.json', 'deployments/testnet-circle.json', 'docs/evidence/browser-run-testnet.json', 'docs/probe/sac-probe.md')) { if (-not (Test-Path $p)) { $ok = $false } }; $pkg = Get-Content web/package.json -Raw -Encoding UTF8 | ConvertFrom-Json; foreach ($s in @('dev', 'build', 'test', 'typecheck')) { if (-not $pkg.scripts.$s) { $ok = $false } }; if ($pkg.engines.node -ne '>=22.22.2') { $ok = $false }; if ($ok) { 'CONTENT OK' } else { 'CONTENT FAIL' }`
Where: Windows, repo root, PowerShell
Expected: CONTENT OK

- [ ] **Step 6: Run the gate**

Run: `$want = @('# Afterhours','## Demo','## Try it in your browser','## What it does','## Quickstart','## Built at Stellar Hacks: Full Orbit','## Contract addresses','## How it works','## Security notes','## Build & test','## Deploy','## Who it is for','## How to run','## Roadmap','## License'); $stamp = '<!-- readme-schema: R2-contract-protocol v1 + event-overlay -->'; $lines = Get-Content README.md -Encoding UTF8; $inFence = $false; $got = foreach ($l in $lines) { if ($l -match '^\x60{3}') { $inFence = -not $inFence } elseif (-not $inFence -and $l -cmatch '^#{1,2} ') { $l } }; $ok = ($got.Count -eq $want.Count); if ($ok) { for ($i = 0; $i -lt $want.Count; $i++) { if ($got[$i] -cne $want[$i]) { $ok = $false } } }; if ($ok -and ($lines[0] -ceq $stamp)) { 'PASS' } else { 'FAIL' }`
Where: Windows, repo root, PowerShell
Expected: PASS

- [ ] **Step 7: Commit (orchestrator-performed; no agent runs this)**

The orchestrator re-runs the gate, scope-checks the worktree against `Files:`, and commits exactly those paths with this message.
Message: `docs: README shows how to run the web app, the repository layout and the web scripts`

### Task 12: README: LP risks for the NAV pause, redemption size and the redeem() allowance

**Files:**
- Modify: `README.md`

**Depends on:** Task 11
**Effort:** low
**Model tier:** standard
**Provides:** `README.md: LP risks 6 to 8 (deposits and withdrawals pause on a bad NAV while the desk holds inventory, no minimum redemption size, the open redeem() allowance); Mocks becomes risk 9`
**Requires:** `README.md: the web app in How to run (npm --prefix web install, npm --prefix web run dev, /, /app/, /app/#run), ### Repository layout in How it works, the web scripts in Build & test, npm run evidence:browser:verify in Deploy`

User-directed content amendment (2026-12-22): the README limitations the guide logged at the contracts checkpoint (runsheet item 0m) and the `redeem()` allowance warning in `contracts/desk/src/redeem.rs`. Facts, from the contracts: `deposit` and `withdraw` read the guarded NAV only while `inventory > 0` (`nav::lp_nav`); `redeem_inventory` refuses only `shares <= 0` or more than the inventory, and books `ceil(shares × NAV)`; `redeem` has no `from.require_auth()`, so an open allowance lets any caller trigger the sale, paid to `from`. Mocks moves from risk 6 to risk 9.

Upstream interfaces this task uses (provided by the tasks it depends on):

```text
README.md: the web app in How to run (npm --prefix web install, npm --prefix web run dev, /, /app/, /app/#run), ### Repository layout in How it works, the web scripts in Build & test, npm run evidence:browser:verify in Deploy
```

- [ ] **Step 1: Modify `README.md`**

Replace this text (it occurs exactly once in the file):

```markdown
5. **Permissionless refill:** anyone can call `redeem_inventory`, which locks the current NAV; the worst case is LPs forgoing accrual between NAV strikes.
6. **Mocks:** every party and asset in this repo is a testnet mock.
```

with:

```markdown
5. **Permissionless refill:** anyone can call `redeem_inventory`, which locks the current NAV; the worst case is LPs forgoing accrual between NAV strikes.
6. **Deposits and withdrawals pause on a bad NAV:** while the desk holds inventory, a deposit or a withdrawal values that inventory at the guarded NAV. When the feed's price is missing, stale or moved past its bound, LPs can neither deposit nor withdraw until the publisher strikes a fresh NAV or, after a move, the operator calls `accept_nav()`. With no inventory, LPs move cash whatever the feed says.
7. **No minimum redemption size:** `redeem_inventory` accepts any positive share count, so anyone can split the inventory into many small receivables. Each is booked at NAV rounded up and settled at its stored amount: a nuisance for the issuer's transfer agent, not a loss for LPs.
8. **Open `redeem()` allowance:** while a holder's fund-SAC allowance to the desk is open, anyone can call `redeem` for that holder, choosing the share count (up to the allowance) and `min_out`; the holder is paid NAV minus the fee, at a moment the holder did not pick. Approve exactly the amount and redeem in the same transaction, as the liquidator test does.
9. **Mocks:** every party and asset in this repo is a testnet mock.
```

- [ ] **Step 2: Check the list**

It checks risks 6 to 9 are in place and the old risk 6 is gone.

Run: `$t = Get-Content README.md -Raw -Encoding UTF8; $ok = $true; foreach ($s in @('5. **Permissionless refill:**', '6. **Deposits and withdrawals pause on a bad NAV:**', '7. **No minimum redemption size:**', 'allowance:** while', '9. **Mocks:**', 'accept_nav()', 'Approve exactly the amount and redeem in the same transaction')) { if (-not $t.Contains($s)) { $ok = $false } }; if ($t.Contains('6. **Mocks:**')) { $ok = $false }; if ($ok) { 'CONTENT OK' } else { 'CONTENT FAIL' }`
Where: Windows, repo root, PowerShell
Expected: CONTENT OK

- [ ] **Step 3: Run the gate**

Run: `$want = @('# Afterhours','## Demo','## Try it in your browser','## What it does','## Quickstart','## Built at Stellar Hacks: Full Orbit','## Contract addresses','## How it works','## Security notes','## Build & test','## Deploy','## Who it is for','## How to run','## Roadmap','## License'); $stamp = '<!-- readme-schema: R2-contract-protocol v1 + event-overlay -->'; $lines = Get-Content README.md -Encoding UTF8; $inFence = $false; $got = foreach ($l in $lines) { if ($l -match '^\x60{3}') { $inFence = -not $inFence } elseif (-not $inFence -and $l -cmatch '^#{1,2} ') { $l } }; $ok = ($got.Count -eq $want.Count); if ($ok) { for ($i = 0; $i -lt $want.Count; $i++) { if ($got[$i] -cne $want[$i]) { $ok = $false } } }; if ($ok -and ($lines[0] -ceq $stamp)) { 'PASS' } else { 'FAIL' }`
Where: Windows, repo root, PowerShell
Expected: PASS

- [ ] **Step 4: Commit (orchestrator-performed; no agent runs this)**

The orchestrator re-runs the gate, scope-checks the worktree against `Files:`, and commits exactly those paths with this message.
Message: `docs: README LP risks add the NAV pause, no minimum redemption size and the redeem() allowance`

### Task 13: Submission draft: the landing page, the exit window and the in-browser run

**Files:**
- Modify: `docs/gates/submission-draft.md`

**Depends on:** Task 12, frontend-run:13, frontend-ui:22
**Effort:** low
**Model tier:** standard
**Requires:** `README.md: LP risks 6 to 8 (deposits and withdrawals pause on a bad NAV while the desk holds inventory, no minimum redemption size, the open redeem() allowance); Mocks becomes risk 9`, `docs/evidence/browser-run-testnet.json (the first in-browser run of the story on testnet, afterhours.browser-run/v1)`

User-directed content amendment (2026-12-22): `docs/gates/submission-draft.md` had the README's gap. The live-link line, the tech stack, the optional scope that shipped and the long description now name the landing page, the exit window and the in-browser run; the honest scope says the run is a scripted story on a fresh mock fund and desk and lists the LP risks Task 12 added. Every `TBD-post-build:` token stays, in the same order, for the closing pass (gate G8); the gate checks all six. The browser run's figures come from `docs/evidence/browser-run-testnet.json` through the fill step.

Upstream interfaces this task uses (provided by the tasks it depends on):

```text
README.md: LP risks 6 to 8 (deposits and withdrawals pause on a bad NAV while the desk holds inventory, no minimum redemption size, the open redeem() allowance); Mocks becomes risk 9
docs/evidence/browser-run-testnet.json (the first in-browser run of the story on testnet, afterhours.browser-run/v1)
```

- [ ] **Step 1: Modify `docs/gates/submission-draft.md`**

The live-link line keeps its token.

Replace this text (it occurs exactly once in the file):

```markdown
TBD-post-build:live-link (deployed read-only exit window, published at the closing pass)
```

with:

```markdown
TBD-post-build:live-link (the deployed web app: the landing page at /, the exit window at /app/ and its Run the story panel at /app/#run, published at the closing pass)
```

- [ ] **Step 2: Modify `docs/gates/submission-draft.md`**

The tech stack.

Replace this text (it occurs exactly once in the file):

```markdown
`@stellar/stellar-sdk` 17.4.0 and Soroban RPC for the one-command testnet demo; proptest property tests and vitest unit tests; a read-only
web exit window in Vite and React.
```

with:

```markdown
`@stellar/stellar-sdk` 17.4.0 and Soroban RPC for the one-command testnet demo; proptest property tests and vitest unit tests; a web app in
Vite and React: a landing page, a read-only exit window on the reference desk, and a Run the story panel that runs the demo's story on
testnet in the visitor's browser, on the same `@stellar/stellar-sdk` 17.4.0, with throwaway keys that Friendbot funds.
```

- [ ] **Step 3: Modify `docs/gates/submission-draft.md`**

The optional scope that shipped keeps its token; the closing pass lists only what landed.

Replace this text (it occurs exactly once in the file):

```markdown
TBD-post-build:shipped-optionals (list only what landed: #4 `reconcile()`, #5 `redeem()`, #6 the Circle USDC run, the web exit window)
```

with:

```markdown
TBD-post-build:shipped-optionals (list only what landed: #4 `reconcile()`, #5 `redeem()`, #6 the Circle USDC run, the web exit window, the landing page, the Run the story panel's in-browser run on testnet with its record in `docs/evidence/browser-run-testnet.json`)
```

- [ ] **Step 4: Modify `docs/gates/submission-draft.md`**

The long description gains the browser after the demo. The `{browser.*}` tokens are filled by Step 6.

Replace this text (it occurs exactly once in the file):

```markdown
The same 10,000 shares that the issuer's window answers "next business day" exit in one ledger.
```

with:

```markdown
The same 10,000 shares that the issuer's window answers "next business day" exit in one ledger.

**Try it in the browser.** The web app has a landing page at `/` and an exit window at `/app/` with read-only views of the reference desk
on testnet. Its Run the story panel (`/app/#run`) plays the same story, with the same checks, on a fresh mock fund and desk when the
visitor presses Run: real testnet transactions, signed in the visitor's browser by throwaway keys that Friendbot funds. The keys are held in
memory only, nothing is stored and no wallet is connected. A recorded browser run ({browser.transactions} transactions, {browser.recordedAt})
is committed in `docs/evidence/browser-run-testnet.json` and is re-checked offline by `npm run evidence:browser:verify`.
```

- [ ] **Step 5: Modify `docs/gates/submission-draft.md`**

The honest scope.

Replace this text (it occurs exactly once in the file):

```markdown
**Honest scope.** Testnet only. Every fund, issuer, transfer agent, NAV publisher and dollar is a labelled mock (`MOCKFUND`, `TESTUSD`).
The contracts are immutable and not audited. The README lists the LP risks: issuer settlement, NAV-publisher trust, clawback exposure,
immutability, permissionless refill, and mocks. The testnet probe that checked the SAC behaviour the design relies on is committed in
`docs/probe/`. The recorded reference run is committed in `docs/evidence/` and is re-checked offline by `npm run evidence:verify`.
```

with:

```markdown
**Honest scope.** Testnet only. Every fund, issuer, transfer agent, NAV publisher and dollar is a labelled mock (`MOCKFUND`, `TESTUSD`).
The contracts are immutable and not audited. The in-browser run is a scripted story on a fresh mock fund and desk: the same nine chapters
every time, on testnet, with no choice of amounts or parties. The README lists the LP risks: issuer settlement, NAV-publisher trust,
clawback exposure, immutability, permissionless refill, deposits and withdrawals pausing on a bad NAV while the desk holds inventory,
no minimum redemption size, the open redeem() allowance, and mocks. The testnet probe that checked the SAC behaviour the design relies on
is committed in `docs/probe/`. The recorded reference run is committed in `docs/evidence/` and is re-checked offline by
`npm run evidence:verify`.
```

- [ ] **Step 6: Fill the tokens from the browser run record**

The same fill as Task 10, on the draft: `{browser.recordedAt}` and `{browser.transactions}`. If it prints `UNFILLED: <token>`, stop and report BLOCKED with the token.

Run: `$raw = Get-Content docs/evidence/browser-run-testnet.json -Raw -Encoding UTF8; $rec = $raw | ConvertFrom-Json; if ($raw -notmatch '"recordedAt":\s*"([^"]+)"') { throw 'docs/evidence/browser-run-testnet.json has no recordedAt' }; $at = $Matches[1]; $n = @($rec.run.beats | ForEach-Object { $_.txHash } | Sort-Object -Unique).Count; $t = (Get-Content docs/gates/submission-draft.md -Raw -Encoding UTF8).Replace('{browser.recordedAt}', $at).Replace('{browser.transactions}', [string]$n); [IO.File]::WriteAllText((Join-Path (Get-Location) 'docs/gates/submission-draft.md'), $t, (New-Object Text.UTF8Encoding $false)); if ($t -match '\{browser\.[^}]*\}') { 'UNFILLED: ' + $Matches[0] } else { 'FILLED' }`
Where: Windows, repo root, PowerShell
Expected: FILLED

- [ ] **Step 7: Run the gate**

Run: `$t = Get-Content docs/gates/submission-draft.md -Raw -Encoding UTF8; $want = 'public-repo-url,live-link,reference-run-contract-ids,reference-run-tx-hashes,shipped-optionals,circle-reference-ids'; $ok = (@([regex]::Matches($t, 'TBD-post-build:([a-z-]+)') | ForEach-Object { $_.Groups[1].Value }) -join ',') -ceq $want; $v = npm run -s evidence:browser:verify | Out-String; if ($v -match 'EVIDENCE OK \(browser\): (\d+) transactions') { if (-not $t.Contains('(' + $Matches[1] + ' transactions, ')) { $ok = $false } } else { $ok = $false }; if ($t -match 'TBD-post-build:live-link \(([^)]*)\)') { if ($Matches[1].Contains('read-only')) { $ok = $false } } else { $ok = $false }; foreach ($s in @('landing page', '/app/#run', 'Run the story', 'throwaway keys', 'no wallet is connected', 'docs/evidence/browser-run-testnet.json', 'npm run evidence:browser:verify', 'scripted story on a fresh mock fund and desk', 'no minimum redemption size', 'the open redeem() allowance')) { if (-not $t.Contains($s)) { $ok = $false } }; if ($t -match '\{browser\.') { $ok = $false }; if ($ok) { 'PASS' } else { 'FAIL' }`
Where: Windows, repo root, PowerShell
Expected: PASS

- [ ] **Step 8: Commit (orchestrator-performed; no agent runs this)**

The orchestrator re-runs the gate, scope-checks the worktree against `Files:`, and commits exactly those paths with this message.
Message: `docs: submission draft names the landing page, the exit window and the in-browser run`

### Task 14: README: install the web app with npm --prefix web ci

**Files:**
- Modify: `README.md`

**Depends on:** Task 13
**Effort:** low
**Model tier:** standard
**Requires:** `README.md: the web app in How to run (npm --prefix web install, npm --prefix web run dev, /, /app/, /app/#run), ### Repository layout in How it works, the web scripts in Build & test, npm run evidence:browser:verify in Deploy`

Fresh-clone fix (2026-12-22, guide-verified): the README tells a reader to run `npm --prefix web install` twice, in `## Build & test` and in `### The web app`. Run from the repo root with npm 10, that command adds `"afterhours": "file:.."` to `web/package.json` and `web/package-lock.json`, so a judge's clone turns dirty. `npm --prefix web ci` installs exactly what `web/package-lock.json` pins, leaves the tree clean and builds. Both lines become `npm --prefix web ci`; nothing else in the README changes.

Upstream interfaces this task uses (provided by the tasks it depends on):

```text
README.md: the web app in How to run (npm --prefix web install, npm --prefix web run dev, /, /app/, /app/#run), ### Repository layout in How it works, the web scripts in Build & test, npm run evidence:browser:verify in Deploy
```

- [ ] **Step 1: Modify `README.md`**

The web scripts in `## Build & test`.

Replace this text (it occurs exactly once in the file):

```markdown
npm --prefix web install
npm --prefix web test            # offline unit tests; no test touches the network
```

with:

```markdown
npm --prefix web ci
npm --prefix web test            # offline unit tests; no test touches the network
```

- [ ] **Step 2: Modify `README.md`**

The web app in `## How to run`.

Replace this text (it occurs exactly once in the file):

```markdown
npm --prefix web install
npm --prefix web run dev
```

with:

```markdown
npm --prefix web ci
npm --prefix web run dev
```

- [ ] **Step 3: Check the install lines**

It checks both lines now read `npm --prefix web ci`, each before the command it led, and that no `npm --prefix web install` is left in the README or the submission draft.

Run: `$lines = Get-Content README.md -Encoding UTF8; $ok = $true; $ci = @(for ($i = 0; $i -lt $lines.Count; $i++) { if ($lines[$i] -ceq 'npm --prefix web ci') { $i } }); if ($ci.Count -ne 2) { $ok = $false } else { if (-not $lines[$ci[0] + 1].StartsWith('npm --prefix web test ')) { $ok = $false }; if ($lines[$ci[1] + 1] -cne 'npm --prefix web run dev') { $ok = $false } }; foreach ($p in @('README.md', 'docs/gates/submission-draft.md')) { if ((Get-Content $p -Raw -Encoding UTF8).Contains('npm --prefix web install')) { $ok = $false } }; if ($ok) { 'CONTENT OK' } else { 'CONTENT FAIL' }`
Where: Windows, repo root, PowerShell
Expected: CONTENT OK

- [ ] **Step 4: Run the gate**

It fails if `npm --prefix web install` appears anywhere in `README.md` or `docs/gates/submission-draft.md`, if the README does not hold exactly two `npm --prefix web ci` lines, or if the 15-heading README gate fails.

Run: `$want = @('# Afterhours','## Demo','## Try it in your browser','## What it does','## Quickstart','## Built at Stellar Hacks: Full Orbit','## Contract addresses','## How it works','## Security notes','## Build & test','## Deploy','## Who it is for','## How to run','## Roadmap','## License'); $stamp = '<!-- readme-schema: R2-contract-protocol v1 + event-overlay -->'; $lines = Get-Content README.md -Encoding UTF8; $inFence = $false; $got = foreach ($l in $lines) { if ($l -match '^\x60{3}') { $inFence = -not $inFence } elseif (-not $inFence -and $l -cmatch '^#{1,2} ') { $l } }; $ok = ($got.Count -eq $want.Count); if ($ok) { for ($i = 0; $i -lt $want.Count; $i++) { if ($got[$i] -cne $want[$i]) { $ok = $false } } }; if ($lines[0] -cne $stamp) { $ok = $false }; foreach ($p in @('README.md', 'docs/gates/submission-draft.md')) { if ((Get-Content $p -Raw -Encoding UTF8).Contains('npm --prefix web install')) { $ok = $false } }; if (@($lines | Where-Object { $_ -ceq 'npm --prefix web ci' }).Count -ne 2) { $ok = $false }; if ($ok) { 'PASS' } else { 'FAIL' }`
Where: Windows, repo root, PowerShell
Expected: PASS

- [ ] **Step 5: Commit (orchestrator-performed; no agent runs this)**

The orchestrator re-runs the gate, scope-checks the worktree against `Files:`, and commits exactly those paths with this message.
Message: `docs: README installs the web app with npm --prefix web ci`
