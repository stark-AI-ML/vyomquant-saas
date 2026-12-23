# Phase 4 — Trade History: inventory, audit and mockup

Route: `/app/trades`, `pages/TradeHistory.jsx` (941 lines).

The page reads:
- `GET /api/orders/history?limit=…` (the live ledger)
- `GET /api/paper/trades?limit=…` (the paper ledger)

It writes nothing. Export CSV is client-side.

**Populated state.** The probe serves mocks shaped like the fixtures in `tests/unit/phase3_adversarial_audit.test.jsx` (live) and `tests/unit/pages/tradeHistoryWinRate.test.jsx` (paper). They are in `phase4/trade-history/probe-mocks.cjs`:
- 64 live orders across four markets, so the table has two pages;
- 30 paper trades.

Real data is **unverified** until the seeded account (plan Q1) exists. On phones, the gate rules (plan Q2) are unchanged.

## Findings

| # | Finding |
|---|---|
| T-1 | **Bug: below 1024px the trades table is 2,600px wide.** Only the Time column is visible, and every other column sits off to the side in a horizontal scroller. Cause, in `ds/DataTable`: the expand-row column has `width: 1%`, and the table has `min-width: max-content`. To keep a 26px column at 1%, the browser widens the table to 26 ÷ 1% = 2,600px. Since #449, below `--breakpoint-laptop`, on every table with an expand column. |
| T-2 | **Mixed header casing.** Header cells are uppercase, but a sortable header's text sits in a `<button>`, and browsers don't let buttons inherit `text-transform`. So Time, Market, Qty, Price, P&L, Fees and Slippage are Title case, next to SIDE, STRATEGY and STATUS. This is the same in every `ds/DataTable` with sortable columns. |

Looked at and **not** a finding:
- axe: 0 serious or critical at 1440/768/390 × dark/light, for the full and empty states.
- No page overflow (the 2,600px table sat inside its own scroller).
- Numeric headers in mono: this is by design. Requirement 11.3 applies `align: 'numeric'` to the header and its cells together, and a property test asserts it.
- At 390 the Refresh and Export buttons scroll sideways in the header. That is the approved "title first, controls scroll" behaviour.
- The empty state has one brand-filled action ("Add a strategy").
- The Strategy column is all dashes in the mocks, with the note "No trade in this ledger records a strategy." Hiding the column would remove information, so it stays.
- Console errors: 22 in both states, before and after. They come from the unanswered socket and engine calls.

## Mockup (proposed, not yet committed)

Both changes are in `ds/DataTable.jsx`, so every table that uses it gets them.

| # | Change |
|---|---|
| T-1 | Remove `width: 1%` from the expand-row header cell. The column then sizes to its button (29px at 768). At 768 the table is 618px and fits its 618px panel, so Time, Market, Side, Qty, Price, P&L and Status show. Fees, Slippage and Strategy stay in the row's expand, as designed. |
| T-2 | The sort button gets `uppercase tracking-wider`, so sortable headers match the others. The text and accessible names are unchanged. |

No changes to reads, filters, sorting, paging, export, figures or wording.

### Result of the mockup

| | Before | After |
|---|---|---|
| Trades table width at 768 | 2,600px | 618px |
| Columns visible at 768 without scrolling | 1 (Time) | 7 |
| Header casing | mixed | all uppercase |
| axe serious/critical | 0 | 0 |
| Overflow | 0 | 0 |
| Console errors (full / empty) | 22 / 22 | 22 / 22 |
| `ds` unit tests | 616 pass | 616 pass |

Backtester's saved-runs table is 802px at 768 before and after, so this change leaves it as it is.

Comparisons: `phase4/trade-history/cmp-768.jpg` (before on the left) and `cmp-1440-head.jpg` (before on top). Light theme after: `after-1024-light.jpg`.
