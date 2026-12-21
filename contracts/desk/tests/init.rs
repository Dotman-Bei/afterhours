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
