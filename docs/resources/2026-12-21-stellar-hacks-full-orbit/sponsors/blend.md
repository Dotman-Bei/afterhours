# Blend (v2 / v2.1): permissionless isolated lending pools

Sources:
- https://docs.blend.capital/mainnet-deployments and https://docs.blend.capital/pool-creators/general.md (web-fetch agent, 2026-12-21)
- github.com/blend-capital/blend-utils `testnet.contracts.json` (web-fetch agent)
- **Signatures verified directly** from github.com/blend-capital/blend-contracts-v2 `main` (last commit 2026-10-26, "chore: update to MIT license") via `gh api`
- github.com/blend-capital/blend-sdk-js README (web-fetch agent)

Lane 1 prompt (Ideas tab): "Build a way to borrow against one [tokenized fund/treasury], or a clean way to exit one, using Blend, Templar, Curve or AXIS."

## TESTNET / faucet summary
- **TESTNET deployment: yes.** Addresses are in `blend-utils/testnet.contracts.json`, linked from the mainnet-deployments page's "Testnet Deployments" section:

| Key | Contract ID |
|---|---|
| poolFactoryV2 | `CDV6RX4CGPCOKGTBFS52V3LMWQGZN3LCQTXF5RVPOOCG4XVMHXQ4NTF6` |
| backstopV2 | `CBDVWXT433PRVTUNM56C3JREF3HIZHRBA64NB2C3B2UNCKIS65ZYCLZA` |
| emitter | `CC3WJVJINN4E3LPMNTWKK7LQZLYDQMZHZA7EZGXATPHHBPKNZRIO3KZ6` |
| TestnetV2 (likely a test pool; unlabeled) | `CCEBVDYM32YNYCVNRXQKDFFPISJJCV557CDZEIRBEE4NCV4KHPQ44HGF` |
| oraclemock | `CAZOKR2Y5E2OSWSIBRVZMJ47RUTQPIGVWSAQ2UISGAVC46XKPGDG5PKI` |
| XLM | `CDLZFC3SYJYDZT7K67VZ75HPJVIEUVNIXF47ZG2FB2RMQQVU2HHGCYSC` (matches the Axelar docs' testnet XLM) |
| BLND | `CB22KRA3YZVCNCQI64JQ5WE7UY2VAV7WFLK6A2JN3HEX56T2EDAFO7QF` |
| USDC (Blend's testnet token) | `CAQCFVLOBK5GIULPNZRGATJJMIZL5BSP7X5YJVMGCPTUEPFM4AVSRCJU` (**not** Circle's testnet USDC `CBIELTK6…DAMA`) |
| wETH | `CAZAQB3D7KSLSNOSQKYD2V4JP5V2Y3B4RDJZRLBFCCIXDCTE3WHSY3UE` |
| wBTC | `CAP5AMC2OHNVREO66DFIN6DHJMPOBAJ2KCDDIMFBR7WWJH5RZBFM3UEI` |
| comet / cometFactory | `CA5UTUUPHYL5K22UBRUVC37EARZUGYOSGK3IKIXG2JLCC5ZZLI4BDWDM` / `CDX2TKELFKHP2MWISDCXWWZ73CL7F57GHYRJAWJWNOTLNJNNM7XLT4JY` |

WASM hashes from the same file: poolFactoryV2 `31328050…5ca9`, backstopV2 `c1f4502a…fbc2`, lendingPoolV2 `a41fc53d6753b6c04eb15b021c55052366a4c8e0e21bc72700f461264ec1350e`.
- **Faucet: not found.** The testnet tokens look like Blend-admin-minted mocks, but no public mint or faucet was documented (gap). A self-deployed pool with your own test tokens avoids depending on one.
- **Gap:** whether testnet runs v2 or v2.1 contracts. The keys say "V2".

## Mainnet (v2.1 section, docs.blend.capital/mainnet-deployments)
- Pool Factory `CACUXRNBUFV7BFPKUDLVJFQI6H7EHHNSJPOFJSCWJCYUUYMORM6C63AL`
- Backstop `CCS4AZ5ORM6VLLPJTJUFRNXWBMHOO3L5WHHRPL2ZMILE35ZDMQFHOQMJ`
- Emitter `CCOQM6S7ICIUWA225O5PSJWUBEMXGFSSW2PQFO6FP4DQEKMS5DASRGRR`
- BLND (Soroban) `CD25MNVTZDL4Y3XBCPCJXGXATV5WUHHOWMYFF4YBEGU5FCPGMYTVG5JY`
- Comet v1.1 (BLND:USDC LP) `CASYAKK3SHDN6S2E6IUOBVRXT3KKPVQCVQO4GNBDTVE6XZQQMW4UMIHE`
- v2 (older): Pool Factory `CDSYOAVXFY7SM5S64IZPPPYB4GVGGLMQVFREPSQQEZVIWXX5R23G4QSU`, Backstop `CAQQR5SWBXKIGZKPBZDH3KM5GQ5GUTPKB7JAFCINLZBC5WXPJKRG3IM7`
- **What changed in v2.1: no release notes found (gap).** The only evidence is new Backstop, Pool Factory and Comet v1.1 addresses. GitHub tags stop at `v2.0.0` (2025-04-14).

## Entry points (verified from blend-contracts-v2 source)
Pool (`pool/src/contract.rs`):
```rust
fn submit(e: Env, from: Address, spender: Address, to: Address, requests: Vec<Request>) -> Positions;
fn submit_with_allowance(e: Env, from: Address, spender: Address, to: Address, requests: Vec<Request>) -> Positions;  // spender pays via transfer_from
fn flash_loan(e: Env, from: Address, flash_loan: FlashLoan, requests: Vec<Request>) -> Positions;
fn get_config(e: Env) -> PoolConfig;
fn get_reserve_list(e: Env) -> Vec<Address>;
fn get_reserve(e: Env, asset: Address) -> Reserve;
fn get_positions(e: Env, address: Address) -> Positions;
fn update_status(e: Env) -> u32;
```
`submit` auth: `spender.require_auth(); if from != spender { from.require_auth(); }`

`Request` / `RequestType` (`pool/src/pool/actions.rs`):
```rust
pub struct Request { pub request_type: u32, pub address: Address /* asset or liquidatee */, pub amount: i128 }
pub enum RequestType { Supply = 0, Withdraw = 1, SupplyCollateral = 2, WithdrawCollateral = 3, Borrow = 4, Repay = 5,
  FillUserLiquidationAuction = 6, FillBadDebtAuction = 7, FillInterestAuction = 8, DeleteLiquidationAuction = 9 }
pub struct FlashLoan { pub contract: Address, pub asset: Address, pub amount: i128 }
```
Pool factory (`pool-factory/src/pool_factory.rs`):
```rust
fn deploy(e: Env, admin: Address, name: String, salt: BytesN<32>, oracle: Address,
          backstop_take_rate: u32, max_positions: u32, min_collateral: i128) -> Address;  // admin.require_auth()
```
`ReserveConfig` (`pool/src/storage.rs`): `index, decimals, c_factor, l_factor, util, max_util, r_base, r_one, r_two, r_three, reactivity` (all u32, "scaled expressed in 7 decimals"), `supply_cap: i128`, `enabled: bool`. New reserve configs are queued (`QueuedReserveInit { new_config, unlock_time }`), so adding a reserve is time-locked.

Pool status (`update_status` docs): "1 = backstop active - if the minimum backstop deposit has been reached". Admin "0 = admin active - requires that the backstop threshold is met and less than 50% of backstop deposits are queued for withdrawal". **A new pool can't go active until its backstop threshold is met** (the threshold amount wasn't captured; gap, see the whitepaper's #backstop-threshold). On testnet that means depositing BLND:USDC Comet LP tokens into the backstop for your pool.

## Oracle requirement (verified from source, `pool/src/pool/pool.rs`)
```rust
let oracle_client = PriceFeedClient::new(e, &self.config.oracle);
let price_data = oracle_client.lastprice(&Asset::Stellar(asset.clone())).unwrap_optimized();
if price_data.timestamp + 24 * 60 * 60 < e.ledger().timestamp() || price_data.price <= 0 {
    panic_with_error!(e, PoolError::InvalidPrice);
}
```
The pool needs **one SEP-40 oracle**, keyed by `Asset::Stellar(token_address)`, with a 24h staleness check. That's the hook for a guarded or multi-source oracle, or an RWA NAV oracle (oracles.md).

## JS SDK
`npm install @blend-capital/blend-sdk` (version not captured). `import { PoolContract, RequestType } from '@blend-capital/blend-sdk'`.
```ts
const pool_contract = new PoolContract(poolId);
const op = xdr.Operation.fromXdr(pool_contract.submit({ from: user, spender: user, to: user,
  requests: [{ amount: to_lend, request_type: RequestType.SupplyCollateral, address: asset }] }), 'base64');
```
Read helpers: `Pool.load(network, pool_id)`, `pool.loadOracle()`, `PoolEstimate.build(pool.reserves, pool_oracle)`, `pool.loadUser(user_id)`, `PositionsEstimate.build(...)`, `Backstop.load`, `BackstopPool.load`. Gotcha: you must simulate to populate SorobanData. There is an open js-stellar-base XDR-passing issue (#617).

## Gotchas for lane 1 (RWA collateral)
- RWAs on Stellar often have **allowlist/auth-required or clawback flags**. Resources tab, verbatim: "Some assets are allowlisted or have clawback enabled. Check an asset's flags before you build around it, and always verify the issuer as well as the asset code." A pool contract holding an auth-required asset needs to be authorised by the issuer. On testnet you'd issue your own mock RWA token.
- No fetched page lists a tokenized fund (BENJI, USTRY, CETES, …) as Blend collateral anywhere (gap). RedStone does price BENJI, USTRY, CETES, deJAAA and others on **mainnet** (oracles.md). Templar Precept already runs a **deJAAA/USDC** market on mainnet (templar.md).
- SDF security standards post (https://stellar.org/blog/ecosystem/stellar-defi-security-standards-and-best-practices), via agent: it recommends "price deviation guards, time-weighted averages, multi-source consensus, and circuit breakers" and "Trust no single price feed for liquidation decisions if you can avoid it". Hackathon code should be labelled "not production-ready".
- Past Blend hackathon winners (prior-art.md): Blend Pool Creator (1st), Comet x Hoops Finance (2nd), YieldBack.Cash (3rd).
