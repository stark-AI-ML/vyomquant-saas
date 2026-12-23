# Phase 4 — Copy Trading: inventory, audit and mockup

Route: `/app/copy-trading`, `pages/CopyTrading.jsx` (226 lines).

Reads:
- `GET /api/copy-trading/status`
- `GET /api/copy-trading/follows`
- `GET /api/copy-trading/follows/{id}/profit-share`
- `GET /api/copy-trading/seller/followers`

Writes:
- pause, resume and stop a follow;
- Pay on a due profit-share statement (Razorpay Checkout, verified on the server).

**None of the reads, writes, amounts, payment flow or wording changes in this mockup.**

**Populated state.** The probe serves fixtures shaped like `tests/unit/copyTrading.test.jsx`. They are in `phase4/copy-trading/probe-mocks.cjs`:
- one profit-share follow, with a due statement and a paid one;
- one paused subscription follow;
- one seller listing.

Real data is **unverified** until the seeded account (plan Q1) exists. Below 768px the page is gated, which is unchanged (plan Q2).

## Findings

| # | Finding |
|---|---|
| CT-1 | **The follow details fail contrast.** The line under each followed strategy ("BTC/USDT · 1x · 20% profit share · active") is `text-content-muted`, a non-text token: 2.77:1 in dark and 4.26:1 in light. axe reports it as serious in both themes. The seller's listing id and the "Profit share accrued…" line use the same token. |
| CT-2 | **The Stop buttons fail contrast here, and only here.** Each follow card is filled with `bg-surface-inset` (#1A202C in dark), the token for inputs and wells. The destructive button's red text sits on its 12% red wash over that lighter fill, which gives 4.1:1 in dark. On a panel surface the same `ds/CommandButton` passes, which is why axe doesn't flag it on other pages. A card is not a well. |
| CT-3 | **The page has no inset.** The title and panels sit flush against the sidebar. This is the same as the Leaderboard (L-2, #651) and TradingView. |

Looked at and **not** a finding:
- **Pay** is the page's one brand-filled button. It is the primary action (plan Q4).
- The confirm dialog on Stop keeps its wording.
- The profit-share figures sit in sentences, so they are prose, not a table. I'm not changing how billing figures are written.
- One h1, and no overflow.
- Console errors: 22 (2 at 390, where the page is gated), the same before and after.

## Mockup (proposed, not yet committed)

| # | Change |
|---|---|
| CT-1 | The follow details, the listing id and the accrued line use `text-content-secondary`. |
| CT-2 | The follow card drops `bg-surface-inset` and keeps its border, so it sits on the panel surface. `ds/CommandButton` is unchanged. |
| CT-3 | The page root gets `p-6`, as on Risk and the Leaderboard. |

### Result of the mockup

| | Before | After |
|---|---|---|
| axe serious/critical (full state) | color-contrast in both themes (6 nodes dark, 2 light) | 0 |
| Brand-filled buttons | 1 (Pay) | 1 (Pay) |
| Overflow | 0 | 0 |
| Console errors | 22 | 22 |

Comparisons, before on top: `phase4/copy-trading/cmp-1440.jpg` (dark) and `cmp-1440-light.jpg` (light).
