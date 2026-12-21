# Frontend reference: Afterhours exit window

Step 1.5 (frontend-taste), 2026-12-21. This file is the visual source for every `frontend-ui` task. The spec (section 8, Frontend
contract) fixes WHAT the page shows; this file fixes HOW it looks. Build to it exactly; do not restyle.

**Product in one line:** a read-only exit window on an LP-funded, issuer-authorized desk that buys tokenized-fund shares at NAV after
hours. Fund holders, LPs and the issuer use it, and it must make them **trust a desk that holds money while the market is closed**: calm,
ruled and auditable, with every figure showing where it came from.

Categories read: `fintech`, `crypto`, `productivity`, and the homepage.

## Chosen

- **Superstate**: seesaw entry https://www.seesaw.website/websites/superstate · live site https://superstate.com/
- **Why:** its hairline-ruled cell grid, small bronze uppercase corner labels and mono metadata lines read like a fund's register. A
  holder or an issuer reads that as calm and auditable, and each corner label is the natural home for this page's per-panel
  "Live / Snapshot" source tag.
- Screenshots: `docs/design/ref/superstate-desktop.png` (1440 × 900 viewport, full page) and `docs/design/ref/superstate-mobile.png`
  (390 × 844, full page).

## Shortlist (the two that lost)

| Entry | Live | Why it lost |
|---|---|---|
| Column (https://www.seesaw.website/websites/column) | https://column.com/ | Light lavender developer-bank landing: logo strip, code samples and product tiles. It drifts toward a generic SaaS landing page, and it has no structure for nine small labelled read-outs. Screenshots: `docs/design/ref/column-*.png`. |
| Moment (https://www.seesaw.website/websites/moment) | https://moment.com/ | Dark green and close in tone, but the page is a hero over scroll-driven sections that do not render in a static capture (most of the screenshot is empty), so its body layout cannot be observed or reproduced reliably. Screenshots: `docs/design/ref/moment-*.png`. |

History check (`frontend-history.md`, last 3 rows): one row, `operate` (ring binder: hole-punched sheets on a green board). Superstate
repeats neither that URL nor that archetype, and nothing here is a recolor of it.

## Layout archetype

**Ruled cell grid in alternating bands**: full-bleed bands (black, white, warm paper, black, charcoal). Each band is split into
zero-radius cells by 1 px hairlines, and each cell carries an uppercase label pair at its top edge.

## Page anatomy

Reference (superstate.com, top to bottom): black header + full-bleed hero with a centered 60 px headline → white 2-column split cell (text
left, image right) → 2-column row of small ticker cells → black band of 2-column cells → black 2-column ticker rows with `#373737` hairlines
→ warm-paper (`#f3f1ee`) 3-column grid of article cells (top-left source label, top-right bronze category label, mono date, 30 px headline,
"Read →") → charcoal (`#1f1f1f`) footer with link columns, legal text and an oversized ghost wordmark.

The exit window, one page `/`, top to bottom:

| # | Band | Grid (≥ 900 px) | Grid (< 900 px) | Panel(s) |
|---|---|---|---|---|
| 1 | black: header bar 88 px, wordmark left, "Testnet" tag + Refresh pill right | flex row | same row | (none: masthead) |
| 2 | black: hero, centered H1 "Afterhours exit window" + one-line lede | 1 column, centered, max 880 px | 1 column | (none: masthead) |
| 3 | black: Source banner, a 4-cell strip with `#373737` hairlines (Source, Ledger/Recorded, Fallback, Updated) | 4 columns | 2 × 2 | Source banner |
| 4 | white: split cell | 2 columns (Desk identity left, Issuer authorization right as a filled black cell, the reference's image half) | stacked | Desk identity, Issuer authorization |
| 5 | warm paper: article-cell grid | 3 columns (NAV, LP share value, Exit capacity), then a full-width Reserves cell with a 5-cell inner strip | stacked; Reserves strip becomes rows | NAV, LP share value, Exit capacity, Reserves |
| 6 | black: ticker-row table | 1 full-width cell; table rows with `#373737` hairlines | each row becomes a stacked label/value block | Recent exits |
| 7 | charcoal footer: disclosure cell + ghost wordmark "Afterhours" | 1 column | 1 column | Mocks disclosure |

Every panel is an `article` (the banner a `section`) with `data-panel` and `data-source` attributes. Page padding inline: 80 px desktop,
20 px mobile (bars); cell padding 64 px desktop, 40 × 32 px mobile.

## Navigation pattern

Reference: a black top bar with the wordmark left, text nav centre-left, and outline pill buttons right. The exit window is one page with
no routes, so the nav collapses to the wordmark (text, not a logo), a static "Testnet" tag and one outline pill **Refresh** button that
calls the hook's `refresh()`. There is no hamburger, and the bar keeps the same layout on mobile.

## Typography

Measured with Playwright `getComputedStyle` on the live site. Superstate's own faces are **Söhne** and **Söhne Mono** (Klim, paid). Seesaw
lists **Inter**, **Roboto Mono** and **Roboto Slab**. The build uses the free, seesaw-listed pair, self-hosted through Fontsource:
**Inter** (`@fontsource-variable/inter` 5.3.2, family `"Inter Variable"`) for Söhne and **Roboto Mono** (`@fontsource/roboto-mono` 5.3.1)
for Söhne Mono. Roboto Slab is listed but was not observed on the page, so it is not used.

| Role | Reference element | Desktop size / line | Mobile (390) | Weight | Other |
|---|---|---|---|---|---|
| Display (H1) | hero headline | 60 / 60 | 40 / 40 | 400 | white on black, centered |
| Title | split-cell H2 | 40 / 48 | 30 / 36 | 400 | ink |
| Figure | article H3 | 30 / 36 | 24 / 30 | 400 | tabular numbers in the build |
| Body / nav | nav links | 16 / 24 | 16 / 24 | 400 | |
| Small / button / link | "Read →", pills | 14 / 20 | 14 / 20 | 400 | |
| Meta (mono) | article date `12.15.26` | 14 / 20 | 14 / 20 | 400 | Roboto Mono, `#4f4f4f` |
| Label | "BLOG", "PRESS", "AMERICAN BANKER" | 12 / 16 | 12 / 16 | 500 | uppercase, letter-spacing 1.4 px; category bronze, source ink |

## Color roles

Sampled from the screenshots (Pillow pixel counts) and confirmed against computed styles.

| Role | Hex | Where observed |
|---|---|---|
| Background, dark band | `#000000` | header, hero, black cell bands |
| Background, light band | `#ffffff` | split-cell band |
| Surface, paper band | `#f3f1ee` | article grid band |
| Footer | `#1f1f1f` | footer band |
| Ghost wordmark | `#161616` | oversized footer wordmark |
| Text (ink) | `#1f1f1f` | headlines on light bands |
| Muted text | `#4f4f4f` | mono dates |
| Accent (bronze label) | `#6d5e46` | "BLOG" / "PRESS" / "FundOS" labels |
| Border, light | `#d7d7d7` | cell hairlines on white and paper |
| Border, dark | `#373737` | cell hairlines on black |
| Text on dark | `#ffffff` | hero, footer links |
| Legal on dark | `#767676` (observed) → **`#8f8f8f` in the build** | footer legal text; raised from 3.6:1 to 5.1:1 on `#1f1f1f` for WCAG AA |

Roles the reference does not have, derived to sit in its muted, desaturated register (all ≥ 4.5:1 on their band; ratios computed):

| Role | Light bands | On dark bands |
|---|---|---|
| Muted text on dark | n/a | `#a3a3a3` (8.3:1 on black) |
| Bronze label on dark | n/a | `#b3a284` (8.4:1 on black) |
| Success (fresh NAV, authorized) | `#2f6b4a` (5.6:1 on paper) | `#7fb89a` |
| Warning (stale NAV) | `#8a5a14` (5.2:1 on paper) | `#d9a95b` |
| Danger (deauthorized) | `#a3341f` (6.1:1 on paper; white on it 6.8:1) | `#e8836d` |

## Spacing, density, radius, borders, shadows

- Cells are full bleed with **0 radius** and **no shadows** anywhere. Separation comes only from 1 px hairlines and band color changes.
- Hairlines: 1 px `#d7d7d7` on white/paper, 1 px `#373737` on black/charcoal, top and bottom of each grid and between cells.
- Cell padding: 64 px (desktop), 40 px block × 32 px inline (mobile, measured 33 px on the reference).
- Label row to meta line: 32 px. Meta to figure: 16 px. Stacked fact rows: 12 px block padding with a hairline above each.
- Density is calm, not terminal-dense: at most three figure cells per row, with generous empty space above the figure.
- Pills: 1 px solid currentColor border, radius 9999 px, padding 8 × 16 px, 14 / 20 type, transparent fill.
- Grid breakpoint: 900 px (single column below).

## Motion

Measured: interactive elements carry `transition: color .15s cubic-bezier(0.4, 0, 0.2, 1), background-color .15s cubic-bezier(0.4, 0, 0.2,
1)`, and non-interactive text has none. The build uses only:
- Pill hover: fill inverts (white fill + black text on dark bands, ink fill + white text on light bands) over 150 ms with that curve.
- Link hover: the underline darkens from the hairline color to currentColor over 150 ms.
- No scroll or entrance animation, and no animated numbers. `prefers-reduced-motion: reduce` sets the transitions to 0 s.
- Focus: 2 px outline in the band's bronze label color, offset 3 px.

## Signature details to reproduce

1. **Hairline cell grid**: full-bleed, zero-radius cells ruled with 1 px `#d7d7d7` / `#373737` lines, never cards with shadows.
2. **Corner label pair**: top-left the panel name in ink (12 px uppercase 500, 1.4 px tracking), top-right a bronze tag. Here the tag is
   the panel's source: `LIVE`, `SNAPSHOT`, `LOADING` or `STATIC`.
3. **Mono metadata line under the labels**: Roboto Mono 14 / 20 muted (the reference's dates). Here it carries the spec's source line,
   e.g. `Live · testnet · ledger 2000` or `Snapshot · reference run of 2026-12-27 10:00 UTC · rpc-unreachable`.
4. **Band rhythm**: black → white → warm paper `#f3f1ee` → black → charcoal `#1f1f1f`. The paper band is the only warm surface.
5. **Ghost wordmark** in the footer: the product name set huge (clamp 120–320 px, weight 500) in `#161616` on `#1f1f1f`, clipped by the
   band, `aria-hidden`.

## Mapping: Frontend contract → reference

| Contract element | Borrowed from |
|---|---|
| Page shell, wordmark, Refresh control | black header bar with outline pill buttons |
| Page title | centered 60 px hero headline (no imagery; the reference's 3-D renders are not reproduced) |
| Source banner | black ticker-row strip with `#373737` hairlines |
| Desk identity | split cell, text half: small label, 40 px title, then ruled fact rows |
| Issuer authorization (+ deauthorized warning) | split cell, image half, filled black; it turns `#a3341f` when deauthorized |
| NAV (+ stale warning), LP share value, Exit capacity | paper-band article cells: label pair, mono line, 30 px figure, 14 px note |
| Reserves | full-width paper cell with a 5-cell hairline strip (the ticker-row structure on a light band) |
| Recent exits (+ empty state) | black ticker rows as a ruled table; mono time column; per-row source column |
| Mocks disclosure | charcoal footer: label, 24 px statement, legal small print, ghost wordmark |
| Loading / partial / snapshot states | the corner tag and mono line on every cell, plus the banner's Source cell |

Never copied: Superstate's logo, name, 3-D renders, photos, fund names or copy. Only structure and style are reproduced.
