# Phase 4 — Dashboard: inventory, audit, mockup and build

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

## Mockup (approved as shown, D-3 included, 2026-12-23)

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

## Found while building

- **The strategy list (D-4, same defect).** In the `longNames` scenario, the *Active strategies* list (`max-h-72 overflow-y-auto`) scrolls but could not take focus. It gets the same overflow-only tab stop, named "Active strategies". The overflow check is now one small shared hook, `ds/useScrollOverflow.js`, used by `DataTable` and this list.
- **The light-token change fixes `/download` too.** A light-theme contrast sweep over 18 routes (the shell routes, `/download` and `/`) gave 1 failure before (the `/download` beta badge, #b45309 at 4.18:1) and **0 after**. It made no route worse.

## Build verification

| Check | Result |
|---|---|
| `npm run prebuild && npm run build` | pass |
| `npm run lint` | 116 warnings, 0 errors (same as `main`) |
| `npx vitest run` (full, before the review fixes) | 254 files, 4,916 passed / 14 skipped |
| After the review fixes: the guards plus every file that uses `DataTable` or `Alert` | 29 files, 501 tests pass. New `tests/unit/ds/phase4SharedDashboard.test.jsx` (6 tests); without the change, its overflow and alert tests fail |
| dead-tailwind guard (after the build) | pass |
| Playwright `layout` / `a11y` | 34 passed / 20 passed |
| Dashboard matrix, `livePositive`: 7 widths × 2 themes × reduced motion on/off (28) | axe 0, overflow 0, one `<h1>` each |
| `longNames`, `manyPositions`, `positionsUnreadable`, `freshAccount`, `paperTrading` at 1440/768/390 × dark/light (30) | axe 0, overflow 0 |
| `<main>` height at 390 | 723px, its own height (was 1,884px) |

**Unverified:** a real account, and the endpoints the fixture does not cover (risk, positions, config). No landing LCP/CLS or bundle check, because no landing code changed.

## Reviewer (separate agent)

No high findings.

- **Medium, fixed:** a `stickyHeader` table also scrolls vertically, so the overflow check now covers both directions for those tables. This affects Trade History, Backtester, Signal Trace and Live Trading. New test added.
- **Low, fixed:** the alert indent is now 22px (14px icon + 8px gap; the comment said 16px).
- **Low, fixed:** the region is named with `aria-labelledby` pointing at the caption, so the name is spoken once, not twice.
- **Low, fixed:** the strategy list's name is now "Active strategies" (it was "…scrollable list", which a screen reader followed with "list").
- **Low, left:** the hook re-measures after every render. The reviewer judged this fine: the Dashboard root re-renders on its 15s read, there is no render loop, and re-measuring each render picks up list items being added or removed.
- **Low, left:** comments in the download components still quote the old #b45309. They describe past measurements.
- **Checked, no change needed:** the halt confirmation dialog and drawer render through a portal, so `relative` on the root does not affect them.
