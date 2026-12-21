# Afterhours reference run (testnet)

> Testnet only. Every fund, issuer, transfer agent, NAV publisher and dollar here is a labelled mock (MOCKFUND, TESTUSD). Not audited, not production-ready.

Recorded 2026-12-21T22:49:02.886Z against https://soroban-testnet.stellar.org, ledgers 6373927 to 6373937.

## Contracts

| Contract | ID |
|---|---|
| desk | [CCFJXHEK7EMZIVPW4LXZI24EZ2FFUCZYBZFOK63FM6SJCW7H5RE6JDZK](https://stellar.expert/explorer/testnet/contract/CCFJXHEK7EMZIVPW4LXZI24EZ2FFUCZYBZFOK63FM6SJCW7H5RE6JDZK) |
| navFeed | [CA2IG7T6HTB2HQXZX5ZGWHBZPS4F5BAG5N4UJWBEA3H6X7QK4SBM32WO](https://stellar.expert/explorer/testnet/contract/CA2IG7T6HTB2HQXZX5ZGWHBZPS4F5BAG5N4UJWBEA3H6X7QK4SBM32WO) |
| fundSac | [CAQUGQ4B552ZTSZJIPZUHYSQC4FCNQH3S23SJQR5VQ2GNNG7CDNNRNXB](https://stellar.expert/explorer/testnet/contract/CAQUGQ4B552ZTSZJIPZUHYSQC4FCNQH3S23SJQR5VQ2GNNG7CDNNRNXB) |
| dollarSac | [CD65JXWGQNTPTKMJZ6TPAZG6WGLLOAO3HC24PMBS24DYGO42QWAJXKY3](https://stellar.expert/explorer/testnet/contract/CD65JXWGQNTPTKMJZ6TPAZG6WGLLOAO3HC24PMBS24DYGO42QWAJXKY3) |

## Transactions

| # | Beat | Result | Ledger | Transaction |
|---|---|---|---|---|
| 1 | Issuer sets AUTH_REQUIRED, AUTH_REVOCABLE, AUTH_CLAWBACK_ENABLED (mock fund issuer) | SUCCESS | 6373920 | [30f57fe0e19a4f3d166043a99863582d7ea5ee40ce545ceee73e7428aa2c1266](https://stellar.expert/explorer/testnet/tx/30f57fe0e19a4f3d166043a99863582d7ea5ee40ce545ceee73e7428aa2c1266) |
| 2 | Stellar Asset Contract for MOCKFUND | SUCCESS | 6373921 | [2aa88f18a812e75f924ca29c59d6d1abccf1eff0a768e991733ae2e22950a730](https://stellar.expert/explorer/testnet/tx/2aa88f18a812e75f924ca29c59d6d1abccf1eff0a768e991733ae2e22950a730) |
| 3 | Stellar Asset Contract for TESTUSD | SUCCESS | 6373922 | [92728a855e1c5613e00358c81449425e709fe3d54f679d3dd75a028f6c727092](https://stellar.expert/explorer/testnet/tx/92728a855e1c5613e00358c81449425e709fe3d54f679d3dd75a028f6c727092) |
| 4 | Holders A, B, C trust, are authorized for, and receive MOCKFUND (10,000 / 10,000 / 2,000) | SUCCESS | 6373923 | [2a6d1d5508cc3bdfe6fd22d1427142db240c4aa146ef09b13b267662ad928754](https://stellar.expert/explorer/testnet/tx/2a6d1d5508cc3bdfe6fd22d1427142db240c4aa146ef09b13b267662ad928754) |
| 5 | LP receives 25,000 TESTUSD; the issuer receives 20,000 TESTUSD to settle with | SUCCESS | 6373924 | [861a2a597633b0c8d5ca7e52de2733e7fa6b4a2b2263aae8e17ef0fbf62f4ee5](https://stellar.expert/explorer/testnet/tx/861a2a597633b0c8d5ca7e52de2733e7fa6b4a2b2263aae8e17ef0fbf62f4ee5) |
| 6 | Deploy the NAV feed (issuer-pushed, SEP-40-shaped subset, 7 decimals) | SUCCESS | 6373925 | [1961978872ba673080f8f5b8211de8a8bbb551ca7700d669c3377587b79cffa4](https://stellar.expert/explorer/testnet/tx/1961978872ba673080f8f5b8211de8a8bbb551ca7700d669c3377587b79cffa4) |
| 7 | Issuer publishes NAV 1.0000000 | SUCCESS | 6373926 | [86af87ea6590241939b52c6d1c6a9a2bc81809c5bf00997a4b1b5a881ca608cb](https://stellar.expert/explorer/testnet/tx/86af87ea6590241939b52c6d1c6a9a2bc81809c5bf00997a4b1b5a881ca608cb) |
| 8 | Deploy the desk (fee 10 bps, max NAV age 4 days, max move 100 bps, settle delay 7 days) | SUCCESS | 6373927 | [427c77af5458d01dfd2b50a34e5e409e4452d74bb693c3a67ef1b36c723e93dd](https://stellar.expert/explorer/testnet/tx/427c77af5458d01dfd2b50a34e5e409e4452d74bb693c3a67ef1b36c723e93dd) |
| 9 | Issuer authorizes the desk as a holder: set_authorized(desk, true) | SUCCESS | 6373928 | [9dbfe81cd15bf02f7d955c3d6e5f3ffd1ab5bb03c649af0c08a6108ff516da59](https://stellar.expert/explorer/testnet/tx/9dbfe81cd15bf02f7d955c3d6e5f3ffd1ab5bb03c649af0c08a6108ff516da59) |
| 10 | LP deposits 25000 TESTUSD and receives 25000 LP shares | SUCCESS | 6373929 | [b48bd5d77e5afa8194e045aecf71fdfd5303c52eb41ea9e87c1a1c52a59c0302](https://stellar.expert/explorer/testnet/tx/b48bd5d77e5afa8194e045aecf71fdfd5303c52eb41ea9e87c1a1c52a59c0302) |
| 11 | Holder A sells 10000 MOCKFUND and receives 9990 TESTUSD | SUCCESS | 6373930 | [354024e066f7fbb83ce3129f43555156e5faf528865c9110422d539f6440886f](https://stellar.expert/explorer/testnet/tx/354024e066f7fbb83ce3129f43555156e5faf528865c9110422d539f6440886f) |
| 12 | Issuer freezes holder B (setTrustLineFlags authorized: false) | SUCCESS | 6373931 | [9ad4258583061683d804176568eb993fbcf4e2b001271fd142c662fbb5aa208f](https://stellar.expert/explorer/testnet/tx/9ad4258583061683d804176568eb993fbcf4e2b001271fd142c662fbb5aa208f) |
| 13 | Holder B's pre-signed exit fails on-chain: SellerNotAuthorized | FAILED: SellerNotAuthorized (#4, tx-diagnostics) | 6373932 | [641a3b0e34b678f224bfe148a7b2529531f45357088a37ac4a041c4fcc751019](https://stellar.expert/explorer/testnet/tx/641a3b0e34b678f224bfe148a7b2529531f45357088a37ac4a041c4fcc751019) |
| 14 | Holder C sells 2000 MOCKFUND and receives 1998 TESTUSD | SUCCESS | 6373933 | [afe1361db596651ed1f164169f7987898af22c302dabd9a1fd4aebbfd8b22f5e](https://stellar.expert/explorer/testnet/tx/afe1361db596651ed1f164169f7987898af22c302dabd9a1fd4aebbfd8b22f5e) |
| 15 | Issuer publishes NAV 1.0002 (simulated next business day) | SUCCESS | 6373934 | [c089d39c21f5f203c67fcc5efdb7cba0fefe073dbbe5a5b4ec3dbd1ded409559](https://stellar.expert/explorer/testnet/tx/c089d39c21f5f203c67fcc5efdb7cba0fefe073dbbe5a5b4ec3dbd1ded409559) |
| 16 | redeem_inventory(12000) burns the shares at the issuer and books 12002.4 TESTUSD due (id 1) | SUCCESS | 6373935 | [98a192b47cafc00ab630bc26633d0f907755015fb2accbf2d3a2f705eaff6c84](https://stellar.expert/explorer/testnet/tx/98a192b47cafc00ab630bc26633d0f907755015fb2accbf2d3a2f705eaff6c84) |
| 17 | Issuer settles redemption 1: 12002.4 TESTUSD | SUCCESS | 6373936 | [e2bbbaf243e7228defb2b5c0ad52e0ca53e28645d9d463fd9f6f2095996297d1](https://stellar.expert/explorer/testnet/tx/e2bbbaf243e7228defb2b5c0ad52e0ca53e28645d9d463fd9f6f2095996297d1) |
| 18 | LP withdraws 25000 LP shares for 25014.3999999 TESTUSD | SUCCESS | 6373937 | [059309e47cacf347bcb8f34c0a15faa029cc7bedc1222f71830a91eb645aecdd](https://stellar.expert/explorer/testnet/tx/059309e47cacf347bcb8f34c0a15faa029cc7bedc1222f71830a91eb645aecdd) |

## LP result

- Deposited 25000 TESTUSD, withdrew 25014.3999999 TESTUSD.
- Profit 14.3999999 TESTUSD (exit fees plus one simulated day of NAV accrual).
- LP share value 1 -> 1.000576 TESTUSD.

Issuer redemption window: next business day. Afterhours: 1 ledger.

## Console output

```text
AFTERHOURS: Testnet only. Every fund, issuer, transfer agent, NAV publisher and dollar here is a labelled mock (MOCKFUND, TESTUSD). Not audited, not production-ready.

1. Setup (mocks)
  funded operator GCYTPJ4VU6W44GZBEQ7ACYC4YXZSGBX6Y27MSYVCARIQDYDD3OODEIPW
  funded issuer GDJK74FQCXUBCPAXKUHBPTJKOZXDDBERX25S6NNXEQY7MQOJZVDWUBBD
  funded dollarIssuer GBG35RDO4TRNOHYIQNWCGEYKOB3R3VCJI7BPRSG7VF4PRNGJ4BB2CCEB
  funded lp GBCJGW7RKJ5LITG5AP7XKD6FU7V6FNRXEAAPY3KTJ7FOSYW25POHMQ5X
  funded holderA GDC7YRQVFFSXJ7MBSG5DEX7TCFZSVSXLRPREYRYZIEKILFZNEEU5VE75
  funded holderB GBKKRWTTP7J5BD7EKZOK5MCOKTSLQOO34EOBNO6XR4PM6N3LKIKINTTZ
  funded holderC GDFD27HOX4FHCMXUHMKIJWGVV554RP5C5DZIBTNWVQCTRVAGKDPIABN6
  ok     Issuer sets AUTH_REQUIRED, AUTH_REVOCABLE, AUTH_CLAWBACK_ENABLED (mock fund issuer)
         https://stellar.expert/explorer/testnet/tx/30f57fe0e19a4f3d166043a99863582d7ea5ee40ce545ceee73e7428aa2c1266
  ok     Stellar Asset Contract for MOCKFUND
         https://stellar.expert/explorer/testnet/tx/2aa88f18a812e75f924ca29c59d6d1abccf1eff0a768e991733ae2e22950a730
  ok     Stellar Asset Contract for TESTUSD
         https://stellar.expert/explorer/testnet/tx/92728a855e1c5613e00358c81449425e709fe3d54f679d3dd75a028f6c727092
  ok     Holders A, B, C trust, are authorized for, and receive MOCKFUND (10,000 / 10,000 / 2,000)
         https://stellar.expert/explorer/testnet/tx/2a6d1d5508cc3bdfe6fd22d1427142db240c4aa146ef09b13b267662ad928754
  ok     LP receives 25,000 TESTUSD; the issuer receives 20,000 TESTUSD to settle with
         https://stellar.expert/explorer/testnet/tx/861a2a597633b0c8d5ca7e52de2733e7fa6b4a2b2263aae8e17ef0fbf62f4ee5

2. Deploy from the committed wasm
  ok     Deploy the NAV feed (issuer-pushed, SEP-40-shaped subset, 7 decimals)
         https://stellar.expert/explorer/testnet/tx/1961978872ba673080f8f5b8211de8a8bbb551ca7700d669c3377587b79cffa4
  ok     Issuer publishes NAV 1.0000000
         https://stellar.expert/explorer/testnet/tx/86af87ea6590241939b52c6d1c6a9a2bc81809c5bf00997a4b1b5a881ca608cb
  ok     Deploy the desk (fee 10 bps, max NAV age 4 days, max move 100 bps, settle delay 7 days)
         https://stellar.expert/explorer/testnet/tx/427c77af5458d01dfd2b50a34e5e409e4452d74bb693c3a67ef1b36c723e93dd
  ok     params() and config() read back exactly as sent
  ok     Issuer authorizes the desk as a holder: set_authorized(desk, true)
         https://stellar.expert/explorer/testnet/tx/9dbfe81cd15bf02f7d955c3d6e5f3ffd1ab5bb03c649af0c08a6108ff516da59

3. The LP funds the desk
  ok     LP deposits 25000 TESTUSD and receives 25000 LP shares
         https://stellar.expert/explorer/testnet/tx/b48bd5d77e5afa8194e045aecf71fdfd5303c52eb41ea9e87c1a1c52a59c0302

4. Holder A exits, any day, any hour
  ok     Holder A sells 10000 MOCKFUND and receives 9990 TESTUSD
         https://stellar.expert/explorer/testnet/tx/354024e066f7fbb83ce3129f43555156e5faf528865c9110422d539f6440886f
         Issuer redemption window: next business day
         Afterhours: 1 ledger (ledger 6373930)

5. The issuer freezes holder B after B signed an exit
         Holder B signed an exit of 10,000 MOCKFUND while still authorized
  ok     Issuer freezes holder B (setTrustLineFlags authorized: false)
         https://stellar.expert/explorer/testnet/tx/9ad4258583061683d804176568eb993fbcf4e2b001271fd142c662fbb5aa208f
  FAILED Holder B's pre-signed exit fails on-chain: SellerNotAuthorized
         https://stellar.expert/explorer/testnet/tx/641a3b0e34b678f224bfe148a7b2529531f45357088a37ac4a041c4fcc751019
         decoded Error(Contract, #4) = SellerNotAuthorized from tx-diagnostics

6. Everyone else is unaffected
  ok     Holder C sells 2000 MOCKFUND and receives 1998 TESTUSD
         https://stellar.expert/explorer/testnet/tx/afe1361db596651ed1f164169f7987898af22c302dabd9a1fd4aebbfd8b22f5e

7. Simulated next business day (labelled)
  ok     Issuer publishes NAV 1.0002 (simulated next business day)
         https://stellar.expert/explorer/testnet/tx/c089d39c21f5f203c67fcc5efdb7cba0fefe073dbbe5a5b4ec3dbd1ded409559

8. The desk refills through the issuer's own redemption rail
  ok     redeem_inventory(12000) burns the shares at the issuer and books 12002.4 TESTUSD due (id 1)
         https://stellar.expert/explorer/testnet/tx/98a192b47cafc00ab630bc26633d0f907755015fb2accbf2d3a2f705eaff6c84

9. Settlement (simulated next business day)
  ok     Issuer settles redemption 1: 12002.4 TESTUSD
         https://stellar.expert/explorer/testnet/tx/e2bbbaf243e7228defb2b5c0ad52e0ca53e28645d9d463fd9f6f2095996297d1

10. The LP's result
  ok     LP withdraws 25000 LP shares for 25014.3999999 TESTUSD
         https://stellar.expert/explorer/testnet/tx/059309e47cacf347bcb8f34c0a15faa029cc7bedc1222f71830a91eb645aecdd
         LP share value 1 -> 1.000576 TESTUSD
         LP profit 14.3999999 TESTUSD (exit fees plus one simulated day of NAV accrual)

11. Summary
  desk      CCFJXHEK7EMZIVPW4LXZI24EZ2FFUCZYBZFOK63FM6SJCW7H5RE6JDZK  https://stellar.expert/explorer/testnet/contract/CCFJXHEK7EMZIVPW4LXZI24EZ2FFUCZYBZFOK63FM6SJCW7H5RE6JDZK
  navFeed   CA2IG7T6HTB2HQXZX5ZGWHBZPS4F5BAG5N4UJWBEA3H6X7QK4SBM32WO  https://stellar.expert/explorer/testnet/contract/CA2IG7T6HTB2HQXZX5ZGWHBZPS4F5BAG5N4UJWBEA3H6X7QK4SBM32WO
  fundSac   CAQUGQ4B552ZTSZJIPZUHYSQC4FCNQH3S23SJQR5VQ2GNNG7CDNNRNXB  https://stellar.expert/explorer/testnet/contract/CAQUGQ4B552ZTSZJIPZUHYSQC4FCNQH3S23SJQR5VQ2GNNG7CDNNRNXB
  dollarSac CD65JXWGQNTPTKMJZ6TPAZG6WGLLOAO3HC24PMBS24DYGO42QWAJXKY3  https://stellar.expert/explorer/testnet/contract/CD65JXWGQNTPTKMJZ6TPAZG6WGLLOAO3HC24PMBS24DYGO42QWAJXKY3
  18 transactions; every link is above.
  Issuer redemption window: next business day. Afterhours: 1 ledger.
```
