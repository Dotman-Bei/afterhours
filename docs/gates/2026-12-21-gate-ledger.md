# Gate ledger: Afterhours (Stellar Hacks: Full Orbit)

- **Campaign:** Stellar Hacks: Full Orbit (DoraHacks) · repo `Dotman-Bei/afterhours` · guided mode
- **Pass written:** preflight, 2026-12-21 · seat `claude-sonnet-5-5`, tier standard, effort high · **G1 and G2 executed and verified on the user's go; G3-G12 are `pending`**
- **Sources read:** manifest (44 tasks, 5 `human_gate`), brief, spec §Optional #6 and §Human gates, plans (optionals, frontend-data), `event.md`, `submission-draft.md`, runsheet, tollgate, kit `gate-concierge/SKILL.md`, kit faucet library
- **This file is the one ledger for the campaign.** The closing pass extends it; it never starts a second one.

## Granted access (from the kickoff)

| Item | Granted? | Consequence |
|---|---|---|
| Chrome browser (claude-in-chrome) | yes | faucet page, GitHub and DoraHacks pages |
| Burner TESTNET accounts | yes | the only keys this seat may create or hold |
| Email inbox | **no** | no OTP retrieval. Any email code is the user's moment. The Gmail connector in this harness is not used |
| Device control (computer-use) | **no** | no native-app or extension work |
| Wallet extension | **no** | no extension install, no extension signing. The demo needs none (Friendbot keys) |
| Mainnet or main wallet | **no** | Tier C forever |
| Signup automation | **struck** | CAPTCHA, email OTP and ToS on any faucet or signup are the user's moment, not this seat's |

## Tollgate session card (rows 5-8, 15), run in THIS session 2026-12-21

| # | Requirement | Result | Evidence |
|---|---|---|---|
| 5 | claude-in-chrome responding | **PASS** | `tabs_context_mcp` returned a tab group; `navigate` + `get_page_text` + `read_page` loaded `https://faucet.circle.com/` (title "Testnet Faucet \| Circle"). Probe tab closed afterwards |
| 6 | computer-use granted | **N-A, not granted** | not probed (the kickoff withholds device control; no gate here needs it) |
| 7 | email inbox reachable | **N-A, not granted** (was NOT PROBED) | the inbox is not granted and signup automation is struck, so the row's precondition ("signup automation on") is false. Not opened. Consequence: any OTP is a user moment |
| 8 | wallet extension + burner permission | **N-A, not granted** (was NOT PROBED) | no wallet extension granted. Not needed: the demo uses fresh Friendbot keys (no wallet gate). Burner permission is granted for the one burner in G1 |
| 15 | cross-session env store writable | **PASS** | `setx TOLLGATE_PROBE 1` → `reg query HKCU\Environment /v TOLLGATE_PROBE` showed `REG_SZ 1` → `reg delete … /f` succeeded → follow-up query found nothing. User-level env vars persist across sessions |

Also re-verified read-only: `gh auth status` = logged in as `Dotman-Bei`, scopes include `repo`, `workflow`, `delete_repo`; `gh repo view` = **PRIVATE**, default branch `main`; GitHub Pages not enabled yet (API 404). Local repo synced with `origin/main`, clean at start. Row 3 (kit on `seesaw-frontend`, 6 ahead / 18 behind `origin/main`) still WARN, unchanged.

## Gates

Legend. **Tier:** A = this seat runs it with granted tools; B = one capability gap or user-directed moment; C = human-only. Statuses are all `pending` until the user names the gate.

### Preflight pass: this pass's runnable set (day-1, needs no built code)

