//! Checked fixed-point arithmetic for the desk. Every function returns `None` on overflow or on
//! an input outside its domain (negative amounts, a zero denominator); callers map `None` to
//! `DeskError::MathOverflow`. Rounding always favours the desk and its existing LPs.

/// Basis points in one whole.
pub const BPS: i128 = 10_000;

/// `floor(a * b / d)` for `a >= 0`, `b >= 0`, `d > 0`.
pub fn mul_div_floor(a: i128, b: i128, d: i128) -> Option<i128> {
    if a < 0 || b < 0 || d <= 0 {
        return None;
    }
    a.checked_mul(b)?.checked_div(d)
}

/// `ceil(a * b / d)` for `a >= 0`, `b >= 0`, `d > 0`.
pub fn mul_div_ceil(a: i128, b: i128, d: i128) -> Option<i128> {
    if a < 0 || b < 0 || d <= 0 {
        return None;
    }
    let product = a.checked_mul(b)?;
    let quotient = product / d;
    if product % d == 0 {
        Some(quotient)
    } else {
        quotient.checked_add(1)
    }
}

/// `10^decimals` for `decimals <= 38`.
pub fn pow10(decimals: u32) -> Option<i128> {
    10_i128.checked_pow(decimals)
}

/// Value of `shares` fund shares at `nav` (a price with `decimals` decimals), rounded down.
pub fn value_floor(shares: i128, nav: i128, decimals: u32) -> Option<i128> {
    mul_div_floor(shares, nav, pow10(decimals)?)
}

/// Value of `shares` fund shares at `nav`, rounded up.
pub fn value_ceil(shares: i128, nav: i128, decimals: u32) -> Option<i128> {
    mul_div_ceil(shares, nav, pow10(decimals)?)
}

/// Dollars paid for `shares`: `floor(shares * nav * (10000 - fee_bps) / (10^decimals * 10000))`.
pub fn exit_payout(shares: i128, nav: i128, decimals: u32, fee_bps: u32) -> Option<i128> {
    let fee = i128::from(fee_bps);
    if fee > BPS {
        return None;
    }
    let numerator = shares.checked_mul(nav)?;
    let denominator = pow10(decimals)?.checked_mul(BPS)?;
    mul_div_floor(numerator, BPS - fee, denominator)
}

/// Dollars the issuer owes for redeeming `shares` at `nav`, rounded up.
pub fn amount_due(shares: i128, nav: i128, decimals: u32) -> Option<i128> {
    value_ceil(shares, nav, decimals)
}

/// LP shares minted for depositing `amount`: `floor(amount * (supply + 1) / (assets + 1))`.
/// `assets` is the desk's total assets with inventory valued rounding up.
pub fn shares_for_deposit(amount: i128, supply: i128, assets: i128) -> Option<i128> {
    if supply < 0 || assets < 0 {
        return None;
    }
    mul_div_floor(amount, supply.checked_add(1)?, assets.checked_add(1)?)
}

/// Dollars paid for burning `shares`: `floor(shares * (assets + 1) / (supply + 1))`.
/// `assets` is the desk's total assets with inventory valued rounding down.
pub fn assets_for_shares(shares: i128, assets: i128, supply: i128) -> Option<i128> {
    if supply < 0 || assets < 0 {
        return None;
    }
    mul_div_floor(shares, assets.checked_add(1)?, supply.checked_add(1)?)
}

