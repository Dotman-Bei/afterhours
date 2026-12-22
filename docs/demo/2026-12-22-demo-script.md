<!-- demo-script-schema: v1 -->
# Afterhours — demo script

## 0 — Production card

| field | value |
|---|---|
| Project | Afterhours — an LP-funded, issuer-authorized 24/7 exit desk for tokenized-fund shares on Stellar testnet |
| Event | Stellar Hacks: Full Orbit (DoraHacks; video optional, no mandated length) |
| Target length | 2:30 |
| Resolution / fps | 1920×1080 @ 30 |
| Voice | Kokoro (local, offline, English) |
| Music | off (captions-only) |
| Wallet on camera | none — no wallet scene; block-explorer shots of real testnet transactions instead |
| Upload target | manual — the user uploads the rendered file as unlisted; the studio uploads nothing |
| Schema | v1 |

## 1 — Story & time budget

Prove: a 10,000-share exit from a tokenized fund pays 9,990 dollars in one ledger on Stellar testnet, and when the issuer freezes a holder, that holder's pre-signed exit fails on-chain with SellerNotAuthorized (code 4) while the next holder still exits; the LP ends 14.40 TESTUSD up.
Money shot: scene S4 (the exit, 9,990 in one ledger) into scene S5 (the refusal, SellerNotAuthorized code 4); S6 closes it with LP profit 14.40.

| criterion | weight | seconds |
|---|---|---|
| Working product (S3 live run, S4 exit, S5 refusal) | 30 | 45 |
| Innovation (S2 how the desk works, S6 refill and LP result) | 25 | 38 |
| Market fit (S1 the problem, S7 Circle USDC, S9 close) | 25 | 37 |
| Code quality (S8 guards, honesty, one-command run) | 20 | 30 |

Total: 150 s. Criteria and weights are quoted from the pack's event.md (Judging) and the brief. Every figure on screen comes from docs/evidence/demo-run-testnet.md, docs/evidence/browser-run-testnet.json or docs/evidence/demo-run-circle.md.

Provenance rule for the footage: S3 to S6 are cut from ONE continuous live run of the "Run the story" panel, recorded in a fresh browser on testnet with throwaway in-memory keys. A live run mints new transaction hashes that are not in the committed evidence, so the video never reads a live-run hash aloud and never shows one as evidence. Where a transaction is shown as proof (S4, S5, S6, S7) it is the committed reference run's transaction, opened on stellar.expert and captioned with the run it belongs to. The numbers (10,000 in, 9,990 out, code 4, 14.40) are identical in both runs. If the live run fails, the cut uses the recorded reference run (the page's own Reference run panel) and says so on screen.

## 2 — Pre-flight — set up before recording