| # | Gate | Tier | Pass | Tool plan | Human moment | Risk note | Status |
|---|---|---|---|---|---|---|---|
| **G1** | **Create the #6 burner, fund it with Friendbot XLM, add the Circle USDC trustline.** Not a manifest task: it is the "seed the optional #6 burner" step the spec and runsheet place at preflight. Output: one G… public address (recorded) and the secret held only in the user-level env var `AFTERHOURS_CIRCLE_LP_SECRET` | A | preflight | `Bash`/`PowerShell` + a one-off Node script kept in the session scratchpad, **outside the repo** (`@stellar/stellar-sdk` 17.4.0 installed there, because the repo has no `package.json` until `client:1`). The script generates the keypair in memory, passes the secret to PowerShell on stdin (never as a command-line argument), where `[Environment]::SetEnvironmentVariable('AFTERHOURS_CIRCLE_LP_SECRET', …, 'User')` stores it (row 15 PASS); it prints only the G… address. Then `https://friendbot.stellar.org` (public address only) and a `change_trust` for `USDC:GBBD47IF…LFLA5` signed in the same process, submitted to `https://soroban-testnet.stellar.org`/Horizon testnet. No browser, no inbox, no wallet | none | Blast radius about zero: testnet, disposable key. The secret is never echoed, logged, committed or written to a tracked file; the ledger carries the env-var name and the public address only. **Disclosure:** a user-level env var is stored in plain text under `HKCU\Environment` (that is how row 15's store works). Acceptable for a testnet burner; stated so the user can veto and choose a git-ignored `.env` instead. Needs about 0.5 XLM reserve for the trustline (Friendbot gives 10,000). Rerun-safe: the script refuses to overwrite an existing `AFTERHOURS_CIRCLE_LP_SECRET` | **DONE 2026-12-21** (evidence below) |
| **G2** | **Claim testnet USDC for the burner from Circle's faucet, verify the balance.** Task #6's run script needs at least 10 USDC (`CIRCLE_STORY.deposit`); one claim of 20 covers it | **B (user-directed)**: mechanically agent-runnable, but the kickoff makes any CAPTCHA, OTP or ToS the user's moment | preflight | `claude-in-chrome` on `https://faucet.circle.com` (select USDC, Network = Stellar Testnet, paste the burner's **public** address from G1, submit). Verify with a read-only Soroban RPC balance call on the USDC SAC `CBIELTK6…DAMA` (`balance(G…)`), no secret needed. Write back to the kit faucet library (see below) | **If a reCAPTCHA challenge, a ToS checkbox or any email/OTP step appears: this seat stops and hands the page to the user.** Read-only inspection today found no code or login field, only the address box; the page links Google Privacy/Terms, which suggests reCAPTCHA (inferred, unverified until a submit is attempted) | Blast radius about zero. Faucet is public, no account (page FAQ). Only the public address goes into the page. Drip: **20 USDC per address per chain per 2 hours** (Circle FAQ, read 2026-12-21). A failed or limited claim can be retried after the cooldown; a re-claim is a closing-pass item | **DONE 2026-12-21** (evidence below) |

**Kit write-back after G2 (success or failure).** The kit's faucet library has no Stellar entry (`references/faucets/` holds base-sepolia, near-testnet, solana-devnet, somnia-hideki-testnet). After G2 this seat creates `references/faucets/stellar-testnet.md` from `_template.md` (public provider facts only: Circle faucet gating, drip, cooldown, Friendbot) and commits it to the `build-system` repo. That repo's `seesaw-frontend` branch carries one uncommitted change (`frontend-history.md`, tollgate row 3), so the write-back needs the user's say on which branch to commit to. Until then it is held, not done.

### Closing pass: listed, not run, not this pass's runnable set

