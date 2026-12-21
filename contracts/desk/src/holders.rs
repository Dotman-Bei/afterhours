use soroban_sdk::{token::StellarAssetClient, Address, Env};

/// True only when the fund SAC answers `authorized(holder)` with `true`. A frozen holder, a holder
/// with no trustline (where `authorized` traps in the host) and a contract address the issuer never
/// authorized all read as not authorized.
pub(crate) fn is_authorized(env: &Env, fund: &Address, holder: &Address) -> bool {
    matches!(StellarAssetClient::new(env, fund).try_authorized(holder), Ok(Ok(true)))
}
