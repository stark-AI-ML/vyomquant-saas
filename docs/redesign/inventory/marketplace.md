# Phase 4 — Marketplace: inventory, audit and mockup

Route: `/app/marketplace`, `pages/StrategyMarketplace.jsx` (2,136 lines). The public `/marketplace` is a different page and is out of scope here.

The page reads:
- `GET /api/library/featured`
- `GET /api/library/trending`
- `GET /api/library/categories`
- `GET /api/library?…`, the browse list
- `GET /api/library/{id}`
- subscription status

It writes through the existing clone, checkout and deploy flows. **None of the reads, writes, prices, checkout or deploy behaviour changes in this mockup.**

**Populated state.** The probe serves the fixtures from `tests/unit/pages/strategyMarketplace.test.jsx` (Aurora Momentum, Vega Breakout and Helios Reversion), repeated to fill each section. They are in `phase4/marketplace/probe-mocks.cjs`. Real data is **unverified** until the seeded account (plan Q1) exists. Below 768px the page is gated, which is unchanged (plan Q2).

## Findings

| # | Finding |
|---|---|
| MK-1 | **Card figures don't line up.** In every listing card, "Return · Backtest" wraps onto two lines while "Subs" and "Sharpe · Backtest" don't. Each figure sits under its own label, so the return figure is one line lower than the two beside it in the same row. |
| MK-2 | **The selected category chip is brand-filled.** "All", or whichever category is chosen, is a solid brand pill. It is the only brand fill on the page, but it is a filter state, not an action (plan Q4). Elsewhere, for example Trade History's ledger switch, a selected option is shown with a brand outline and tint. |

Looked at and **not** a finding:
- axe: 0. No overflow. One h1.
- Category names and counts in mono, as the server's own words. The file says why.
- The price ("₹499 INR/mo") is the one figure in sans, because `ds/Metric` sets `format="raw"` in the body face. At narrow card widths it can break across two lines. Fixing it means a mono string format in `ds/Metric`. That is the same follow-up the Exchange audit noted for timestamps, not this page.
- The "Orion…" card's long name truncates with an ellipsis, as intended.
- Console errors: 32 (2 at 390, where the page is gated), the same before and after.

## Mockup (proposed, not yet committed)

| # | Change |
|---|---|
| MK-1 | Each card `Metric` gets `justify-between`. Cells in a grid row are the same height, so the label stays at the top and the figure sits at the bottom. Figures in a row then line up whether or not a label wraps. |
| MK-2 | The selected chip uses the same `border-brand bg-brand-wash text-brand` as `ds/FilterBar`'s selected option. `aria-pressed` and the behaviour are unchanged. |

No changes to reads, writes, prices, the checkout, deploy or wording.

### Result of the mockup

| | Before | After |
|---|---|---|
| Figures in a card row | offset by a wrapped label | aligned |
| Brand-filled elements | 1 (the filter chip) | 0 |
| axe serious/critical | 0 | 0 |
| Overflow | 0 | 0 |
| Console errors | 32 | 32 |

Comparisons, before on top: `phase4/marketplace/cmp-1440.jpg` (dark) and `cmp-1440-light.jpg` (light).
