# Performance budgets for the public pages

**SEO-06.** What `15 Lighthouse` measures, the numbers it was calibrated from, and the debt
those numbers expose. Revise this file in the same commit that revises
`algo22-terminal/lighthouserc.cjs` — a budget whose origin is not written down is a number
nobody can argue with later.

## The baseline

Measured by GitHub Actions run **50657155179**, workflow `15 Lighthouse`, runner
`ubuntu-24.04`, Lighthouse via `@lhci/cli` 0.15.1 driving the Chromium pinned by
`package-lock.json` (Playwright 1.59.1). Three runs per document; every figure below is the
**median**, which is also the statistic `lhci assert` compares against.

| Document | Public URL | Perf | A11y | BP | SEO | FCP | LCP | TBT | CLS | Total | Script | Font |
|---|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| `home/index.html` | `/` | 64 | 100 | 96 | 100 | 3614 ms | 5104 ms | 12 ms | 0.190 | 607,657 | 351,821 | 164,500 |
| `legal/terms/index.html` | `/legal/terms` | 78 | 100 | 96 | 100 | 3155 ms | 4409 ms | 2 ms | 0.000 | 485,239 | 250,730 | 164,500 |
| `download/index.html` | `/download` | 82 | 100 | 96 | 100 | 2869 ms | 3990 ms | 0 ms | 0.053 | 449,373 | 299,537 | 79,661 |
| `marketplace/index.html` | `/marketplace` | 82 | 100 | 96 | 100 | 2864 ms | 4071 ms | 0 ms | 0.009 | 428,743 | 284,308 | 79,661 |

Byte figures are transfer sizes from the `resource-summary` audit.

### How much of this is noise

A second run of the same commit (**50663295572**) gives the spread the budgets have to
tolerate:

| Document | Perf, run A → run B | Per-run perf within run B | LCP A → B |
|---|---|---|---|
| `/` | 64 → 69 | 63, 69, 73 | 5104 → 5194 ms |
| `/download` | 82 → 79 | 79, 79, 79 | 3990 → 3989 ms |
| `/legal/terms` | 78 → 75 | 75, 75, 75 | 4409 → 4398 ms |
| `/marketplace` | 82 → 79 | 79, 79, 82 | 4071 → 4073 ms |

The performance *score* moves by up to 10 points on the homepage across runs of an identical
commit, while LCP moves by under 100 ms and bytes not at all. That is the evidence behind
setting the score floors far below measured (0.55 and 0.70) and gating bytes tightly: a
score is a weighted blend that inherits every metric's noise at once.

### Why these numbers and not a local run's

A local run of the same commit reported `/download` at **performance 29** with **8,970 ms**
of total blocking time. The same document scores **82** with **0 ms** on the runner. The
difference was contention on the laptop, not the page — the main-thread time was almost
entirely `styleLayout`, not script. Nothing was changed between the two measurements.

That is why the budgets are calibrated from CI and why this file names the run ID: a budget
set from a developer machine either fails constantly or means nothing.

### What the lab numbers do not cover

The audited build is made **without backend credentials**, so it carries no Google tag
(`VITE_GA_TRACKING_ID` unset) and no Sentry loader (`VITE_SENTRY_DSN` unset). Production
ships both. These figures are therefore **optimistic against production** by whatever those
two cost, and the gate is a regression detector for our own code rather than a measure of
what a visitor experiences. Field data from real sessions is a separate, unstarted piece of
work.

## The budgets

Set roughly 10% above measured, per document group, in `lighthouserc.cjs`. They say *do not
get worse*; they do not say the current state is good.

| Assertion | `/` | The other three | Measured worst case |
|---|---|---|---|
| `categories:performance` | ≥ 0.55 | ≥ 0.70 | 0.64 / 0.78 |
| `resource-summary:total:size` | ≤ 670,000 | ≤ 540,000 | 607,657 / 485,239 |
| `resource-summary:script:size` | ≤ 390,000 | ≤ 330,000 | 351,821 / 299,537 |
| `resource-summary:font:size` | ≤ 180,000 | ≤ 180,000 | 164,500 |
| `largest-contentful-paint` | ≤ 6,500 ms | ≤ 5,500 ms | 5,104 / 4,409 ms |
| `categories:seo` | = 1.00 | = 1.00 | 1.00 |
| `categories:accessibility` | = 1.00 | = 1.00 | 1.00 |
| `categories:best-practices` | ≥ 0.96 | ≥ 0.96 | 0.96 |
| `cumulative-layout-shift` | ≤ 0.25 | ≤ 0.25 | 0.190 |
| `total-blocking-time` | ≤ 200 ms | ≤ 200 ms | 12 ms |

