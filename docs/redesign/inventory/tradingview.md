# Phase 4 — TradingView: inventory, audit and mockup

Route: `/app/tradingview`, `pages/TradingView.jsx` (228 lines).

Reads:
- `GET /api/tradingview/webhooks`
- `GET /api/tradingview/alerts`

Writes:
- creating a strategy (strategy graph, then `POST /api/strategies`, then create webhook);
- rotating or revoking an alert URL.

The alert URL holds a secret and is shown once. **None of the reads, writes, the one-time URL handling or the wording changes in this mockup.**

**Populated state.** The probe serves fixtures shaped like `tests/unit/tradingView.test.jsx`. They are in `phase4/tradingview/probe-mocks.cjs`:
- two alert URLs, one with no alerts yet;
- three alerts, one of them rejected.

Real data is **unverified** until the seeded account (plan Q1) exists. Below 768px the page is gated, which is unchanged (plan Q2).

## Findings

These are the same three patterns as Copy Trading (#653). Both pages were built together as F4/F5.

| # | Finding |
|---|---|
| TV-1 | **The alert-URL details and alert times fail contrast.** "No alerts yet" and "Last alert …" under each URL, and the time on each row of Recent alerts, use `text-content-muted`, a non-text token. In dark the "Last alert" lines are 2.77:1 (the times are flagged too); in light the "Last alert" lines are 4.26:1. axe reports serious violations in both themes. |
| TV-2 | **The Revoke buttons fail contrast here.** Each alert-URL card is filled with `bg-surface-inset`. The destructive button's red-on-wash is 4.1:1 over it, against 4.8:1 on the panel surface. |
| TV-3 | **The page has no inset.** It sits flush against the sidebar, as Leaderboard and Copy Trading did. |
| TV-4 | **The alert times are sans.** Each Recent alerts row ends in a timestamp on its own, and plan Q4 puts timestamps in mono. Exchange's Connected date (E-2) got the same fix. |

Looked at and **not** a finding:
- **Create strategy and alert URL** is the page's one brand-filled button, the primary action (Q4).
- The alert URL and message example are already mono.
- The form fields are mono. They hold a market symbol and figures.
- The rejected outcome uses `status-warning`.
- One h1, and no overflow.
- Console errors: 22 (2 at 390, where the page is gated), the same before and after.
- "Last alert …" is a sentence with a date in it, so it stays sans.

## Mockup (proposed, not yet committed)

| # | Change |
|---|---|
| TV-1 | The alert-URL details and the alert times use `text-content-secondary`. |
| TV-2 | The alert-URL card drops `bg-surface-inset` and keeps its border, as Copy Trading's follow cards (CT-2) do. |
| TV-3 | The page root gets `p-6`. |
| TV-4 | The alert time is `font-mono tabular-nums`. |

### Result of the mockup

| | Before | After |
|---|---|---|
| axe serious/critical (full state) | color-contrast in both themes (7 nodes dark, 2 light) | 0 |
| Brand-filled buttons | 1 (Create) | 1 (Create) |
| Overflow | 0 | 0 |
| Console errors | 22 | 22 |

Comparisons, before on top: `phase4/tradingview/cmp-1440.jpg` (dark) and `cmp-1440-light.jpg` (light).
