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
