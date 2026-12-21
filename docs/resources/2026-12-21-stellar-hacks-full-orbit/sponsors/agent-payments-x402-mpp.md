# Agent payments: x402 and MPP on Stellar (+ CLI allowances)

Sources: https://developers.stellar.org/docs/build/agentic-payments/x402, `.../x402/built-on-stellar`, `.../agentic-payments/mpp`, `.../mpp/charge-guide`, `.../tools/cli/agent-cli`, `.../agent-cli/guides/pay-for-apis-x402`, `.../agent-cli/guides/delegate-spending`, `.../tools/cli/plugins-list`. Fetched 2026-12-21 by a web-fetch agent (WebFetch). This is **secondary**: an agent's extraction with verbatim snippets. Re-check versions and package APIs against npm before coding.

Saturation warning (Ideas tab): "x402 paywalls" and "agent registries and marketplaces" are on the "Already built (a lot)" list. Past winners include several x402 products; see prior-art.md.

## TESTNET / faucet summary
- **x402 TESTNET: yes.** OpenZeppelin facilitator at `https://channels.openzeppelin.com/x402/testnet`, plus testnet USDC and a demo endpoint.
- **MPP TESTNET: yes** (`stellar:testnet`, `USDC_SAC_TESTNET` export, demo "on Stellar Testnet").
- **Faucet:** XLM via `stellar keys generate agent-1 --network testnet --fund` or https://lab.stellar.org/account/fund. For **testnet USDC**: add the trustline (Lab), then https://faucet.circle.com and select "Stellar Testnet".
- Testnet USDC: code `USDC`, issuer `GBBD47IF6LWK7P7MDEVSCWR7DPUWV3NY3DTQEVFL4NAT4AQH3ZLLFLA5`, SAC **`CBIELTK6YBZJU5UP2WWQEUCYKLPU6AUNZ2BQ4WWFEIE3USCIHMXQDAMA`**. The same SAC ID appears independently in the AXIS and Circle CCTP docs (cross-checked).
- Mainnet USDC: issuer `GA5ZSEJYB37JRC5AVCIA5MOP4RHTM335X2KGX3IHOJAPP5RE34K4KZVN`, SAC `CCW67TSZV3SSS2HXMBQ5JFGCKJNXKZM7UQUWUZPUTHXSTZLEO7SJMI75`.
- **The x402 facilitator needs an API key.** Testnet key from `https://channels.openzeppelin.com/testnet/gen` (no auth, per docs). Getting one is an access-key creation step for the user to approve. Without a key, `/supported` returns 401.

## x402
Flow (built-on-stellar page):
1. The client requests the resource.
2. The server returns `402 Payment Required` with a `PAYMENT-REQUIRED` header.
3. The client signs a **Soroban authorization entry** and resubmits with a `PAYMENT-SIGNATURE` header.
4. The facilitator verifies and settles.
5. The server returns the resource with `PAYMENT-RESPONSE`.

The facilitator checks that the tx is `invokeHostFunction` → `transfer`, that amount and recipient match, that auth entries are signed by the payer, and that simulation succeeds.

Packages: `@x402/stellar`, `@x402/express`, `@x402/core/server`, `@x402/fetch`, plus subpaths `@x402/stellar/exact/server` and `@x402/stellar/exact/client`. **Versions not captured (gap).** Node ≥22.
Facilitators: testnet `https://channels.openzeppelin.com/x402/testnet`; mainnet `https://channels.openzeppelin.com/x402` (mainnet key needs GitHub OAuth). The Coinbase facilitator is testnet only. Community facilitators: Vellar (testnet, unaudited) and Rail402.
Network IDs: `stellar:testnet` (confirmed in code). The mainnet ID `stellar:pubnet` appears on one page only, so it's unverified.

Server (trimmed, verbatim lines):
```ts
import { paymentMiddleware, x402ResourceServer } from "@x402/express";
import { ExactStellarScheme } from "@x402/stellar/exact/server";
import { HTTPFacilitatorClient } from "@x402/core/server";
const facilitatorClient = new HTTPFacilitatorClient({ url: "https://channels.openzeppelin.com/x402/testnet", createAuthHeaders: /* Authorization: Bearer YOUR_API_KEY */ });
app.use(paymentMiddleware({ "GET /weather": { accepts: [{ scheme: "exact", price: "$0.001", network: "stellar:testnet", payTo: "SERVER_STELLAR_ADDRESS" }] } },
  new x402ResourceServer(facilitatorClient).register("stellar:testnet", new ExactStellarScheme())));
```
`price` takes `"$0.001"` (USDC) or `{ asset: "C…", amount: "10000" }` in base units, which is how you'd use EURC or USDT0. **Gap:** no EURC/USDT0 testnet asset IDs were found. USDT0 is **mainnet only** (shallow.md).