| # | item | how to verify | ✓ |
|---|---|---|---|
| 1 | App running — the user's dev server is already listening on 127.0.0.1:5180 (do not start a second); only if it is down: `npm --prefix web run dev` | HTTP 200 for http://127.0.0.1:5180/ , /app/ and /app/#run; /app/ finishes its first load (Source tag leaves "Loading") | ✓ 2026-12-22 |
| 2 | Demo data — the three committed evidence files; the reference-run txs to open on stellar.expert: exit a5f400a3…1f76 (ledger 6374195), refusal ca6f98c7…0d09 (ledger 6374197), Circle-USDC sale 75f25529…d811d (ledger 6374390); the live run needs Friendbot and the testnet RPC reachable | `npm run evidence:verify`, `npm run evidence:circle:verify`, `npm run evidence:browser:verify` all pass; the three explorer URLs load with Success / Failed as the evidence says; Friendbot answers | ✓ 2026-12-22 |
| 3 | Wallet state — N/A: no wallet scene. The run panel draws throwaway keypairs in memory; no wallet, no extension, no mainnet, no main wallet. The Circle burner secret exists only as a user env var and is never read, printed or framed | confirm the capture profile has no extension and no stored key; grep the final frames and captions for any S-key (QC row 5) | ✓ N/A |
| 4 | Browser hygiene — a fresh Playwright Chromium context (no user profile, no extensions, no bookmarks bar), viewport 1920×1080, devicePixelRatio 1, 100% zoom, cursor visible | print viewport and zoom from the page at the start of each take; take a still and read it | ✓ 2026-12-22 |
| 5 | Desktop hygiene — foreground do-not-disturb window (the user consents when asked), notifications and focus-assist off, nothing else on the screen. Browser scenes are captured from the page itself (Playwright screencast), so no desktop content can enter a frame | user confirms DND; no .env or terminal is on the captured page; QC reads every keyframe for secrets and addresses | ✓ 2026-12-22 (user: Focus assist on, sensitive apps closed) |
| 6 | Capture toolchain — tollgate session card run this session: row 5 PASS, row 9 PASS (Node 22.23.4), row 10 PASS (ffmpeg 9.0.2, gfxcapture and nvenc/amf/qsv compiled in), row 11 PASS (Python 3.12.3), row 16 PASS (48 GB free); rows 6, 8, 12, 13 N-A (see the note) | docs/demo/2026-12-22-demo-gate-ledger-note.md (this campaign's tollgate session card; the project tollgate report under docs/tollgate/ is frozen for this seat) | ✓ 2026-12-22 |
| 7 | Assets — title card: "Afterhours" + "Stellar testnet · labelled mocks (MOCKFUND, TESTUSD)"; no logo beyond the app's own wordmark and ring art; outro: project name, tagline, event line, repo text (github.com/Dotman-Bei/afterhours) — no QR while the repo is private (decision D1); music: none | the stills in docs/demo/storyboard/ match this row once rendered | ✓ 2026-12-22 |

## 3 — Shot list

| id | seconds | visual (route/action/window) | narration cue | driver | wallet verbs | gate assertion | retakes | take |
|---|---|---|---|---|---|---|---|---|
| S1 | 15 | Title card for ~3 s over the landing hero (/), then slow scroll through "The problem" section | S1 "It's three in…" | screencast | — | hero headline "Dollar exits for tokenized-fund shares, any day, any hour." is visible; problem section is on screen at the end; no horizontal overflow | 3 | 1 |
| S2 | 16 | / — scroll through "How it works" then "Control" (issuer authorizes the desk; fee 10 bps) | S2 "Liquidity providers fund…" | screencast | — | the How-it-works section and the issuer-control copy are readable in the last frame | 3 | 1 |
| S3 | 10 | /app/#run — disclosure "Stellar testnet · labelled mocks" visible, press Run, steps tick off "Running"; SPED UP label on the compressed stretch | S3 "Let's run the…" | screencast | — | a real click on Run; panel state goes Ready then Live; first step shows Running; the disclosure line is on screen before the click | 3 | 4 (run take) |
| S4 | 18 | /app/#run — chapter 3 "Holder A exits, any day, any hour": "Holder A sells 10000 MOCKFUND and receives 9990 TESTUSD", Success, ledger shown; then stellar.expert tx a5f400a3…1f76 (reference run, ledger 6374195) | S4 "Holder A sells…" | screencast | — | the live panel row reads 10000 MOCKFUND and 9990 TESTUSD with Success; the explorer page shows the transaction as successful | 3 | 4 (run take) + 3 (explorer) |
| S5 | 17 | /app/#run — chapter 4: the issuer freezes holder B, then "Holder B's pre-signed exit fails on-chain: SellerNotAuthorized", "Failed · SellerNotAuthorized (code 4)"; chapter 5 holder C 2000 → 1998 TESTUSD; then stellar.expert tx ca6f98c7…0d09 (reference run, ledger 6374197) | S5 "Now the issuer…" | screencast | — | the panel shows the refused step as Failed as expected with code 4, and holder C Success; the explorer page shows the failed transaction | 3 | 4 (run take) + 3 (explorer) |
| S6 | 22 | /app/#run — chapters 6 to 9 (simulated next business day, redeem_inventory, settlement), then the result tile: Deposited 25,000 · Withdrawn 25,014.40 · Profit 14.40 · Share value 1 → 1.000576 TESTUSD; SPED UP label on the waiting stretch | S6 "The desk then…" | screencast | — | result tile reads Profit 14.40 TESTUSD with the exact 14.3999999 detail, Share value 1 → 1.000576; the run is in state done with every step finished | 3 | 4 (run take) |
| S7 | 12 | stellar.expert tx 75f25529…d811d (Circle USDC reference run, ledger 6374390: "Holder sells 5 MOCKFUND for 4.995 Circle USDC"), captioned as the Circle-USDC reference run; then the landing "Proof" section | S7 "It also works…" | screencast | — | the explorer page loads as successful; the caption names the run and the date (2026-12-21) | 3 | 2 |
| S8 | 30 | / — "Control", "Scope" and "Risks" sections: typed refusals, labelled mocks, not audited, testnet only, the one-command run | S8 "The desk refuses,…" | screencast | — | the Scope/Risks copy (mocks, not audited, testnet only) is legible in frame and nothing outside the committed copy is shown | 3 | 1 |
| S9 | 10 | Closing section of the landing (/#closing), then the outro card: Afterhours · tagline · Stellar Hacks: Full Orbit · github.com/Dotman-Bei/afterhours · "Testnet · labelled mocks · not audited" | S9 "Afterhours. An LP-funded,…" | screencast | — | closing section on screen; the outro text is present once assembled | 3 | 2 |

Seconds sum to 150 (target 2:30). Scenes are captured sequentially, one browser context at a time. S3 to S6 are cut from one continuous live-run capture ("run take"); the explorer shots are separate captures. A scene that exhausts its retakes degrades to a placeholder card marked BLOCKED, never a faked interaction.

## 4 — Narration script

**S1** — It's three in the morning on a Sunday. You hold tokenized fund shares, and you need dollars now. The issuer's redemption window opens next business day. Afterhours is the exit desk that never closes.
words: 34 · planned: 15s @ ~2.4 w/s · tone: quiet, a little weary, then a lift on the last line · gloss: TESTUSD → "test U S D"; MOCKFUND → "mock fund"; NAV → "nav"; SellerNotAuthorized → "Seller Not Authorized"; USDC → "U S D C"; LP → "L P"; Stellar → "STEL-ar"

**S2** — Liquidity providers fund the desk with dollars. A holder sells fund shares at a guarded NAV, minus a ten basis point fee, in one transaction. And the issuer stays in control: the desk can only hold shares because the issuer authorized it.
words: 42 · planned: 16s @ ~2.4 w/s · tone: clear and even, explanatory · gloss: TESTUSD → "test U S D"; MOCKFUND → "mock fund"; NAV → "nav"; SellerNotAuthorized → "Seller Not Authorized"; USDC → "U S D C"; LP → "L P"; Stellar → "STEL-ar"

**S3** — Let's run the whole story live on Stellar testnet. A fresh mock issuer, a fresh desk, no wallet. This part is sped up.
words: 23 · planned: 10s @ ~2.4 w/s · tone: brisk, friendly · gloss: TESTUSD → "test U S D"; MOCKFUND → "mock fund"; NAV → "nav"; SellerNotAuthorized → "Seller Not Authorized"; USDC → "U S D C"; LP → "L P"; Stellar → "STEL-ar"

**S4** — Holder A sells ten thousand fund shares. The desk pays nine thousand nine hundred and ninety dollars of TESTUSD, in a single ledger. The issuer's own window says next business day. Here is that transaction on the block explorer.
words: 39 · planned: 18s @ ~2.4 w/s · tone: confident, let the number land · gloss: TESTUSD → "test U S D"; MOCKFUND → "mock fund"; NAV → "nav"; SellerNotAuthorized → "Seller Not Authorized"; USDC → "U S D C"; LP → "L P"; Stellar → "STEL-ar"

**S5** — Now the issuer freezes holder B, who had already signed an exit for ten thousand shares. That pre-signed exit fails on-chain with SellerNotAuthorized, error code four. Holder C's exit, a moment later, still clears. The issuer's controls hold, even against a signed order.
words: 43 · planned: 17s @ ~2.4 w/s · tone: measured, a beat before the error name · gloss: TESTUSD → "test U S D"; MOCKFUND → "mock fund"; NAV → "nav"; SellerNotAuthorized → "Seller Not Authorized"; USDC → "U S D C"; LP → "L P"; Stellar → "STEL-ar"

**S6** — The desk then refills through the issuer's own redemption rail, and the issuer settles in dollars. The LP put in twenty-five thousand TESTUSD, and took out twenty-five thousand and fourteen dollars forty. A profit of fourteen dollars forty, from exit fees and one simulated day of NAV accrual.
words: 48 · planned: 22s @ ~2.4 w/s · tone: steady, precise on the figures · gloss: TESTUSD → "test U S D"; MOCKFUND → "mock fund"; NAV → "nav"; SellerNotAuthorized → "Seller Not Authorized"; USDC → "U S D C"; LP → "L P"; Stellar → "STEL-ar"

**S7** — It also works with Circle's real testnet USDC. Here a holder sells five fund shares and receives four point nine nine five USDC, after the same ten basis point fee, in one transaction.
words: 33 · planned: 12s @ ~2.4 w/s · tone: light, matter-of-fact · gloss: TESTUSD → "test U S D"; MOCKFUND → "mock fund"; NAV → "nav"; SellerNotAuthorized → "Seller Not Authorized"; USDC → "U S D C"; LP → "L P"; Stellar → "STEL-ar"

**S8** — The desk refuses, with typed errors, when it isn't authorized, when the seller is frozen, when the NAV is stale or jumps too far, when cash is short, or when the minimum out isn't met. Everything here is a labelled mock: the fund, the issuer, the transfer agent and the dollar. Testnet only. Not audited, and not production ready. And you can run it yourself with one command.
words: 68 · planned: 30s @ ~2.4 w/s · tone: plain and honest, unhurried · gloss: TESTUSD → "test U S D"; MOCKFUND → "mock fund"; NAV → "nav"; SellerNotAuthorized → "Seller Not Authorized"; USDC → "U S D C"; LP → "L P"; Stellar → "STEL-ar"

**S9** — Afterhours. An LP-funded, issuer-authorized exit desk for tokenized funds on Stellar. Any day, any hour. Built for Stellar Hacks: Full Orbit.
words: 21 · planned: 10s @ ~2.4 w/s · tone: warm close, slow on the last line · gloss: TESTUSD → "test U S D"; MOCKFUND → "mock fund"; NAV → "nav"; SellerNotAuthorized → "Seller Not Authorized"; USDC → "U S D C"; LP → "L P"; Stellar → "STEL-ar"

## 5 — Assembly plan

Order: title card (inside S1's first ~3 s) → S1 → S2 → S3 → S4 → S5 → S6 → S7 → S8 → S9 → outro card (inside S9's last ~3 s). Transitions: hard cuts. Captions: on, word-timed (Kokoro word timestamps → @remotion/captions), bottom third, white on a dark translucent bar, at most two lines, never over the money-shot figures (the layout reserves the top and middle of the frame). Lower-thirds: "Stellar testnet · labelled mocks" on every browser scene; "SPED UP" in S3 and S6 on every compressed stretch; "Reference run, 2026-12-21 (committed evidence)" on every explorer shot, "Circle USDC reference run" in S7. Scene timing is audio-first: each scene lasts as long as its narration (plus a short tail); footage is retimed to fit, with only the run take ever sped up, and visibly labelled. Music: off. Loudness: −14 LUFS. Export: 1080p h264, 30 fps, one file under docs/demo/render/ (git-ignored). Mechanics: references/demo-stack.md (the Remotion project code lives under docs/demo/remotion/).

## 6 — QC record

| check | scene(s) | pass/fail | note |
|---|---|---|---|
| money shot visible | S4, S5, S6 | pass | S4 live row "Holder A sells 10000 MOCKFUND and receives 9990 TESTUSD" then the explorer exit tx (Successful); S5 explorer refusal "Failed" plus panel "Failed · SellerNotAuthorized (code 4)"; S6 result tiles 9,990 / SellerNotAuthorized / 14.40, caption-clear |
| text legible at 1080p | all | pass with residual | landing and explorer text legible; run-panel row text is small, mitigated by a 1.25x zoom on the S4 and S5 panel shots; the S1/S2 landing body copy is small by design of the page |
| captions present + synced | all | pass | word-timed, balanced two-line max, spoken words highlighted; sampled every scene |
| no capture yellow border | all | pass | Playwright screencast captures the page only; no border in any sampled frame |
| no secret / no address that shouldn't be on screen | all | pass | only public testnet explorer data and truncated public hashes; no key, env value or wallet; the Circle burner secret never appears |
| per-scene duration within budget | all | pass with residual | audio-first timing: S1 13.6 / S2 16.5 / S3 8.6 / S4 15.9 / S5 19.1 / S6 20.9 / S7 14.4 / S8 22.8 / S9 11.3 s; S8 is 7 s under its 30 s budget, S5 and S6 run over theirs; criteria weights stay in proportion |
| total duration within ±10% | all | pass | 143.1 s (2:23) against 150 s: -4.6% |
| audio present, loudness sane | all | pass | AAC 48 kHz; integrated -14.3 LUFS, LRA 2.9 LU, true peak -2.2 dBFS (gentle compression, limiter, two-pass loudnorm) |

## 7 — Publish block

| field | value |
|---|---|
| Upload target + account | manual — the user uploads it themselves as unlisted (no account is touched by the studio) |
| Title | Afterhours: a 24/7 exit desk for tokenized-fund shares on Stellar testnet |
| Description | Afterhours is an LP-funded, issuer-authorized exit desk on Stellar testnet. A holder sells tokenized-fund shares for dollars at a guarded NAV, any day and any hour, in one ledger; a holder the issuer freezes cannot exit (SellerNotAuthorized). Built for Stellar Hacks: Full Orbit. Everything here is a labelled mock on testnet (MOCKFUND, TESTUSD): not audited, not production-ready. Source: github.com/Dotman-Bei/afterhours (public at submission). Music attribution: none (captions-only, no music). |
| Tags | Stellar, Soroban, DeFi, RWA, tokenized funds, stablecoins, hackathon |
| Visibility | unlisted |
| URL | https://youtu.be/6ONSp-v8d18 |
| Verified logged-out | yes (reported by the user: the guide verified it plays logged-out) |
| Resolves | submission-draft demo video URL |

## 8 — Status ledger

| date | event | by |
|---|---|---|
| 2026-12-22 | scripted | demo-studio |
| 2026-12-22 | approved (whole call sheet, D1 repo URL as text only, D2 live-run hashes never shown as evidence) | user |
| 2026-12-22 | pre-flight verified | demo-studio |
| 2026-12-22 | recorded (9/9 scenes) | demo-studio |
| 2026-12-22 | assembled (Remotion 4.0.487, 1920x1080 30 fps, Kokoro af_heart, captions on, music off); render `docs/demo/render/afterhours-demo.mp4` (git-ignored) | demo-studio |
| 2026-12-22 | QC passed [residuals: run-panel row text small (zoomed 1.25x); S8 short of its budget, S5 and S6 over; run take is headed-browser footage with its scrollbar cropped; live-run hashes are fresh and not in committed evidence, so never read aloud or shown as proof] | demo-studio |
| 2026-12-22 | watched | user |
| 2026-12-22 | uploaded manually, unlisted: https://youtu.be/6ONSp-v8d18 (verified logged-out per the user) | user |
