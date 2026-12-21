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
