# Inventory and audit: Paper Trading (`/app/paper-trading`)

Phase 4, first page (Q5: defects first). Measured on 2026-12-22 on a local dev build, set up the same way as `pages.md`:
- opaque-token admission;
- every `/api` and Supabase request refused.

**What this does not show.** Only the idle, loading and error states are seen. No session, position, order, chart or report has rendered, because no seeded account exists yet (Q1). Everything about the populated page is **unverified**.

## What the page is for

The page lets someone practise a strategy with simulated money on live prices:
1. pick or start a session;
2. watch its figures;
3. pause, resume, stop or reset it.

**Primary action:** "Start", inside "Start a new session". It is already the page's one `variant="primary"` button (`PaperTrading.jsx`, `aria-label="Start a simulated paper session"`). It only renders when the strategy list loads, so the offline sweep saw no brand-filled action. This page needs no primary-action change.

## Structure (unchanged by this proposal)

**Header:** `PageHeader` "Paper Trading" with:
- the price-stream status chip;
- a Refresh button;
- below it, the `TradingEnvironmentBadge` strip "PAPER TRADING · Simulated — no live order is ever placed".

**Four tabs (`ds/Tabs`):**
- **Overview:**
  - session picker;
  - controls (Pause, Resume, Stop, Reset; Stop is `danger`);
  - "Start a new session" accordion (five settings);
  - stop and reset reports;
  - figure cards (session status, current price, equity, available balance, drawdown and more).
- **Positions & Orders:** tables.
- **Charts:** price, equity and drawdown charts.
- **Activity:** fills and events.

**Phone:** a read-only route. Below 768px the shell's "Monitoring only" banner sits on top.

Every confirmation dialog and every "Simulated" tag stays.

## Findings

| ID | Severity | Finding | Evidence |
|---|---|---|---|
| PT-1 | **High (a11y)** | 43 serious axe nodes across the four tabs in dark. All are `color-contrast` at 3.01:1: `#5a6578` (`content.muted`) used as **text** on `surface.raised`. `content.muted` is a non-text token. The sources are the idle and empty panel text, the per-figure "Simulated" tag, the missing-value "—", hints and captions. In the populated state, 24 text uses of `content.muted` would fail the same way. | `inventory-sweep.json`; `phase4/paper/before-*` |
| PT-2 | Medium | 94% of the visible text is monospace (96% at 390). The page root sets `fontFamily: 'monospace'` (the browser's generic mono, not the `--font-mono` token), and every sentence, label, tab and error inherits it. | sweep; `before-1440-dark.jpg` |
| PT-3 | Low | 21 `fontFamily: 'monospace'` literals bypass the font token, so figures render in the OS default mono and not JetBrains Mono like the rest of the product. | source |
| PT-4 | Medium (phone) | At 390 the header clips: the `h1` truncates to "Paper …" and the chip to "PRICE STREAM DISCONNE". The environment strip is cut at the right edge. This comes from the shared `PageHeader` (`truncate` title and an `overflow-x-auto` actions row), so it affects every read-only page on a phone, not just this one. | `before-390-*` |
| PT-5 | Question | On this page, the phone banner says "Figures here are live." The paper page's figures are simulated. The banner is the shell's (`ResponsiveGate.jsx`) and shared by all six read-only pages. | `before-390-*` |

## Changes (mockup approved 2026-12-22, built in this PR)

1. **PT-1 contrast.** Every text use of `content.muted` on this page becomes `content.secondary`, 24 sites in all. This includes:
   - the "Simulated" tag;
   - the idle and empty text;
   - the missing "—";
   - hints, captions and column headers.

   Chart axis strokes keep `content.muted`; they are not text. **Wording is unchanged.**
2. **PT-2/PT-3 type.** The page root becomes `token.font.sans` with `tabular-nums`. Monospace stays, through `token.font.mono` and no longer the literal, on:
   - figure values;
   - table cells and stacked values;
   - the numeric input fields;
   - status chips (as `ds/StatusBadge` does);
   - the chart tooltip;
   - the latency figure.

   Labels, captions, panel messages, error text, hints and stale notes inherit sans. 13 literals are removed and 8 are swapped to the token.
3. **PT-4: not in this PR.** You chose a separate PR, to come first. On a phone, `PageHeader` would let the title wrap and put the actions on their own row below `md`. Because `PageHeader` is shared, this is one small ds change that fixes all six read-only pages. It could ship as its own PR first, or ride with this one.
4. **PT-5: built.** On `/app/paper-trading` only, the phone banner now says "Figures here are simulated." The other five read-only routes keep "Figures here are live." A new test in `responsiveGate.test.jsx` covers this; reverting the change makes it fail.

## Mockup results (local, offline state)

| | Before | After |
|---|---|---|
| axe serious/critical nodes, 4 tabs, dark | 43 | **0** |
| axe serious/critical nodes, 4 tabs, light | 0 | 0 |
| Monospace share of visible text | 94% (96% at 390) | **4%** |
| Horizontal overflow at 1440, 768 and 390 | 0 | 0 |

The vitest runs on the mockup were:
- `PaperTrading.test.jsx`;
- `paperTradingRetailLayout`;
- `degradedSurfaces`;
- `paper13StartRefusalAndCandleClose`;
- every guard.

That is 20 files and 345 tests, all passing. **No test assertion needed changing.** The full suite, build, lint and Playwright are not run yet; they come with the build PR.

Screenshots are in `docs/redesign/phase4/paper/`:
- `before-` and `after-` at 1440, 768 and 390, dark and light;
- `compare-1440-{dark,light}.jpg`, side by side.

**Still unverified:** every populated state (Q1), which includes tables, charts and figure cards with real values. Phase 4 also asks for 1280, 1024, 430 and 320, and for reduced motion; those come with the build PR.

## Build verification (2026-12-22)

- **Build:** `npm run prebuild && npm run build` passes.
- **Lint:** 116 warnings, the same as `main`.
- **vitest:** 253 files, 4,911 passed and 14 skipped.
- **Playwright:** `layout` 34 passed; `a11y` 20 passed.
- **Screenshot matrix** at 1440, 1280, 1024, 768, 430, 390 and 320, in dark and light, with reduced motion on and off (28 combinations), across all four tabs:
  - 0 axe serious or critical nodes;
  - 0 horizontal overflow;
  - the banner reads "simulated" at every phone width.
- **Console:** 36 errors, all logs of the deliberately refused API requests. The count is the same without these changes.
- **Screenshots:** in `phase4/paper/final/`.
- **Landing:** untouched by this diff, so landing LCP, CLS and bundle size were not re-measured.
- **Still unverified:** every populated state (Q1).

### Reviewer agent (separate session)

The reviewer found one high, one medium and two low issues. Every change below came after the review, and build, lint, the matrix and Playwright were re-run with the same results.
- **High (fixed).** Table cells had lost monospace and the table caption had gained it, because I swapped two neighbouring styles while editing. `tdStyle` is mono again, and the caption is sans.
- **Medium (fixed).** Reported values shown inside sentences now render in the mono token. There are 15 spans: the stop and reset reports, starting capital, retention counts and the market data source.
- **Medium (kept as is).** Timestamps and figures inside hint sentences, such as "Candle …" and "… below the peak", are prose with a figure in them. They stay sans, with tabular numerals.
- **Low (fixed).** The server refusal `<code>` uses the mono token.
- **Low (fixed).** The caption is sans, as the High fix above describes.
