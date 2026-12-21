# SAC and SDK testnet probe

Ran 2026-12-21T21:52:52.449Z against https://soroban-testnet.stellar.org (testnet) with @stellar/stellar-sdk 17.4.0.
Probe asset `AHPROBE` issued by `GBZD56RHBANWEUQUW6IWSZMAOZ5MFTNZO3C7XD5SXCAHVWFERUL2WHVU`, SAC `CCHYG2GOQMQSOEALBUDECLIACXXRHJ46YC2TRG53BYB5CI4OHHRLYNJT`;
stand-in desk address `CD3YWUAV32ORE7CDXGUUFZIWXRVPUGBK2JB6HANPKZZELRHIDIUED77V` (a random contract address with no code).

| # | Claim | Expected | Observed | Result | Transactions |
|---|---|---|---|---|---|
| P1 | A contract address's balance of an AUTH_REQUIRED asset | authorized(C) reads false; a mint to C is refused; set_authorized(C, true) creates the entry; a mint then succeeds | authorized before: false; first mint: refused in simulation (HostError: Error(Contract, #11)); authorized after set_authorized: true; balance after mint: 1000 | confirmed | [27bb4d2c](https://stellar.expert/explorer/testnet/tx/27bb4d2c4b4323d8334816dd4eebf1929d9bbed8324ad824ee523d080f19a633) [7baacf44](https://stellar.expert/explorer/testnet/tx/7baacf44aa40c00047ed177052637ef715ae99dd8906947ce203319dadbd4be3) |
| P2 | Clawback on a contract balance | clawback(C, n) succeeds when the issuer set AUTH_CLAWBACK_ENABLED before the entry was created | clawback(C, 400) succeeded; balance now 600 | confirmed | [ce7137fa](https://stellar.expert/explorer/testnet/tx/ce7137fa88b3bf0693bb3bb082f3bf9ded28dd68e08a109b93a3e7ac2ee6c535) |
| P3 | A SAC transfer to the issuer is the redemption burn | succeeds; the holder's balance falls by exactly the amount (the issuer holds no trustline to credit) | transfer(holder, issuer, 2500) succeeded; holder balance 10000 -> 7500 | confirmed | [82a6b9b2](https://stellar.expert/explorer/testnet/tx/82a6b9b213185b69e1da0a1ff02aed19ef0005ab5d124734787752f835ce322c) [f4414784](https://stellar.expert/explorer/testnet/tx/f4414784853146ee9f7e09ff2f97881103b08ec4357a045c760861eace488d35) |
| P4 | JS SDK 17.4.0 classic ops | three setOptions ops set AUTH_REQUIRED, AUTH_REVOCABLE, AUTH_CLAWBACK_ENABLED (issuer flags read back as 11); setTrustLineFlags({authorized:false}) freezes a holder and SAC authorized then reads false | issuer flags read back as 11; holder authorized before freeze: true; after: false | confirmed | [56a91a48](https://stellar.expert/explorer/testnet/tx/56a91a48a69d4abcc07e3f4fa3590f2cfd83320017c6c4cfca7d2b3fe9114b4d) [da928782](https://stellar.expert/explorer/testnet/tx/da928782858dde52adc9b8f09c32d46e498f202c53361141362a43ee618ec1a9) [996ac3bb](https://stellar.expert/explorer/testnet/tx/996ac3bb2e7fde2e5ec57f776ad499801c4521cd8f4e9774dfe7aab5f1641dbf) |
| P5 | A pre-signed Soroban tx submitted after a freeze | it fails on-chain (status FAILED); the probe records whether the failed tx's diagnostic events carry the contract error | pre-signed transfer status FAILED; diagnostics carry the contract error: true; decoded: #11 via tx-diagnostics | confirmed | [1ee658f5](https://stellar.expert/explorer/testnet/tx/1ee658f59f9546bd362e64810e4e525a1f4524ac09559538d20aff89d9ad7a56) |

## P5 detail

- Failed transaction: [1ee658f59f9546bd362e64810e4e525a1f4524ac09559538d20aff89d9ad7a56](https://stellar.expert/explorer/testnet/tx/1ee658f59f9546bd362e64810e4e525a1f4524ac09559538d20aff89d9ad7a56)
- Diagnostic events carry the contract error: yes
- Decoded: Error(Contract, #11) from tx-diagnostics
- Consequence for the demo's refusal beat: decode from tx-diagnostics.
