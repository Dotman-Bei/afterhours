use crate::types::{DataKey, DeskConfig, DeskState, Redemption};
use afterhours_sep40::PriceData;
use soroban_sdk::{Address, Env};

/// About 29 days at 5 s ledgers: extend when an entry's TTL falls below this.
pub(crate) const TTL_THRESHOLD: u32 = 501_120;
/// About 30 days at 5 s ledgers.
pub(crate) const TTL_EXTEND_TO: u32 = 518_400;

pub(crate) fn bump_instance(env: &Env) {
    env.storage().instance().extend_ttl(TTL_THRESHOLD, TTL_EXTEND_TO);
}

pub(crate) fn config(env: &Env) -> DeskConfig {
    env.storage().instance().get(&DataKey::Config).unwrap()
}

pub(crate) fn set_config(env: &Env, config: &DeskConfig) {
    env.storage().instance().set(&DataKey::Config, config);
    bump_instance(env);
}

pub(crate) fn state(env: &Env) -> DeskState {
    env.storage().instance().get(&DataKey::State).unwrap()
}

pub(crate) fn set_state(env: &Env, state: &DeskState) {
    env.storage().instance().set(&DataKey::State, state);
    bump_instance(env);
}

pub(crate) fn nav_anchor(env: &Env) -> Option<PriceData> {
    env.storage().instance().get(&DataKey::NavAnchor)
}

pub(crate) fn set_nav_anchor(env: &Env, anchor: &PriceData) {
    env.storage().instance().set(&DataKey::NavAnchor, anchor);
    bump_instance(env);
}

pub(crate) fn lp_balance(env: &Env, lp: &Address) -> i128 {
    env.storage().persistent().get(&DataKey::Lp(lp.clone())).unwrap_or(0)
}

pub(crate) fn set_lp_balance(env: &Env, lp: &Address, shares: i128) {
    let key = DataKey::Lp(lp.clone());
    if shares == 0 {
        env.storage().persistent().remove(&key);
    } else {
        env.storage().persistent().set(&key, &shares);
        env.storage().persistent().extend_ttl(&key, TTL_THRESHOLD, TTL_EXTEND_TO);
    }
}

pub(crate) fn redemption(env: &Env, id: u64) -> Option<Redemption> {
    env.storage().persistent().get(&DataKey::Redemption(id))
}

pub(crate) fn set_redemption(env: &Env, id: u64, record: &Redemption) {
    let key = DataKey::Redemption(id);
    env.storage().persistent().set(&key, record);
    env.storage().persistent().extend_ttl(&key, TTL_THRESHOLD, TTL_EXTEND_TO);
}

pub(crate) fn remove_redemption(env: &Env, id: u64) {
    env.storage().persistent().remove(&DataKey::Redemption(id));
}