**Bytes are the strict gate because bytes are reproducible.** The total transfer size was
*identical* across all three runs for three of the four documents (spread = 0 bytes).
`/legal/terms` varied by 33,238 bytes — one font file, fetched in two runs of three — so the
font budget sits above the fetch-everything case rather than at the median. Timings vary far
more on a shared runner, so their ceilings are set where only a serious regression reaches
them.

### Verified to be capable of failing

A budget that matches no document passes silently. Both groups were mutation-tested against
the real reports from run 50657155179:

- homepage total tightened to 500,000 → `resource-summary.total.size failure, expected
  <=500000, found 607657`
- the other group's performance floor raised to 0.95 → three failures, `found: 0.82`,
  `0.82`, `0.78`

Unmutated, `lhci assert` exits 0.

## Known debt, with the measurement behind it

Recorded here rather than wrapped in a passing badge. None of these is fixed by this change.

1. **The homepage shifts layout intermittently: CLS 0.190 on some loads, 0.000 on others.**

   Stated carefully, because the first draft of this file called it a constant 0.190 and the
   next CI run disproved that. Per-run values, run 50663295572:

   | Document | run 1 | run 2 | run 3 |
   |---|---|---|---|
   | `/` | 0.000 | 0.000 | **0.190** |
   | `/download` | 0.000 | **0.053** | 0.000 |
   | `/legal/terms` | 0.000 | 0.000 | 0.000 |
   | `/marketplace` | 0.009 | 0.009 | 0.009 |

   So the shift is real and it is **bimodal**: on the loads where it happens, the homepage
   fails Google's 0.1 "good" threshold outright; on the others there is no shift at all. A
   race, most likely font swap or image decode, rather than a fixed layout bug. The median
   therefore moved from 0.190 (run 50657155179) to 0.000 (run 50663295572) with no code
   change between them, which also means **a median-based CLS budget cannot be tightened
   usefully here** — it would pass or fail on which side of the race the runner landed. The
   gate stays at the 0.25 "poor" boundary and the fix has to be diagnosed from the shift
   event itself, not from this number.
2. **LCP is 5.1 s on the homepage,** against a 2.5 s "good" threshold. The largest element
   was not isolated in this pass.
3. **Google Fonts is render-blocking.** `fonts.googleapis.com/css2?...` was measured at
   896 ms of blocking time on the critical path, plus 164,500 bytes of font files across
   three requests on `/` and `/legal/terms`. Self-hosting or a non-blocking load strategy is
   the obvious lever and has not been attempted.
4. **~154 KiB of the entry chunk is unused on first load** (64% of `index-*.js`). The
   landing page ships the application's entry bundle. Splitting the marketing surface from
   the app is real work with a real design decision in it, so `unused-javascript` is
   asserted `off` rather than pretended about.
5. **`vyomquant-logo.webp` is served at 44,756 bytes for a small rendered size**, ~41,753 of
   it waste by Lighthouse's reckoning. The cheapest item on this list.
6. **`theme-boot.js` is unminified** — 2,465 bytes, ~2,055 recoverable. It lives in
   `public/`, so Vite does not process it, and it is render-blocking by design (it sets the
   theme before first paint to avoid a flash).

Items 5 and 6 are small and independent. Items 1–4 are where the homepage's score actually
is, and each needs its own before/after measurement.

## Running it yourself

```bash
cd algo22-terminal
npm run build && npm run prerender     # the order matters: vite build empties dist/
npm run audit:lighthouse               # collect, then assert
npm run audit:lighthouse:summary       # the table, from .lighthouseci/
```

To re-calibrate from a CI run rather than from your machine:

```bash
gh run download <run-id> --name lighthouse-reports --dir ci-lh
node scripts/summarise-lighthouse.mjs ../ci-lh
```
