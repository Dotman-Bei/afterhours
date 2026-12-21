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
