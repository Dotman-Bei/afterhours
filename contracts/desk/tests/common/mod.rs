//! Shared test world: real Stellar Asset Contracts with issuer flags, the real nav-feed and a desk.
#![allow(dead_code)]

use afterhours_desk::{Desk, DeskClient, DeskParams};
use afterhours_nav_feed::{NavFeed, NavFeedClient};
use soroban_sdk::{
    testutils::{Address as _, EnvTestConfig, IssuerFlags, Ledger},
    token::{StellarAssetClient, TokenClient},
    Address, Env,
};

/// One whole token, or NAV 1.0, at 7 decimals.
pub const UNIT: i128 = 10_000_000;
/// The ledger time every world starts at.
pub const START_TIME: u64 = 1_700_000_000;

/// The reference run's parameters: fee 10 bps, max NAV age 4 days, max move 100 bps, 7-day settle.
pub fn demo_params() -> DeskParams {
    DeskParams { fee_bps: 10, max_nav_age: 345_600, max_nav_change_bps: 100, max_settle_delay: 604_800 }
}

pub struct WorldOptions {
    pub params: DeskParams,
    /// The issuer calls `set_authorized(desk, true)` after deployment.
    pub authorize_desk: bool,
    /// The NAV the issuer publishes before the desk is deployed, if any.
    pub initial_nav: Option<i128>,
    /// Use the fund's issuer account as the redemption agent (a transfer to it burns), instead of
    /// an authorized contract-address agent that can also settle in dollars.
    pub agent_is_fund_issuer: bool,
}

impl Default for WorldOptions {
    fn default() -> Self {
        WorldOptions { params: demo_params(), authorize_desk: true, initial_nav: Some(UNIT), agent_is_fund_issuer: false }
    }
}

pub struct World {
    pub env: Env,
    /// Desk operator (`admin`): may only call `accept_nav`.
    pub operator: Address,
    /// Fund SAC admin and NAV publisher.
    pub issuer: Address,
    /// The fund asset's issuer account.
    pub fund_issuer_account: Address,
    /// The desk's redemption agent.
    pub agent: Address,
    pub fund: StellarAssetClient<'static>,
    pub fund_token: TokenClient<'static>,
    pub dollar: StellarAssetClient<'static>,
    pub dollar_token: TokenClient<'static>,
    pub feed: NavFeedClient<'static>,
    pub desk: DeskClient<'static>,
}

impl World {
    /// Demo params, NAV 1.0000000 published at `START_TIME`, desk authorized by the issuer.
    pub fn new() -> World {
        World::with(WorldOptions::default())
    }

    pub fn with(options: WorldOptions) -> World {
        // No snapshot files: property tests build hundreds of worlds.
        let env = Env::new_with_config(EnvTestConfig { capture_snapshot_at_drop: false });
        env.mock_all_auths();
        env.ledger().set_timestamp(START_TIME);

        let operator = Address::generate(&env);
        let issuer = Address::generate(&env);

        // Fund: AUTH_REQUIRED | AUTH_REVOCABLE | AUTH_CLAWBACK_ENABLED, set before any balance exists.
        let fund_sac = env.register_stellar_asset_contract_v2(issuer.clone());
        fund_sac.issuer().set_flag(IssuerFlags::RequiredFlag);
        fund_sac.issuer().set_flag(IssuerFlags::RevocableFlag);
        fund_sac.issuer().set_flag(IssuerFlags::ClawbackEnabledFlag);
        let fund_issuer_account = fund_sac.issuer().address();
        let fund = StellarAssetClient::new(&env, &fund_sac.address());
        let fund_token = TokenClient::new(&env, &fund_sac.address());

        // Dollar: no flags.
        let dollar_admin = Address::generate(&env);
        let dollar_sac = env.register_stellar_asset_contract_v2(dollar_admin);
        let dollar = StellarAssetClient::new(&env, &dollar_sac.address());
        let dollar_token = TokenClient::new(&env, &dollar_sac.address());

        let feed_id = env.register(NavFeed, (issuer.clone(), fund_sac.address(), 7_u32));
        let feed = NavFeedClient::new(&env, &feed_id);
        if let Some(price) = options.initial_nav {
            feed.set_nav(&price);
        }

        let agent = if options.agent_is_fund_issuer {
            fund_issuer_account.clone()
        } else {
            let agent = Address::generate(&env);
            fund.set_authorized(&agent, &true);
            agent
        };

        let desk_id = env.register(
            Desk,
            (
                operator.clone(),
                fund_sac.address(),
                dollar_sac.address(),
                feed_id,
                agent.clone(),
                options.params,
            ),
        );
        let desk = DeskClient::new(&env, &desk_id);
        if options.authorize_desk {
            fund.set_authorized(&desk_id, &true);
        }

        World { env, operator, issuer, fund_issuer_account, agent, fund, fund_token, dollar, dollar_token, feed, desk }
    }

    /// A fresh holder the issuer has authorized, holding `shares` fund shares.
    pub fn holder(&self, shares: i128) -> Address {
        let holder = Address::generate(&self.env);
        self.fund.set_authorized(&holder, &true);
        if shares > 0 {
            self.fund.mint(&holder, &shares);
        }
        holder
    }

    /// A fresh address holding `dollars` dollars.
    pub fn funded(&self, dollars: i128) -> Address {
        let who = Address::generate(&self.env);
        if dollars > 0 {
            self.dollar.mint(&who, &dollars);
        }
        who
    }

    /// Gives the redemption agent dollars to settle with.
    pub fn fund_agent(&self, dollars: i128) {
        self.dollar.mint(&self.agent, &dollars);
    }

    pub fn advance(&self, seconds: u64) {
        let now = self.env.ledger().timestamp();
        self.env.ledger().set_timestamp(now + seconds);
    }

    pub fn publish_nav(&self, price: i128) {
        self.feed.set_nav(&price);
    }

    pub fn desk_address(&self) -> Address {
        self.desk.address.clone()
    }
}
