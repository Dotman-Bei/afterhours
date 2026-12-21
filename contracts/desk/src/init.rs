use crate::errors::DeskError;
use crate::storage;
use crate::types::{DeskConfig, DeskParams, DeskState, Redemption};
use crate::{Desk, DeskArgs, DeskClient};
use afterhours_sep40::PriceFeedClient;
use soroban_sdk::{contractimpl, token::TokenClient, Address, Env};

const MAX_FEE_BPS: u32 = 1_000;
const MAX_BPS: u32 = 10_000;
const MAX_NAV_DECIMALS: u32 = 18;

#[contractimpl]
impl Desk {
    pub fn __constructor(
        env: Env,
        admin: Address,
        fund: Address,
        dollar: Address,
        nav_feed: Address,
        redemption_agent: Address,
        params: DeskParams,
    ) -> Result<(), DeskError> {
        if params.fee_bps > MAX_FEE_BPS
            || params.max_nav_change_bps == 0
            || params.max_nav_change_bps > MAX_BPS
            || params.max_nav_age == 0
            || params.max_settle_delay == 0
            || fund == dollar
        {
            return Err(DeskError::ConfigInvalid);
        }
        if TokenClient::new(&env, &fund).decimals() != TokenClient::new(&env, &dollar).decimals() {
            return Err(DeskError::ConfigInvalid);
        }
        let nav_decimals = PriceFeedClient::new(&env, &nav_feed).decimals();
        if nav_decimals > MAX_NAV_DECIMALS {
            return Err(DeskError::ConfigInvalid);
        }
        storage::set_config(
            &env,
            &DeskConfig { admin, fund, dollar, nav_feed, redemption_agent, params, nav_decimals },
        );
        storage::set_state(
            &env,
            &DeskState {
                cash: 0,
                inventory: 0,
                receivables: 0,
                overdue: 0,
                lp_supply: 0,
                next_redemption_id: 1,
            },
        );
        Ok(())
    }

    pub fn config(env: Env) -> DeskConfig {
        storage::config(&env)
    }

    pub fn params(env: Env) -> DeskParams {
        storage::config(&env).params
    }

    pub fn state(env: Env) -> DeskState {
        storage::state(&env)
    }

    pub fn lp_balance(env: Env, lp: Address) -> i128 {
        storage::lp_balance(&env, &lp)
    }

    pub fn redemption(env: Env, id: u64) -> Option<Redemption> {
        storage::redemption(&env, id)
    }
}
