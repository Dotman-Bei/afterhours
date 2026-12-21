//! I5 and I6 over random sequences against the real contracts: 64 cases of up to 12 steps.
mod common;

use afterhours_desk::math::value_floor;
use common::{World, UNIT};
use proptest::prelude::*;
use soroban_sdk::Address;

fn config() -> ProptestConfig {
    ProptestConfig { cases: 64, failure_persistence: None, ..ProptestConfig::default() }
}

#[derive(Clone, Debug)]
enum Step {
    /// LP `lp` deposits `amount` whole dollars.
    Deposit { lp: usize, amount: i128 },
    /// LP `lp` withdraws `bps` basis points of its shares.
    Withdraw { lp: usize, bps: i128 },
    /// Holder `holder` sells `shares` whole fund shares.
    Exit { holder: usize, shares: i128 },
    /// Anyone redeems `bps` basis points of the inventory.
    Redeem { bps: i128 },
    /// The agent settles the oldest open redemption.
    Settle,
    /// A day passes and the issuer publishes NAV up by `bps` basis points (0 to 100).
    NavUp { bps: i128 },
}

fn step() -> impl Strategy<Value = Step> {
    prop_oneof![
        (0_usize..2, 1_i128..=50_000).prop_map(|(lp, amount)| Step::Deposit { lp, amount }),
        (0_usize..2, 1_i128..=10_000).prop_map(|(lp, bps)| Step::Withdraw { lp, bps }),
        (0_usize..3, 1_i128..=20_000).prop_map(|(holder, shares)| Step::Exit { holder, shares }),
        (1_i128..=10_000).prop_map(|bps| Step::Redeem { bps }),
        Just(Step::Settle),
        (0_i128..=100).prop_map(|bps| Step::NavUp { bps }),
    ]
}

struct Actors {
    lps: [Address; 2],
    holders: [Address; 3],
    open: std::vec::Vec<u64>,
}

fn actors(w: &World) -> Actors {
    w.fund_agent(1_000_000_000 * UNIT);
    Actors {
        lps: [w.funded(1_000_000 * UNIT), w.funded(1_000_000 * UNIT)],
        holders: [w.holder(100_000 * UNIT), w.holder(100_000 * UNIT), w.holder(100_000 * UNIT)],
        open: std::vec::Vec::new(),
    }
}

/// Runs one step; refusals (any `DeskError`) are allowed and change nothing.
fn run(w: &World, a: &mut Actors, step: &Step) {
    match step {
        Step::Deposit { lp, amount } => {
            let _ = w.desk.try_deposit(&a.lps[*lp], &(amount * UNIT), &0);
        }
        Step::Withdraw { lp, bps } => {
            let owned = w.desk.lp_balance(&a.lps[*lp]);
            let shares = owned * bps / 10_000;
            if shares > 0 {
                let _ = w.desk.try_withdraw(&a.lps[*lp], &shares, &0);
            }
        }
        Step::Exit { holder, shares } => {
            let _ = w.desk.try_exit(&a.holders[*holder], &(shares * UNIT), &0);
        }
        Step::Redeem { bps } => {
            let shares = w.desk.state().inventory * bps / 10_000;
            if shares > 0 {
                if let Ok(Ok(id)) = w.desk.try_redeem_inventory(&shares) {
                    a.open.push(id);
                }
            }
        }
        Step::Settle => {
            if !a.open.is_empty() {
                let id = a.open.remove(0);
                w.desk.settle(&id);
            }
        }
        Step::NavUp { bps } => {
            let current = w.feed.lastprice(&afterhours_sep40::Asset::Stellar(w.fund.address.clone())).unwrap().price;
            w.advance(86_400);
            w.publish_nav(current + current * bps / 10_000);
        }
    }
}

/// `(total assets valued at the feed's NAV rounding down, LP supply)`, from the books.
fn price_parts(w: &World) -> (i128, i128) {
    let state = w.desk.state();
    let nav = w.feed.lastprice(&afterhours_sep40::Asset::Stellar(w.fund.address.clone())).unwrap().price;
    let assets = state.cash + state.receivables + value_floor(state.inventory, nav, 7).unwrap();
    (assets, state.lp_supply)
}

proptest! {
    #![proptest_config(config())]

    /// I6: after every step the books never exceed the desk's real token balances, and the LP
    /// share price (assets + 1) / (supply + 1) never falls.
    #[test]
    fn i6_books_stay_backed_and_share_price_never_falls(steps in prop::collection::vec(step(), 1..=12)) {
        let w = World::new();
        let mut a = actors(&w);
        let (mut assets, mut supply) = price_parts(&w);
        for s in &steps {
            run(&w, &mut a, s);
            let state = w.desk.state();
            prop_assert!(w.dollar_token.balance(&w.desk.address) >= state.cash);
            prop_assert!(w.fund_token.balance(&w.desk.address) >= state.inventory);
            let (next_assets, next_supply) = price_parts(&w);
            prop_assert!(
                (next_assets + 1) * (supply + 1) >= (assets + 1) * (next_supply + 1),
                "share price fell after {:?}", s
            );
            assets = next_assets;
            supply = next_supply;
        }
    }

    /// I5: one actor that deposits, sells fund shares to the desk, then withdraws everything ends
    /// with no more dollars plus fund value (at NAV) than it started with.
    #[test]
    fn i5_deposit_exit_withdraw_never_extracts_value(
        other_lp in 1_i128..=100_000,
        deposit in 1_i128..=100_000,
        sell in 1_i128..=50_000,
    ) {
        let w = World::new();
        let other = w.funded(other_lp * UNIT);
        w.desk.deposit(&other, &(other_lp * UNIT), &0);
        let actor = w.holder(50_000 * UNIT);
        w.dollar.mint(&actor, &(100_000 * UNIT));
        let wealth = |w: &World| w.dollar_token.balance(&actor) + w.fund_token.balance(&actor);
        let start = wealth(&w);
        w.desk.deposit(&actor, &(deposit * UNIT), &0);
        let _ = w.desk.try_exit(&actor, &(sell * UNIT), &0);
        let shares = w.desk.lp_balance(&actor);
        let withdrew = w.desk.try_withdraw(&actor, &shares, &0);
        prop_assume!(matches!(withdrew, Ok(Ok(_))));
        // NAV is 1.0, so fund value equals share count.
        prop_assert!(wealth(&w) <= start);
    }
}
