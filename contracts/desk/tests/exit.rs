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
