# Phase 4 — Profile: inventory, audit and mockup

Route: `/app/profile`, `pages/Profile.jsx` (1,394 lines). It includes `components/payouts/PayoutDetailsPanel.jsx`. (Admin Payouts imports only that file's `formatMinor` and `formatRate`, not the panel, so changes here don't reach it.)

Reads:
- `GET /api/user/profile`, `/api/billing/plan`, `/api/stats`, `/api/security/logs`, `/api/notifications/settings`;
- `GET /api/referral/stats`;
- `GET /api/payouts/beneficiary`, `/api/payouts/history`.

Writes:
- profile update;
- notification settings;
- payout details (saved through the existing form).

**Authentication, MFA, payout logic, amounts and every word on the page are out of scope and unchanged.** This audit is visual only.

**Populated state.** The probe serves fixtures shaped like `tests/unit/profile_phase5b_remediation.test.jsx` and `tests/unit/payouts/payoutDetailsPanel.test.jsx`. They are synthetic and in `phase4/profile/probe-mocks.cjs`:
- a Pro account with referral stats;
- two access events;
- saved bank details and two payouts, one of them converted from EUR.

The empty state is an account with no referrals, no access events and no payout details on file. Real data is **unverified** until the seeded account (plan Q1) exists. Below 768px the page is gated, which is unchanged (plan Q2).

## Findings

| # | Finding |
|---|---|
| P-1 | **Text set in the non-text token.** These are:<br>- 14 uses in `Profile.jsx`: the @handle, the field labels (Email address, Telegram dispatch, Account identifier, Multi-factor authentication, Security posture, Last access, Referral code, and others), the "No access events" line, the access-event times and the sync-attempts line;<br>- in the payout panel, its shared `muted` style (the intro paragraph, the radio labels, "No payouts yet.", "Loading…", the FX line) and the history table's header row.<br><br>In dark, axe measures 2.77–3.2:1: 20 nodes in the full state and 14 in the empty one. In light, the access times measure 4.26:1.<br><br>A comment in `Profile.jsx` (A11Y-01) said the other muted uses "measure fine or are not text". That was written before the a11y sweep measured this page in dark, and the comment is updated with the change. The Telegram and lock icons keep the muted token. |
| P-2 | **Payout figures in sans.** Payout dates, amounts and bank references (UTR) are sans, and the amount column is left-aligned, so the figures don't line up (plan Q4). |
| P-3 | **Access-event times in sans.** The times on the access rows are timestamps (plan Q4). |

Looked at and **not changed here**:
- **The payout panel's own layout.** Its title, 24px padding and header-less card differ from the `ds/Panel` sections above it. Moving it onto `ds/Panel` would restructure a payments component, so I'm proposing only the token and figure changes.
- **Admin Payouts (`pages/AdminPayouts.jsx`), a follow-up.** It renders its own queue table, so this change doesn't reach it. It has the same issues: muted text on the back link, the header row, the FX line and the failure reason, and sans, left-aligned dates, amounts and UTRs. The mockup question said Admin Payouts would get the same fixes; that was wrong.
- **The inset.** The page uses `p-5` (20px), the same as Billing. I'm leaving it.
- **Brand fill.** The full state has none. The empty state's one brand button is "Save payout details", the page's primary action.
- No overflow, and one h1.
- Console errors: 22, the same before and after.

## Mockup (proposed, not yet committed)

| # | Change |
|---|---|
| P-1 | The text uses move to `text-content-secondary` / `token.content.secondary`. The A11Y-01 comment is updated. |
| P-2 | Payout date, amount and bank-reference cells use the mono font with tabular digits. The Amount column and its header are right-aligned. The "Sent ₹… at ₹… per EUR" line stays sans, because it is a sentence. |
| P-3 | Access-event times are `font-mono tabular-nums`. |

### Result of the mockup

| | Before | After |
|---|---|---|
| axe serious/critical | color-contrast, dark (full and empty) and light (full) | 0 |
| Overflow | 0 | 0 |
| Console errors | 22 | 22 |

Comparisons, before on top:
- `phase4/profile/cmp-1440.jpg` and `cmp-1440-light.jpg` (identity, security, access, referral);
- `cmp-payout-1440.jpg` and `cmp-payout-1440-light.jpg` (payout panel).
