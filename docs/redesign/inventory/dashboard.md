# Phase 4 — Dashboard: inventory, audit and mockup

Route: `/app/dashboard` (`pages/Dashboard.jsx`, 3,070 lines).

**Populated state.** Without a backend, the page only shows "No connection to VyomQuant". To see
it with data, the probe serves the repo's existing mocks, `tests/e2e/fixtures/dashboardFixtures.ts`,
for `GET /api/dashboard` only, through Playwright interception. Those fixtures are labelled as
mocks in the payload. No exchange is contacted and nothing is written. The probe browser runs
without CSP so the interception can answer. The app's CSP is not changed.

**Scenarios checked:** `livePositive` (main), `paperTrading`, `positionsUnreadable`,
`exchangeDisconnected`, `freshAccount`. Captured at 1440, 768 and 390, in dark and light.

Real-account data and the risk, positions and config endpoints the fixture does not cover stay
**unverified** until the seeded account (plan Q1) exists.

## Findings

| # | Finding |
|---|---|
| D-1 | **Phone: scrolling ends on a blank screen.** The page root scrolls (`overflow-y-auto`) but is not positioned. Its `sr-only` spans (`position: absolute`) take the shell's `<main>` as their containing block, escape the page's scroll box, and stretch `<main>` to 1,884px at 390. Once the panels are scrolled through, the wheel keeps scrolling `<main>` into empty space. (`scroll-390-before.jpg`, last frame.) |
| D-2 | **Phone: alerts squeeze their text.** In `ds/Alert`, the action button sits beside the text, so at 390 "Risk circuit breaker triggered" became a column a word or two wide. `ds/Alert` is shared by 28 files. |
| D-3 | **Light theme: 5 axe contrast failures.** The alert title (warning, 4.07:1) and the `ds/StatusBadge` *Running* (4.24:1) and *Paused* (3.88:1) badges. The cause is in the tokens: light `status-warning` (#B45309) and `status-live/profit` (#0F766E) were checked against bare white (`tokens.css`), but badges and alerts draw them on their own 10% wash over a tinted panel. The download pages already met this (4.18 and 4.39:1, see `a11yRatchet.spec.ts`) and patched around it locally. |
| D-4 | **Keyboard:** the positions table scrolls sideways, but its scroll box cannot take focus (axe *scrollable-region-focusable*). This is `ds/DataTable`, shared. |
| D-5 | The panel links "MANAGE" and "VIEW ALL IN LIVE TRADING" are uppercase. A five-word label in capitals breaks the three-word rule (Requirement 3.3). |

Looked at and **not** a finding:
- Monospace is 50% of the text, but it is now figures, symbols, status codes and the period and environment chips, which is what mono is for. The 63% in the Phase 4 inventory was measured before Phase 3.
- No brand-filled button: the page has no single primary action. *EMERGENCY HALT* is a danger control and its capitals are deliberate.
- The phone header's actions scroll, as decided in PT-4.

## Mockup (proposed, not yet committed)

| # | Change | Reach |
|---|---|---|
| D-1 | `relative` on the Dashboard root, so its absolute descendants stay inside its scroll box. `<main>` goes from 1,884px to 723px at 390. | Dashboard (and `/app/live-trading`, which uses the same component) |
| D-2 | Below `sm`, the alert's action moves to its own row under the text, indented to line up with it (`flex-wrap`, `basis-full pl-6`, `order-last` so a dismiss button stays by the title). At `sm` and up, nothing changes. | every `ds/Alert` |
| D-3 | **Light theme tokens only:** `status-warning`/`guidance` #B45309 → #92400E, `status-live`/`connected`/`profit` #0F766E → #115E59, washes recomputed. Same hues, darker. On every light surface with its wash: warning 3.77–4.39 → 5.21–6.08:1, live 4.08–4.75 → 5.57–6.49:1. Dark theme untouched. | every light-theme status colour |
| D-4 | The table's scroll box takes focus (`tabIndex=0`, `role="region"`, named by the caption) **only while it overflows**, measured with a ResizeObserver, so a table that fits gains no tab stop. | every `ds/DataTable` |
| D-5 | Panel links in sentence case, `text-small`: "Manage", "View all in Live Trading". | Dashboard |

### Result of the mockup (`livePositive`, 1440/768/390 × dark/light)

- axe serious/critical: before, 1 (dark 1440) and 6 (light 1440) / 5 (light 768, 390). After, **0** in all six.
- Horizontal overflow: 0 before and after.
- The 390 scroll ends on the last panel, not on blank space (`scroll-390-after.jpg`).
- Related unit tests: 509 of 510 pass. The one failure is the dead-tailwind guard, which needs a fresh build to see the new classes; it runs in the build step.

Comparisons: `docs/redesign/phase4/dashboard/cmp-*.jpg` (before on the left) and `scroll-390-*.jpg`.
