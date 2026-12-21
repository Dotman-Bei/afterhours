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
