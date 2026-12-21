use crate::errors::DeskError;
use crate::events::Exit;
use crate::holders;
use crate::math;
use crate::nav;
use crate::storage;
use crate::types::DeskConfig;
use crate::{Desk, DeskArgs, DeskClient};
use soroban_sdk::{contractimpl, token::TokenClient, Address, Env};

/// Every check a sale makes, in the spec's order, then the book update. Moves no tokens.
/// Returns `(nav, payout)`.
pub(crate) fn book_sale(
    env: &Env,
    cfg: &DeskConfig,
    seller: &Address,
    shares: i128,
    min_out: i128,
) -> Result<(i128, i128), DeskError> {
    if shares <= 0 {
        return Err(DeskError::InvalidAmount);
    }
    if !holders::is_authorized(env, &cfg.fund, &env.current_contract_address()) {
        return Err(DeskError::DeskNotAuthorized);
    }
    if !holders::is_authorized(env, &cfg.fund, seller) {
        return Err(DeskError::SellerNotAuthorized);
    }
    let nav = nav::guarded_nav(env, cfg)?;
    let payout = math::exit_payout(shares, nav, cfg.nav_decimals, cfg.params.fee_bps)
        .ok_or(DeskError::MathOverflow)?;
    if payout == 0 {
        return Err(DeskError::ZeroOutput);
    }
    if payout < min_out {
        return Err(DeskError::SlippageExceeded);
    }
    let mut state = storage::state(env);
    if payout > state.cash {
        return Err(DeskError::InsufficientCash);
    }
    state.cash -= payout;
    state.inventory = state.inventory.checked_add(shares).ok_or(DeskError::MathOverflow)?;
    storage::set_state(env, &state);
    Ok((nav, payout))
}

#[contractimpl]
impl Desk {
    /// Sells `shares` fund shares to the desk for dollars at the guarded NAV minus the fee, in one
    /// transaction. The seller must be authorized by the issuer.
    pub fn exit(env: Env, seller: Address, shares: i128, min_out: i128) -> Result<i128, DeskError> {
        seller.require_auth();
        let cfg = storage::config(&env);
        let (nav, payout) = book_sale(&env, &cfg, &seller, shares, min_out)?;
        let desk = env.current_contract_address();
        TokenClient::new(&env, &cfg.fund).transfer(&seller, &desk, &shares);
        TokenClient::new(&env, &cfg.dollar).transfer(&desk, &seller, &payout);
        Exit { seller, shares, nav, payout }.publish(&env);
        Ok(payout)
    }
}
