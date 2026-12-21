//! The SEP-40-shaped subset shared by the Afterhours contracts: the `Asset` and `PriceData`
//! types and a client for the two read functions the desk needs (`decimals`, `lastprice`).
//! This is a subset of SEP-40, not a compliant implementation of it.
#![no_std]

use soroban_sdk::{contractclient, contracttype, Address, Env, Symbol};

#[contracttype]
#[derive(Clone, Debug, Eq, PartialEq)]
pub enum Asset {
    Stellar(Address),
    Other(Symbol),
}

#[contracttype]
#[derive(Clone, Debug, Eq, PartialEq)]
pub struct PriceData {
    pub price: i128,
    pub timestamp: u64,
}

#[contractclient(name = "PriceFeedClient")]
pub trait PriceFeed {
    fn decimals(env: Env) -> u32;
    fn lastprice(env: Env, asset: Asset) -> Option<PriceData>;
}

#[cfg(test)]
mod test {
    use super::{Asset, PriceData};
    use soroban_sdk::{testutils::Address as _, Address, Env, IntoVal, Symbol, TryFromVal, Val};

    #[test]
    fn asset_round_trips_through_val() {
        let env = Env::default();
        let stellar = Asset::Stellar(Address::generate(&env));
        let other = Asset::Other(Symbol::new(&env, "USD"));
        for asset in [stellar, other] {
            let val: Val = asset.clone().into_val(&env);
            assert_eq!(Asset::try_from_val(&env, &val).unwrap(), asset);
        }
    }

    #[test]
    fn price_data_round_trips_through_val() {
        let env = Env::default();
        let data = PriceData { price: 10_002_000, timestamp: 1_766_000_000 };
        let val: Val = data.clone().into_val(&env);
        assert_eq!(PriceData::try_from_val(&env, &val).unwrap(), data);
    }
}
