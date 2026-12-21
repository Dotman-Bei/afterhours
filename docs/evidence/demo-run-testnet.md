# Afterhours reference run (testnet)

> Testnet only. Every fund, issuer, transfer agent, NAV publisher and dollar here is a labelled mock (MOCKFUND, TESTUSD). Not audited, not production-ready.

Recorded 2026-12-21T23:11:08.358Z against https://soroban-testnet.stellar.org, ledgers 6374192 to 6374202.

## Contracts

| Contract | ID |
|---|---|
| desk | [CAG6KFGCBITLHHLXB52UHJGCGWZHM2EIA7RGAJNFGBL4YPHI3ROJO5IC](https://stellar.expert/explorer/testnet/contract/CAG6KFGCBITLHHLXB52UHJGCGWZHM2EIA7RGAJNFGBL4YPHI3ROJO5IC) |
| navFeed | [CDROWEQQVPMMS3DPXOUOTZBACVYFEIZ263IZSEIR5L2RGTMSRDFPSQOC](https://stellar.expert/explorer/testnet/contract/CDROWEQQVPMMS3DPXOUOTZBACVYFEIZ263IZSEIR5L2RGTMSRDFPSQOC) |
| fundSac | [CA4LIP7BT5IRYGS5KN74NBJPFALFH3Q7VKGYUKGZ6BSJIWLHMR5K6MTB](https://stellar.expert/explorer/testnet/contract/CA4LIP7BT5IRYGS5KN74NBJPFALFH3Q7VKGYUKGZ6BSJIWLHMR5K6MTB) |
| dollarSac | [CCIE3WR4R45VGSN75ZJDW7WW2VNN546E2HPCOEAHAP763AOKONRTCMRW](https://stellar.expert/explorer/testnet/contract/CCIE3WR4R45VGSN75ZJDW7WW2VNN546E2HPCOEAHAP763AOKONRTCMRW) |

## Transactions

| # | Beat | Result | Ledger | Transaction |
|---|---|---|---|---|
| 1 | Issuer sets AUTH_REQUIRED, AUTH_REVOCABLE, AUTH_CLAWBACK_ENABLED (mock fund issuer) | SUCCESS | 6374184 | [af57161f9906c5d793a944a288f069a3958a5adac03fb861e32413a7c7d2863e](https://stellar.expert/explorer/testnet/tx/af57161f9906c5d793a944a288f069a3958a5adac03fb861e32413a7c7d2863e) |
| 2 | Stellar Asset Contract for MOCKFUND | SUCCESS | 6374185 | [8bda93eff9595f2d56cf711ff3c425fd86d63e8189d99f24deae5193d2b02717](https://stellar.expert/explorer/testnet/tx/8bda93eff9595f2d56cf711ff3c425fd86d63e8189d99f24deae5193d2b02717) |
| 3 | Stellar Asset Contract for TESTUSD | SUCCESS | 6374186 | [ee7c1ab17ad075c8c594a13d13b4557921fc18b9cdd3df12ffc978fc64459753](https://stellar.expert/explorer/testnet/tx/ee7c1ab17ad075c8c594a13d13b4557921fc18b9cdd3df12ffc978fc64459753) |
| 4 | Holders A, B, C trust, are authorized for, and receive MOCKFUND (10,000 / 10,000 / 2,000) | SUCCESS | 6374187 | [1c87af475210db83b2cd1b2cc38f9d3f9322d91f2348f82afc22f23a28d5bc38](https://stellar.expert/explorer/testnet/tx/1c87af475210db83b2cd1b2cc38f9d3f9322d91f2348f82afc22f23a28d5bc38) |
| 5 | LP receives 25,000 TESTUSD; the issuer receives 20,000 TESTUSD to settle with | SUCCESS | 6374188 | [80df624da1afc2761c52d9385735ceba552ed837e58bbf0126947630ef0f7b7d](https://stellar.expert/explorer/testnet/tx/80df624da1afc2761c52d9385735ceba552ed837e58bbf0126947630ef0f7b7d) |
| 6 | Upload desk wasm | SUCCESS | 6374189 | [1e7df4799948417e558420300468e751d406d0d52df7a157d13ecbadea3220ae](https://stellar.expert/explorer/testnet/tx/1e7df4799948417e558420300468e751d406d0d52df7a157d13ecbadea3220ae) |
| 7 | Deploy the NAV feed (issuer-pushed, SEP-40-shaped subset, 7 decimals) | SUCCESS | 6374190 | [d5c9e290ee3fedf95fe97e403e30292cb5a158bf65a71d6f97a829ff89f278fd](https://stellar.expert/explorer/testnet/tx/d5c9e290ee3fedf95fe97e403e30292cb5a158bf65a71d6f97a829ff89f278fd) |
| 8 | Issuer publishes NAV 1.0000000 | SUCCESS | 6374191 | [09ae0fd7cd5e6c4fb400ff7686d925a3af032b2086e59b5b6723f72e00e5b32a](https://stellar.expert/explorer/testnet/tx/09ae0fd7cd5e6c4fb400ff7686d925a3af032b2086e59b5b6723f72e00e5b32a) |
| 9 | Deploy the desk (fee 10 bps, max NAV age 4 days, max move 100 bps, settle delay 7 days) | SUCCESS | 6374192 | [724568a09a7b9cc66f5b8f30e728784b9bd2269bedd758c7236614820d7e60eb](https://stellar.expert/explorer/testnet/tx/724568a09a7b9cc66f5b8f30e728784b9bd2269bedd758c7236614820d7e60eb) |
| 10 | Issuer authorizes the desk as a holder: set_authorized(desk, true) | SUCCESS | 6374193 | [746d615e0660a4d28d37967b045a6217120ce6549d5c8f2703e5284d1e09d8b7](https://stellar.expert/explorer/testnet/tx/746d615e0660a4d28d37967b045a6217120ce6549d5c8f2703e5284d1e09d8b7) |
| 11 | LP deposits 25000 TESTUSD and receives 25000 LP shares | SUCCESS | 6374194 | [d334334d8a08f153f8cc9ca292c2e9423b43b20a7b43452d0ea784d46efb5539](https://stellar.expert/explorer/testnet/tx/d334334d8a08f153f8cc9ca292c2e9423b43b20a7b43452d0ea784d46efb5539) |
| 12 | Holder A sells 10000 MOCKFUND and receives 9990 TESTUSD | SUCCESS | 6374195 | [a5f400a3483c48b3605d542d22153f933266d28aa8fe0b852bd3025ee65c1f76](https://stellar.expert/explorer/testnet/tx/a5f400a3483c48b3605d542d22153f933266d28aa8fe0b852bd3025ee65c1f76) |
| 13 | Issuer freezes holder B (setTrustLineFlags authorized: false) | SUCCESS | 6374196 | [b88b648d7853e4f8f5d3ced4155675ce2ea68e387fe18e44dff4f46e6bb7e654](https://stellar.expert/explorer/testnet/tx/b88b648d7853e4f8f5d3ced4155675ce2ea68e387fe18e44dff4f46e6bb7e654) |
| 14 | Holder B's pre-signed exit fails on-chain: SellerNotAuthorized | FAILED: SellerNotAuthorized (#4, tx-diagnostics) | 6374197 | [ca6f98c7d8e33250de27f4fbb94a70e4851235a2f81841391bd91de8d4d20d09](https://stellar.expert/explorer/testnet/tx/ca6f98c7d8e33250de27f4fbb94a70e4851235a2f81841391bd91de8d4d20d09) |
| 15 | Holder C sells 2000 MOCKFUND and receives 1998 TESTUSD | SUCCESS | 6374198 | [462661fffdcc86659c154795f6f1361d3d511785d044e0d3aa33ef85523aaf47](https://stellar.expert/explorer/testnet/tx/462661fffdcc86659c154795f6f1361d3d511785d044e0d3aa33ef85523aaf47) |
| 16 | Issuer publishes NAV 1.0002 (simulated next business day) | SUCCESS | 6374199 | [c31718b9614309ae6fbc98d372e273284e6c05fb416d5ade87e2563eac6cceb2](https://stellar.expert/explorer/testnet/tx/c31718b9614309ae6fbc98d372e273284e6c05fb416d5ade87e2563eac6cceb2) |
| 17 | redeem_inventory(12000) burns the shares at the issuer and books 12002.4 TESTUSD due (id 1) | SUCCESS | 6374200 | [48fbdb2e10d3db0cce91a6963469f5d58ff9f3dc175b91f7b3267860f580888f](https://stellar.expert/explorer/testnet/tx/48fbdb2e10d3db0cce91a6963469f5d58ff9f3dc175b91f7b3267860f580888f) |
| 18 | Issuer settles redemption 1: 12002.4 TESTUSD | SUCCESS | 6374201 | [59cee44960e3fc8e71b440b1719c4ed9373fe0663cd6d6638c4d4d75d868330c](https://stellar.expert/explorer/testnet/tx/59cee44960e3fc8e71b440b1719c4ed9373fe0663cd6d6638c4d4d75d868330c) |
| 19 | LP withdraws 25000 LP shares for 25014.3999999 TESTUSD | SUCCESS | 6374202 | [200bbc48176dcc1fc2bba78a8510c5d26e09ab33f64783ce3e20bddb8b34daad](https://stellar.expert/explorer/testnet/tx/200bbc48176dcc1fc2bba78a8510c5d26e09ab33f64783ce3e20bddb8b34daad) |

## LP result

- Deposited 25000 TESTUSD, withdrew 25014.3999999 TESTUSD.
- Profit 14.3999999 TESTUSD (exit fees plus one simulated day of NAV accrual).
- LP share value 1 -> 1.000576 TESTUSD.

Issuer redemption window: next business day. Afterhours: 1 ledger.

## Console output

```text
AFTERHOURS: Testnet only. Every fund, issuer, transfer agent, NAV publisher and dollar here is a labelled mock (MOCKFUND, TESTUSD). Not audited, not production-ready.

1. Setup (mocks)
  funded operator GDRUE42XIQTULHYSTXLZOGGCL5ASEJ3K3Q2RGDHTEP5HNIIZR7C3CZG7
  funded issuer GD2OVPUHXJRN7BEXRUIXY5C6SCR3ETX2F2WRGBEVXOQCPEVWFV5CABD5
  funded dollarIssuer GCL2F2TAN2QFHMWPTS7GX6QNKD4EZ4OAXSS6PYNZKZX4DQWHDCKCV2SR
  funded lp GAJPI2IA5HM2R3RUVD2P7GDN4NTPM6M2HB52FDZCYV3ARUSHV6KBW2RG
  funded holderA GACI6X5KSFK4D5UPPYG6SDFZWDV2CHTTA45LS3G7YG7PD5GAWHVFV5VA
  funded holderB GDDRRSLJ4T4F37LL3BYKIZSPEG72NZMFJWBTNBORCJJOG27FH2YSP5WJ
  funded holderC GAHSZKHTHUEG7KTSRTB2334LNWT5SMNRU2MZYKOGFUY5TJ5CARBLUKM6
  ok     Issuer sets AUTH_REQUIRED, AUTH_REVOCABLE, AUTH_CLAWBACK_ENABLED (mock fund issuer)
         https://stellar.expert/explorer/testnet/tx/af57161f9906c5d793a944a288f069a3958a5adac03fb861e32413a7c7d2863e
  ok     Stellar Asset Contract for MOCKFUND
         https://stellar.expert/explorer/testnet/tx/8bda93eff9595f2d56cf711ff3c425fd86d63e8189d99f24deae5193d2b02717
  ok     Stellar Asset Contract for TESTUSD
         https://stellar.expert/explorer/testnet/tx/ee7c1ab17ad075c8c594a13d13b4557921fc18b9cdd3df12ffc978fc64459753
  ok     Holders A, B, C trust, are authorized for, and receive MOCKFUND (10,000 / 10,000 / 2,000)
         https://stellar.expert/explorer/testnet/tx/1c87af475210db83b2cd1b2cc38f9d3f9322d91f2348f82afc22f23a28d5bc38
  ok     LP receives 25,000 TESTUSD; the issuer receives 20,000 TESTUSD to settle with
         https://stellar.expert/explorer/testnet/tx/80df624da1afc2761c52d9385735ceba552ed837e58bbf0126947630ef0f7b7d

2. Deploy from the committed wasm
  ok     Upload desk wasm
         https://stellar.expert/explorer/testnet/tx/1e7df4799948417e558420300468e751d406d0d52df7a157d13ecbadea3220ae
  ok     Deploy the NAV feed (issuer-pushed, SEP-40-shaped subset, 7 decimals)
         https://stellar.expert/explorer/testnet/tx/d5c9e290ee3fedf95fe97e403e30292cb5a158bf65a71d6f97a829ff89f278fd
  ok     Issuer publishes NAV 1.0000000
         https://stellar.expert/explorer/testnet/tx/09ae0fd7cd5e6c4fb400ff7686d925a3af032b2086e59b5b6723f72e00e5b32a
  ok     Deploy the desk (fee 10 bps, max NAV age 4 days, max move 100 bps, settle delay 7 days)
         https://stellar.expert/explorer/testnet/tx/724568a09a7b9cc66f5b8f30e728784b9bd2269bedd758c7236614820d7e60eb
  ok     params() and config() read back exactly as sent
  ok     Issuer authorizes the desk as a holder: set_authorized(desk, true)
         https://stellar.expert/explorer/testnet/tx/746d615e0660a4d28d37967b045a6217120ce6549d5c8f2703e5284d1e09d8b7

3. The LP funds the desk
  ok     LP deposits 25000 TESTUSD and receives 25000 LP shares
         https://stellar.expert/explorer/testnet/tx/d334334d8a08f153f8cc9ca292c2e9423b43b20a7b43452d0ea784d46efb5539

4. Holder A exits, any day, any hour
  ok     Holder A sells 10000 MOCKFUND and receives 9990 TESTUSD
         https://stellar.expert/explorer/testnet/tx/a5f400a3483c48b3605d542d22153f933266d28aa8fe0b852bd3025ee65c1f76
         Issuer redemption window: next business day
         Afterhours: 1 ledger (ledger 6374195)

5. The issuer freezes holder B after B signed an exit
         Holder B signed an exit of 10,000 MOCKFUND while still authorized
  ok     Issuer freezes holder B (setTrustLineFlags authorized: false)
         https://stellar.expert/explorer/testnet/tx/b88b648d7853e4f8f5d3ced4155675ce2ea68e387fe18e44dff4f46e6bb7e654
  FAILED Holder B's pre-signed exit fails on-chain: SellerNotAuthorized
         https://stellar.expert/explorer/testnet/tx/ca6f98c7d8e33250de27f4fbb94a70e4851235a2f81841391bd91de8d4d20d09
         decoded Error(Contract, #4) = SellerNotAuthorized from tx-diagnostics

6. Everyone else is unaffected
  ok     Holder C sells 2000 MOCKFUND and receives 1998 TESTUSD
         https://stellar.expert/explorer/testnet/tx/462661fffdcc86659c154795f6f1361d3d511785d044e0d3aa33ef85523aaf47

7. Simulated next business day (labelled)
  ok     Issuer publishes NAV 1.0002 (simulated next business day)
         https://stellar.expert/explorer/testnet/tx/c31718b9614309ae6fbc98d372e273284e6c05fb416d5ade87e2563eac6cceb2

8. The desk refills through the issuer's own redemption rail
  ok     redeem_inventory(12000) burns the shares at the issuer and books 12002.4 TESTUSD due (id 1)
         https://stellar.expert/explorer/testnet/tx/48fbdb2e10d3db0cce91a6963469f5d58ff9f3dc175b91f7b3267860f580888f

9. Settlement (simulated next business day)
  ok     Issuer settles redemption 1: 12002.4 TESTUSD
         https://stellar.expert/explorer/testnet/tx/59cee44960e3fc8e71b440b1719c4ed9373fe0663cd6d6638c4d4d75d868330c

10. The LP's result
  ok     LP withdraws 25000 LP shares for 25014.3999999 TESTUSD
         https://stellar.expert/explorer/testnet/tx/200bbc48176dcc1fc2bba78a8510c5d26e09ab33f64783ce3e20bddb8b34daad
         LP share value 1 -> 1.000576 TESTUSD
         LP profit 14.3999999 TESTUSD (exit fees plus one simulated day of NAV accrual)

11. Summary
  desk      CAG6KFGCBITLHHLXB52UHJGCGWZHM2EIA7RGAJNFGBL4YPHI3ROJO5IC  https://stellar.expert/explorer/testnet/contract/CAG6KFGCBITLHHLXB52UHJGCGWZHM2EIA7RGAJNFGBL4YPHI3ROJO5IC
  navFeed   CDROWEQQVPMMS3DPXOUOTZBACVYFEIZ263IZSEIR5L2RGTMSRDFPSQOC  https://stellar.expert/explorer/testnet/contract/CDROWEQQVPMMS3DPXOUOTZBACVYFEIZ263IZSEIR5L2RGTMSRDFPSQOC
  fundSac   CA4LIP7BT5IRYGS5KN74NBJPFALFH3Q7VKGYUKGZ6BSJIWLHMR5K6MTB  https://stellar.expert/explorer/testnet/contract/CA4LIP7BT5IRYGS5KN74NBJPFALFH3Q7VKGYUKGZ6BSJIWLHMR5K6MTB
  dollarSac CCIE3WR4R45VGSN75ZJDW7WW2VNN546E2HPCOEAHAP763AOKONRTCMRW  https://stellar.expert/explorer/testnet/contract/CCIE3WR4R45VGSN75ZJDW7WW2VNN546E2HPCOEAHAP763AOKONRTCMRW
  19 transactions; every link is above.
  Issuer redemption window: next business day. Afterhours: 1 ledger.
```