| # | Gate | Tier | Pass | Tool plan | Human moment | Risk note | Status |
|---|---|---|---|---|---|---|---|
| **G3** | `client:8` run the SAC probe on testnet (`npm run probe`, then `probe:verify` = `PROBE OK: 5/5 confirmed`). Manifest `human_gate`, profile `deploy`, tier `top`. **Timing:** it gates `contracts:8` and `contracts:9`, so the orchestrator reaches it mid-build, not at the end | A (fresh Friendbot keys, no secret) | closing, but the orchestrator will pause on it early; the user may pull it forward | `Bash`/PowerShell at the repo root (Windows). Public RPC + Friendbot. No browser | none | Testnet, throwaway keys created by the script. Closing-pass seat must be `top` (human_gate pin rule) | pending |
| **G4** | `demo:5` deploy smoke on testnet (`npm run deploy:smoke`, then `deploy:smoke:verify` = `DEPLOY SMOKE OK: DeskParams round-trip`). Needs the committed wasm from `contracts:11` | A | closing | `Bash`/PowerShell, Windows repo root | none | Testnet only, fresh Friendbot accounts | pending |
| **G5** | `demo:9` must-have reference run (`npm run demo -- --record`, then `evidence:verify`; writes `deployments/testnet.json`, `docs/evidence/demo-run-testnet.md`; tag `reference-musthave`). Source of the contract IDs and tx hashes the submission needs | A | closing | `Bash`/PowerShell | none | Testnet only. Judges' hard requirement ("contract IDs or tx hashes") rests on this file | pending |
| **G6** | `optionals:4` final re-run with the final wasm (`reconcile()`, `redeem()`), overwrites the G5 deployment files. Only if #4/#5 ship | A | closing | `Bash`/PowerShell | none | Testnet only. Supersedes G5's IDs, so the submission must quote the final run | pending |
| **G7** | `optionals:7` Circle USDC run (`npm run demo:circle -- --record`, then `evidence:circle:verify` = `EVIDENCE OK (circle)`). Manifest `human_gate`, profile `secret`. Optional #6, cut order #5, #6, #4 | A for the script; the secret is already in the env from G1 | closing | `Bash`/PowerShell. The script reads `AFTERHOURS_CIRCLE_LP_SECRET` from the user env and prints only the public key. The plan wants the var set only in the running shell and removed afterwards (`Remove-Item Env:AFTERHOURS_CIRCLE_LP_SECRET`) | none, unless the user runs it themselves (the plan's wording is "a human runs it") | The only gate that touches the burner secret. Secret never leaves the env; the script's own gate files carry the public key only. Needs G1 and G2 done and at least 10 USDC still on the burner | pending, depends on G1 and G2 |
| **G8** | **Resolve the README and the submission draft `TBD-post-build:` fields** (`github repo`, `live link`, contract IDs, tx hashes, shipped optionals, Circle IDs) from `deployments/testnet*.json`; commit. The demo-video field stays "optional, not produced" (Step 2.5 skipped by strategy) | A | closing | `Edit`/`Bash`, project repo only | none | Facts only from the committed evidence files. Quote the final run's IDs if G6 ran; list only optionals that landed | pending |
| **G9** | **Repo public flip** (`gh repo edit Dotman-Bei/afterhours --visibility public …`). Required by DoraHacks. Today **PRIVATE** | A with explicit consent; outward-facing and effectively irreversible (history is public once flipped, and may be indexed or cached even if reverted) | closing | `gh` (CLI). Re-read `gh auth status` immediately before (must show `Dotman-Bei`) | none | **Recommended pre-flip checks (read-only, run first):** `LICENSE` present (event recommends MIT or Apache-2.0; the plan creates Apache-2.0), no tracked `.env`, history grep for Stellar secret-key patterns (`S` + 55 base32 characters) and the env-var name with a value, README first screen says everything is mocked. Rules require the repo public at the deadline (2026-12-29 20:00 UTC) | pending |
| **G10** | **GitHub Pages live link** for the read-only exit window. Build with `AFTERHOURS_WEB_BASE=/afterhours/` (Vite `base`, per `frontend-data:1`) and publish `web/dist` to `https://dotman-bei.github.io/afterhours/`. Hosting route per runsheet 0f (no new account; the Vercel connector is not authorized). No Pages workflow exists in any plan, so this gate adds a small deploy workflow or a `gh-pages` publish (deploy config only, no product code) | A with explicit consent | closing, after G9 (Pages from a private repo is not available on the free plan, so G9 comes first) and after the web build is green | `Bash`/`gh` (`gh api` Pages settings, workflow push or branch push), `claude-in-chrome` to eyeball the live URL | none | Publishes a public site. Verify by loading the URL and checking the page shows live-or-labelled-snapshot data. Skip cleanly if the web window is cut (cut order puts web last) | pending, depends on G9 |
| **G11** | **DoraHacks: fill the BUIDL form** from the resolved `docs/gates/submission-draft.md`, saved as a platform draft where allowed. **Filling and submitting are two separate consents.** Before either: re-read the live logged-in DoraHacks identity and proceed only if it is the account the user means; never log in or switch accounts. Re-check the Rules tab first (Rules §12: rules can change) | **B**: needs the user already logged in to DoraHacks in this Chrome profile (a login, OTP or ToS is the user's moment; the inbox is not granted) | closing | `claude-in-chrome` on `https://dorahacks.io/hackathon/stellar-hacks-full-orbit/detail` (BUIDL form) | log in to DoraHacks once if the session is logged out; confirm hackathon registration exists; accept the Official Rules checkbox (eligibility is the user's self-confirmation, runsheet blocker 0) | Entering personal data into a form and a ToS/Rules acceptance both need the user's yes. Form inputs are project facts only, no secrets | pending |
| **G12** | **DoraHacks: press Submit.** Irreversible, its own consent. Internal target 2026-12-29 12:00 WAT; hard deadline 2026-12-29 21:00 WAT (20:00 UTC) | **C-leaning**: the kit allows the user to press the final Submit themselves; this seat prepares the page to the last click and does not press it unless the user names this gate | closing | `claude-in-chrome` (prepare, screenshot of the confirmation screen afterwards if the user presses or authorizes) | the final click, if the user wants it | Late submissions are not accepted. Verify with the confirmation screen / BUIDL page; record the URL here | pending |

## Gate evidence (preflight, executed 2026-12-21 on the user's "run gates 1-2")

