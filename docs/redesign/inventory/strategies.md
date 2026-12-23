# Phase 4 — Strategies and Strategy detail: inventory, audit and mockup

Routes: `/app/strategies` (`pages/Strategies.jsx`, `components/strategies/StrategyCard.jsx`) and
`/app/strategies/:id` (`pages/StrategyDetail.jsx`).

**Populated state.** There are no e2e fixtures for these pages, so the probe serves mocks whose
shapes are copied from the unit tests (`tests/unit/pages/strategiesCards.test.jsx`,
`tests/unit/strategyDetail.test.jsx`, `tests/unit/design/subscriptionState.test.js`). They are
in `phase4/strategies/probe-mocks.cjs`: five owned strategies (running, paused, stopped with a
long name, draft, failed) and three library entries (owned, subscribed and active, subscribed and
expired). GET only, through Playwright interception. Nothing was written and no exchange was
contacted. Real-account data, and the detail tabs beyond Overview, are **unverified** until the
seeded account (plan Q1) exists.

## Findings

### Strategies (list)

| # | Finding |
|---|---|
| S-1 | **Monospace on prose.** 69% of the text is mono. Each card's field names ("Market / exchange", "Last execution"…) and the ownership panel's intro sentence and notes are mono because the whole `<dl>` is. |
| S-2 | **A brand-filled Deploy on every card.** With "New strategy" there were 4 brand buttons on one screen; plan Q4 allows one per page. |
| S-3 | **axe `list`.** The card grid is a `<ul>`, but the cards were not wrapped in its `<li>` (`StrategyCardCell` existed and was unused). Every width, both themes. |
| S-4 | Light theme: the Paused badge and the warning alert title are 4.39:1. Same token cause as Dashboard D-3; **#627 fixes it** (checked: 0 axe failures on this page with #627's tokens). No change here. |

### Strategy detail

| # | Finding |
|---|---|
| SD-1 | **Phone: the Overview cards are cut off.** The grids are fixed `repeat(3,1fr)` / `repeat(4,1fr)`. At 390 the third card (Status) is clipped off the right edge, and the figure tiles squeeze their labels to a word per line. |
| SD-2 | **Phone: the identity panel clips its dates.** Created/Updated sit on one non-wrapping row and run out of the card. |
| SD-3 | **Tabs cut off at every width.** The strip holds 16 tabs on one non-wrapping line. Even at 1440 it ends at "Risk": Configuration, Versions, Marketplace, Subscribers and Revenue cannot be clicked without scrolling the whole page sideways. On a phone only two tabs show. |
| SD-4 | **Contrast:** 18 axe failures in dark (field labels, dates, inactive tabs at 3.2:1, down to 2.77:1) and 14 in light (inactive tabs 4.46:1). All are `content.muted`, which is a non-text token, used as text 31 times. |
| SD-5 | **Monospace on prose.** 99% of the text is mono, because the page root has `font-mono`. A comment kept it until the Research and Deployment consoles were retokened. |

Looked at and **not** a finding:
- The `<h1>` is "Strategy", not the strategy's name. That was a deliberate earlier decision (the shell shows the route title before data arrives); the name is the `<h2>`.
- Switching the tab strip to `ds/Tabs` would be the cleaner fix, but `ds/Tabs` mounts every panel, so all the tabs' requests would fire at once. That changes API behaviour, so it is out of scope.
- "Exchange:" in Strategy Info shows no value and no "not available" marker when the server sends none. Logged for later; it is a data-rendering change.
- The remaining mono "prose" on both pages is screen-reader-only "not available" text inside mono value cells.

## Mockup (proposed, not yet committed)

| # | Change |
|---|---|
| S-1 | Card and ownership `<dt>` labels in sans; each `<dd>` value keeps mono. The ownership intro and notes in sans; the count inside "Running paper sessions: 1" keeps mono. |
| S-2 | Card Deploy buttons become `secondary`. Same label, icon, dialog and permissions. |
| S-3 | Each card is wrapped in `StrategyCardCell` (`<li>`). |
| SD-1 | Detail grids use `repeat(auto-fit, minmax(240px, 1fr))` (figure grid: `160px`), so cards stack on a phone and sit three across on a desktop. |
| SD-2 | The identity row and its date group wrap. |
| SD-3 | The tab strip wraps, so every tab is visible and clickable. On a phone that is 7 short rows. |
| SD-4 | The 31 `content.muted` text colours become `content.secondary`. |
| SD-5 | Root `font-mono` removed. The figure tiles and every value that already set monospace keep it. The Research and Deployment consoles are wrapped in `font-mono`, so they look exactly as before. |

### Result of the mockup (1440/768/390 × dark/light)

| | Before | After |
|---|---|---|
| List, axe serious/critical | `list` (all 6 combos), plus light contrast ×3 | 0 dark; light contrast ×3 (fixed by #627; 0 with its tokens) |
| Detail, axe serious/critical | contrast 5–18 per combo | **0** |
| Mono share, list / detail | 69% / 99% | 43% / 36% |
| Brand-filled buttons, list | 4 | 1 ("New strategy") |
| Overflow | 0 | 0 |

Comparisons (before on the left): `phase4/strategies/cmp-detail-390.jpg`, `cmp-detail-1440.jpg`, `cmp-list-card-1440.jpg`.