Client:
```ts
import { wrapFetchWithPaymentFromConfig, decodePaymentResponseHeader } from "@x402/fetch";
import { createEd25519Signer } from "@x402/stellar";
import { ExactStellarScheme } from "@x402/stellar/exact/client";
const signer = createEd25519Signer(process.env.STELLAR_SECRET!, "stellar:testnet");
const fetchWithPayment = wrapFetchWithPaymentFromConfig(fetch, { schemes: [{ network: "stellar:*", client: new ExactStellarScheme(signer) }] });
```
Gotchas:
- The 402 terms are base64 JSON in the `payment-required` **header**, not the body.
- The asset is named as a `C…` address and the network as CAIP-2. Neither is the CLI `--network` value.
- Read decimals with `stellar token decimals`. Don't assume 7.
- A paid response isn't replayable.
- The demo endpoint `https://stellar.org/x402-demo/api/protected/testnet` returns text/html.
- Varial mobile signs only over WalletConnect.
- "A facilitator sees the payment before the network does."
- **For smart accounts:** the x402 exact scheme signs a Soroban auth entry for `transfer`. A smart-account payer (C-address with `__check_auth`) must produce that auth entry through its own signer and policy path. Docs examples use an Ed25519 G-account signer. **Unverified** whether the facilitator accepts C-address payers. Prove this early.

## MPP (Machine Payments Protocol)
- Open protocol (https://mpp.dev). On Stellar it uses Soroban SAC transfers "with no external facilitator".
- **Charge** intent: one SAC `transfer` per request. Pull mode (default): the client signs, the server broadcasts. Push mode: the client broadcasts and sends `signedHash`. Fees can be sponsored.
- **Session** intent: unidirectional payment channels via the `one-way-channel` contract (https://github.com/stellar-experimental/one-way-channel). The funder deposits once, then signs cumulative commitments. **Gap:** channel guide not fetched; no channel contract IDs.
- Packages: `npm install @stellar/mpp mppx @stellar/stellar-sdk` (versions not captured).
```ts
// server
import { Mppx, Store } from "mppx/server";
import { stellar } from "@stellar/mpp/charge/server";
import { USDC_SAC_TESTNET } from "@stellar/mpp";
const mppx = Mppx.create({ secretKey: MPP_SECRET_KEY, methods: [
  stellar.charge({ recipient: RECIPIENT, currency: USDC_SAC_TESTNET, network: "stellar:testnet", store: Store.memory() }) ] });
const result = await mppx.charge({ amount: "0.01", description: "Premium API access" })(webReq);
// client
import { Mppx } from "mppx/client";
import { stellar } from "@stellar/mpp/charge/client";
Mppx.create({ methods: [ stellar.charge({ keypair, mode: "pull" }) ] });
```
Gotchas:
- `store: Store.memory()` is "Required by v0.7 for replay protection".
- The channel `open` action was removed in v0.7. Channels are created by an on-chain deploy tx.
- `MPP_SECRET_KEY` is required.
- Third-party mainnet router: https://github.com/mpprouter/rozo-mpprouter

## Native spending limits without a smart account (CLI / SEP-41 allowance)
- `stellar token approve --id <TOKEN> --from <OWNER> --spender <SPENDER> --amount <AMOUNT> --expiration-ledger <LEDGER>` gives a network-enforced cap plus a deadline. `--amount` **replaces** the allowance rather than adding to it. Revoke with `--amount 0 --expiration-ledger 0`. An over-cap draw fails at simulation with `Error(Contract, #9)`, "not enough allowance to spend".
- What an allowance **doesn't** give, quoted from the delegate-spending guide: "no rolling window, no allow-list of destinations the spender can pay out to, and no fiat-denominated limit". That gap is what OZ smart-account policies fill (smart-account-kit.md).
- The x402-MCP "user-defined spending policies" server is described as in development, not shipped.

## CLI plugins
- "the `stellar` binary has no x402 command". The plugins list already includes `JosueBrenes/stellar-agent-pay`, described as a "Stellar CLI plugin that lets AI agents unlock x402 paid HTTP resources with USDC under an auditable spending policy". So the Ideas-tab "Checkout for the CLI" is partly taken.
