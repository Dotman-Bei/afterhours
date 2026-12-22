# Frontend reference: Afterhours landing (`/`) and exit window (`/app/`)

Step 1.5 (frontend-taste), **re-run 2026-12-22** (seat `claude-opus-5-5`, effort `high`). This file is the visual source for every
`frontend-ui` task. The spec (section 8) fixes WHAT the two pages show; this file fixes HOW they look. Build to it exactly; do not restyle.

**Second re-run 2026-12-22 (the run panel; seat `claude-opus-5-5`, effort `high`).** Spec section 8.6 adds "Run the story": the
exit window runs the story live on testnet from the visitor's browser. Superstate stays the single reference (user decision). This pass
adds mapping A8 (the run panel and its states), and updates L1, L6, L10, A1, A6 and A7 for the follow-ups (`frontend-ui:19` to `:23`).

**Product in one line:** an LP-funded, issuer-authorized exit desk that buys tokenized-fund shares for dollars at a guarded NAV, any
hour. A judge, a fund issuer, an LP and a lender read the landing; holders, LPs and the issuer read the exit window. The feeling both
pages must give: **trust a desk that holds money while the market is closed**: calm, ruled, auditable, with every figure traceable.

## User override (recorded)

The kit's history rule says a build never reuses the reference of the last three builds. The user viewed the first build against
Superstate ("not even close") and decided that **Superstate stays the single reference for this build**. The rotate-to-a-new-site
shortlist was skipped on that instruction. The override is also logged in `frontend-history.md` (kit repo).

**Why the first pass missed.** It copied two moves, the ruled cell grid and the corner labels, and built a data dashboard on them.
What makes Superstate look like Superstate was left out: a product landing that explains the product before the app, large
rendered-object imagery that fills half of every split cell, the dark hero with a centred headline over a render, outline pill
buttons, small bronze category labels on split cells, numbered black cells, and the paper editorial grid. This re-run maps every band.

## Chosen

- **Superstate**: seesaw entry https://www.seesaw.website/websites/superstate · live site https://superstate.com/
- **Why:** a regulated tokenized-fund product told calmly: hairline-ruled bands, restrained type and metallic object renders read as
  a fund's register, which is the trust a desk holding money after hours needs.
- Shortlist (first pass, 2026-12-21, kept for the record): Column and Moment lost (generic SaaS landing; scroll-driven page not
  observable in a static capture). Not re-run, per the override.

## Layout archetype

**Product landing in alternating full-bleed bands of hairline-ruled cells, carried by large rendered-object imagery; then the app in
the same system.** Bands alternate black, white, warm paper and charcoal; cells are zero-radius and ruled by 1 px lines; split cells
give half their width to a picture.

## The reference, band by band (measured on the live site, 2026-12-22)

Captured with Playwright (Chromium 1440 × 900 and 390 × 844, after scrolling the page so lazy content loads); computed styles read
with `getComputedStyle`. Captures: `docs/design/ref/superstate-landing-<band>-{desktop,mobile}.png` and
`superstate-landing-full-{desktop,mobile}.png`. They are kept for study only; nothing in them is copied into the build.

