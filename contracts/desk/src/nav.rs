use crate::errors::DeskError;
use crate::events::NavAccepted;
use crate::math;
use crate::storage;
use crate::types::{DeskConfig, DeskState};
use crate::{Desk, DeskArgs, DeskClient};
use afterhours_sep40::{Asset, PriceData, PriceFeedClient};
use soroban_sdk::{contractimpl, Env};

/// Reads the fund's NAV and applies the guards in order: unavailable, invalid, stale, and (when
/// an anchor is given) moved too far from it.
pub(crate) fn read_nav(
    env: &Env,
    cfg: &DeskConfig,
    anchor: Option<&PriceData>,
) -> Result<PriceData, DeskError> {
    let read = PriceFeedClient::new(env, &cfg.nav_feed)
        .lastprice(&Asset::Stellar(cfg.fund.clone()))
        .ok_or(DeskError::NavUnavailable)?;
    if read.price <= 0 {
        return Err(DeskError::NavInvalid);
    }
    let age = env.ledger().timestamp().saturating_sub(read.timestamp);
    if age > cfg.params.max_nav_age {
        return Err(DeskError::NavStale);
    }
    if let Some(anchor) = anchor {
        let moved = math::moved_too_far(read.price, anchor.price, cfg.params.max_nav_change_bps)
            .ok_or(DeskError::MathOverflow)?;
        if moved {
            return Err(DeskError::NavMoved);
        }
    }
    Ok(read)
}

/// The guarded NAV for state-changing calls: all four guards against the stored anchor; the read
/// becomes the new anchor when there is none or the read is newer.
pub(crate) fn guarded_nav(env: &Env, cfg: &DeskConfig) -> Result<i128, DeskError> {
    let anchor = storage::nav_anchor(env);
    let read = read_nav(env, cfg, anchor.as_ref())?;
    let newer = match &anchor {
        None => true,
        Some(current) => read.timestamp > current.timestamp,
    };
    if newer {
        storage::set_nav_anchor(env, &read);
    }
    Ok(read.price)
}

/// The guarded NAV for read-only views: the same four guards, nothing stored.
pub(crate) fn view_nav(env: &Env, cfg: &DeskConfig) -> Result<i128, DeskError> {
    let anchor = storage::nav_anchor(env);
    Ok(read_nav(env, cfg, anchor.as_ref())?.price)
}

/// The NAV a deposit or withdrawal needs: none while the desk holds no inventory, so LPs can
/// still move cash when the feed is stale.
pub(crate) fn lp_nav(env: &Env, cfg: &DeskConfig, state: &DeskState) -> Result<Option<i128>, DeskError> {
    if state.inventory == 0 {
        Ok(None)
    } else {
        guarded_nav(env, cfg).map(Some)
    }
}

/// LP-facing total assets: `cash + receivables + inventory at nav`. Inventory is valued rounding up
/// when `round_up` (pricing a deposit) and down otherwise (withdrawals and views). `overdue` is
/// excluded.
pub(crate) fn lp_assets(
    cfg: &DeskConfig,
    state: &DeskState,
    nav: Option<i128>,
    round_up: bool,
) -> Result<i128, DeskError> {
    let inventory_value = if state.inventory == 0 {
        0
    } else {
        let price = nav.ok_or(DeskError::NavUnavailable)?;
        let value = if round_up {
            math::value_ceil(state.inventory, price, cfg.nav_decimals)
        } else {
            math::value_floor(state.inventory, price, cfg.nav_decimals)
        };
        value.ok_or(DeskError::MathOverflow)?
    };
    state
        .cash
        .checked_add(state.receivables)
        .and_then(|sum| sum.checked_add(inventory_value))
        .ok_or(DeskError::MathOverflow)
}

#[contractimpl]
impl Desk {
    /// Operator only: re-anchor the NAV guard after verifying a large legitimate NAV move. The
    /// unavailable, invalid and stale guards still apply; the move guard does not.
    pub fn accept_nav(env: Env) -> Result<PriceData, DeskError> {
        let cfg = storage::config(&env);
        cfg.admin.require_auth();
        let read = read_nav(&env, &cfg, None)?;
        storage::set_nav_anchor(&env, &read);
        NavAccepted { price: read.price, timestamp: read.timestamp }.publish(&env);
        Ok(read)
    }

    /// The NAV the move guard compares against, if any.
    pub fn nav_anchor(env: Env) -> Option<PriceData> {
        storage::nav_anchor(&env)
    }

    /// What `exit(shares)` would pay right now, using the checked NAV without storing an anchor.
    pub fn quote_exit(env: Env, shares: i128) -> Result<i128, DeskError> {
        if shares <= 0 {
            return Err(DeskError::InvalidAmount);
        }
        let cfg = storage::config(&env);
        let nav = view_nav(&env, &cfg)?;
        math::exit_payout(shares, nav, cfg.nav_decimals, cfg.params.fee_bps)
            .ok_or(DeskError::MathOverflow)
    }

    /// LP-facing total assets, inventory valued at the checked NAV rounding down.
    pub fn total_assets(env: Env) -> Result<i128, DeskError> {
        let cfg = storage::config(&env);
        let state = storage::state(&env);
        let nav = if state.inventory == 0 { None } else { Some(view_nav(&env, &cfg)?) };
        lp_assets(&cfg, &state, nav, false)
    }
}
