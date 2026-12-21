use soroban_sdk::{contracttype, Address};

#[contracttype]
#[derive(Clone, Debug, Eq, PartialEq)]
pub struct DeskParams {
    pub fee_bps: u32,
    pub max_nav_age: u64,
    pub max_nav_change_bps: u32,
    pub max_settle_delay: u64,
}

#[contracttype]
#[derive(Clone, Debug, Eq, PartialEq)]
pub struct DeskConfig {
    pub admin: Address,
    pub fund: Address,
    pub dollar: Address,
    pub nav_feed: Address,
    pub redemption_agent: Address,
    pub params: DeskParams,
    pub nav_decimals: u32,
}

#[contracttype]
#[derive(Clone, Debug, Eq, PartialEq)]
pub struct DeskState {
    pub cash: i128,
    pub inventory: i128,
    pub receivables: i128,
    pub overdue: i128,
    pub lp_supply: i128,
    pub next_redemption_id: u64,
}

#[contracttype]
#[derive(Clone, Debug, Eq, PartialEq)]
pub struct Redemption {
    pub shares: i128,
    pub nav: i128,
    pub amount_due: i128,
    pub requested_at: u64,
    pub due_by: u64,
    pub overdue: bool,
}

#[contracttype]
#[derive(Clone)]
pub(crate) enum DataKey {
    Config,
    State,
    NavAnchor,
    Lp(Address),
    Redemption(u64),
}