/// True when `|price - anchor| * 10000 > anchor * max_change_bps`. Both prices must be positive.
pub fn moved_too_far(price: i128, anchor: i128, max_change_bps: u32) -> Option<bool> {
    if price <= 0 || anchor <= 0 {
        return None;
    }
    let delta = price.checked_sub(anchor)?.checked_abs()?;
    let moved = delta.checked_mul(BPS)?;
    let allowed = anchor.checked_mul(i128::from(max_change_bps))?;
    Some(moved > allowed)
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn mul_div_rounds_each_way() {
        assert_eq!(mul_div_floor(7, 3, 2), Some(10));
        assert_eq!(mul_div_ceil(7, 3, 2), Some(11));
        assert_eq!(mul_div_ceil(6, 3, 2), Some(9));
        assert_eq!(mul_div_floor(0, 3, 2), Some(0));
        assert_eq!(mul_div_ceil(0, 3, 2), Some(0));
    }

    #[test]
    fn mul_div_rejects_bad_domain_and_overflow() {
        assert_eq!(mul_div_floor(-1, 3, 2), None);
        assert_eq!(mul_div_floor(1, -3, 2), None);
        assert_eq!(mul_div_floor(1, 3, 0), None);
        assert_eq!(mul_div_ceil(1, 3, -2), None);
        assert_eq!(mul_div_floor(i128::MAX, 2, 1), None);
        assert_eq!(mul_div_ceil(i128::MAX, 2, 1), None);
    }

    #[test]
    fn pow10_covers_the_i128_range() {
        assert_eq!(pow10(0), Some(1));
        assert_eq!(pow10(7), Some(10_000_000));
        assert_eq!(pow10(38), Some(10_i128.pow(38)));
        assert_eq!(pow10(39), None);
    }

    #[test]
    fn exit_payout_matches_the_demo_numbers() {
        // 10,000 shares (7 decimals) at NAV 1.0000000 with a 10 bps fee pay 9,990 dollars.
        assert_eq!(exit_payout(100_000_000_000, 10_000_000, 7, 10), Some(99_900_000_000));
        // 2,000 shares pay 1,998.
        assert_eq!(exit_payout(20_000_000_000, 10_000_000, 7, 10), Some(19_980_000_000));
        // A 1-unit sale at a 10 bps fee rounds down to zero.
        assert_eq!(exit_payout(1, 10_000_000, 7, 10), Some(0));
        assert_eq!(exit_payout(1, 10_000_000, 7, 10_001), None);
    }

    #[test]
    fn amount_due_rounds_up() {
        // 12,000 shares at NAV 1.0002000 are due 12,002.4 dollars exactly.
        assert_eq!(amount_due(120_000_000_000, 10_002_000, 7), Some(120_024_000_000));
        // 1 unit at NAV 1.0002000 is 1.0002 units, rounded up to 2.
        assert_eq!(amount_due(1, 10_002_000, 7), Some(2));
        assert_eq!(value_floor(1, 10_002_000, 7), Some(1));
    }

    #[test]
    fn first_deposit_mints_one_to_one() {
        assert_eq!(shares_for_deposit(250_000_000_000, 0, 0), Some(250_000_000_000));
        assert_eq!(assets_for_shares(250_000_000_000, 250_000_000_000, 250_000_000_000), Some(250_000_000_000));
    }

    #[test]
    fn deposit_and_withdraw_round_down() {
        // supply 3, assets 4: 10 * 4 / 5 = 8
        assert_eq!(shares_for_deposit(10, 3, 4), Some(8));
        // supply 3, assets 4: 2 * 5 / 4 = 2.5 -> 2
        assert_eq!(assets_for_shares(2, 4, 3), Some(2));
        assert_eq!(shares_for_deposit(10, -1, 4), None);
        assert_eq!(assets_for_shares(2, -4, 3), None);
    }

    #[test]
    fn moved_too_far_is_strict() {
        // 100 bps band around 1.0000000: 1.0100000 is inside, 1.0100001 is outside.
        assert_eq!(moved_too_far(10_100_000, 10_000_000, 100), Some(false));
        assert_eq!(moved_too_far(10_100_001, 10_000_000, 100), Some(true));
        assert_eq!(moved_too_far(9_900_000, 10_000_000, 100), Some(false));
        assert_eq!(moved_too_far(9_899_999, 10_000_000, 100), Some(true));
        assert_eq!(moved_too_far(0, 10_000_000, 100), None);
        assert_eq!(moved_too_far(10_000_000, 0, 100), None);
    }
}
