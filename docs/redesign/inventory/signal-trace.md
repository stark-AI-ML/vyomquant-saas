# Phase 4 — Signal Trace: inventory, audit and mockup

Routes: `/app/signal-trace` (the signal list) and `/app/signal-trace/:signalId` (one signal's nine-stage trace). Both are `pages/SignalTrace.jsx` (2,391 lines).

The page reads:
- `GET /api/signal-trace/signals?…`
- `GET /api/signal-trace/signals/{id}`
- `GET /api/strategies`, for strategy names
- per-deployment live channels over the socket

It writes nothing. Export CSV and Export JSON are client-side.

**Populated state.** The probe serves mocks shaped like the fixtures in `tests/unit/signalTrace*.test.jsx` and the detail shape documented in `lib/signalTraceStages.js`. They are in `phase4/signal-trace/probe-mocks.cjs`:
- 12 signals across BUY, SELL and HOLD;
- one strategy;
- one detail with all nine stages.

The socket and the trading-engine connection are left unanswered, so the disconnected banners show. Real data is **unverified** until the seeded account (plan Q1) exists.

On phones, the gate rules (plan Q2) are unchanged.

## Findings

| # | Finding |
|---|---|
| S-1 | **Bug: every signal says "Removed strategy".** Since #449 the list is meant to show the strategy's name (ST-UI-01), and `projectSignal` does compute `strategyName`. But the table's `observe` passes only `version` to the cell, so the name never arrives. Every row reads "Removed strategy stg_sig_" even when the strategy exists. No test renders the page with names, which is why this went unnoticed. |
| S-2 | **At 768–1023px the filters draw over the title.** The Strategy and Environment fields stay in the header row above the phone floor. There, neither the title nor the actions can shrink, so at 768 the fields cover "Signal Trace" and its environment badge. At 1024 and up they fit. |
| S-3 | **Mono prose in the connection banner.** The whole banner is mono, including the sentence "Live updates have stopped. What is shown may be out of date…". |

Looked at and **not** a finding:
- axe: 0 serious or critical at 1440/768/390 × dark/light, for the list, empty and detail states.
- No overflow.
- The Market and Signal id inputs look lighter than the selects in screenshots. They are not disabled, and their background is the same token as the selects'.
- The nine-stage detail lays out cleanly. The not-available "Model" stage keeps its dashed marker, and the latency figure is mono.
- Two connection notices show at once: the shell's "Not connected to the trading engine" and this page's live-updates banner. They report different connections (the shell's engine connection and this page's signal channels), so both stay.
- Console errors: 22, 22 and 28 in the empty, detail and list states, the same before and after. They come from the unanswered socket and engine calls.

## Mockup (proposed, not yet committed)

| # | Change |
|---|---|
| S-1 | `observe` also passes `strategyName`, so the cell shows the name. "Removed strategy" then appears only when the strategy is really gone. This is a one-line change. |
| S-2 | The two filter fields sit in the header only from `lg` (1024px). Below that they render in the page body, under the header, where a phone already puts them. The buttons keep their words above the phone floor. |
| S-3 | The banner's glyph and status word ("DISCONNECTED") keep mono; the sentence is sans. |

No changes to reads, filters, exports, the live channels, the stage logic or any wording.

### Result of the mockup

| | Before | After |
|---|---|---|
| Strategy column shows the name | no ("Removed strategy …") | yes |
| Filters overlap the title at 768 | yes | no |
| axe serious/critical | 0 | 0 |
| Overflow | 0 | 0 |
| Console errors (list / empty / detail) | 28 / 22 / 22 | 28 / 22 / 22 |

Comparisons (before on the left): `phase4/signal-trace/cmp-1440.jpg` and `cmp-768.jpg`. Light theme after: `after-1440-light.jpg`. The detail view, unchanged: `detail-1440-dark.jpg`.
