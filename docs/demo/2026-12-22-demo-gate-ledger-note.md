# Demo studio note for the gate ledger (Step 2.5)

This is the demo-studio seat's entry for the campaign gate ledger (`docs/gates/2026-12-21-gate-ledger.md`). The repo is frozen outside `docs/demo/` for this seat, so the entry lives here and the ledger itself is untouched. Seat: `claude-sonnet-5-5`, tier standard, effort high. Public identifiers only; no secrets.

## Tollgate session card, run in THIS session 2026-12-22 (references/tollgate.md rows 5-6, 8-13, 16)

| # | Requirement | Class | Result | Evidence |
|---|---|---|---|---|
| 5 | claude-in-chrome responding in this session | hard | **PASS** | `tabs_context_mcp` created this session's tab group; navigated to http://127.0.0.1:5180/ , /app/ and /app/#run and read them |
| 6 | computer-use granted | conditional | **N-A: not exposed in this session** | no computer-use tools are offered here. Not needed: browser scenes are captured by Playwright `page.screencast` from the page itself and there are no native or wallet scenes. Any native scene would be degraded to a card, not faked |
| 8 | wallet extension / burner permission | conditional | **N-A** | WALLET-ON-CAMERA is none; the run panel uses throwaway in-memory keys |
| 9 | Node >=20 + npm | hard | **PASS** | node v22.23.4, npm 10.9.9 |
| 10 | ffmpeg >=8.1, gfxcapture, hw encoder | hard | **PASS** | ffmpeg 9.0.2 (gyan.dev essentials); `gfxcapture` listed in filters; `h264_nvenc`, `h264_amf`, `h264_qsv` listed as compiled in (which one actually runs is decided at capture; `libx264` is the safe path) |
| 11 | Python 3.10-3.12 reachable | degraded | **PASS** | Python 3.12.3 (`py -0p` lists 3.12); uv present. Kokoro and espeak are NOT installed yet: Kokoro bootstrap happens in an isolated venv outside the repo at the narration stage |
| 12 | elevenlabs-mcp | conditional | **N-A** | VOICE is Kokoro |
| 13 | Chrome logged into the upload account | conditional | **N-A** | UPLOAD is manual; nothing is uploaded by the studio |
| 16 | ~2 GB free disk | degraded | **PASS** | 48 GB free on C: |

Verdict for 2.5: **CLEAR** for a browser-only capture with Kokoro narration. One watch item: row 6 (see above).

## Other port and state facts

- A dev server is already listening on 127.0.0.1:5180 (started by the user). The studio starts no second server on that port.
- Repo pulled: `main` up to date; working tree clean at the start.

## Decisions put to the user with the script

- **D1, repo link in the outro:** the repo `Dotman-Bei/afterhours` is private today (flipping it public is a closing-pass gate). The outro shows the repo as text only, no QR. If the video is uploaded before the flip, the link will not open for viewers.
- **D2, live-run hashes:** the live "Run the story" take mints new transactions that are not in the committed evidence. The cut never reads or shows them as evidence; proof shots use the committed reference run's transactions, captioned as such.

## Consent log

| date | consent | by | result |
|---|---|---|---|
| 2026-12-22 | foreground do-not-disturb recording session | user | granted after the stills were approved (focus assist on, sensitive apps closed); recording ran in a Playwright Chromium, page-only capture |
| 2026-12-22 | upload | user | not applicable: UPLOAD is manual; the studio never uploads |

## Status

- 2026-12-22: script written (`docs/demo/2026-12-22-demo-script.md`), awaiting approval.
- 2026-12-22: call sheet approved by the user, with D1 (repo URL as text only, no QR) and D2 (live-run hashes never shown as evidence). Remotion 4.0.487 project added under `docs/demo/remotion/`; storyboard stills rendered to `docs/demo/storyboard/` (title, S1-S9, outro, contact sheet), awaiting the user's approval. Layout change from the stills pass: footage is shown at 1792x1008 inside a 72 px label strip so the lower-thirds never cover the app's header, and captions are balanced so no single word wraps alone.
- 2026-12-22: storyboard stills approved; outro card's duplicate event line removed at the user's request. Recording consent granted. 9/9 scenes captured.
- Take history (failures kept in `docs/demo/capture/`, git-ignored): run take 1 failed (headless Chromium is rejected by the app's own user-agent guard; switched to a headed Chromium, no UA spoofing); take 2 passed but the window stopped painting when occluded (fixed with occlusion-disable launch args); take 3 hit a genuine testnet RPC error ("preflight queue full; retry later"), shown honestly by the panel as a failure; take 4 passed every gate (18 transactions). Explorer shots S4x/S5x take 3, S7x take 2, S9 take 2 (earlier takes were too short or had no content-ready marker).
- 2026-12-22: assembled and QC passed (see script section 6). Final file: `docs/demo/render/afterhours-demo.mp4`, 1920x1080, 30 fps, 2:23, -14.3 LUFS. Nothing uploaded or published; awaiting the user's watch and manual unlisted upload.
- 2026-12-22: the user watched the final cut and uploaded it manually as unlisted: https://youtu.be/6ONSp-v8d18. Verified logged-out (per the user, via the guide). Recorded in script section 7; the studio uploaded nothing.
