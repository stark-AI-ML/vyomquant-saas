# Phase 4 — Billing: inventory, audit and mockup

Route: `/app/billing`, `pages/Billing.jsx` (2,798 lines).

Reads:
- `GET /api/billing/plans`
- `GET /api/billing/entitlements`
- `GET /api/billing/invoices`
- `GET /api/billing/trial-eligibility`
- `GET /api/auth/me`

Writes:
- checkout (Razorpay);
- cancel subscription;
- set currency.

**Amounts, prices, the trial terms, checkout, cancellation, currency, the plan logic and every word on the page are out of scope and unchanged.** This audit is visual only.

**Populated state.** The probe serves fixtures shaped like `tests/unit/pages/billingTrialOffer.test.jsx` and `billingHistoryPaymentMetadata.test.jsx`. They are synthetic and in `phase4/billing/probe-mocks.cjs`:
- three plans (Free, Trader, Pro Quant);
- an active Pro subscription;
- three invoices, one of them a legacy row with no provider.

The empty state is a Free account with no invoices. Real data is **unverified** until the seeded account (plan Q1) exists. Below 768px the page is gated, which is unchanged (plan Q2).

## Findings

| # | Finding |
|---|---|
| B-1 | **Fifteen pieces of text use the non-text token.** These are:<br>- the plan descriptions ("Free plan", "Trader plan");<br>- the Renews and Currency source labels;<br>- the Instrument and Payment reference labels in Billing history;<br>- the receipt note;<br>- "Updating pricing…";<br>- the currency menu's names, and others.<br><br>All of them are `text-content-muted`. In dark, axe flags 9 of them (3.01:1 and 3.2:1) in the full state and 4 in the empty state. The remaining uses don't render with these fixtures but are the same token on text. The one non-text use, the allowance icon, keeps it, because 3.2:1 is enough for an icon. |
| B-2 | **The selected billing cycle is brand-filled.** "Monthly" or "Annual" is a solid brand pill. It is a view state (it "issues no request and computes no amount", per the file's own comment), not an action (plan Q4). |

Looked at and **not changed here**. Two of these are decisions for the owner:
- **D-1, plan buttons.** Each plan card's main button is brand-filled. For a Pro customer, that includes the Free card's "Start Automating", a downgrade, so the page shows two or three brand buttons. Which plan's button should be the brand one is a pricing decision, not a fix.
- **D-2, developer text in the UI.** The receipt note named an API endpoint to customers. **Approved and built as B-3:** it now reads "No receipt document is available for this charge. The payment reference beside the amount identifies it." The endpoint detail moved to the field's developer note in `design/pageFields.js`.
- **Inset.** The page uses `p-5` (20px). Risk, Marketplace, Leaderboard, Copy Trading and TradingView use `p-6` (24px). That is a 4px difference, and I'm leaving it.
- Figures and invoice ids are mono, and the amounts are right-aligned.
- No overflow, and one h1.
- Console errors: 26 (2 at 390, where the page is gated), the same before and after.

## Mockup (proposed, not yet committed)

| # | Change |
|---|---|
| B-1 | The 15 text uses move to `text-content-secondary`. The allowance icon is unchanged. |
| B-2 | The selected cycle uses `bg-brand-wash text-brand ring-1 ring-inset ring-brand`, the selected-filter look of `ds/FilterBar` and the Marketplace chips. `aria-pressed` and the behaviour are unchanged. |
| B-3 | The receipt note is reworded as above (approved). |

The selected cycle's keyboard focus is an outline outside the button, so it stays visible over the inset brand ring.

### Result of the mockup

| | Before | After |
|---|---|---|
| axe serious/critical | color-contrast, dark, full and empty states | 0 |
| Brand-filled elements (full state) | 3 (Monthly + 2 plan buttons) | 2 (plan buttons, see D-1) |
| Overflow | 0 | 0 |
| Console errors | 26 | 26 |

Comparisons, before on top: `phase4/billing/cmp-1440.jpg` (dark) and `cmp-1440-light.jpg` (light).
