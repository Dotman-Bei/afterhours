use crate::errors::DeskError;
use crate::events::{RedemptionOverdue, RedemptionRequested, RedemptionSettled};
use crate::holders;
use crate::math;
use crate::nav;
use crate::storage;
use crate::types::Redemption;
use crate::{Desk, DeskArgs, DeskClient};
use soroban_sdk::{contractimpl, token::TokenClient, Env};

#[contractimpl]
impl Desk {
    /// Permissionless refill: sends `shares` of inventory to the redemption agent (a transfer to
    /// the issuer burns them) and books a receivable at the guarded NAV, rounding up.
    pub fn redeem_inventory(env: Env, shares: i128) -> Result<u64, DeskError> {
        if shares <= 0 {
            return Err(DeskError::InvalidAmount);
        }
        let cfg = storage::config(&env);
        let mut state = storage::state(&env);
        if shares > state.inventory {
            return Err(DeskError::InsufficientInventory);
        }
        if !holders::is_authorized(&env, &cfg.fund, &env.current_contract_address()) {
            return Err(DeskError::DeskNotAuthorized);
        }
        let nav = nav::guarded_nav(&env, &cfg)?;
        let amount_due = math::amount_due(shares, nav, cfg.nav_decimals).ok_or(DeskError::MathOverflow)?;
        let now = env.ledger().timestamp();
        let due_by = now.checked_add(cfg.params.max_settle_delay).ok_or(DeskError::MathOverflow)?;
        let id = state.next_redemption_id;
        state.next_redemption_id = id.checked_add(1).ok_or(DeskError::MathOverflow)?;
        state.inventory -= shares;
        state.receivables = state.receivables.checked_add(amount_due).ok_or(DeskError::MathOverflow)?;
        storage::set_redemption(
            &env,
            id,
            &Redemption { shares, nav, amount_due, requested_at: now, due_by, overdue: false },
        );
        storage::set_state(&env, &state);
        TokenClient::new(&env, &cfg.fund).transfer(
            &env.current_contract_address(),
            &cfg.redemption_agent,
            &shares,
        );
        RedemptionRequested { id, shares, nav, amount_due, due_by }.publish(&env);
        Ok(id)
    }

    /// The redemption agent pays exactly the stored `amount_due`. Never reads the NAV: the NAV
    /// stored at request time governs.
    pub fn settle(env: Env, id: u64) -> Result<i128, DeskError> {
        let cfg = storage::config(&env);
        cfg.redemption_agent.require_auth();
        let record = storage::redemption(&env, id).ok_or(DeskError::UnknownRedemption)?;
        let mut state = storage::state(&env);
        state.cash = state.cash.checked_add(record.amount_due).ok_or(DeskError::MathOverflow)?;
        if record.overdue {
            state.overdue -= record.amount_due;
        } else {
            state.receivables -= record.amount_due;
        }
        storage::remove_redemption(&env, id);
        storage::set_state(&env, &state);
        TokenClient::new(&env, &cfg.dollar).transfer(
            &cfg.redemption_agent,
            &env.current_contract_address(),
            &record.amount_due,
        );
        RedemptionSettled { id, amount: record.amount_due }.publish(&env);
        Ok(record.amount_due)
    }

    /// Permissionless after `due_by`: moves an unpaid receivable out of LP value into `overdue`.
    pub fn mark_overdue(env: Env, id: u64) -> Result<i128, DeskError> {
        let mut record = storage::redemption(&env, id).ok_or(DeskError::UnknownRedemption)?;
        if record.overdue {
            return Err(DeskError::AlreadyOverdue);
        }
        if env.ledger().timestamp() <= record.due_by {
            return Err(DeskError::NotYetDue);
        }
        let mut state = storage::state(&env);
        state.receivables -= record.amount_due;
        state.overdue = state.overdue.checked_add(record.amount_due).ok_or(DeskError::MathOverflow)?;
        record.overdue = true;
        storage::set_redemption(&env, id, &record);
        storage::set_state(&env, &state);
        RedemptionOverdue { id, amount_due: record.amount_due }.publish(&env);
        Ok(record.amount_due)
    }
}
