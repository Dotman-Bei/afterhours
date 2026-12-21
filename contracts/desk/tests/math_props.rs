//! I1 to I4 over the pure math module, 2,000 cases per property, no failure files written.
use afterhours_desk::math::{
    amount_due, assets_for_shares, exit_payout, pow10, shares_for_deposit, value_ceil, value_floor, BPS,
};
use proptest::prelude::*;

fn config() -> ProptestConfig {
    ProptestConfig { cases: 2_000, failure_persistence: None, ..ProptestConfig::default() }
}

/// Up to 100 million whole tokens at 7 decimals.
const MAX_AMOUNT: i128 = 1_000_000_000_000_000;

prop_compose! {
    /// A NAV with `decimals` decimals between 0.01 and 100 whole units.
    fn nav_with_decimals()(decimals in 0_u32..=12)(
        decimals in Just(decimals),
        nav in 1_i128.max(10_i128.pow(decimals) / 100)..=100 * 10_i128.pow(decimals),
    ) -> (i128, u32) {
        (nav, decimals)
    }
}

proptest! {
    #![proptest_config(config())]

    /// I1: payout <= shares * nav * (1 - fee) / 10^d, and within one unit of it.
    #[test]
    fn i1_exit_payout_rounds_down_by_less_than_one(
        shares in 1_i128..=MAX_AMOUNT,
        (nav, decimals) in nav_with_decimals(),
        fee_bps in 0_u32..=1_000,
    ) {
        let payout = exit_payout(shares, nav, decimals, fee_bps).unwrap();
        let exact_numerator = shares * nav * (BPS - i128::from(fee_bps));
        let denominator = pow10(decimals).unwrap() * BPS;
        prop_assert!(payout * denominator <= exact_numerator);
        prop_assert!((payout + 1) * denominator > exact_numerator);
    }

    /// I2: amount_due >= shares * nav / 10^d, and within one unit of it.
    #[test]
    fn i2_amount_due_rounds_up_by_less_than_one(
        shares in 1_i128..=MAX_AMOUNT,
        (nav, decimals) in nav_with_decimals(),
    ) {
        let due = amount_due(shares, nav, decimals).unwrap();
        let scale = pow10(decimals).unwrap();
        prop_assert!(due * scale >= shares * nav);
        prop_assert!((due - 1) * scale < shares * nav);
    }

    /// I3: depositing then immediately withdrawing the minted shares never returns more than the
    /// deposit. `inventory_value` is the rounding gap between pricing a deposit (up) and a
    /// withdrawal (down).
    #[test]
    fn i3_deposit_then_withdraw_never_profits(
        supply in 0_i128..=MAX_AMOUNT,
        assets in 0_i128..=MAX_AMOUNT,
        amount in 1_i128..=MAX_AMOUNT,
        inventory in 0_i128..=MAX_AMOUNT,
        (nav, decimals) in nav_with_decimals(),
    ) {
        let down = assets + value_floor(inventory, nav, decimals).unwrap();
        let up = assets + value_ceil(inventory, nav, decimals).unwrap();
        let shares = shares_for_deposit(amount, supply, up).unwrap();
        prop_assume!(shares > 0);
        let out = assets_for_shares(shares, down + amount, supply + shares).unwrap();
        prop_assert!(out <= amount);
    }

    /// I4: deposit and withdraw never lower the LP share price (assets + 1) / (supply + 1).
    #[test]
    fn i4_deposit_and_withdraw_never_lower_the_share_price(
        supply in 0_i128..=MAX_AMOUNT,
        assets in 0_i128..=MAX_AMOUNT,
        amount in 1_i128..=MAX_AMOUNT,
        burn_fraction_bps in 1_i128..=10_000,
    ) {
        // Deposit.
        let shares = shares_for_deposit(amount, supply, assets).unwrap();
        let (a1, s1) = (assets + amount, supply + shares);
        prop_assert!((a1 + 1) * (supply + 1) >= (assets + 1) * (s1 + 1));
        // Withdraw a fraction of the new supply.
        let burn = (s1 * burn_fraction_bps / 10_000).max(1).min(s1);
        let out = assets_for_shares(burn, a1, s1).unwrap();
        let (a2, s2) = (a1 - out, s1 - burn);
        prop_assert!((a2 + 1) * (s1 + 1) >= (a1 + 1) * (s2 + 1));
    }

    /// I4 for exit: paying the payout and adding the shares to inventory never lowers total assets
    /// valued rounding down, so the share price cannot fall.
    #[test]
    fn i4_exit_never_lowers_total_assets(
        spare_cash in 0_i128..=MAX_AMOUNT,
        inventory in 0_i128..=MAX_AMOUNT,
        shares in 1_i128..=MAX_AMOUNT,
        (nav, decimals) in nav_with_decimals(),
        fee_bps in 0_u32..=1_000,
    ) {
        let payout = exit_payout(shares, nav, decimals, fee_bps).unwrap();
        let cash = payout + spare_cash;
        let before = cash + value_floor(inventory, nav, decimals).unwrap();
        let after = cash - payout + value_floor(inventory + shares, nav, decimals).unwrap();
        prop_assert!(after >= before);
    }
}
