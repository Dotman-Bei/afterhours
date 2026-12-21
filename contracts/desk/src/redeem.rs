use crate::errors::DeskError;
use crate::events::Exit;
use crate::sell::book_sale;
use crate::storage;
use crate::{Desk, DeskArgs, DeskClient};
use soroban_sdk::{contractimpl, token::TokenClient, Address, Env};

#[contractimpl]
impl Desk {
    /// Ballast-compatible `Redeemer`: the same sale as `exit`, with the same checks and the same
    /// `Exit` event, but authorized by the fund-SAC allowance `from` gave the desk instead of by
    /// `from`'s signature. Pulls `shares` with `transfer_from` and pays `from` at least `min_out`.
    /// Approve exactly the amount and redeem in the same transaction: while an allowance to the desk
    /// is open, anyone can trigger this sale for `from` (paid to `from`, at NAV minus the fee).
    pub fn redeem(env: Env, from: Address, shares: i128, min_out: i128) -> Result<i128, DeskError> {
        let cfg = storage::config(&env);
        let (nav, payout) = book_sale(&env, &cfg, &from, shares, min_out)?;
        let desk = env.current_contract_address();
        TokenClient::new(&env, &cfg.fund).transfer_from(&desk, &from, &desk, &shares);
        TokenClient::new(&env, &cfg.dollar).transfer(&desk, &from, &payout);
        Exit { seller: from, shares, nav, payout }.publish(&env);
        Ok(payout)
    }
}
