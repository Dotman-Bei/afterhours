# Oracles: Reflector, RedStone, Pyth, Chainlink (plus Band and DIA)

Primary source: https://developers.stellar.org/docs/data/oracles/oracle-providers (Chrome, 2026-12-21). Interfaces were read from contract source on GitHub (`gh api`, 2026-12-21). Lane 3 ("oracle price guard") feasibility fuel.

Event guidance (Resources tab, verbatim): "Never trust a single price feed for anything that moves money. Check freshness and the liquidity behind it."

## TESTNET / faucet summary

| Oracle | Model | SEP-40? | TESTNET deployment | Access cost |
|---|---|---|---|---|
| Reflector | push, 5-min ticks (Pulse) | **yes** | **yes**: 3 contracts | Pulse free; Beam prepaid in XRF |
| RedStone | push (deviation 0.01–0.5% / heartbeat 12–24h) | yes on **mainnet**; **testnet has NO SEP-40 contract listed** | **partial**: MultiFeed adapter + BTC/ETH feeds | free to read |
| Chainlink Data Feeds | push, single proxy, `data_id` | **no** ("The proxy is not SEP-40 compatible") | **yes**: testnet proxy | free to read |
| Chainlink Data Streams | pull | no | not listed | "requires an account allowlisted by Chainlink" (gated) |
| Pyth (Pro / Lazer) | pull (signed updates verified on-chain) | no | **yes**: testnet verifier | "receiving the data feeds requires a subscription (a 14-day free trial is available)". Needs a sign-up, so the user decides |
| Band | n/a | n/a | yes | n/a |
| DIA | n/a | n/a | yes (testnet only listed) | n/a |

No faucet is needed to *read* oracles. Simulation or read calls only need a funded source account (Friendbot).

## Contract IDs (verbatim from the oracle-providers page)

### Reflector (SEP-40)
| Address | Data source | Network |
|---|---|---|
| CALI2BYU2JE6WVRUFYTS6MSBNEHGJ35P4AVCZYF3B6QOE3QKOB2PLE6M | Stellar Mainnet DEX | Mainnet |
| CAFJZQWSED6YAWZU3GWRTOCNPPCGBN32L7QV43XX5LZLFTK6JLN34DLN | External CEXs & DEXs | Mainnet |
| CBKGPWGKSKZF52CFHMTRR23TBWTPMRDIYZ4O2P5VS65BMHYH4DXMCJZC | Fiat exchange rates | Mainnet |
| CAVLP5DH2GJPZMVO7IJY4CVOD5MWEFTJFVPD2YY2FQXOQHRGHK4D6HLP | Stellar Mainnet DEX | **Testnet** |
| CCYOZJCOPG34LLQQ7N24YXBM7LL62R7ONMZ3G6WZAAYPB5OYKOMJRN63 | External CEXs & DEXs | **Testnet** |
| CCSSOHTBL3LEWUCBBEB5NJFC2OKFRC74OWEIJIZLRJBGAAU4VMU5NV4W | Fiat exchange rates | **Testnet** |

### RedStone
| Address | Contract | Network |
|---|---|---|
| CBMGLKUQZVSAIL5CPDDAWSUY7MAKXISHMOZEVLMBUWBMFGHRJSR4WYRF | SEP-40 price oracle (supported Stellar assets) | Mainnet |
| CBLEPHLNPTCW3DY2NF5BYCZVECIP2K6YWBA3JDTU3HMQV6AKXB5GKTXA | BTC/USD price feed | Mainnet |
| CBC3S2VH7CM3DLGC62QXM4UD4YKCQULRLENAEEO7ZZ6U4OMZIQ5B777O | ETH/USD price feed | Mainnet |
| CAXRDLYBL7ZNE754UX33XTVGTA7MNTIFWURTFJBTRKHPTNP2P36TU2ZF | XLM/USD price feed | Mainnet |
| CC2GB2TZTX24XIAM375YDWUDXA3PR2GDMNFUL2Z5VNXUMKPPOBES3CXM | USDC/USD price feed | Mainnet |
| CA526Y2NQWGWVVQ7RFFPGAZMU66PSYJ3UC2MTVAV4ZU7OM5BOPHDXUSG | Multi-feed adapter (stores all mainnet MultiFeed prices) | Mainnet |
| CBIHT4HVRIT5OMVLSXZ44J2ZAXYBDDGOSCN3LTN2DOC6SWHDS5IP6BK3 | Multi-feed adapter (BTC, ETH, XLM, USDC, PYUSD, SolvBTC) | **Testnet** |
| CA4ANRUJLWRNEY6JT46LP2O7YM2R7HJWYWWIQUPW3WQEYXTV7GHIPC3L | BTC/USD price feed | **Testnet** |
| CBCT7A5D5SBYUNXYD223N7ODZGENYJPEK32XNVWM3DJ4YFIWQGZUHWIM | ETH/USD price feed | **Testnet** |

