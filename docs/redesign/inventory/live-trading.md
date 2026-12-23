# Phase 4 — Live Trading: inventory, audit and mockup

Route: `/app/live-trading` (`pages/LiveTrading.jsx`, 3,367 lines). The page also uses
`components/trading/PositionsPanel.jsx`, which only this page renders, and the shared
`ds/DataTable`.

The page reads `GET /api/dashboard?environment=live`, `GET /api/strategies`, one
`GET /api/strategies/{id}/deployments` per strategy, and `GET /api/orders/open`. Its three
mutations are each behind a `ds/ConfirmDialog`:
- Stop deployment;
- Cancel live order;
- Cancel all orders.

**Populated state.** The probe serves mocks shaped like the fixtures in
`tests/unit/liveTrading.test.jsx`. They are saved in `phase4/live-trading/probe-mocks.cjs`:
- two strategies, one with an 80-character name;
- two deployments;
- one open futures position;
- three open orders.

The probe then clicks a deployment row. No mutation is clicked. Real data is **unverified** until
the seeded account (plan Q1) exists.

On phones the page shows "This screen is too narrow for the terminal", by design (plan Q2).

## Findings

| # | Finding |
|---|---|
| L-1 | **The selected deployment is not marked in the table.** Clicking a row re-scopes the figures below and arms **Stop deployment**. The only sign of which row that is: "TIERS SCOPED TO DEP-S1" in the panel header. Both rows look the same, so on a real-money stop the target is easy to misread. |
| L-2 | **The figure rows squeeze their labels.** "Position and risk" puts seven figures in one row of equal slots: <ul><li>At 1440, "Realised P&L (account, today)" wraps to two lines, so 412.75 sits a line below its neighbours.</li><li>At 768 the labels wrap to three lines and the figures zig-zag.</li><li>"Execution attribution" (six figures) wraps the strategy name onto several lines at 768 and below.</li></ul> |

Looked at and **not** a finding:
- axe: 0 serious or critical at 1440/768 × dark/light, in the empty, listed and selected states.
- No overflow.
- An 80-character strategy name wraps cleanly; nothing overlaps.
- Brand fill: only "Add a strategy" in the empty state.
- The three mutations stay outlined in the destructive colour, behind their confirmations.
- Deployment and worker ids and the start time are sans. That is `ds/DataTable`'s rule for every table (only numeric columns are mono). Changing it would touch every table, so it is not changed here.
- 22 console errors, from the unanswered market and live-channel calls. The count is the same before and after the mockup.

## Mockup (proposed, not yet committed)

| # | Change |
|---|---|
| L-1 | `ds/DataTable` gains an optional `selectedRowId`. The matching row gets a brand tint, a 3px brand bar on its left edge and `aria-current="true"`. Live Trading passes the selected deployment. No other table passes it, so nothing else changes. |
| L-2 | Both figure rows become grids that wrap with the width of their own container (a container query, as on the Backtester): <ul><li>Execution attribution: 2, then 3 across, and six in a row from a 64rem panel. That is one row at 1440 and 3 × 2 at 768.</li><li>Position and risk: 2, 3, then 4 across, and seven in a row only from an 80rem panel. That is 4 + 3 at 1440, with every label on one line.</li></ul> |

No changes to figures, wording, reads, the stop and cancel calls, or their confirmations.

### Result of the mockup

| | Before | After |
|---|---|---|
| Selected deployment visible in the table | no | yes (tint, bar, `aria-current`) |
| Position-and-risk label lines, 1440 / 768 | 2 / 3 | 1 / 1 |
| axe serious/critical, 3 states × 1440/768/390 × dark/light | 0 | 0 |
| Overflow | 0 | 0 |

Comparisons (before on the left): `phase4/live-trading/cmp-1440.jpg` and `cmp-768.jpg`. Light theme after: `after-1440-light.jpg`.
