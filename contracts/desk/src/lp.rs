use crate::errors::DeskError;
use crate::events::{Deposit, Withdraw};
use crate::math;
use crate::nav;
use crate::storage;
use crate::{Desk, DeskArgs, DeskClient};
use soroban_sdk::{contractimpl, token::TokenClient, Address, Env};

#[contractimpl]
impl Desk {
    /// Deposits `amount` dollars and mints non-transferable LP shares, rounding down.
    pub fn deposit(env: Env, lp: Address, amount: i128, min_shares: i128) -> Result<i128, DeskError> {
        lp.require_auth();
        if amount <= 0 {
            return Err(DeskError::InvalidAmount);
        }
        let cfg = storage::config(&env);
        let mut state = storage::state(&env);
        let nav = nav::lp_nav(&env, &cfg, &state)?;
        let assets_up = nav::lp_assets(&cfg, &state, nav, true)?;
        let shares = math::shares_for_deposit(amount, state.lp_supply, assets_up)
            .ok_or(DeskError::MathOverflow)?;
        if shares == 0 {
            return Err(DeskError::ZeroOutput);
        }
        if shares < min_shares {
            return Err(DeskError::SlippageExceeded);
        }
        state.cash = state.cash.checked_add(amount).ok_or(DeskError::MathOverflow)?;
        state.lp_supply = state.lp_supply.checked_add(shares).ok_or(DeskError::MathOverflow)?;
        let balance = storage::lp_balance(&env, &lp)
            .checked_add(shares)
            .ok_or(DeskError::MathOverflow)?;
        storage::set_lp_balance(&env, &lp, balance);
        storage::set_state(&env, &state);
        TokenClient::new(&env, &cfg.dollar).transfer(&lp, &env.current_contract_address(), &amount);
        Deposit { lp, amount, shares }.publish(&env);
        Ok(shares)
    }

    /// Burns `shares` LP shares and pays their value in dollars, rounding down.
    pub fn withdraw(env: Env, lp: Address, shares: i128, min_out: i128) -> Result<i128, DeskError> {
        lp.require_auth();
        if shares <= 0 {
            return Err(DeskError::InvalidAmount);
        }
        let balance = storage::lp_balance(&env, &lp);
        if balance < shares {
            return Err(DeskError::InsufficientShares);
        }
        let cfg = storage::config(&env);
        let mut state = storage::state(&env);
        let nav = nav::lp_nav(&env, &cfg, &state)?;
        let assets_down = nav::lp_assets(&cfg, &state, nav, false)?;
        let out = math::assets_for_shares(shares, assets_down, state.lp_supply)
            .ok_or(DeskError::MathOverflow)?;
        if out == 0 {
            return Err(DeskError::ZeroOutput);
        }
        if out < min_out {
            return Err(DeskError::SlippageExceeded);
        }
        if out > state.cash {
            return Err(DeskError::InsufficientCash);
        }
        state.cash -= out;
        state.lp_supply -= shares;
        storage::set_lp_balance(&env, &lp, balance - shares);
        storage::set_state(&env, &state);
        TokenClient::new(&env, &cfg.dollar).transfer(&env.current_contract_address(), &lp, &out);
        Withdraw { lp, shares, amount: out }.publish(&env);
        Ok(out)
    }
}
