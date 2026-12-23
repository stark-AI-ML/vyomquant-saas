# Phase 4 — Backtester: inventory, audit and mockup

Route: `/app/backtester` (`pages/Backtester.jsx`). Its market and interval pickers are the
shared builder components `components/builder/AssetSelector.jsx` and `TimeframeSelector.jsx`.

**Populated state.** The probe serves mocks shaped like `tests/unit/backtestResultTiers.test.jsx`.
They are in `phase4/backtester/probe-mocks.cjs`: two strategies, saved runs, and a completed run
with a 120-point equity curve and 24 trades. The run's start and result calls (`POST .../start`,
`GET .../result`) are answered by Playwright interception, so nothing reaches a server. The
market universe and interval registry are left unanswered, so those panels show their error
state. That is accurate for an offline probe, and it is why two red boxes appear in the
screenshots. Real data is **unverified** until the seeded account (plan Q1) exists.

Phones: the page shows "This screen is too narrow for the terminal", by design (plan Q2).

## Findings

| # | Finding |
|---|---|
| B-1 | **The six headline figures overlap.** They sit in one row of six equal slots. At 1440, "1,250.00" (Net P&L) runs into "-8.25%" (Max drawdown). At 768 the figures sit on top of each other and of their labels (`cmp-768.jpg`, left). |
| B-2 | **Tablet: the configuration is a 200px strip.** The page is three columns at every width. At 768 the dates read "11/23", the labels wrap mid-word, and the charts get one x-axis tick. |
| B-3 | **The saved runs hide Delete.** The history table's nine columns sit in the results column. At 1440 the Delete control is off-screen, behind a sideways scroll. |
| B-4 | **Monospace on prose** in the market and interval pickers: help sentences, error messages, "Retry", filter labels and provenance lines. |

Looked at and **not** a finding:
- axe: 0 serious or critical at 1440/768 × dark/light, before and after, in every state.
- The six figure labels are uppercase. They are one or two words, within the three-word rule.
- The trade table scrolls sideways at 1440. It is a `ds/DataTable`, keyboard-scrollable since #627, and the trade list is wider than any screen.
- A run whose trades carry no `net_pnl` makes `ds/Chart` throw in **development** only. In production it shows "No trade results to draw". This was found because the first probe mock used the wrong field name.

## Mockup (proposed, not yet committed)

| # | Change |
|---|---|
| B-1 | The figures are a grid: 2 across, 3 across from a 36rem row, and 6 across only from a 64rem row. This uses a container query on the figures' own wrapper, not the viewport. At 1440 it is 3 × 2; at 1920 it is one row of six. |
| B-2 | One column below `lg` (1024px): configuration first, then results, then saved runs. From `lg` up the layout is unchanged. |
| B-3 | The saved-runs panel, and its two error states, span the full width under both columns. All nine columns, Inspect and Delete included, fit at 1440. |
| B-4 | Prose in `AssetSelector` and `TimeframeSelector` is sans. The search input, the chosen symbol and the asset list's symbols keep mono. These two components are also used by the Strategy Builder, which gets the same typography change. |

### Result of the mockup

| | Before | After |
|---|---|---|
| Figures overlap, 1440 / 768 | yes / yes | no / no |
| Delete visible at 1440 without scrolling | no | yes |
| Smallest form column, 768 | ~200px | full width |
| axe serious/critical, 1440/768 × dark/light, 3 states | 0 | 0 |
| Overflow | 0 | 0 |

Comparisons (before on the left): `phase4/backtester/cmp-figures-1440.jpg` and `cmp-768.jpg`. Full pages: `before-1440.jpg` and `after-1440.jpg`.

Trade-off: below 1024px the results sit under the form, so after pressing Run you scroll down to them.
