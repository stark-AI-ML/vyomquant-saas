# Phase 4 — Exchange: inventory, audit and mockup

Route: `/app/exchange`, `pages/ExchangeManager.jsx` (1,724 lines).

The page reads:
- `GET /api/exchanges/supported`
- `GET /api/exchanges/`
- `GET /api/exchanges/schema/{id}`

It writes, through the existing flows (MFA step-up included):
- test connection
- save keys
- reconnect
- test stored
- delete

**None of the reads, writes, credential handling or MFA changes in this mockup.**

**Populated state.** The probe serves the fixtures from `tests/unit/exchange_manager_phase6.test.jsx` (Binance and Gate.io connected; Binance, Gate.io and KuCoin supported), in `phase4/exchange/probe-mocks.cjs`. Real data is **unverified** until the seeded account (plan Q1) exists. Below 768px the page is gated, which is unchanged (plan Q2).

## Findings

| # | Finding |
|---|---|
| E-1 | **The two connection cards lay out differently.** At 1440 the cards sit two to a row, about 560px each. The exchange name, its status and three action buttons share one row, so whether the status fits beside the name depends on the name's length. "BINANCE" pushes the status onto a second line; "GATEIO" doesn't. Side by side, the cards' contents start at different heights. |
| E-2 | **The connection date is in sans.** "Connected: 8/20/2026" sets the date in the body face. Plan Q4 puts timestamps in mono. |

Looked at and **not** a finding:
- axe: 0. No overflow. One h1. No brand-filled button (the page has no single primary action).
- "Connection not reported", Health "—", Account type "—" and Plan "—" are deliberate. The file header documents that the server sends constant values for these, so the page shows "not reported" instead of repeating them (items 1–5 in its header).
- Supported "—" in the probe is because my mocks carry no `total`. The tile reads the response's own count, by design (item 8).
- The exchange name in mono uppercase is a venue code, kept by design (the file's §2.4 notes).
- Last verified uses `ds/Metric` with `format="raw"`, which is sans. My mocks never report it, so it shows "—". Putting a timestamp in mono there needs a timestamp format in `ds/Metric`. That is a follow-up, not this page.
- The date format (`8/20/2026`, the browser locale) differs from the "23 Dec 2026" used elsewhere. Changing it would change what the page says, so it is not in this mockup.
- Console errors: 22 (2 at 390, where the page is gated), the same before and after.

## Mockup (proposed, not yet committed)

| # | Change |
|---|---|
| E-1 | Each card is a size container. Below 36rem of card width, the name and status take the whole first row and the actions sit on the row below, the same for every card. From 36rem (single-column cards at 768) the row is unchanged. |
| E-2 | The date in "Connected:" is `font-mono tabular-nums`. The label stays as it is. |

No changes to reads, writes, credential handling, MFA, deletion guards or wording.

### Result of the mockup

| | Before | After |
|---|---|---|
| Card headers at 1440 | differ by name length | identical |
| Connected date face | sans | mono |
| axe / overflow | 0 / 0 | 0 / 0 |
| Console errors | 22 | 22 |

Comparison, before on top: `phase4/exchange/cmp-1440.jpg`. Light theme after: `after-1440-light.jpg`.
