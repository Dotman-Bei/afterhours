use crate::errors::DeskError;
use crate::events::Reconciled;
use crate::storage;
use crate::{Desk, DeskArgs, DeskClient};
use soroban_sdk::{contractimpl, token::TokenClient, Env};

#[contractimpl]
impl Desk {
    /// Permissionless. When the desk holds fewer fund shares than its books say (the issuer clawed
    /// some back), writes `inventory` down to the real balance, emits `Reconciled` and returns the
    /// shortfall; otherwise returns 0. LP value then drops by the shortfall at NAV.
    pub fn reconcile(env: Env) -> Result<i128, DeskError> {
        let cfg = storage::config(&env);
        let held = TokenClient::new(&env, &cfg.fund).balance(&env.current_contract_address());
        let mut state = storage::state(&env);
        if held >= state.inventory {
            return Ok(0);
        }
        let shortfall = state.inventory - held;
        state.inventory = held;
        storage::set_state(&env, &state);
        Reconciled { shortfall, inventory: held }.publish(&env);
        Ok(shortfall)
    }
}