RedStone feeds tokenized RWAs (verbatim list excerpt): "Franklin Templeton's BENJI and iBENJI, Etherfuse's CETES, EUROB, GILTS, KTB, MXNe, TESOURO, and USTRY, Ondo's USDY, Centrifuge's deJAAA and deJTRSY ..." This matters for lane 1. The SEP-40 RWA contract is **mainnet only** as listed.

### Pyth verifier
| Address | Network |
|---|---|
| CACZ3GBAKUPIAFRILUFO27J5RUH5GJ2VSJ46LP6GJYSKGDRTQ5MS3HCH | Mainnet |
| CAYFT5JE3UQTKT4Q6ZOZK4FXVYVT6RE3MFC7STA4UB6WAEGBT65MRU52 | **Testnet** |
Crate: `pyth-lazer-stellar-sdk`. "On-chain verification is permissionless; receiving the data feeds requires a subscription (a 14-day free trial is available)." Audited by Zellic.

### Chainlink Data Feeds proxy
| Address | Contract | Network |
|---|---|---|
| CDQBHEUGLDHMSUHG4IH33RJBUTMNCZOT4JIAQR4WZFRDZW6DR6S32ZLZ | Data Feeds proxy (all feeds) | Mainnet |
| CBUF6IADAWPWIDWRTHJNINKXHG2UTIQ6TU2F2HRAXWAI7OT3KJPKK6O4 | Data Feeds proxy (all feeds) | **Testnet** |
"a consumer selects a feed by its 32-byte data_id, which is the Feed ID listed on the Chainlink price feed addresses page with Stellar selected." "Answers are stored at 18 decimal places. Pass 18 as decimals unless Chainlink has approved a reduced precision for the feed." **Gap:** per-feed `data_id` values were not captured. Get them from Chainlink's price-feed addresses page (Stellar).

### Band / DIA
- Band: Mainnet `CCQXWMZVM3KRTXTUPTN53YHL272QGKF32L7XEDNZ2S6OSUFK3NFBGG5M`, Testnet `CBRV5ZEQSSCQ4FFO64OF46I3UASBVEJNE5C2MCFWVIXL4Z7DMD7PJJMF`
- DIA: Testnet `CAEDPEZDRCEJCF73ASC5JGNKCIJDV2QJQSW6DJ6B74MYALBNKCJ5IFP4`

## Entry-point signatures (from source)

### SEP-40, as implemented by Reflector (reflector-network/reflector-contract, `oracle/src/price_oracle.rs`, `types.rs`)
```rust
pub enum Asset { Stellar(Address), Other(Symbol) }
pub struct PriceData { pub price: i128, pub timestamp: u64 }

pub fn base(e: &Env) -> Asset
pub fn decimals(e: &Env) -> u32
pub fn resolution(e: &Env) -> u32            // seconds
pub fn assets(e: &Env) -> Vec<Asset>
pub fn last_timestamp(e: &Env) -> u64         // seconds
pub fn lastprice(e: &Env, asset: Asset) -> Option<PriceData>
pub fn price(e: &Env, asset: Asset, timestamp: u64) -> Option<PriceData>
pub fn prices(e: &Env, asset: Asset, records: u32) -> Option<Vec<PriceData>>
```
README: price is `price/10^decimals`. "**ReflectorPulse** oracles with a uniform 5-minute update interval provide free access to published price feeds". "**ReflectorBeam** oracles ... prepaid time-bound per-asset access purchased with XRF" (`track(sponsor, consumer, assets, amount)` burns XRF). Both are SEP-40 compatible. The newer code also has `expires(asset)` and `extend_asset_ttl(...)`: **asset feeds can expire**, so check `expires` before relying on a feed.