| # | Superstate band (top to bottom) | Height 1440 / 390 | Background | Structure and type (measured) |
|---|---|---|---|---|
| S1 | Dark hero: header over a looping render (dark ruled rolls, a black ring), centred headline | 701 / 393 | `#000` + video | Header 56 px tall at 16 px from top, inline padding 80 px; nav links 16/24 with 16 px padding; outline pill "Sign In" (1 px `#fff`) and solid pill "Register" (`#fff` fill, `#1f1f1f` text); H1 60/60 (mobile 40/40) weight 400 white; lede 18/26 white, max 896 px (wraps at ~574 px) |
| S2 | White split cell: text left, render right (stacked metal plates) | 475 / 607 | `#fff` | Grid 719 + 719, 1 px gap; text padding 80 px (mobile 40); label 12/16 500, tracking 1.4 px, bronze `#6d5e46`, with a small icon; 32 px to H2 40/48 (mobile 30/36), max 559 px; 32 px to outline pill 14/20, padding 8 × 16, 1 px `#1f1f1f`; mobile: render on top, 256 px tall |
| S3 | White text band | 261 / 359 | `#fff` | Padding 80 80 64 (mobile 40); H3 30/36 (mobile 24/30); paragraph 16/24 `#767676` |
| S4 | White ticker pair: two cells, round logo + name + grey ticker | 129 / 258 | `#fff` | 2 columns on a 1 px `#d7d7d7` gap; content centred; name 16/24 ink, ticker 16/24 `#4f4f4f`; logo 32 px circle |
| S5 | Black split cell: text left, render right (a dark bell) | 512 / 535 | `#000` | As S2 on black: label bronze-gold `#c2aa84`, H2 white, outline pill 1 px `#fff` |
| S6 | Black numbered cells, 2 × 2 | 690 / 1124 | `#000` | Cells on a 1 px `#373737` gap, padding 80 (mobile 40); number 24/30 (mobile 20/26) `#c2aa84`; 32 px to title 24/30 white; body 16/24 `#d7d7d7` |
| S7 | Black ticker rows, 2 × 2 | 259 / 517 | `#000` | As S4 on black, `#373737` rules; ticker `#767676` |
| S8 | White split cell: render (a metal puck on ruled tiles) | 475 / 571 | `#fff` | As S2, with a second plain-text link beside the pill |
| S9 | Paper heading cell | 281 / 209 | `#f3f1ee` | Padding 80; H2 40/48; outline pill "View all" |
| S10 | Paper editorial grid, 3 × 2 | 891 / 1877 | `#f3f1ee` on `#d7d7d7` gap | Cell padding 64 (mobile 32); label pair 12/16 500 uppercase 1.4 px (source in ink, category in bronze `#6d5e46`); mono date 14/20 `#4f4f4f`; headline 30/36 (mobile 24/30); "Read →" 14/20 at the foot |
| S11 | Charcoal footer | 721 / 1651 | `#1f1f1f` | Padding 80; column labels 12/16 500 uppercase `#d7d7d7`; links 14/20 white, 16 px apart; right column a 24 px statement + outline pill; legal 12/16 `#767676`; an oversized ghost wordmark in `#161616` behind the columns |

Measured motion: interactive elements `transition: color, background-color, border-color … 0.15s cubic-bezier(0.4, 0, 0.2, 1)` (nav
links 0.2 s); headings and cells fade in on scroll (`opacity: 0` until in view); the hero is a looping video. The page's frame is
`#f3f1ee` with full-bleed bands.

## Mapping: Superstate → Afterhours landing (`/`)

