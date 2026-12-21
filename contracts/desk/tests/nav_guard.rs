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

