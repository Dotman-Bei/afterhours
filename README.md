<!-- readme-schema: R2-contract-protocol v1 + event-overlay -->
# Afterhours

An LP-funded, issuer-authorized exit desk for tokenized-fund shares on Stellar. Holders sell fund shares for dollars instantly at a guarded NAV, any day and any hour; the desk then refills itself through the issuer's own redemption rail.

> **Testnet demo.** Every fund, issuer, transfer agent, NAV publisher and dollar in this repo is a labelled mock (`MOCKFUND`, `TESTUSD`). Not audited, not production-ready.

## Demo

One command runs the whole story on Stellar testnet from fresh Friendbot accounts and prints a stellar.expert link for every transaction:

```bash
npm ci
npm run demo
```

The same 10,000 fund shares exit two ways. The issuer's redemption window answers "next business day"; Afterhours pays NAV minus 10 bps in dollars in one ledger.

Demo video (2:23): https://youtu.be/6ONSp-v8d18

Reference run with the final wasm, recorded 2026-12-21T23:11:08.358Z (full transcript in [docs/evidence/demo-run-testnet.md](docs/evidence/demo-run-testnet.md); the earlier must-have run stays at git tag [`reference-musthave`](https://github.com/Dotman-Bei/afterhours/tree/reference-musthave)):

| Beat | Transaction |
|---|---|
| Holder A sells 10,000 MOCKFUND and receives 9,990 TESTUSD in one ledger | [a5f400a3483c48b3605d542d22153f933266d28aa8fe0b852bd3025ee65c1f76](https://stellar.expert/explorer/testnet/tx/a5f400a3483c48b3605d542d22153f933266d28aa8fe0b852bd3025ee65c1f76) |
| The issuer freezes holder B; B's exit, signed before the freeze, fails on-chain with the desk's `SellerNotAuthorized` (code 4) | [ca6f98c7d8e33250de27f4fbb94a70e4851235a2f81841391bd91de8d4d20d09](https://stellar.expert/explorer/testnet/tx/ca6f98c7d8e33250de27f4fbb94a70e4851235a2f81841391bd91de8d4d20d09) |
| Holder C, unaffected, sells 2,000 MOCKFUND | [462661fffdcc86659c154795f6f1361d3d511785d044e0d3aa33ef85523aaf47](https://stellar.expert/explorer/testnet/tx/462661fffdcc86659c154795f6f1361d3d511785d044e0d3aa33ef85523aaf47) |
| The desk redeems its 12,000 shares through the issuer (the shares burn) and books 12,002.4 TESTUSD due | [48fbdb2e10d3db0cce91a6963469f5d58ff9f3dc175b91f7b3267860f580888f](https://stellar.expert/explorer/testnet/tx/48fbdb2e10d3db0cce91a6963469f5d58ff9f3dc175b91f7b3267860f580888f) |
| The issuer settles the receivable (simulated next business day) | [59cee44960e3fc8e71b440b1719c4ed9373fe0663cd6d6638c4d4d75d868330c](https://stellar.expert/explorer/testnet/tx/59cee44960e3fc8e71b440b1719c4ed9373fe0663cd6d6638c4d4d75d868330c) |
| The LP withdraws everything at a profit | [200bbc48176dcc1fc2bba78a8510c5d26e09ab33f64783ce3e20bddb8b34daad](https://stellar.expert/explorer/testnet/tx/200bbc48176dcc1fc2bba78a8510c5d26e09ab33f64783ce3e20bddb8b34daad) |

Second run, against Circle's testnet USDC, recorded 2026-12-21T23:26:46.326Z: the same desk wasm with Circle USDC ([CBIELTK6YBZJU5UP2WWQEUCYKLPU6AUNZ2BQ4WWFEIE3USCIHMXQDAMA](https://stellar.expert/explorer/testnet/contract/CBIELTK6YBZJU5UP2WWQEUCYKLPU6AUNZ2BQ4WWFEIE3USCIHMXQDAMA)) as the dollar. A burner LP deposits 10 USDC and a holder sells 5 MOCKFUND in [75f255293870ed914c18aa00103012c8e192c21ac5cc0721de73be0db50d811d](https://stellar.expert/explorer/testnet/tx/75f255293870ed914c18aa00103012c8e192c21ac5cc0721de73be0db50d811d); desk [CAGNZIDORMKUKPYKFM7664MUJULHHTECQZ7OI7A465W2ATYMOTPK7HPQ](https://stellar.expert/explorer/testnet/contract/CAGNZIDORMKUKPYKFM7664MUJULHHTECQZ7OI7A465W2ATYMOTPK7HPQ). Transcript: [docs/evidence/demo-run-circle.md](docs/evidence/demo-run-circle.md).

Live (testnet only): the landing page at https://afterhours.suitz.xyz/ and the exit window at https://afterhours.suitz.xyz/app/ with its Run the story panel at https://afterhours.suitz.xyz/app/#run.

Mirror: the same app, built from the same source, is also on GitHub Pages at https://dotman-bei.github.io/afterhours/.

## Try it in your browser

The web app's exit window has a **Run the story** panel at `/app/#run`. Press Run and your browser plays the story of `npm run demo`, with the same checks, on a fresh mock fund and desk of its own:

- It sends real Stellar testnet transactions, signed in your browser by throwaway keys that Friendbot funds. The keys are held in the page's memory only: nothing is stored and no wallet is connected.
- Each transaction is listed with its stellar.expert link, and the panel ends with the LP's result and a record of the run you can download.
- If a step fails, or you cancel, the panel says why and shows the recorded reference run instead, saying it is not your run.

Recorded browser run, 2026-12-22T14:57:04.244Z: 18 transactions, from setting up the mock fund to the LP's withdrawal, on desk [CBIQYKQOSLV2OAR6OIUDRCDWX6XL43T4HSF64UL3D6LEYA5UWUB7O7YY](https://stellar.expert/explorer/testnet/contract/CBIQYKQOSLV2OAR6OIUDRCDWX6XL43T4HSF64UL3D6LEYA5UWUB7O7YY). The record is [docs/evidence/browser-run-testnet.json](docs/evidence/browser-run-testnet.json); re-check it offline with:

```bash
npm run evidence:browser:verify
```

The limit: it is a scripted story, the same nine chapters every time with no choice of amounts or parties, on labelled mocks (`MOCKFUND`, `TESTUSD`), on testnet only. To run the web app on your own machine, see [How to run](#how-to-run).

## What it does

A tokenized fund's holder can normally leave only through the issuer's redemption window: business days, cut-off times, settlement the next business day. The shares are permissioned (`AUTH_REQUIRED`, clawback), so they cannot simply be sold on a thin market.

Afterhours is a Soroban contract that stands between the holder and that window:

- **Holders** call `exit(seller, shares, min_out)` and receive NAV minus a flat fee in dollars in the same transaction.
- **Lending protocols and liquidators** call `redeem(from, shares, min_out)`: the same sale, authorized by a fund-SAC allowance from `from` instead of its signature. It has the signature of Ballast's `Redeemer` interface and is tested with a liquidator contract that approves and redeems in one invocation (`contracts/desk/tests/redeem.rs`); it has not been run against Ballast itself.
- **LPs** deposit dollars and earn the exit fee plus the fund's NAV accrual on the shares the desk holds until the issuer settles.
- **The desk refills itself**: `redeem_inventory` sends its shares to the issuer (a transfer to the issuer burns them) and books a receivable at the NAV of that moment; the issuer's transfer agent pays it with `settle`.
- **The issuer keeps control**: the desk holds shares only because the issuer authorized its contract address, a holder the issuer freezes cannot exit, and deauthorizing the desk stops it.

Neighbours: Ballast prices tokenized funds at NAV for Blend collateral and its liquidator assumes a `Redeemer`, shipping only a test mock of one; Firebreak isolates freezes and clawbacks in lending pods and never exits. Afterhours is the LP-funded, issuer-authorized exit desk between them.

## Quickstart

Requirements: Node 22.12 or newer. No API keys, no accounts, no wallet: the demo creates its own testnet accounts with Friendbot.

```bash
git clone https://github.com/Dotman-Bei/afterhours.git
cd afterhours
npm ci
npm run demo
```

The run takes a few minutes (each step waits for a testnet ledger). `npm run demo` deploys from the committed release wasm in `wasm/`, so you need no Rust toolchain.

## Built at Stellar Hacks: Full Orbit

Built during Stellar Hacks: Full Orbit (DoraHacks, December 2026) by a solo builder with an AI pipeline. Every line in this repo was written during the submission period. Lane: "Put tokenized assets to work", the exit half: a dollar exit for issuer-controlled fund shares that keeps the issuer's freeze and clawback powers intact.

## Contract addresses

Stellar testnet (`Test SDF Network ; September 2015`), reference run of 2026-12-21T23:11:08.358Z, ledgers 6374192 to 6374202:

| Contract | Address |
|---|---|
| Desk (`afterhours-desk`) | [CAG6KFGCBITLHHLXB52UHJGCGWZHM2EIA7RGAJNFGBL4YPHI3ROJO5IC](https://stellar.expert/explorer/testnet/contract/CAG6KFGCBITLHHLXB52UHJGCGWZHM2EIA7RGAJNFGBL4YPHI3ROJO5IC) |
| NAV feed (`afterhours-nav-feed`) | [CDROWEQQVPMMS3DPXOUOTZBACVYFEIZ263IZSEIR5L2RGTMSRDFPSQOC](https://stellar.expert/explorer/testnet/contract/CDROWEQQVPMMS3DPXOUOTZBACVYFEIZ263IZSEIR5L2RGTMSRDFPSQOC) |
| `MOCKFUND` Stellar Asset Contract (mock fund) | [CA4LIP7BT5IRYGS5KN74NBJPFALFH3Q7VKGYUKGZ6BSJIWLHMR5K6MTB](https://stellar.expert/explorer/testnet/contract/CA4LIP7BT5IRYGS5KN74NBJPFALFH3Q7VKGYUKGZ6BSJIWLHMR5K6MTB) |
| `TESTUSD` Stellar Asset Contract (mock dollar) | [CCIE3WR4R45VGSN75ZJDW7WW2VNN546E2HPCOEAHAP763AOKONRTCMRW](https://stellar.expert/explorer/testnet/contract/CCIE3WR4R45VGSN75ZJDW7WW2VNN546E2HPCOEAHAP763AOKONRTCMRW) |

Release wasm SHA-256 (`wasm/SHA256SUMS`): desk `5a8b8c8c0f5159b01abcf2aebfefd8b454903642ca2ab6cfbf3e16d91a0e1689`, NAV feed `0b232a2920957604ec8c7b33495516fbc28c603bea94bbc94761485ad8a0e42a`. A testnet reset wipes these contracts; `npm run demo` redeploys the same wasm, and the evidence above stays in the repo.

## How it works

```
 Holder --exit(shares, min_out)--> [ desk ] <--lastprice-- [ nav-feed ]  (issuer-pushed NAV)
         MOCKFUND in, TESTUSD out     |   ^                       ^
                                      |   | settle(id): TESTUSD    | set_nav(price)
                                      v   |                       |
                     redeem_inventory: MOCKFUND --> issuer (burn), receivable booked at NAV
 LP --deposit / withdraw (TESTUSD)--> [ desk ]
```

### Contracts

- `contracts/desk`: the desk. Books are internal (`cash`, `inventory`, `receivables`, `overdue`, `lp_supply`), never read from token balances, so a donation cannot move the LP share price. LP positions are non-transferable.
- `contracts/nav-feed`: the issuer-pushed NAV with a ledger timestamp. It implements a **SEP-40-shaped subset** (`base`, `assets`, `decimals`, `resolution`, `last_timestamp`, `lastprice`); it does not implement `price(asset, timestamp)` or `prices(asset, records)`. Any source that serves `decimals` and `lastprice` can replace it.
- `contracts/sep40`: the shared `Asset`, `PriceData` and `PriceFeed` client types.

### The guarded NAV

Every sale and every refill reads the feed and refuses when the price is missing (`NavUnavailable`), non-positive (`NavInvalid`), older than the desk's maximum age (`NavStale`; 4 days in the demo, so a Friday NAV survives a weekend), or more than the maximum move from the last accepted price (`NavMoved`; 100 bps in the demo). After a legitimate large move the desk refuses until its operator calls `accept_nav()`, the operator's only power.

### Exit, refill, settlement

- `exit` pays `floor(shares × NAV × (1 − fee))`. Rounding always favours the desk and existing LPs.
- `redeem_inventory(shares)` is permissionless. It records a receivable of `ceil(shares × NAV)` due within the settle delay and burns the shares at the issuer.
- `settle(id)` pays exactly the stored amount; it never reads the NAV again.
- `mark_overdue(id)` (permissionless) moves a late receivable out of LP value, so LPs who withdraw later are not paid out of money that may never arrive.
- `reconcile()` (permissionless) compares the desk's real fund balance with its booked inventory after an issuer clawback, writes the inventory down to the balance, emits `Reconciled { shortfall, inventory }` and returns the shortfall. LP value falls by the shortfall at NAV.

### Authorization

The desk asks the fund's Stellar Asset Contract `authorized(address)` for itself and for the seller on every sale. Anything but `true`, including a holder with no trustline, refuses with `DeskNotAuthorized` (code 3) or `SellerNotAuthorized` (code 4). The SAC/SDK behaviour this relies on was probed on testnet before anything was built: [docs/probe/sac-probe.md](docs/probe/sac-probe.md).

### Repository layout

| Path | What it holds |
|---|---|
| `contracts/` | The Soroban contracts (`desk`, `nav-feed`, `sep40`) with their unit, integration and property tests |
| `wasm/` | The committed release wasm and `SHA256SUMS` |
| `src/chain/`, `src/desk/` | The TypeScript client: RPC, deploys, Friendbot and the typed desk client |
| `src/demo/` | The demo story that `npm run demo` and the browser both run, the run records and their offline verifiers |
| `src/probe/` | The testnet probe of the SAC behaviour the design relies on |
| `test/` | Offline unit tests of the client and the demo |
| `web/` | The web app (Vite and React): two static pages |
| `web/src/landing/` | The landing page at `/` |
| `web/src/ui/`, `web/src/data/`, `web/src/hooks/` | The exit window at `/app/`: read-only panels on the reference desk, and the Run the story panel |
| `web/src/run/` | The in-browser run: the committed wasm checked against `wasm/SHA256SUMS`, cancel and failure handling, the downloadable record |
| `web/test/` | The web app's offline unit tests and its screenshot check |
| `deployments/` | The recorded reference runs (`testnet.json`, `testnet-circle.json`) |
| `docs/evidence/` | Transcripts and records of the testnet runs, re-checked offline by the `evidence:*:verify` scripts |

## Security notes

The contracts are immutable (no upgrade entry point) and unaudited. Testnet only.

### LP risks

1. **Issuer settlement:** a receivable counts at face value until its due date. If the issuer never settles, LPs lose it; before `mark_overdue`, LPs who withdraw first are paid first. After `mark_overdue` the loss is shared pro rata; a late settlement restores it.
2. **NAV-publisher trust:** one issuer feed is the source of truth, because a fund's NAV is struck by its administrator. The guards are staleness (4 days in the demo), a per-read move bound (100 bps) and an operator re-anchor. A compromised publisher can still walk the price within the bound. Production would cross-check RedStone's SEP-40 RWA feed (mainnet only; roadmap).
3. **Clawback exposure:** the issuer can claw back the desk's inventory. Anyone can then call `reconcile()`, which writes the books down to the real balance; the loss falls pro rata on the LPs in the desk at that moment, and an LP who withdraws between the clawback and the reconcile is paid at the overstated value.
4. **Immutability:** there is no upgrade path. A bug cannot be fixed in place; LPs would withdraw and the desk would be redeployed.
5. **Permissionless refill:** anyone can call `redeem_inventory`, which locks the current NAV; the worst case is LPs forgoing accrual between NAV strikes.
6. **Deposits and withdrawals pause on a bad NAV:** while the desk holds inventory, a deposit or a withdrawal values that inventory at the guarded NAV. When the feed's price is missing, stale or moved past its bound, LPs can neither deposit nor withdraw until the publisher strikes a fresh NAV or, after a move, the operator calls `accept_nav()`. With no inventory, LPs move cash whatever the feed says.
7. **No minimum redemption size:** `redeem_inventory` accepts any positive share count, so anyone can split the inventory into many small receivables. Each is booked at NAV rounded up and settled at its stored amount: a nuisance for the issuer's transfer agent, not a loss for LPs.
8. **Open `redeem()` allowance:** while a holder's fund-SAC allowance to the desk is open, anyone can call `redeem` for that holder, choosing the share count (up to the allowance) and `min_out`; the holder is paid NAV minus the fee, at a moment the holder did not pick. Approve exactly the amount and redeem in the same transaction, as the liquidator test does.
9. **Mocks:** every party and asset in this repo is a testnet mock.

### What this repo does not claim

No audit, no mainnet deployment, no real fund. The NAV feed is a SEP-40-shaped subset, not a complete SEP-40 implementation.

## Build & test

The release wasm is committed, so running the demo needs only Node. To rebuild and test the contracts you need Rust (cargo 1.91 or newer), the `wasm32v1-none` target and Stellar CLI 30.0.1. This repo builds them inside WSL on Windows:

```bash
# contract tests (sep40, nav-feed, desk: unit, integration and property tests)
wsl -e bash -lc 'bash contracts/wsl.sh cargo test --workspace'
# rebuild the release wasm and check it matches wasm/SHA256SUMS
wsl -e bash -lc 'bash contracts/wsl.sh bash build-wasm.sh --check'
```

On Linux or macOS, run the same commands from `contracts/` without the `wsl -e bash -lc` wrapper. TypeScript client and demo:

```bash
npm ci
npm test            # offline unit tests; no test touches the network
npm run typecheck
```

Web app (in `web/`, Node 22.22.2 or newer):

```bash
npm --prefix web ci
npm --prefix web test            # offline unit tests; no test touches the network
npm --prefix web run typecheck
npm --prefix web run build       # checks the wasm against wasm/SHA256SUMS, writes web/dist/
```

## Deploy

`npm run demo` is the deployment: it uploads the committed wasm when its hash is not on the ledger, deploys the NAV feed and the desk with constructor arguments, reads `params()` and `config()` back and stops on any mismatch, and has the issuer authorize the desk. `npm run demo -- --record` also writes `deployments/testnet.json` and `docs/evidence/demo-run-testnet.md` after checking them, and `npm run evidence:verify` re-checks the committed evidence offline. The record of the in-browser run, `docs/evidence/browser-run-testnet.json`, is re-checked offline by `npm run evidence:browser:verify`.

## Who it is for

- **Holders of tokenized funds** who need dollars outside the redemption window: a treasury paying a bill on a Sunday, a wallet paying out a user.
- **Lending protocols and their liquidators**, which need to turn fund collateral into dollars in one transaction.
- **Liquidity providers** (stablecoin treasuries, market makers, the fund's own distributor) who want to earn the exit fee and the fund's yield on the shares in flight.
- **Fund issuers and transfer agents**, who get 24/7 exits for their holders without a secondary market and without giving up freeze, clawback or the redemption rail.

## How to run

1. Install Node 22.12 or newer.
2. Clone the repo and run `npm ci`.
3. Run `npm run demo`.

Environment variables (all optional; no secrets are needed):

| Variable | Default | Purpose |
|---|---|---|
| `AFTERHOURS_RPC_URL` | `https://soroban-testnet.stellar.org` | Soroban RPC endpoint |
| `AFTERHOURS_FRIENDBOT_URL` | `https://friendbot.stellar.org` | Friendbot for the fresh demo accounts |

The one command that starts the demo: `npm run demo`.

The optional Circle USDC run is `npm run demo:circle -- --record`. It reads `AFTERHOURS_CIRCLE_LP_SECRET`, the secret key of a testnet burner account you seeded from Circle's faucet. Set it in your shell for that one command; never commit it or paste it into a file in the repo.

### The web app

The landing page and the exit window are a Vite and React app in `web/`. It needs Node 22.22.2 or newer and no keys:

```bash
npm --prefix web ci
npm --prefix web run dev
```

Open the address Vite prints (`http://localhost:5173/` by default):

- `/` is the landing page.
- `/app/` is the exit window: read-only views of the reference desk on testnet.
- `/app/#run` is the Run the story panel, which sends testnet transactions only when you press Run (see [Try it in your browser](#try-it-in-your-browser)).

`npm --prefix web run build` writes the two static pages to `web/dist/`. Set `AFTERHOURS_WEB_BASE` (for example `/afterhours/`) at build time to serve them under a sub-path, such as a GitHub Pages project site.

## Roadmap

- Cross-check the issuer NAV against RedStone's SEP-40 RWA feed (mainnet).
- A redemption-queue ticket market and a utilization-based fee (designed, not built).
- Mainnet with a real fund issuer and Circle USDC.

## License

Apache-2.0. See [LICENSE](LICENSE).