Every word on our landing comes from `web/src/landing/content.ts` (`LandingContent`, spec section 8.2). The UI adds only structure:
section labels (the spec's section names), the header's anchor labels, alt-free decorative imagery. It adds no digits (content rule 2),
so Superstate's "01–04" numbers become the bronze contract call of each step.

| # | Our section (spec 8.2) | Superstate band borrowed | How it maps | Imagery (original, `web/src/art/`) |
|---|---|---|---|---|
| L1 | Hero | S1 dark hero | Header bar: original mark + "Afterhours" (link to `/`), anchors How it works · Who it is for · Control · Proof · Scope, outline pill **View source**, solid white pill **Launch app**. Centred: bronze eyebrow, H1 = `hero.promise` 60/60, lede = `hero.summary` 18/26, then one solid white pill **Run it in your browser** (`hero.run`, to `/app/#run`) 16 px above and below. No mocks line on the hero (user decision, 2026-12-22): it stays in the footer, and the proof keeps its "Stellar testnet · labelled mocks" label. The band fills the first screen (user override, see the deviations) | `HeroArt`: dark rolls ruled by hairlines, running diagonally, a metallic ring resting above the headline, vignette and grain; the ring drifts slowly |
| L2 | The problem | S2 white split + S4 ticker pair | Split: label "The problem", H2 = `problem.title`, body = `problem.body` (`#767676`). Below it, the ticker pair contrasts `problem.window` and `problem.desk`, centred, each with an original round glyph | `PlatesArt`: a tall stack of brushed-metal plates on a warm grey ground, the top plate ruled into a grid |
| L3 | How it works | S5 black split + S6 numbered cells | Black split: H2 = `how.title`, body = `how.intro`, image half = the diagram. Then 3 black cells (S6): bronze kicker = the call (`exit(seller, shares, min_out)` …) where Superstate has "01", title 24/30, body `#d7d7d7`, link to the step's reference-run transaction | `CallsDiagram`: three metal discs on a bronze rail with arrows, each with the step's name and call |
| L4 | Who it is for | S7 black ticker rows + S3 text band (on black) | Title cell, then 2 × 2 black ticker tiles: glyph, `who`, the call as grey mono "ticker", then the body | original round glyphs (no logos) |
| L5 | Trust and control | S8 white split + S6 cell structure on white | Split: label "Trust and control", H2 = `control.title`, body = `control.intro`. Then 2 × 2 white tiles: title 24/30, body, evidence link | `BellArt`: a dark bell seen from below, lit shoulder, flared rim, blue-grey mouth and clapper |
| L6 | The proof | S9 paper heading + S10 editorial grid | Heading cell: bronze label = `proof.label` ("Stellar testnet · labelled mocks"), H2 40/48, intro, outline pills = `proof.links`. Grid 3 columns: each figure is an editorial tile (source = `figure.label`, bronze category = `figure.unit`, 30/36 headline = `figure.value`, note, then `figure.detail` when present (the LP profit's exact amounts under its two-decimal headline) as 12/16 mono in the meta colour, "→" link). The Circle run fills the short last row (spans 2) | none |
| L7 | Honest scope | S3 text band | Title 30/36, then the items as hairline-ruled rows | none |
| L8 | LP risks | S6 black cells, 3 × 2 | Title cell, six black tiles (title + body) | none |
| L9 | Neighbours | S3 text band + S4 pair (text only) | Title + intro, two tiles (Ballast, Firebreak: text only, no marks), then the position line as a full-width ruled row | none |
| L10 | Closing call to action | S9 paper heading cell | H2 = `closing.title`, line, solid pill **Launch app**, outline pills **Run it in your browser** (`closing.run`) and **View source** | none |
| L11 | Footer | S11 charcoal footer | Label "Afterhours" over `footer.links` in two columns; right: `footer.mocks` as the 24 px statement; "License: Apache-2.0" as the legal line; ghost wordmark "Afterhours" | ghost wordmark |

## Mapping: Superstate → the exit window (`/app/`), same system

Data, panels, states and labels are the spec's (sections 8.3 and 8.6); only the look changes, plus the Reference run panel, the Run the story
panel and the link home. Band order: Status (black), Desk (white), Figures (paper), Exits (black), **Run the story (paper, `#run`)**,
Reference run (white, `#reference-run`), footer (charcoal).

| # | Exit window | Superstate band borrowed | How it maps |
|---|---|---|---|
| A1 | Header + hero | S1, compact (72 % height) | Same header: mark + "Afterhours" and the anchors **Home** (to `/`, `routeHref("landing")`) and **Run the story** (`#run`); bronze "Testnet" tag and the outline **Refresh** pill on the right. `HeroArt` behind the centred H1 "Afterhours exit window" and its lede, `APP_LEDE` |
| A2 | Source banner | S7 black ticker rows | 4 black cells on `#373737` rules (2 × 2 on mobile), unchanged |
| A3 | Desk identity + Issuer authorization | S2 split cell | Identity is the text half (label pair, mono source line, 40 px title, ruled facts). Authorization is the image half: `RingArt` fills the black cell behind the state and note; deauthorized turns the cell `#a3341f` and drops the picture. Below 900 px the picture sits in the cell's flow, 200 px tall |
| A4 | NAV, LP share value, Exit capacity, Reserves | S10 paper editorial grid | Unchanged structure: label pair, mono source line, 30 px figure, note |
| A5 | Recent exits | S7 black rows | Unchanged ruled table |
| A6 | Reference run | S3 text band + S10 rows, on white | Label pair (tag **Snapshot**), mono line "Snapshot · reference run of <recordedAt>", 40 px summary "<n> transactions · ledgers <first> to <last>" (first and last transaction, setup included). Rows: "Before the story" (the setup, no number), then chapters 1 to 9 with the number in bronze 24/30 (the reference's S6 number style) over the 24/30 title on the left third, the transactions on the right (label, status mark, mono ledger, tx link; the refused exit in danger red with its contract error). Ends with the LP's result as ruled facts: two-decimal amounts, the exact amount under a rounded one as 12/16 mono meta, share value exact |
| A7 | Mocks disclosure | S11 charcoal footer | Unchanged: 24 px statement (`MOCKS_DISCLOSURE`), legal line (now `PAGE_NOTE`: what reads, and what only Run sends), ghost wordmark |
| A8 | Run the story (new, `#run`) | S9 paper heading cell + S10 editorial grid + the A6 rows, on paper | One ruled cell. Label pair: **Run the story** and a bronze tag **Ready** / **Live** / **Failed** / **Cancelled** (never Live for a failed run); mono line `RUN_LABEL` ("Stellar testnet · labelled mocks"); `RUN_DISCLOSURE` as the 24/30 statement (max 720 px); the pills (solid = filled with the band's text colour); a 14/20 mono status line. Then, by state: **idle**: solid **Run**, ten Pending rows. **running**: outline **Cancel**; rows fill in as the run reports: "Before the story" unnumbered, chapters 1 to 9 in bronze, each with a state mark (Pending grey, Running bronze with a slow pulse, still under reduced motion, Success green, Failed as expected bronze, Failed danger red) and its transactions as they confirm (A6's rows, with stellar.expert links). **done**: solid **Download the record**, outline **Run again**; above the rows a 2 × 2 editorial grid on 1 px rules (tile padding 32): holder A's exit (two-decimal payout, shares at NAV, ledger), the frozen holder's exit (`SellerNotAuthorized`, "Failed on-chain · code 4 · ledger", danger red), holder C unaffected, the LP's result (profit headline, A6's LP facts), each with its "→" transaction link; then an outline pill to the run's desk contract. **failed / cancelled**: no result, no download; a block with a 2 px danger rule on the left (meta grey when cancelled) holding `fallbackOffer(reason)` in 16/24 and the error in 14/20 mono; solid **Show the recorded reference run** (to `#reference-run`), outline **Run again**; the interrupted step Failed in red, or Cancelled in grey when the visitor cancelled. Mobile: rows stack, number and title over the transactions |

## Navigation pattern

Landing: header bar over the hero with in-page anchors and two pills; anchors hide below 900 px and the mark stands alone (as
Superstate's mobile header shows only its mark). Superstate's mobile hamburger is not reproduced: every section is one scroll away,
and the two actions stay as pills. Exit window: the same header with **Home** and **Run the story** (in-page, `#run`), the Testnet tag and **Refresh**. No client router:
each route is its own page (spec section 8.1).

## Typography

Superstate sets **Söhne** and **Söhne Mono** (Klim, paid). Seesaw lists Inter and Roboto Mono; the build keeps the free pair,
self-hosted through Fontsource: **Inter** (`@fontsource-variable/inter` 5.3.2) and **Roboto Mono** (`@fontsource/roboto-mono` 5.3.1).

| Role | Token | Desktop | Mobile (< 900 px) | Weight | Where |
|---|---|---|---|---|---|
| Display | `--text-display` | 60 / 60 | 40 / 40 | 400 | hero H1 |
| Title | `--text-title` | 40 / 48 | 30 / 36 | 400 | split and heading-cell H2, desk title, Reference run summary |
| Figure | `--text-figure` | 30 / 36 | 24 / 30 | 400 | text-band titles, editorial headlines, panel figures |
| Step | `--text-step` | 24 / 30 | 20 / 26 | 400 | tile titles, diagram names, footer statement |
| Lede | `--text-lede` | 18 / 26 | 18 / 26 | 400 | hero lede, tile kickers (mono) |
| Body | `--text-body` | 16 / 24 | 16 / 24 | 400 | paragraphs, nav |
| Small | `--text-small` | 14 / 20 | 14 / 20 | 400 | pills, links, notes, mono meta |
| Label | `--text-label` | 12 / 16 | 12 / 16 | 500 | uppercase, tracking 1.4 px |

## Color roles

| Role | Token | Hex | Observed on the reference |
|---|---|---|---|
| Dark band | `--color-black` | `#000000` | hero, black splits and cells |
| Light band | `--color-white` | `#ffffff` | split and text bands |
| Paper band | `--color-paper` | `#f3f1ee` | heading cell, editorial grid, page frame |
| Footer | `--color-footer` | `#1f1f1f` | footer |
| Ghost wordmark | `--color-ghost` | `#161616` | footer wordmark |
| Ink | `--color-ink` | `#1f1f1f` | text on light bands |
| Muted | `--color-muted` | `#4f4f4f` | mono dates, tickers on white; body on paper |
| Quiet | `--color-quiet` | `#767676` | text-band paragraph on white (4.5:1) |
| Bronze label (light) | `--color-bronze` | `#6d5e46` | category labels on white and paper |
| Bronze label (dark) | `--color-bronze-on-dark` | `#c2aa84` | numbers and labels on black (was `#b3a284`, derived, in the first pass) |
| Body on dark | `--color-body-on-dark` | `#d7d7d7` | paragraphs on black, footer column labels |
| Muted on dark | `--color-muted-on-dark` | `#a3a3a3` | mono meta on black (derived) |
| Legal on dark | `--color-legal-on-dark` | `#8f8f8f` | footer legal; the reference's `#767676` is 3.6:1 on `#1f1f1f`, raised for WCAG AA |
| Rules | `--rule-light`, `--rule-dark` | `#d7d7d7`, `#373737` | 1 px gaps between cells |
| Status (derived) | `--color-ok`, `--color-warn`, `--color-danger` (+ `-on-dark`) | `#2f6b4a`, `#8a5a14`, `#a3341f` (`#7fb89a`, `#d9a95b`, `#e8836d`) | fresh/authorized, stale, deauthorized/failed |

## Spacing, radius, borders, shadows

- Cells are full bleed, **0 radius**, no shadows. Lines between cells are a 1 px gap over the rule colour, never border boxes.
- Split text and numbered tiles: `--space-split` 80 px (mobile 40). Editorial tiles and panels: 64 px (mobile 40 × 32). Text band:
  80 80 64. Ticker tiles: 48 px block.
- Label → title 32 px; title → pill 32 px; kicker → title 24 px; title → body 8 px.
- Header 88 px (56 + 16 above and below); hero `--hero-h` 700 px (mobile 520: our promise and summary are longer than the
  reference's); the landing's hero is at least the viewport's height (user override, deviations below). Picture halves `--art-h`
  475 px (mobile 256 px, on top of the text).
- Pills: 1 px currentColor, radius 9999 px, 8 × 16 px, 14/20; solid pills fill with the band's text colour.
- Tiles: 2 or 3 columns from 900 px; a short last row widens to fill the grid.

## Imagery

Superstate's look rests on large photographic 3-D renders. The build draws **original abstract equivalents in inline SVG and CSS**
(`web/src/art/`): ruled dark rolls with a metallic ring (hero), stacked brushed-metal plates (problem), a dark bell (control), a ring
on dark (authorization), and the three-call diagram. Gradients, a blur filter and fractal-noise grain give the material. Rules
(spec section 8.2, content rule 8): no image files, no stock art, nothing copied, traced, cropped or hotlinked from Superstate or
anyone else, no third-party logos or marks; the tickers' round glyphs and the product mark are original geometric shapes. Every
picture is decorative (`aria-hidden`) and fills its frame.

## Motion

- Pills, links, nav: colour and background over 0.15 s `cubic-bezier(0.4, 0, 0.2, 1)`; solid pills dim to 85 % on hover.
- Hero ring: a 9 s ease-in-out drift of 14 px (the reference's hero is a looping video). Still under `prefers-reduced-motion`.
- Run panel: the Running mark's square pulses (1.2 s); still under `prefers-reduced-motion`. Steps and transactions appear as the run
  reports them, without animation.
- Not reproduced: the reference's fade-in on scroll. Content must be visible without script and in static captures, and the visual
  check screenshots the full page.
- Focus: 2 px outline in the band's bronze, offset 3 px.

## Signature details to reproduce

1. **Split cells with a picture half**: text with a small bronze label, a 40 px title and a pill on one side; a full-bleed render on
   the other, stacked on top on mobile.
2. **Dark hero over a render** with a centred 60 px headline and a header of plain links and pill buttons.
3. **Hairline-ruled bands**: zero-radius cells on 1 px gaps, alternating black, white, paper and charcoal.
4. **Bronze accents**: category labels and step markers in `#6d5e46` on light and `#c2aa84` on dark.
5. **Paper editorial grid**: label pair, 30 px headline, "→" link at the foot.
6. **Charcoal footer with an oversized ghost wordmark.**

## Deviations from the reference (deliberate)

| Reference | Build | Why |
|---|---|---|
| Söhne / Söhne Mono | Inter / Roboto Mono | paid fonts; seesaw lists the free pair |
| Photographic 3-D renders, video | original SVG renders, slow CSS drift | content rule 8; no copied or stock imagery |
| Numbers 01–04 in the numbered cells | the step's contract call in bronze mono | content rule 2: the UI adds no digits |
| Partner and asset logos in ticker cells | original round glyphs; neighbours text only | content rule 1: no third-party marks |
| Mobile hamburger menu | anchors hidden, pills kept | every section is one scroll away; no menu script |
| Fade-in on scroll | none | content visible without script and in screenshots |
| Footer legal `#767676` | `#8f8f8f` | WCAG AA on `#1f1f1f` |
| Hero band 701 px tall (mobile 393), as measured (S1) | the landing's hero fills the first screen: `min-height: max(var(--hero-h), 100svh)` (`100vh` fallback), headline centred, ring above it; below 900 px the picture keeps its 1440 / 700 proportions and centres the ring (`frontend-ui:24`). The exit window's compact hero is unchanged | **user override, 2026-12-22**: the user's explicit visual instruction for the landing at 1440 and 390 px |

**Visual check (`frontend-ui:23`).** `npm --prefix web run visual` writes `docs/design/build/landing-*`, `exit-window-*` and
`run-{idle,running,done,cancelled,failed}-{desktop,mobile}.png`. Idle, cancelled and failed are the built `/app/` with Friendbot held or
refused, so no account is funded; running and done replay the committed reference run through the real panel on a dev-server-only page
(`web/test/visual/run-states.html`). They are design captures of the panel's states, not evidence of a browser run.

Never copied: Superstate's logo, name, renders, photos, video, fund names, partner logos or copy. Only structure, measurements and
style are reproduced.
