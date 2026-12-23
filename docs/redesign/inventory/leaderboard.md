# Phase 4 — Leaderboard: inventory, audit and mockup

Route: `/app/leaderboard`, `pages/Leaderboard.jsx` (112 lines). It reads one endpoint, `GET /api/track-records/leaderboard?environment=…`, and writes nothing. It ranks marketplace strategies by verified return in one environment (Paper, Testnet or Live). The ranking thresholds come back in the response and are stated on the page.

**Populated state.** The probe serves four rows shaped like the fixture in `tests/unit/trackRecords.test.jsx`, including one long name and one negative return. They are in `phase4/leaderboard/probe-mocks.cjs`. Real data is **unverified** until the seeded account (plan Q1) exists. Below 768px the page is gated, which is unchanged (plan Q2).

## Findings

| # | Finding |
|---|---|
| L-1 | **The trading pair fails contrast.** The symbol after each name ("BTC/USDT") is `text-content-muted`, a non-text token: 3.2:1 in dark, against the 4.5:1 minimum. axe reports it as serious, on every row, at 1440 and 768. The "No strategy qualifies…" line uses the same token. |
| L-2 | **The page has no inset.** The title, the environment switch and the Rankings panel start flush against the sidebar, and the panel runs to the window edge. The app shell gives pages no padding, and Risk and the Marketplace set `p-6` themselves; this page doesn't. Copy Trading and TradingView have the same flush wrapper. They are later steps in this group. |
| L-3 | **The table headers aren't in the app's header style.** They are body-size sentence case. Every `ds/DataTable` header is micro, semibold, uppercase and widely tracked. |

Looked at and **not** a finding:
- The figures are mono and right-aligned. The rank is mono.
- The table is a focusable scroll region (axe `scrollable-region-focusable`).
- The environment switch is a tablist with `aria-selected`.
- One h1.
- Returns aren't coloured by sign. Neither is the track-record panel, and adding colour is a design decision, not a fix.
- The empty-state text ("at least 10 closed trades over 30 days") is written into the page rather than read from the response. That is wording, which I don't change, so I'm only noting it.
- Moving to `ds/DataTable` would be a rewrite of a working 6-column table. I'm not proposing it.

## Mockup (proposed, not yet committed)

| # | Change |
|---|---|
| L-1 | The symbol and the empty line use `text-content-secondary`. |
| L-2 | The page root gets `p-6`, as on Risk. |
| L-3 | The header row uses DataTable's header classes: `text-micro font-semibold uppercase tracking-wider text-content-secondary`. |

No changes to the read, the ranking, the thresholds or the wording.

### Result of the mockup

| | Before | After |
|---|---|---|
| axe serious/critical (full state, 1440 and 768 dark) | 2 (color-contrast, 4 nodes each) | 0 |
| Overflow | 0 | 0 |
| Console errors | 22 | 22 |

Comparisons, before on top: `phase4/leaderboard/cmp-1440.jpg` (dark) and `cmp-1440-light.jpg` (light).
