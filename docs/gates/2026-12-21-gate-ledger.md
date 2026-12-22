# Gate ledger: Afterhours (Stellar Hacks: Full Orbit)

- **Campaign:** Stellar Hacks: Full Orbit (DoraHacks) · repo `Dotman-Bei/afterhours` · guided mode
- **Pass written:** preflight, 2026-12-21 · seat `claude-sonnet-5-5`, tier standard, effort high · **G1 and G2 executed and verified on the user's go**
- **Closing pass:** 2026-12-22 · seat `claude-opus-5-5` (campaign `top` binding, at binding), effort high (user-attested) · G3-G7 recorded DONE from the committed evidence (run by the build on the user's go); **G8-G12 re-planned below, all `pending` until the user names each one**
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

## Closing pass: granted access (kickoff of 2026-12-22)

| Item | Granted? | Consequence |
|---|---|---|
| Chrome browser (claude-in-chrome), logged in as the user on GitHub and DoraHacks | yes | G10 live-URL checks, G11 form fill, G12 verification afterwards |
| `gh` CLI (local, user's keyring login) | yes (repo tooling) | G9 flip, G10 Pages settings and workflow push |
| Email inbox | **no** | any email code is the user's moment |
| Device control (computer-use) | **no** | nothing native |
| Wallet extension | **no** | none needed (no wallet in the product) |
| Account creation | **no** | none needed |
| Signup automation (CAPTCHA, ToS, consent banners) | **struck** | any CAPTCHA, terms checkbox or consent banner is the user's click |
| Mainnet, main wallet, KYC, payment details | **no** | Tier C forever |
| The Circle burner secret `AFTERHOURS_CIRCLE_LP_SECRET` | not to be read | no closing gate needs it; never read, printed or committed |

## Closing pass: tollgate session card (rows 5-8, 15), run in THIS session 2026-12-22

| # | Requirement | Result | Evidence |
|---|---|---|---|
| 5 | claude-in-chrome responding | **PASS** | `tabs_context_mcp` returned a tab group. GitHub: `https://github.com/Dotman-Bei/afterhours` loaded, page meta `user-login` = **`Dotman-Bei`** (private repo visible to the session). DoraHacks: `https://dorahacks.io/hackathon/stellar-hacks-full-orbit/detail` loaded, account menu read "Signed in as **Heisbei_**" (the user's own email shown); the page shows **Submit Build** and **Unregister**, so the account is registered for the event and has not submitted. Menu closed with Escape, nothing clicked beyond it |
| 6 | computer-use granted | **N-A, not granted** | not probed |
| 7 | email inbox reachable | **N-A, not granted** | not probed; signup automation struck |
| 8 | wallet extension + burner permission | **N-A, not granted** | no closing gate needs a wallet; the burner is not touched |
| 15 | cross-session env store writable | **N-A this pass** | no closing gate issues or stores a secret. (Preflight row 15 PASS stands; not re-probed, to avoid writing the registry for nothing) |

Also, read-only: `gh auth status` = `Dotman-Bei` (keyring; scopes `repo`, `workflow`, `delete_repo`, `gist`, `read:org`). `gh repo view` = **PRIVATE**, default branch `main`. `gh api …/pages` = 404 (Pages not enabled). `gh api user` plan = not visible to this token (assumed free: Pages from a private repo is unavailable, so G10 follows G9). No `.github/` folder exists. `LICENSE` (Apache-2.0) tracked. Local `main` = `origin/main` at `4a4b07f`, clean. No gitleaks or trufflehog on PATH (not downloaded: a download needs the user's yes).

## Gates

Legend. **Tier:** A = this seat runs it with granted tools; B = one capability gap or user-directed moment; C = human-only. Statuses are all `pending` until the user names the gate.

### Preflight pass: this pass's runnable set (day-1, needs no built code)

| # | Gate | Tier | Pass | Tool plan | Human moment | Risk note | Status |
|---|---|---|---|---|---|---|---|
| **G1** | **Create the #6 burner, fund it with Friendbot XLM, add the Circle USDC trustline.** Not a manifest task: it is the "seed the optional #6 burner" step the spec and runsheet place at preflight. Output: one G… public address (recorded) and the secret held only in the user-level env var `AFTERHOURS_CIRCLE_LP_SECRET` | A | preflight | `Bash`/`PowerShell` + a one-off Node script kept in the session scratchpad, **outside the repo** (`@stellar/stellar-sdk` 17.4.0 installed there, because the repo has no `package.json` until `client:1`). The script generates the keypair in memory, passes the secret to PowerShell on stdin (never as a command-line argument), where `[Environment]::SetEnvironmentVariable('AFTERHOURS_CIRCLE_LP_SECRET', …, 'User')` stores it (row 15 PASS); it prints only the G… address. Then `https://friendbot.stellar.org` (public address only) and a `change_trust` for `USDC:GBBD47IF…LFLA5` signed in the same process, submitted to `https://soroban-testnet.stellar.org`/Horizon testnet. No browser, no inbox, no wallet | none | Blast radius about zero: testnet, disposable key. The secret is never echoed, logged, committed or written to a tracked file; the ledger carries the env-var name and the public address only. **Disclosure:** a user-level env var is stored in plain text under `HKCU\Environment` (that is how row 15's store works). Acceptable for a testnet burner; stated so the user can veto and choose a git-ignored `.env` instead. Needs about 0.5 XLM reserve for the trustline (Friendbot gives 10,000). Rerun-safe: the script refuses to overwrite an existing `AFTERHOURS_CIRCLE_LP_SECRET` | **DONE 2026-12-21** (evidence below) |
| **G2** | **Claim testnet USDC for the burner from Circle's faucet, verify the balance.** Task #6's run script needs at least 10 USDC (`CIRCLE_STORY.deposit`); one claim of 20 covers it | **B (user-directed)**: mechanically agent-runnable, but the kickoff makes any CAPTCHA, OTP or ToS the user's moment | preflight | `claude-in-chrome` on `https://faucet.circle.com` (select USDC, Network = Stellar Testnet, paste the burner's **public** address from G1, submit). Verify with a read-only Soroban RPC balance call on the USDC SAC `CBIELTK6…DAMA` (`balance(G…)`), no secret needed. Write back to the kit faucet library (see below) | **If a reCAPTCHA challenge, a ToS checkbox or any email/OTP step appears: this seat stops and hands the page to the user.** Read-only inspection today found no code or login field, only the address box; the page links Google Privacy/Terms, which suggests reCAPTCHA (inferred, unverified until a submit is attempted) | Blast radius about zero. Faucet is public, no account (page FAQ). Only the public address goes into the page. Drip: **20 USDC per address per chain per 2 hours** (Circle FAQ, read 2026-12-21). A failed or limited claim can be retried after the cooldown; a re-claim is a closing-pass item | **DONE 2026-12-21** (evidence below) |

**Kit write-back after G2 (success or failure).** The kit's faucet library has no Stellar entry (`references/faucets/` holds base-sepolia, near-testnet, solana-devnet, somnia-hideki-testnet). After G2 this seat creates `references/faucets/stellar-testnet.md` from `_template.md` (public provider facts only: Circle faucet gating, drip, cooldown, Friendbot) and commits it to the `build-system` repo. That repo's `seesaw-frontend` branch carries one uncommitted change (`frontend-history.md`, tollgate row 3), so the write-back needs the user's say on which branch to commit to. Until then it is held, not done.

### Closing pass (G3-G7 done in the build; G8-G12 re-planned 2026-12-22, each waits for the user to name it)

| # | Gate | Tier | Pass | Tool plan | Human moment | Risk note | Status |
|---|---|---|---|---|---|---|---|
| **G3** | `client:8` run the SAC probe on testnet (`npm run probe`, then `probe:verify` = `PROBE OK: 5/5 confirmed`). Manifest `human_gate`, profile `deploy`, tier `top`. **Timing:** it gates `contracts:8` and `contracts:9`, so the orchestrator reaches it mid-build, not at the end | A (fresh Friendbot keys, no secret) | closing, but the orchestrator will pause on it early; the user may pull it forward | `Bash`/PowerShell at the repo root (Windows). Public RPC + Friendbot. No browser | none | Testnet, throwaway keys created by the script. Closing-pass seat must be `top` (human_gate pin rule) | **DONE 2026-12-21** (in the build): `docs/probe/sac-probe.md`, commit `77b1373` "5/5 confirmed" |
| **G4** | `demo:5` deploy smoke on testnet (`npm run deploy:smoke`, then `deploy:smoke:verify` = `DEPLOY SMOKE OK: DeskParams round-trip`). Needs the committed wasm from `contracts:11` | A | closing | `Bash`/PowerShell, Windows repo root | none | Testnet only, fresh Friendbot accounts | **DONE**: `docs/evidence/deploy-smoke.json`, refreshed with the final wasm in commit `47ab454` (2026-12-22) |
| **G5** | `demo:9` must-have reference run (`npm run demo -- --record`, then `evidence:verify`; writes `deployments/testnet.json`, `docs/evidence/demo-run-testnet.md`; tag `reference-musthave`). Source of the contract IDs and tx hashes the submission needs | A | closing | `Bash`/PowerShell | none | Testnet only. Judges' hard requirement ("contract IDs or tx hashes") rests on this file | **DONE**: git tag `reference-musthave` (pushed); superseded by G6 as planned |
| **G6** | `optionals:4` final re-run with the final wasm (`reconcile()`, `redeem()`), overwrites the G5 deployment files. Only if #4/#5 ship | A | closing | `Bash`/PowerShell | none | Testnet only. Supersedes G5's IDs, so the submission must quote the final run | **DONE**: `deployments/testnet.json` + `docs/evidence/demo-run-testnet.md`, commit `d84aa39`, recorded 2026-12-21T23:11:08.358Z, ledgers 6374192-6374202 (desk `CAG6KFGC…3ROJO5IC`). **This is the run the submission quotes.** `evidence:verify` 19 tx (guide re-check, runsheet Step 2) |
| **G7** | `optionals:7` Circle USDC run (`npm run demo:circle -- --record`, then `evidence:circle:verify` = `EVIDENCE OK (circle)`). Manifest `human_gate`, profile `secret`. Optional #6, cut order #5, #6, #4 | A for the script; the secret is already in the env from G1 | closing | `Bash`/PowerShell. The script reads `AFTERHOURS_CIRCLE_LP_SECRET` from the user env and prints only the public key. The plan wants the var set only in the running shell and removed afterwards (`Remove-Item Env:AFTERHOURS_CIRCLE_LP_SECRET`) | none, unless the user runs it themselves (the plan's wording is "a human runs it") | The only gate that touches the burner secret. Secret never leaves the env; the script's own gate files carry the public key only. Needs G1 and G2 done and at least 10 USDC still on the burner | **DONE**: `deployments/testnet-circle.json` + `docs/evidence/demo-run-circle.md`, commit `ff793fe`, recorded 2026-12-21T23:26:46.326Z, desk `CAGNZIDO…TPK7HPQ`, exit tx `75f25529…d50d811d`; LP = the G1 burner (public key only). `evidence:circle:verify` 9 tx |
| **G8** | **Resolve the five evidence-backed `TBD-post-build:` tokens in `docs/gates/submission-draft.md`, and add the demo-video line to the README.** Draft tokens: `public-repo-url` (fixed: `https://github.com/Dotman-Bei/afterhours`; it resolves for judges only after G9), `reference-run-contract-ids` (desk, NAV feed, MOCKFUND SAC, TESTUSD SAC from `deployments/testnet.json`), `reference-run-tx-hashes` (exit-a, exit-b-refused, exit-c, redeem-inventory, settle, lp-withdraw from the same file, each with its stellar.expert link), `shipped-optionals` (#4 `reconcile()`, #5 `redeem()`, #6 Circle run, web exit window, landing page, in-browser Run the story; each tied to its committed evidence), `circle-reference-ids` (desk + exit tx from `deployments/testnet-circle.json`). README: one labelled line under `## Demo` with the video URL `https://youtu.be/6ONSp-v8d18`. **The `live-link` token (README line 32 and the draft) is held for G10**: it is written only after the live URL is verified | A | closing | A one-off Node script that **reads** `deployments/testnet.json` and `deployments/testnet-circle.json` and prints the values; `Edit` on the two docs; a second script string-matches every ID/hash in the edited docs against the JSON; `npm run -s evidence:verify`, `evidence:circle:verify`, `evidence:browser:verify` re-run as a guard; `git diff --stat` must show only `README.md`, `docs/gates/submission-draft.md` and this ledger; commit + push | none | Private repo, reversible text edits. Nothing under `contracts/`, `wasm/`, `deployments/`, `docs/evidence/` is touched. No figure is typed by hand. Wording keeps "testnet" and "mock" labels; no partner, customer, audit or metric claims added | **DONE 2026-12-22** (evidence below) |
| **G9** | **Repo public flip**, in two steps. **G9a, the pre-flip scan (read-only):** full history of every ref (`git log -p --all`, plus tags and every blob ever committed) swept for: Stellar secret seeds (`S` + 55 base32, each candidate checked as a valid strkey so false positives drop out), GitHub/OpenAI/AWS/Slack-style tokens (`gh[opsu]_…`, `sk-…`, `AKIA…`, `xox…`), PEM private-key blocks, `AFTERHOURS_CIRCLE_LP_SECRET` followed by `=` or `:` and a value, any ever-committed `.env*`, `settings.local.json`, `*.pem`, keystore or `id_*` file, and `.claude/worktrees/`. Also lists the commit author/committer emails that become public with the history. Result shown to the user in chat before anything else. **G9b, the flip:** `gh repo edit Dotman-Bei/afterhours --visibility public --accept-visibility-change-consequences` | A, with its own consent after the user reads G9a; effectively irreversible (once public, history can be cloned, cached or indexed even if reverted) | closing | `Bash`/`git` (scan; no scanner download), `gh auth status` re-read just before the flip (must show `Dotman-Bei`), `gh repo edit`. Verify: unauthenticated `curl` of `https://github.com/Dotman-Bei/afterhours` = 200 and of `https://api.github.com/repos/Dotman-Bei/afterhours` = `"private": false`; tag `reference-musthave` reachable logged-out | **Your explicit "flip" after reading the G9a result.** Any finding stops the gate: the burner would be rotated and a history rewrite is your call, never mine | Publishes the whole history and the `reference-musthave` tag. Rules: the repo must be public at 2026-12-29 20:00 UTC and must not expose secrets or private keys | **G9a DONE 2026-12-22** (clean, evidence below) · **G9b DONE 2026-12-22**: repo PUBLIC (evidence below) |
| **G10** | **GitHub Pages live link.** Add `.github/workflows/pages.yml` (deploy config only, no product code): on push to `main` and `workflow_dispatch`; `actions/checkout`, `actions/setup-node` (Node 22, which satisfies `web` engines `>=22.22.2`), `npm --prefix web ci`, `npm --prefix web run build` with `AFTERHOURS_WEB_BASE=/afterhours/` (its `prebuild` copies and SHA-checks the committed wasm), `actions/upload-pages-artifact` on `web/dist`, `actions/deploy-pages`; permissions `pages: write`, `id-token: write`. Then fill the `live-link` token in README and draft with `https://dotman-bei.github.io/afterhours/` (`/app/`, `/app/#run`) | A | closing, **after G9** (Pages from a private repo needs a paid plan) | Local dry build first with the same base; check `web/dist/index.html` and `web/dist/app/index.html` reference `/afterhours/` assets and the wasm files are in `dist`. `gh api -X POST repos/Dotman-Bei/afterhours/pages -f build_type=workflow` (enable Pages, source = Actions); commit + push the workflow; `gh run watch`. `claude-in-chrome`: load `https://dotman-bei.github.io/afterhours/` and `/afterhours/app/`, read console errors and network (wasm 200, right paths), then **one real Run the story** at `/afterhours/app/#run` watched to the end (throwaway Friendbot keys held in the page, testnet only, a few minutes). Then the `live-link` edit, commit, push, re-check the URL after the redeploy | none | Publishes a public site. The Run sends about 18 testnet transactions from throwaway keys; its desk ID and tx count go into **this ledger only**, never into the frozen evidence files. Friendbot rate limit: the panel falls back to the recorded run; retry once later. A build or runtime failure in the app routes back through the guide; this seat does not fix product code | **DONE 2026-12-22** (evidence below) |
| **G11** | **DoraHacks: fill the BUIDL form** from the resolved `docs/gates/submission-draft.md`; save as a platform draft if the form offers one; stop at the Submit button | B: the agent fills the project facts; any rules/terms checkbox and any personal-data field are yours | closing, after G8-G10 (or after G8-G9 if you drop the live link) | `claude-in-chrome` only. First, read-only: re-read the event's **Rules** tab and the Official Rules link and diff them against `event.md` (Rules §12: rules can change); report any change before filling. Re-read the account menu: must say **Heisbei_**; a mismatch or logged-out page is a hard stop (never log in, never switch accounts). Then **Submit Build** → fill name, tagline, description (with the contract IDs, tx hashes and honest-scope paragraph), GitHub link, live link, demo video, tags, tech stack, team. Screenshot of the filled form and a field-by-field read-back for you | Tick any Official Rules / terms / consent checkbox yourself. Type any personal field yourself (contact email, country, socials, a prize wallet address). If the form requires a logo or cover image, you pick the file (none is invented). Any login, CAPTCHA or email code is yours | Form content is public project facts only; no secrets, no personal data typed by me. Nothing is submitted in this gate | pending |
| **G12** | **DoraHacks: Submit.** Your own click. Internal target 2026-12-29 12:00 WAT; hard deadline 2026-12-29 21:00 WAT (20:00 UTC); late submissions are not accepted | **C** (your click, by your instruction) | closing | You press Submit. Then `claude-in-chrome`, read-only: the BUIDL page loads and shows the hackathon association; the BUIDL URL also loads without a session (unauthenticated fetch); record the URL and time here and commit | **You press Submit.** After judging, a winner must pass the Didit ID check and file a W-8BEN within 14 days: Tier C, yours alone, mentioned only | Irreversible. After submitting, the repo must stay public; commits after the deadline are not scored | pending |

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

## Gate evidence (closing pass)

**G8: DONE 2026-12-22** on the user's "run G8".
- `docs/gates/submission-draft.md`: `public-repo-url`, `reference-run-contract-ids` (4), `reference-run-tx-hashes` (exit-a, exit-b-refused, exit-c, redeem-inventory, settle, lp-withdraw), `shipped-optionals` (#4, #5, #6, web app with the browser run), `circle-reference-ids` resolved. Only `live-link` remains (held for G10).
- `README.md`: added "Demo video (2:23): https://youtu.be/6ONSp-v8d18" under `## Demo` (2:23 = 143.1 s per the demo QC record). Only `live-link` remains (line 34, held for G10).
- Machine check: every C…/G… strkey and 64-hex hash in both docs (draft 13, README 16) found verbatim in `deployments/testnet.json`, `deployments/testnet-circle.json`, `docs/evidence/browser-run-testnet.json` or `wasm/SHA256SUMS`: 0 missing. Amounts in the draft (9,990 / 1,998 / 12,002.4 / 25,014.3999999 / 4.995) taken from the beat labels and the Circle exit payout (49950000 / 10^7).
- Guards: `EVIDENCE OK: 19 transactions`, `EVIDENCE OK (circle): 9 transactions`, `EVIDENCE OK (browser): 18 transactions`. No test reads either doc. Diff: `README.md` (+2), `docs/gates/submission-draft.md`, this ledger; nothing under `contracts/`, `wasm/`, `deployments/`, `docs/evidence/`.

**G9a (pre-flip scan): DONE 2026-12-22** on the user's "run G9a". Read-only; a Node script in the session scratchpad, nothing written to the repo.
- Scope: `git rev-list --objects --all` = every ref (main, optionals-contracts, tag reference-musthave, origin/*) plus two local scratch worktree HEADs: **245 commits, 712 unique blobs, 51.9 MB**, every blob read (binary included, as latin1).
- Content rules: Stellar secret seeds (S + 55 base32, then a strkey version-byte and CRC16 check), GitHub tokens, `sk-`/`sk_` keys, AWS, Google, Slack, Stripe keys, PEM private-key blocks, `AFTERHOURS_CIRCLE_LP_SECRET` with a value, generic key/secret/token/password/mnemonic assignments. **Hits: 0.**
- Positive controls: the seed rule plus strkey check accepted 200/200 freshly generated throwaway seeds (generated in memory, never used or printed) and rejected a fake S+55; the `sk-ant-` and `gho_` rules fired on synthetic strings. So the zero is a real zero.
- Path rules (`.env*`, `settings.local.json`, keys, keystores, credentials, `.npmrc`, `.netrc`, `.claude/worktrees/`), any commit: one path, `.npmrc` (only ever `legacy-peer-deps=true`, no token). Benign.
- GitHub side: 0 PRs, 0 issues, 0 releases, 0 Actions secrets, 0 workflows. Refs that go public: `main`, `optionals-contracts` (already merged into main), tag `reference-musthave`.
- Commit identities: 235 commits carry the user's personal Gmail address as author and committer (not written here). It becomes public with the history; shown to the user, the user decides. 10 `replay <replay@local>` commits sit only on two local scratch worktrees of an earlier session; GitHub returns 422 for them, so the flip does not publish them.
- No scanner was downloaded (gitleaks/trufflehog absent); the sweep above stands in.

**G9b (public flip): DONE 2026-12-22** on the user's "flip" (the user also accepted, in chat, that their personal email is visible in the commit history).
- Just before: `gh auth status` and `gh api user` = `Dotman-Bei`; local `main` = `origin/main` at `eac829b`.
- Ran `gh repo edit Dotman-Bei/afterhours --visibility public --accept-visibility-change-consequences` (exit 0); `gh repo view` = `PUBLIC`.
- Verified with no credentials (plain `curl`, GitHub tokens unset): `https://github.com/Dotman-Bei/afterhours` 200; `/tree/reference-musthave` 200; raw `README.md` and `deployments/testnet.json` on main 200; API `private=false`, `visibility=public`, default `main`, license `Apache-2.0`; public tag `reference-musthave@65f621b` = the local tag; the public README carries the G8 demo-video line.

**G10 (GitHub Pages live link): DONE 2026-12-22** on the user's "run G10".
- Dry build in a fresh clone of the public repo (session scratchpad), `npm --prefix web ci` + `npm --prefix web run build` with `AFTERHOURS_WEB_BASE=/afterhours/` (from PowerShell: Git Bash's MSYS path conversion rewrites `/afterhours/` inside env vars, a local-only artifact that the Linux runner does not have). `dist/index.html` and `dist/app/index.html` reference `/afterhours/assets/…`; `dist/wasm/*.wasm` match `wasm/SHA256SUMS`.
- Incident, local only: a first `npm --prefix web ci` in the working clone hit EPERM on a Rolldown native binary held by a Vite dev server already running on 127.0.0.1:5180 (PIDs 20436/18128, not started by this seat, not stopped). npm had already removed most of `web/node_modules`, so that dev server and the local web install need `npm --prefix web ci` again after the server is stopped. No tracked file changed.
- `.github/workflows/pages.yml` (commit `763f5b6`): checkout, setup-node 22.x, `npm --prefix web ci`, build with the base, upload `web/dist`, deploy-pages. `gh api -X POST repos/Dotman-Bei/afterhours/pages -f build_type=workflow` enabled Pages (source: Actions). Run `51163172174`: success (annotation only: Node 20 deprecation on the action majors).
- No-credential `curl`: `/afterhours/` 200, `/afterhours/app/` 200, both wasm 200 `application/wasm` with SHA-256 equal to `wasm/SHA256SUMS`.
- `claude-in-chrome`: landing renders, no console errors, no broken images, every internal link under `/afterhours/`. Exit window: Source **Live**, ledger 6389617. The only console error was the user's MetaMask extension's own provider clash, not the app.
- **Real Run the story** at `/afterhours/app/#run`, pressed once: wasm fetched from the Pages URL (200), finished "18 transactions · recorded 2026-12-22 20:38 UTC", not the fallback. Desk `CCEODLGCNWNUWM6SDESU6CKHCHI3UF5RNSO6BGLXDSJ5P5XIWUWIPLEK`. Holder A 9,990; the frozen holder's exit failed on-chain, `SellerNotAuthorized` (code 4), ledger 6389641; LP withdrew 25,000 LP shares for 25,014.3999999 TESTUSD. Horizon, checked independently: 18 unique tx, ledgers 6389629-6389646, 17 successful + 1 failed (the refused exit, by design). First tx `9a847c29…`, last `806af5fd…`. **Recorded here only; the frozen evidence files are untouched.**
- `live-link` token resolved in `README.md` and `docs/gates/submission-draft.md`: 0 `TBD-post-build` tokens remain in either.

## Not gates (checked, so nobody wonders)

- **Wallet / Varial extension:** not needed. The demo and the optionals use script-held Friendbot or burner keys, so there is no wallet gate and no extension install.
- **API keys:** none required. The spec states "no API keys, no paid tier, no gated faucet" on the demo path; OZ Channels and Pyth are not used. No provider signup exists, so no signup, CAPTCHA, ToS or key issuance has been logged.
- **Stellar CLI 30.0.1 / wasm32v1-none in WSL:** already done (runsheet 0b, 0d; stack rows S1-S8 PASS).
- **Demo video:** not a concierge gate. Step 2.5 was later run (user decision 2026-12-22): unlisted `https://youtu.be/6ONSp-v8d18`, already in the submission draft (commit `4a4b07f`). Optional for this event; included by the user's choice.
- **Mainnet, the main wallet, KYC, payment details:** Tier C forever; none appear in this campaign. (Winner-time Didit ID check and W-8BEN are the user's, after judging.)

## Recommended order

Preflight (historical): `G1 → G2`, then the build ran `G3 → G4 → G5 → G6 → G7`. All done.

**Closing (2026-12-22):** `G8 → G9a (scan, shown to you) → G9b (flip, your consent) → G10 → G11 (fill, stop at Submit) → G12 (your click)`.
- G8 first: it touches only the private repo, and the public history then opens with the resolved docs.
- G9 before G10: Pages needs the repo public on a free plan, and the site's repo links (`web/src/landing/links.ts`) 404 for logged-out visitors until then.
- G10 before G11: the form then gets a verified live link. If G10 fails or you drop it, G11 goes ahead with the repo link plus the README's run instructions (the event accepts either).
- Timing: G8-G11 fit in one sitting (about 1-2 hours, mostly the Pages run and the Run the story wait). Code freeze 2026-12-28 20:00 WAT; submit target 2026-12-29 12:00 WAT; hard deadline 21:00 WAT.

## Audit log (what was done in the user's name)

| Date | Action | Result |
|---|---|---|
| 2026-12-21 | Tollgate row 15 probe: set, read back, deleted `TOLLGATE_PROBE` in `HKCU\Environment` | PASS, removed |
| 2026-12-21 | Read-only load of `https://faucet.circle.com/` in a throwaway Chrome tab (no field touched, nothing submitted); tab closed | PASS |
| 2026-12-21 | Read-only `gh auth status`, `gh repo view`, `gh api …/pages` | repo PRIVATE, Pages not enabled |
| 2026-12-21 | **G1** run on the user's go: burner created, secret to user env var `AFTERHOURS_CIRCLE_LP_SECRET`, Friendbot, USDC trustline | DONE, see Gate evidence |
| 2026-12-21 | **G2** run on the user's go: Circle faucet claim, 20 USDC to the burner | DONE, 20.0000000 USDC confirmed on Horizon |
| 2026-12-21 | Signups made: none. CAPTCHAs solved: none. ToS accepted: none. Keys issued: none. Secrets created: none | n/a |
| 2026-12-22 | Closing-pass session card: Chrome tab group; read-only loads of the private repo page (identity `Dotman-Bei`) and the DoraHacks event page; opened and closed the DoraHacks account menu to read the identity (`Heisbei_`) | PASS |
| 2026-12-22 | Read-only `gh auth status`, `gh repo view`, `gh api …/pages`, `gh api user` | `Dotman-Bei`, PRIVATE, Pages 404, plan not visible |
| 2026-12-22 | Ledger extended: G3-G7 recorded DONE from committed evidence; G8-G12 re-planned. Nothing executed | n/a |
| 2026-12-22 | **G8** run on the user's go: five draft tokens resolved from committed evidence, README demo-video line | DONE, 0 mismatches, 3 verifiers OK |
| 2026-12-22 | **G9a** run on the user's go: read-only history-wide secret scan | DONE, 0 secrets; personal email in commits flagged to the user |
| 2026-12-22 | **G9b** run on the user's "flip": repo made public | DONE, verified with no credentials |
| 2026-12-22 | **G10** run on the user's go: Pages workflow, Pages enabled (Actions), live checks, one in-browser testnet run (18 tx, throwaway keys), live-link filled | DONE |