**G1: DONE.** Burner public address **`GCBGKWR77C2RFFAPINQXBOU5KGXEW4CH4H7ERZESZAQYF6MLO64CEPUK`** (testnet).
- Secret stored under env-var name **`AFTERHOURS_CIRCLE_LP_SECRET`**, location: user-level environment (`HKCU\Environment`, Windows). Read back equal inside the generating process; value never printed, logged or written to any file. New shells and sessions inherit it; the session that created it does not.
- Friendbot: HTTP 200 (account created, tx `67546a18…`); Horizon shows 9,999.99999 XLM.
- Trustline `USDC:GBBD47IF…LFLA5`: tx `07e627586f75cd1cdb25bae741953de678193d469855d5185c47bf5d64fbfabf`, SUCCESS, ledger 6371129. Independently confirmed on Horizon: USDC balance line present, `is_authorized: true`.
- Tooling: a one-off Node script and `@stellar/stellar-sdk` 17.4.0 in the session scratchpad, outside the repo. Nothing was added to the repo besides this ledger.

**G2: DONE.** Circle faucet (`https://faucet.circle.com`), USDC, network "Stellar Testnet", sent to the burner's public address via `claude-in-chrome`.
- Page showed "Tokens sent: 20 testnet USDC is on its way". **No CAPTCHA challenge, ToS checkbox, login or OTP appeared**; the page says it is "protected by reCAPTCHA" (invisible, scored in the background). No account was used or created.
- Verified on Horizon after about 20 seconds: burner USDC balance **20.0000000**; payment from `GAYF33NNNMI2Z6VNRFXQ64D4E4SF77PM46NW3ZUZEEU5X7FCHAZCMHKU`, tx `48e5724f32222cb6c51ae89b6bcd20c0b9f273192a9a48c3b8e7c6946e3cae7a`.
- Drip and cooldown as stated by the page: 20 USDC, "One request per pairing of asset and test network every 2 hours" (so next claim possible after about 2026-12-21 +2h from the claim). The #6 story needs 10 USDC, so no re-claim is needed unless the burner is spent first.
- Facts for the kit's faucet library (write-back **held**, see above): faucet.circle.com, gating `captcha` (invisible reCAPTCHA, no challenge shown), no account, trustline required first, burner-compatible (fresh Friendbot-funded address), drip 20 USDC, cooldown 2 h per asset and network pairing, status verified 2026-12-21.

**Signups made: none. CAPTCHA challenges solved: none (none were shown). ToS accepted: none. API keys issued: none. Secrets in any file or commit: none.**

## Not gates (checked, so nobody wonders)

- **Wallet / Varial extension:** not needed. The demo and the optionals use script-held Friendbot or burner keys, so there is no wallet gate and no extension install.
- **API keys:** none required. The spec states "no API keys, no paid tier, no gated faucet" on the demo path; OZ Channels and Pyth are not used. No provider signup exists, so no signup, CAPTCHA, ToS or key issuance has been logged.
- **Stellar CLI 30.0.1 / wasm32v1-none in WSL:** already done (runsheet 0b, 0d; stack rows S1-S8 PASS).
- **Demo video:** not a concierge gate and skipped by strategy (Step 2.5).
- **Mainnet, the main wallet, KYC, payment details:** Tier C forever; none appear in this campaign. (Winner-time Didit ID check and W-8BEN are the user's, after judging.)

## Recommended order

`G1 → G2` now (preflight, in a session parallel to the build). Then, as the build reaches them: `G3` (mid-build pause on `client:8`), `G4 → G5 → (G6) → (G7)`, then `G8 → G9 → G10 → G11 → G12`. `G7` also needs `G1 + G2`. Cut #6 and `G1, G2, G7` all drop away together with no effect on the must-have path.

## Audit log (what was done in the user's name)

| Date | Action | Result |
|---|---|---|
| 2026-12-21 | Tollgate row 15 probe: set, read back, deleted `TOLLGATE_PROBE` in `HKCU\Environment` | PASS, removed |
| 2026-12-21 | Read-only load of `https://faucet.circle.com/` in a throwaway Chrome tab (no field touched, nothing submitted); tab closed | PASS |
| 2026-12-21 | Read-only `gh auth status`, `gh repo view`, `gh api …/pages` | repo PRIVATE, Pages not enabled |
| 2026-12-21 | **G1** run on the user's go: burner created, secret to user env var `AFTERHOURS_CIRCLE_LP_SECRET`, Friendbot, USDC trustline | DONE, see Gate evidence |
| 2026-12-21 | **G2** run on the user's go: Circle faucet claim, 20 USDC to the burner | DONE, 20.0000000 USDC confirmed on Horizon |
| 2026-12-21 | Signups made: none. CAPTCHAs solved: none. ToS accepted: none. Keys issued: none. Secrets created: none | n/a |
