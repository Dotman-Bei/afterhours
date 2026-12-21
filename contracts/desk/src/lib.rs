//! Afterhours desk: an LP-funded, issuer-authorized exit desk for a tokenized fund.
//! Holders sell fund shares for dollars at a guarded NAV; the desk refills through the
//! issuer's redemption rail. Immutable: there is no upgrade entry point.
#![no_std]

mod errors;
mod events;
mod holders;
mod init;
mod lp;
pub mod math;
mod nav;
mod reconcile;
mod redeem;
mod redemption;
mod sell;
mod storage;
mod types;

pub use errors::DeskError;
pub use events::Reconciled;
pub use events::{
    Deposit, Exit, NavAccepted, RedemptionOverdue, RedemptionRequested, RedemptionSettled,
    Withdraw,
};
pub use types::{DeskConfig, DeskParams, DeskState, Redemption};

use soroban_sdk::contract;

#[contract]
pub struct Desk;
