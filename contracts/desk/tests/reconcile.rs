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
