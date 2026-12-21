# Runsheet: Stellar Hacks: Full Orbit

## Event
- URL: https://dorahacks.io/hackathon/stellar-hacks-full-orbit/detail (tabs: Resources, Ideas, Rules; Official Rules linked from the page)
- **Deadline: 2026-12-29 21:00 UTC+1 (= 21:00 WAT = 20:00 UTC).** Submissions opened 2026-12-14 17:00 UTC+1. Internal code freeze: 2026-12-28 20:00 WAT. Internal submit target: 2026-12-29 12:00 WAT.
- Virtual. Prize pool $10,000 paid in XLM to the **top ten**: 1st $3,000 · 2nd $2,000 · 3rd $1,250 · 4th $1,000 · 5th $750 · 6th–10th $400 each. As of 2026-12-21: 650 builds, 1,542 hackers.
- **There are no tracks.** The page says "No required theme, no required tech." One leaderboard, one prize ladder. The "mixtape" lanes and the Ideas tab are prompts, not tracks.
- Judging (100 pts, read 2026-12-21): **Working product 30** (builds, runs, does what the README says) · **Innovation 25** (new for Stellar, or a real twist; judged against what already exists) · **Market fit 25** (who uses it) · **Code quality 20** (another developer would trust and build on it). Ties go to the higher Working-product score. "Anything the judges can't confirm counts as not done." Only work done during the hackathon is scored. Gaming the judging disqualifies.
- Submission requirements: public GitHub/GitLab/Bitbucket repo with full source + README (what / who for / how to run; say so if anything is mocked); runs on Stellar testnet or mainnet with **contract IDs or tx hashes**; "How to run" section (setup, env vars without secrets, one command that starts the demo) or an AGENTS.md; a live link also works. **Demo video optional.** Platform field: GitHub/Gitlab/Bitbucket link required.
- "Already built (a lot)", so originality is judged harder: shielded pools and mixers, x402 paywalls, agent registries and marketplaces, ZK KYC gates, proof-of-reserves demos, Battleship/poker clones.
- Page quote: "A sharp, working 'mild' project beats an unfinished moonshot."
- NOT YET READ: Official Rules (eligibility, winner verification, payment), Resources tab. Step 0a captures both. **Eligibility check is a gate before Step 0.**

