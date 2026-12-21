# Afterhours reference run against Circle testnet USDC

> Testnet only. Every fund, issuer, transfer agent, NAV publisher and dollar here is a labelled mock (MOCKFUND, TESTUSD). Not audited, not production-ready. The dollar in this run is Circle's testnet USDC (`CBIELTK6YBZJU5UP2WWQEUCYKLPU6AUNZ2BQ4WWFEIE3USCIHMXQDAMA`); the fund and its issuer are mocks.

Recorded 2026-12-21T23:26:46.326Z. Desk [CAGNZIDORMKUKPYKFM7664MUJULHHTECQZ7OI7A465W2ATYMOTPK7HPQ](https://stellar.expert/explorer/testnet/contract/CAGNZIDORMKUKPYKFM7664MUJULHHTECQZ7OI7A465W2ATYMOTPK7HPQ).

| # | Beat | Result | Ledger | Transaction |
|---|---|---|---|---|
| 1 | Issuer sets AUTH_REQUIRED, AUTH_REVOCABLE, AUTH_CLAWBACK_ENABLED (mock fund issuer) | SUCCESS | 6374382 | [4b46e18e478a2427c41e0d200d06db2992b068b5555e39153d611ffd53b4b11d](https://stellar.expert/explorer/testnet/tx/4b46e18e478a2427c41e0d200d06db2992b068b5555e39153d611ffd53b4b11d) |
| 2 | Stellar Asset Contract for MOCKFUND | SUCCESS | 6374383 | [612369b6bf3e444ea28266762ecd2bc114a10197f86f50024c94c5e86d5fcba4](https://stellar.expert/explorer/testnet/tx/612369b6bf3e444ea28266762ecd2bc114a10197f86f50024c94c5e86d5fcba4) |
| 3 | Holder trusts MOCKFUND and Circle USDC, is authorized, and receives 10 MOCKFUND | SUCCESS | 6374384 | [b9dfee266d436d13467c9dfec8cb3363b99b82eb985323500c066742c4fd8c8b](https://stellar.expert/explorer/testnet/tx/b9dfee266d436d13467c9dfec8cb3363b99b82eb985323500c066742c4fd8c8b) |
| 4 | Deploy the NAV feed (issuer-pushed, SEP-40-shaped subset, 7 decimals) | SUCCESS | 6374385 | [67640c8d847ca9afa6e9f4ed94b697f7202f8bf930fc9ff1b9ae76b4dfd07f2f](https://stellar.expert/explorer/testnet/tx/67640c8d847ca9afa6e9f4ed94b697f7202f8bf930fc9ff1b9ae76b4dfd07f2f) |
| 5 | Issuer publishes NAV 1.0000000 | SUCCESS | 6374386 | [f1089d320083f8f66f080dd63900f4c78b8960b1324246403c92d61f7915c885](https://stellar.expert/explorer/testnet/tx/f1089d320083f8f66f080dd63900f4c78b8960b1324246403c92d61f7915c885) |
| 6 | Deploy the desk (fee 10 bps, max NAV age 4 days, max move 100 bps, settle delay 7 days) | SUCCESS | 6374387 | [93e9b562b613cb02d2c13c5c265f3da8aa76c5e9c7dd4617d1221846871a7ba0](https://stellar.expert/explorer/testnet/tx/93e9b562b613cb02d2c13c5c265f3da8aa76c5e9c7dd4617d1221846871a7ba0) |
| 7 | Issuer authorizes the desk as a holder: set_authorized(desk, true) | SUCCESS | 6374388 | [0e4591c99db427afd27ce550a97ba996a3c122d390dd65410bdd970fd5889f7b](https://stellar.expert/explorer/testnet/tx/0e4591c99db427afd27ce550a97ba996a3c122d390dd65410bdd970fd5889f7b) |
| 8 | Burner LP deposits 10 Circle USDC | SUCCESS | 6374389 | [490c3bbcfbfebdd184016d348e3bdbf4dcd5e780ef9176b3708fe399b0a1d27e](https://stellar.expert/explorer/testnet/tx/490c3bbcfbfebdd184016d348e3bdbf4dcd5e780ef9176b3708fe399b0a1d27e) |
| 9 | Holder sells 5 MOCKFUND for 4.995 Circle USDC | SUCCESS | 6374390 | [75f255293870ed914c18aa00103012c8e192c21ac5cc0721de73be0db50d811d](https://stellar.expert/explorer/testnet/tx/75f255293870ed914c18aa00103012c8e192c21ac5cc0721de73be0db50d811d) |

```text
AFTERHOURS (Circle USDC run): Testnet only. Every fund, issuer, transfer agent, NAV publisher and dollar here is a labelled mock (MOCKFUND, TESTUSD). Not audited, not production-ready.
  burner LP GCBGKWR77C2RFFAPINQXBOU5KGXEW4CH4H7ERZESZAQYF6MLO64CEPUK
  funded operator GDZUHUGBG7X74PBUC6P4YBV7LGF5YIDW7ZEHQQ5I7Y5R4K6H6VJ5D2DZ
  funded issuer GAP5FWN5TPBI43UO65WAVDIVD46SHD3EPINH54QCRIYMX4AS3PNCPBZY
  funded holderA GDQ5SYLSS2AOGCQIP3QECQSD463BKXNG6IW7SOK2THTSHDRL3ON7PAIU
  ok     Issuer sets AUTH_REQUIRED, AUTH_REVOCABLE, AUTH_CLAWBACK_ENABLED (mock fund issuer)
         https://stellar.expert/explorer/testnet/tx/4b46e18e478a2427c41e0d200d06db2992b068b5555e39153d611ffd53b4b11d
  ok     Stellar Asset Contract for MOCKFUND
         https://stellar.expert/explorer/testnet/tx/612369b6bf3e444ea28266762ecd2bc114a10197f86f50024c94c5e86d5fcba4
  ok     Holder trusts MOCKFUND and Circle USDC, is authorized, and receives 10 MOCKFUND
         https://stellar.expert/explorer/testnet/tx/b9dfee266d436d13467c9dfec8cb3363b99b82eb985323500c066742c4fd8c8b
  ok     Deploy the NAV feed (issuer-pushed, SEP-40-shaped subset, 7 decimals)
         https://stellar.expert/explorer/testnet/tx/67640c8d847ca9afa6e9f4ed94b697f7202f8bf930fc9ff1b9ae76b4dfd07f2f
  ok     Issuer publishes NAV 1.0000000
         https://stellar.expert/explorer/testnet/tx/f1089d320083f8f66f080dd63900f4c78b8960b1324246403c92d61f7915c885
  ok     Deploy the desk (fee 10 bps, max NAV age 4 days, max move 100 bps, settle delay 7 days)
         https://stellar.expert/explorer/testnet/tx/93e9b562b613cb02d2c13c5c265f3da8aa76c5e9c7dd4617d1221846871a7ba0
  ok     params() and config() read back exactly as sent
  ok     Issuer authorizes the desk as a holder: set_authorized(desk, true)
         https://stellar.expert/explorer/testnet/tx/0e4591c99db427afd27ce550a97ba996a3c122d390dd65410bdd970fd5889f7b
  ok     Burner LP deposits 10 Circle USDC
         https://stellar.expert/explorer/testnet/tx/490c3bbcfbfebdd184016d348e3bdbf4dcd5e780ef9176b3708fe399b0a1d27e
  ok     Holder sells 5 MOCKFUND for 4.995 Circle USDC
         https://stellar.expert/explorer/testnet/tx/75f255293870ed914c18aa00103012c8e192c21ac5cc0721de73be0db50d811d
```