### Chainlink Data Feeds proxy (smartcontractkit/chainlink-stellar, `contracts/common/interfaces/src/data_feeds_proxy.rs`)
```rust
fn latest_round(env: Env, data_id: BytesN<32>, decimals: u32) -> Result<Round, ProxyReadError>;
fn get_round(env: Env, data_id: BytesN<32>, round_id: u64, decimals: u32) -> Result<Round, ProxyReadError>;
fn decimals(env: Env, data_id: BytesN<32>) -> Result<u32, ProxyReadError>;
fn description(env: Env, data_id: BytesN<32>) -> Result<String, ProxyReadError>;
pub struct Round { pub answer: I256, pub round_id: u64, pub timestamp: u64 }
```
Note: the answer is **I256 at 18 decimals**, while SEP-40 uses i128 at oracle decimals, so you have to normalise. Templar docs mention "a Chainlink Data Feeds SEP-40 adapter, written by Chainlink in smartcontractkit/chainlink-stellar" (code hash `b1b6ce1de228fa92f427e0a046ffe54672faa78db12bd7b9e1633c19a80a5e22`, "the code Chainlink deployed on mainnet and testnet"). **Gap:** that adapter's deployed address wasn't captured.

### RedStone (redstone-finance/redstone-oracles-monorepo, `packages/stellar-connector/stellar/contracts/`)
Contracts: `redstone-sep-40`, `redstone-adapter`, `redstone-price-feed`, `router-v0`.
- Price feed (per asset): `read_price(env) -> Result<U256, Error>`, `read_timestamp(env) -> Result<u64, Error>`, `decimals() -> u64`, `feed_id(env) -> Result<String, Error>`, `description(...)`.
- Adapter: `read_prices(env, feed_ids: Vec<String>) -> Result<Vec<U256>, Error>`, `read_timestamp(env, feed_id: String) -> Result<u64, Error>`, `read_price_data_for_feed(env, feed_id: String) -> Result<PriceData, Error>`, `get_prices(env, feed_ids, payload: Bytes)` (pull-style payload verification), `write_prices(env, updater, feed_ids, payload)`.
- Docs page: "Freshness is enforced at read time, so consuming contracts do not need their own staleness checks."
- Note: U256 prices; the `DECIMALS` constant value wasn't captured (gap). Read it with `decimals()` on-chain.

## Blend's oracle expectation (lanes 1 and 3 link up here)
From blend-contracts-v2 `pool/src/pool/pool.rs`: the pool calls SEP-40 `lastprice(&Asset::Stellar(asset))` on its configured oracle and **panics with `InvalidPrice` if `price_data.timestamp + 24*60*60 < ledger.timestamp()` or `price <= 0`**. That 24h staleness check is the pool's only guard. A pool reads exactly **one** oracle address, so a guarded SEP-40 aggregator can be dropped in as a Blend pool's oracle. Templar Precept already does exactly this ("Pool oracle adapter: Translates a Templar proxy oracle price into the SEP-40 format a market reads"). See templar.md and prior-art.md.

## Gotchas
- RedStone SEP-40 is mainnet only. On testnet, a "median of Reflector + RedStone + Chainlink" design must read the RedStone **adapter or per-feed** contracts, which cover only BTC, ETH, XLM, USDC, PYUSD and SolvBTC on testnet.
- Mixed formats: Reflector is i128 at `decimals()` with Asset keys. Chainlink is I256/18-dec keyed by `data_id`. RedStone is U256 keyed by `feed_id` string. Timestamps: Reflector reports seconds (stored in ms internally); check the others.
- Testnet oracle prices may be thin or stale. Reflector's "Stellar Mainnet DEX" testnet feed reads testnet DEX liquidity. Verify that live values move before a demo relies on them.
- Pyth needs a subscription and Chainlink Streams needs an allowlist. Both are sign-up gates for the user to decide on.
