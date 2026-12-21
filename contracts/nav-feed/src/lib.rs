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
