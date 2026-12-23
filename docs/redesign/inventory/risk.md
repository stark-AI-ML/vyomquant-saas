# Phase 4 — Risk: inventory, audit and mockup

Route: `/app/risk`, `pages/RiskSettings.jsx` (1,053 lines), with `components/PortfolioLimitsPanel.jsx` (used only here).

The page reads:
- `GET /api/risk/settings`
- `GET /api/risk/strategy-limits`
- `GET /api/risk/margin-health`
- `GET /api/risk/portfolio-limits`
- `GET /api/risk/portfolio`
- the kill-switch socket events

It writes:
- `PUT /api/risk/settings` (sliders and guards)
- `PUT /api/risk/strategy-limits/{id}`
- `PUT /api/risk/portfolio-limits`

None of the reads, writes or limits change in this mockup.

**Populated state.** The probe serves mocks shaped like `tests/unit/pages/riskSettingsClampedLimitNotice.test.jsx` and `tests/unit/portfolioLimitsPanel.test.jsx`. They are in `phase4/risk/probe-mocks.cjs`:
- the test's risk config;
- three strategy limits;
- the test's portfolio book.

Real data is **unverified** until the seeded account (plan Q1) exists. Below 768px the page is gated, which is unchanged (plan Q2).

## Findings

| # | Finding |
|---|---|
| R-1 | **Contrast failure.** The three hints under the Portfolio limits fields ("Cost of everything your bots hold…" and the two after it) use `content-muted`, which is not a text token. axe: 3.2:1 in dark at 1440 and 768, against the 4.5:1 minimum. The strategy-id fallback beside an unnamed strategy uses the same token. |
| R-2 | **Two brand-filled buttons.** "Save Changes" in the header and "Save portfolio limits" in the panel are both primary. Plan Q4 keeps brand fill for the page's one primary action. |
| R-3 | **Prose in mono.** "Allocation" in "25% Allocation", and the "No limit" placeholder in the three limit fields. |
| R-4 | **Two panels touch.** Portfolio limits has no bottom margin, so it sits flush against Strategy capital allocations. The other panels are 24px apart. |

Looked at and **not** a finding:
- No overflow. One h1. axe has nothing else.
- The empty space under the three sliders comes from the two top panels stretching to equal height. Aligning them to the top only moved the gap from the panel onto the page background, so it stays.
- "Portfolio risk limits" and "Portfolio limits (all bots)" have near-identical titles. They are different controls (account sliders against server-side limits across bots). Renaming either is a wording change, which you would need to ask for.
- "5 Slots", "$4" and "3x" are figures with their unit, so they stay mono.
- Console errors: 32 in both states, the same before and after (2 at 390, where the page is gated). They come from the unanswered socket and engine calls.

## Mockup (proposed, not yet committed)

| # | Change |
|---|---|
| R-1 | The hints and the id fallback use `content-secondary`. |
| R-2 | "Save portfolio limits" becomes `intent="secondary"`. "Save Changes" stays the one brand-filled button. What the button does is unchanged. |
| R-3 | The percentage stays mono; " Allocation" is sans. The "No limit" placeholder is sans; typed values stay mono. |
| R-4 | The panel gets the same `mb-6` as Margin health (a wrapper in the page). |

No changes to reads, writes, limits, guards, the kill switch or wording.

### Result of the mockup

| | Before | After |
|---|---|---|
| axe serious/critical (quick matrix, full and empty) | 2 rows × 3 nodes | 0 |
| Brand-filled buttons | 2 | 1 |
| Gap between Portfolio limits and Strategy allocations | 0 | 24px |
| Overflow | 0 | 0 |
| Console errors | 32 | 32 |

Comparison, before on top: `phase4/risk/cmp-1440.jpg`. Light theme after: `after-1440-light.jpg`.
