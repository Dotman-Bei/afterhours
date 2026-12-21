# Templar: Precept (institutional isolated lending markets)

Sources (Chrome, 2026-12-21; the web-fetch agent got HTTP 429 earlier):
- https://www.templarfi.org/blog/precept
- https://docs.precept.templarfi.org/ (index), `/official-markets.html`, `/developers/contracts.html`
- github.com/Templar-Protocol/precept (`gh api`): MIT, `registry/testnet.jsonl`

## TESTNET / faucet summary
- **Mainnet: live.** Launch markets "XLM/USDC", "deJAAA/USDC", "Gami earnUSDC/USDC".
- **TESTNET deployment: yes.** `registry/testnet.jsonl` lists an active set, `"deployment":"market-invariants-20261005T104817Z"`, deployed 2026-10-05. Roles, verbatim IDs:
  - pool `CBQWPVI5T2TETXETWOEIHKXCKP4A3LZHPQ34APOWTWIFX5JH33HFZCM3` (assets: stable `CDS3FBMY…NPMJM`, xlm `CCW4TSDZ…QBAB`, weth `CAQIYP3K…SS5L`)
  - pool_factory `CCKFOR2GOYILROE2YPALOY5HGHN4G7KCXDMRM7IRQFHOZBANLN77OIVH`
  - backstop `CC3K4FGVLG73QLHBCUGQ6MYPEUXLCHGTZGZUOSYSHDYAH4UFIAY436XZ`
  - emitter `CDNJXNGELAWU5FVALHESBDBWTFA2R77GVK64ABP272VOBTVEI2JOHJCU`
  - comet `CDUV4CYYNFNDUFLKNQECNQVKKA7RLKGJCBOXPSRGUTUFMTTHTIPGZ2T5`
  - pool_oracle_adapter `CDR6O5ZBPPUO4PUJOBAOY6H6OKE2MK7BDSMXOTFC7CNZYBLZXCS4KHAS` (→ proxy_runtime)
  - proxy_runtime `CAC7RALN4C3Z2WDN2PK24MNX4M4CDAR7YGXTEJT5242KCPLKBJPWYKPO`, proxy_governance `CCVGH4CRHGMEATNKYZXYERRIPW2BRDOTBXCA5QTYA2TAFKPFWUHBIPYA`
  - price_source ×3: `CA6LN5UB…TOEQH`, `CBMBP2WI…34EGE`, `CDYOJV5D…E3VUHJ`
  - tokens: stable `CDS3FBMY3W4PWIMXG2SIF4BLZ7ZUZSTQCX4CTSVBSBKDBIJAME3NPMJM`, xlm `CCW4TSDZGDFIIXPYEQOIOFNF7JTRDF3NBSIE47TG2LVAK4NS64K3QBAB`, weth `CAQIYP3KI73CPEGHXSU5TH6Q2BDHAORHUU5WDVST4TATCW47R7OZSS5L`, blnd `CCMO25XKHCOV4MXD2YU4SHZD7AKQ4Y4MOBEWWDAFHNJBFHPHNMNNSVBK`
  - Confidence: medium. The deployment name suggests an invariant-test fixture, not a public sandbox. The tokens are Templar's own mocks, and the full IDs are in the jsonl file.
- **Faucet: none documented.** Mainnet has 43 active registry lines (not reproduced here).

## What it is (blog, verbatim excerpts)
- "Precept is live on Stellar. It is lending infrastructure for institutions that configure their own rules. Each market is isolated and has its own rules."
- "A market's precepts set its collateral, borrow asset, LTV limit, and oracle set."
- "Fixed rules after launch. ... the market admin cannot change parameters, raise caps, change the oracle, or set fees."

## Architecture (docs /developers/contracts.html; summary)
A **Blend-lineage** stack:
- Pool (holds reserves, positions and auctions; not upgradeable)
- Pool factory
- **Pool oracle adapter**: "Translates a Templar proxy oracle price into the SEP-40 format a market reads. It has no owner"
- Backstop: "Required for activation, with insurance and rewards switched off"
- Emitter

The live-state CLI calls on the official-markets page (`get_config`, `get_admin`, `get_reserve_list`, `get_reserve --asset`) match Blend's pool interface (blend.md). **Integrate with a Precept pool as you would a Blend v2 pool** (`submit` with `Request`s). Docs page "Integrate with a market" (`/developers/integrate.html`) was **not fetched (gap)**.

## Oracle protection: direct prior art for lane 3 (blog, verbatim excerpts)
- "Precept reads prices from a proxy oracle aggregator, not from one source. Each feed can include multiple independent sources, such as Chainlink, Pyth, and RedStone. The aggregator uses the median, so one bad source cannot move the price outside the range of the others. Halborn audited the aggregator."
- "On-chain circuit breakers block a feed when its price moves past set limits. The aggregator rejects stale prices. An operator can also stop a feed by hand if a price is wrong."
- Proxy oracle source: `Templar-Protocol/contracts` (governed, upgradeable).

## Roadmap (Precept v1.0, target Q2 2027; verbatim items)
"Permissionless markets", "Optional no-rehypothecation", "Compliance hooks ... Predicate, an issuer-run contract, or a ZK eligibility proof for KYC, investor class, or jurisdiction", "Issuer controls and asset integrity ... Issuers publish ongoing NAV, custody, and authenticity attestations", "Permissioned curated vaults, fixed-duration loans, PT/YT support, and confidential token deposits and withdrawals".
→ Anything idea-forge proposes in these areas competes with a funded roadmap. Being complementary (built on Precept/Blend) is safer than duplicating it.

## Gotchas
- "Anyone can deploy a market with a similar name, and names and token symbols prove nothing." Verify addresses.
- App vs contract limits: "the app stops borrowers at a lower loan-to-value than the contract does".
- Market creation today is "Create a market with a pull request" (curated), not permissionless.
- Risk dashboard `http://data.precept.templarfi.org/`. The analytics API `api.templarfi.org` needs a curator API key (gated).