## Project repo
- **`Dotman-Bei/afterhours`** (private). Created by the guide on 2026-12-21 as `Dotman-Bei/stellar-hacks-full-orbit-2026`; **renamed by idea-forge Step 4 to `afterhours`** (verified: `origin` is `https://github.com/Dotman-Bei/afterhours.git`, description = the brief's Solution line). GitHub redirects the old name. **Every kickoff from now on carries `REPO: Dotman-Bei/afterhours`.** Public flip at submission is a consent-gated Step 3 action; DoraHacks requires a public repo.
- Local clone (folder name kept on purpose; do not move it mid-campaign): `C:\Users\bamig\Documents\VIBE CODE\Hackathons\stellar-hacks-full-orbit-2026`
- Kit: `C:\Users\bamig\Documents\VIBE CODE\Hackathons\build-system` (branch `seesaw-frontend`, has frontend-taste; 18 behind / 6 ahead of origin/main). A second worktree `build-system-main` is at origin/main and lacks frontend-taste. Use `build-system` for this campaign.

## Tollgate
- `docs/tollgate/2026-12-21-tollgate.md`. Verdicts: 0a CLEAR · 0 CLEAR · 1 CLEAR · 1.5 CLEAR · 2 CLEAR (stack rows await the architect) · 2.5 N-A (skipped) · 3 CLEAR (rows 7, 8 at its session card). Row 3 WARN (kit not synced to main).

## Goal
Win the event and take first place ($3,000 XLM). Realistic bar: a top-ten finish is the floor, first needs a high Working-product score plus a clearly original angle.

## Skills
Solidity/DeFi, TypeScript/React, Python/ML. Not listed: Rust/Soroban. Stellar contracts are Rust, so the pipeline's executors write the Soroban code; the user's review bandwidth goes to the spec and the demo path.

## Strategy decisions
| Step | Decision | Reason |
|---|---|---|
| 0a extractor | run, 45-minute box, deep on the lanes below | The 2026 Stellar toolbox (x402/MPP, Smart Account Kit, Blend, oracles, Registry) changed this year; the architect needs real testnet addresses and signatures, and the Resources tab and Official Rules are unread |
| 0 idea-forge | run, 75-minute box | No project idea yet; Innovation (25) is judged against a crowded field of 650 builds, so the idea decides the score |
| 1 architect | run | |
| 1.5 frontend-taste | run only if the spec has a `## Frontend contract` | Judges "clone and run"; a live link is accepted. A thin UI helps Market fit, a contract-only build would skip it |
| 2 orchestrator | run; review mode `checkpoint` for the first contract-touching tasks, then `autonomous` | Money-moving contracts are security-sensitive even on testnet; 8 days leaves no room for a plan-bug cascade, so budget one full day of slack |
| 2.5 demo-studio | skip | Video is optional and the 8-day runway is better spent on Working product. Reconsider only if the build is green by 2026-12-27; the user may record a 90-second screen capture instead |
| 3 gate-concierge | preflight pass (testnet keypair + friendbot funds, Stellar wallet, any API keys) right after Step 1; closing pass (deploy, repo public flip, DoraHacks submission) after green | Contract IDs/tx hashes are a hard submission requirement |

- **Lane shortlist (≤3).** These are mixtape lanes to hand idea-forge as its "target tracks", not event tracks:
  1. **Tokenized assets put to work in DeFi** (borrow against or exit a tokenized fund/treasury via Blend, Templar, Curve or AXIS). Ideas tab: "very little of it is used in DeFi". Fits the user's DeFi skill and Market fit (25). Risk: testnet may lack tokenized-asset liquidity; 0a must verify what exists on testnet, else this lane drops to a mock the README must admit.
  2. **Agents with limits** (smart-account budgets for agent payments over x402/MPP, or a Stellar CLI payer). Fits TypeScript and the fresh 2026 primitives. Risk: x402 paywalls are on the "already built" list, so only the policy/limits layer is novel.
  3. **Oracle safety / price guard** (median of Reflector, RedStone, Pyth, Chainlink with staleness checks; the "mild" idea). Highest Working-product certainty, small surface, strong Code-quality story, and it composes with lane 1 as a guard for a lending flow (the double-dip: one build that reads as "two mixtape tracks connected"). Risk: low novelty alone.
- **Risk appetite: `safe-feasible` (SUPERSEDED, see "Guide review of the pack": now `novel-wow`).** Original text: differentiated by lane choice and integration depth rather than a moonshot. Reasons: Working product (30) plus Code quality (20) are half the score and judges verify by cloning; ties break on Working product; the page itself says a sharp working mild project beats an unfinished moonshot; Soroban/Rust is outside the user's listed skills; 8 days. The user decides.
- **Sponsor depth for 0a.** Deep (addresses, testnet IDs, entry-point signatures, examples, gotchas): Stellar core + Soroban docs and Stellar CLI (28.x) · Scaffold Stellar and OpenZeppelin Stellar Contracts v0.8 · Smart Account Kit · Blend v2.1 · Templar · Reflector, RedStone, Pyth, Chainlink oracles · x402 and MPP on Stellar · Stellar Registry. Shallow: Curve, Sushi, AXIS, Zenex, DeFindex/Spectra, CCTP/Axelar/LayerZero, Confidential Tokens, Noir/RISC Zero verifiers, Varial wallet (needed for the demo path only), Stellar Skills / Raven MCP.
- Mode: guided (first campaign on this machine for this event; autopilot only on the user's explicit ask).

## Step status
| Step | Status | Artifact | Verification | Seat settings |
|---|---|---|---|---|
| guide boot | done | this runsheet, tollgate, repo | self | `claude-sonnet-5-5`, effort high |
| 0a | **done, verified 2026-12-21** | `docs/resources/2026-12-21-stellar-hacks-full-orbit/` (commit `11b32ff`): INDEX, event, tracks, prior-art, 7 sponsor files | Guide review below | `claude-opus-5-5`, effort high |
| 0 | **done, verified 2026-12-21** | `docs/idea-forge/2026-12-21-afterhours-brief.md` (commit `526e347`, pushed): **Afterhours**, an LP-funded, issuer-authorized 24/7 exit desk for tokenized-fund shares | Guide review below | `claude-opus-5-5`, effort max, `novel-wow` |
| 1 | **done, verified 2026-12-21** (commit `e25492c`): spec `6021549`+`fe0873f`; 5 plans (client 2303, contracts 3252, demo 2857, frontend-data 1517, optionals 1194 lines); `docs/superpowers/manifest.json` 44 tasks / 76 edges; `docs/gates/submission-draft.md`; stack rows S1-S8 PASS | Guide check: no dangling deps, no cycles, 5 human gates = client:8, demo:5, demo:9, optionals:4, optionals:7, every contract gate runs through `wsl -e bash -lc`, probe client:8 gates contracts:8/9, Frontend contract is WHAT-only, submission draft numbers match the demo arithmetic | spec/plans: `claude-opus-5-5`, effort xhigh. Spec §13 decisions: WSL + sdk 30.0.0; web window WANTED; optionals #4,#5,#6 kept; cut order #5, #6, #4, web last. Build script uses `--optimize=false` so the committed wasm hash is reproducible |
| 1.5 | **done, verified 2026-12-21** (commit `5e7273d`): reference Superstate (seesaw /websites/superstate), `docs/design/frontend-reference.md` + 6 screenshots in `docs/design/ref/`, `frontend-ui` plan (9 tasks, 2534 lines), manifest 53 tasks (no dangling deps, no cycles, 5 human gates unchanged). Not repeated vs frontend-history (only prior row: operate/ring binder). Fonts Inter + Roboto Mono via @fontsource | Guide check done; kit `frontend-history.md` row is local/uncommitted in the kit (fine) | opus, high |
| 2 | pending | | | |
| 2.5 | skipped | | | |
| 3 preflight | **ledger written, no gate run yet** (commit `997842a`, `docs/gates/2026-12-21-gate-ledger.md`, G1-G12). G1 burner + G2 Circle faucet claim pending the user's go (CAPTCHA/OTP = user). Closing G3-G12 listed | Guide reviewed: nothing executed, signup automation struck, secret only as env var `AFTERHOURS_CIRCLE_LP_SECRET` | sonnet, high |

## Guide review of the pack (2026-12-21)
- **Verified against the live page** (read independently before the pack existed): judging weights 30/25/25/20, tie-break, prize ladder ($10,000, ten places), deadline (page UTC+1 21:00 = 20:00 UTC = 21:00 WAT, also matched by the API `timeline_end`), submission requirements, "Already built (a lot)" list. All match. Rules §3–§9 captured verbatim, with the source, fetch date and confidence for each source in INDEX.md; gaps are named, not guessed.
- **Rules that bind us:** repo must be **public** at the deadline (private today; Step 3 flip, consent-gated); only work after 2026-12-14 is scored (our repo started 2026-12-21, fine); hidden or misleading judge-targeted content disqualifies; winners pass Didit ID verification and file W-8BEN within 14 days; tax may be withheld; no mandated licence (recommend MIT or Apache-2.0).
- **Eligibility is the user's self-confirmation.** Excluded: Cuba, Iran, North Korea, Syria, Russian-controlled Ukraine, comprehensively sanctioned places, listed persons, anywhere holding crypto is illegal or unlicensed; 18+; not an SDF/organiser/judge relative. The guide makes no determination.
- **Plan changes forced by the pack:**
  1. **Saturation.** Lane 2 (agent spending limits) and lane 3 (oracle price guard) as stand-alone products each have 10+ Full Orbit-period repos and a first-party or audited incumbent (OZ spending-limit policy; Templar's Halborn-audited median aggregator). Lane 1 (tokenized assets) is the least crowded, but Ballast already covers "borrow against" (Blend accepts tokenized funds as collateral). Open white space per the pack: the **exit/redemption** half, issuer-flag reality (auth-required, clawback), and Protocol-30-native features (muxed contract addresses, ML-DSA, shared executables). Lane shortlist revised accordingly; lanes 2 and 3 are demoted to "only as a component".
  2. **Risk appetite revised to `novel-wow`** (was `safe-feasible`). Reason: the field is crowded (651 builds, past winners skew to a concrete buyer) and Innovation is judged against what exists, so a safe pick lands mid-pack. idea-forge's buildability wall still caps the swing, and the kickoff adds a scope rule (one end-to-end demo path, everything else cut). The user decides.
  3. **Version conflict is smaller than it looks.** Event pins CLI 30.0.1 / soroban-sdk 30.0.0 / JS SDK 17.4.0. A contract on an older SDK uploads fine to a P30 network (only the reverse fails), so OZ v0.8 crates (soroban-sdk 28) are usable. But CLI 28.1.0 is on this machine and Bell features need CLI 30. **Recommendation: the user upgrades the Stellar CLI to 30.0.1 before Step 2** (the architect records the pin in the stack rows; the tollgate installs nothing).
  4. **Gated dependencies must not be must-haves.** OZ Channels API key (x402 facilitator, relayer), Pyth subscription, Blend testnet token faucet (none found), RedStone SEP-40 (mainnet-only), OZ recipient guard (RC only, self-deploy). The kickoff tells idea-forge to avoid them as load-bearing parts of the demo path.
- Pack gaps accepted: Blend v2.1 notes, Chainlink feed IDs, npm versions (check at build time), OZ "Agent Wallet" docs page, Registry contract IDs.

## Guide review of the brief (2026-12-21)
- **Baton verified:** brief committed and pushed (`526e347`, repo synced, clean); repo renamed and described; all fields present (event + constraints, problem, solution, must-haves, cut-first optionals, lane, verbatim judging, why it wins, money shot, out of scope, feasibility notes transcribed from the pack with named files, "verify" items marked, rubric mapping); emitted architect block's DOCS line names the brief, the pack and the event URL.
- **Scope rule held:** must-haves are exactly one demo path (desk + NAV-feed contracts, one-command `npm run demo` on Node only with the wasm committed, honest README); six optionals ordered cut-first.
- **Calendar fit: yes.** Small custom contract surface; the rest is TypeScript against fixed interfaces. Longest pole is the desk's exit path and share/NAV accounting (needs `checkpoint` review and property tests). Targets: spec approved 12-22, plans + manifest 12-22/23, build 12-23 to 12-27, freeze 12-28 20:00 WAT.
- **White-space claim: accepted, with a caveat.** It rests on the pack's sweep plus seven GitHub queries (not an exhaustive market check). Ballast defines a `Redeemer` trait but ships only a test mock; Firebreak never exits. The brief honestly retires the Protocol-30 idea after finding Firebreak ships CAP-84/85/87. The README must therefore make the novelty claim narrowly ("LP-funded, issuer-authorized exit desk") and never overclaim "first".
- **Risks the guide is handing to the architect:**
  1. **Day-1 SAC probe is gating.** How a contract (C…) balance of an `AUTH_REQUIRED` asset is authorized, clawback on contract balances, the redemption transfer to the issuer, and the JS SDK flag operations are all "verify", not in the pack. The spec's contract design must rest on probe evidence, so this probe is task 1 and its output is committed.
  2. **Market-fit story.** The judge asks "would they actually use it?" The desk only works if an issuer (or its affiliate) authorizes it, and every fund here is a mock. The README/spec must state who runs it, who authorizes it and why an issuer would, plainly.
  3. **Windows toolchain.** Host is `x86_64-pc-windows-gnu` with no MSVC; Ballast's README (secondary) says soroban-sdk 30 test builds fail to link there. WSL Ubuntu 24.04 has cargo 1.100.1, gcc and Node 24 but no Stellar CLI. Stack rows must probe through `wsl -e bash -lc`, and every contract gate command must say where it runs.
  4. **Demo realism.** Every asset is self-issued and every step simulated; the README must say so in the first screen (hidden or misleading content disqualifies).
  5. If the optional read-only "exit window" survives, the spec carries a `## Frontend contract` and Step 1.5 runs before Step 2; otherwise 1.5 is skipped.

## Calendar fit (today 2026-12-21; deadline 2026-12-29 21:00 WAT)
Roughly 8 days. Proposed schedule: 12-21 Step 0a + 0 · 12-22 Step 1 (+1.5) and gate preflight in parallel · 12-23 to 12-27 Step 2 build · 12-27 green or cut scope · 12-28 README, deploy, contract IDs/tx hashes, repo public flip · 12-29 morning submit, afternoon buffer. Fits only if idea-forge returns a must-have list of one demo path plus polish; if it returns more, re-run idea-forge with tighter inputs.

## Next action
**Blocker before Step 2:** frontend-data:1 plan bug (guide-verified): `web/tsconfig` has `"types": ["vite/client"]` and no `@types/node`, while `vite.config.ts` uses `process` and `test/typecheck.test.ts` imports `node:child_process`, so the frontend-data:1 gate and every later web typecheck fail. Fix = a one-task architect session (opus, high): add exact `@types/node` 22.x devDependency + `"node"` in tsconfig types, keep manifest byte-equal, re-run all six Stage-4 checks over 53 tasks, push. Then the guide verifies and hands over the Step 2 orchestrator kickoff. In parallel the user may run preflight gates G1, G2 (the Circle burner, optional #6).

## Open blockers / decisions
0. ~~Eligibility self-confirmation~~ **CONFIRMED by the user in chat, 2026-12-21** ("I confirm I qualify"). A winner still passes the Didit ID check and files a W-8BEN within 14 days; those are the user's own actions.
0b. ~~Upgrade Stellar CLI to 30.0.1~~ **DONE 2026-12-21, in WSL.** Guide re-probe: `stellar 30.0.1`, `wasm32v1-none` installed. (Windows-side CLI stays 28.1.0; do not use it for the build.)
0d. ~~Contract test host~~ **SETTLED: WSL + soroban-sdk 30.0.0**, and proven: scratch crate `cargo test` PASS and `stellar contract build` PASS in WSL (setup helper report). Ballast's GNU-host link warning is moot.
0e. ~~WSL install~~ **DONE** (see 0b). Operational note: WSL has ~7.8 GB RAM; use `CARGO_BUILD_JOBS=2` for heavy builds (first install was OOM-killed). The architect's spec assumed 28.1.0 build flags; 30.0.1 has `--out-dir` and `--optimize` (default true, off with `--optimize=false`): **send these to the architect so spec risk #1 closes** (user pastes the note into the architect session, or it is folded into plans).
0g. Re-probe at the orchestrator boot (stack rows through `wsl -e bash -lc`): `stellar --version`, `rustup target list --installed`, `cargo --version`, Node >= 22.12 in WSL (v24 present).
0f. **Hosting for the live link:** GitHub Pages from the public repo (no new account) is the suggested route; the Vercel connector is not authorized in this setup. Vite `base` must be configurable. Consent-gated at the closing pass.
0h. **GitHub Pages deploy step has no owner (preflight finding, G10).** No plan builds or publishes `web/dist`. Decide at the closing pass: a small `.github/workflows/pages.yml` (needs the repo public first, G9) or a manual `gh-pages` push. Use `AFTERHOURS_WEB_BASE=/afterhours/`. Guide recommends the workflow, written by the closing-pass seat as a consent-gated gate, not by the build.
0i. **Kit faucet write-back held.** The concierge wanted `references/faucets/stellar-testnet.md` in the kit; the kit is read-only for this campaign and its `seesaw-frontend` branch has an uncommitted change. Record what the Circle faucet needs in the project's gate ledger instead; the user decides about the kit later.

0j. **Preflight G1+G2 DONE and guide-verified 2026-12-21** (ledger commit `588d950`): #6 burner `GCBGKWR7...4CEPUK` holds 20.0 USDC (authorized trustline) + 9,999.99 XLM on Horizon testnet; secret only in user env var `AFTERHOURS_CIRCLE_LP_SECRET` (present, repo scan for S-keys clean). Sessions started BEFORE the var was set will not see it: start the orchestrator / optionals:7 session fresh. Faucet cooldown 2 h per asset; #6 needs only 10 USDC. Kit write-back held (see 0i).
0c. Optional keys (OZ Channels, Pyth) are the user's decision at Step 3 preflight only if the brief needs them.
1. Kit branch drift (tollgate row 3): decide whether to merge `origin/main` into `seesaw-frontend` before Step 1.5 (frontend-taste exists only on this branch; main has 18 newer commits). Not a blocker for 0a/0.
2. Official Rules unread: eligibility and prize-payment terms. Step 0a captures them; the guide reviews before green-lighting Step 0.
3. Rows 7, 8 (inbox, Stellar wallet) are unprobed until Step 3.
