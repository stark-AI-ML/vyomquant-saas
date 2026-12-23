# Performance budgets for the public pages

**SEO-06, revised in Release D.** What `15 Lighthouse` measures, the numbers its budgets come from,
and what is still slow. Revise this file in the same commit that revises
`algo22-terminal/lighthouserc.cjs`: a budget whose origin is not written down is a number nobody can
argue with later.

## The measurements

GitHub Actions run **51266647225**, workflow `15 Lighthouse`, `ubuntu-24.04`, `@lhci/cli` 0.15.1.
Three runs per page, medians. Bytes are transfer sizes from the same build.

| Page | Perf | A11y | BP | SEO | FCP | LCP | TBT | CLS | Total | Script | Font |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| `/` | 91 | 100 | 96 | 100 | 2307 ms | 2956 ms | 96 ms | 0.000 | 294,463 | 164,279 | 72,823 |
| `/marketplace` | 98 | 100 | 96 | 100 | 1807 ms | 1914 ms | 23 ms | 0.000 | 292,725 | 189,005 | 66,872 |
| `/download` | 96 | 100 | 100 | 100 | 2055 ms | 2451 ms | 16 ms | 0.000 | 214,944 | 109,396 | 66,872 |
| `/features/backtesting` | 96 | 100 | 100 | 100 | 1899 ms | 2362 ms | 16 ms | 0.000 | 205,833 | 100,338 | 66,872 |
| `/legal/terms` | 96 | 100 | 100 | 100 | 1968 ms | 2433 ms | 8 ms | 0.000 | 214,598 | 103,461 | 72,823 |
| `/legal/privacy` | 96 | 100 | 100 | 100 | 1967 ms | 2431 ms | 6 ms | 0.000 | 207,126 | 103,461 | 66,872 |
| `/legal/risk` | 96 | 100 | 100 | 100 | 1967 ms | 2427 ms | 13 ms | 0.000 | 205,225 | 103,461 | 66,872 |
| `/legal/refund` | 96 | 100 | 100 | 100 | 1973 ms | 2367 ms | 5 ms | 0.000 | 205,558 | 103,461 | 66,872 |

Best practices is 96 on two pages because the audit server has no API behind it, and the failed
price-list and listing requests are logged to the console.

### The Release F pages

Transfer sizes from a local build, one load per page in Chromium. Timings are for CI to report.

| Page | Total | Script |
|---|---:|---:|
| `/features/strategy-builder` | 246,614 | 132,764 |
| `/features/paper-trading` | 212,737 | 101,264 |
| `/integrations/exchanges` | 210,518 | 99,768 |
| `/security` | 227,137 | 115,925 |
| `/about` | 224,466 | 114,092 |

The builder page has its own budget, because it renders the builder's real cards and connection
check. `/security` and `/about` carry the legal documents file, which holds the company details.

### Do not compare these with the figures this file used to hold

Until Release D the job opened `/legal/terms/index.html` and similar file paths. The app has no
route at those addresses, so once it started it replaced the page with its 404 page. The old tables
describe that. It also explains why every page scored 66 for SEO in later runs: the 404 page is
`noindex`. The job stayed green because its assert step does not fail the run.

The job now starts `scripts/serve-dist.mjs`, which answers at the public addresses through
`infra/cloudfront/spa-rewrite-v2.js`, the function production uses.

### What the lab numbers do not cover

- The audited build carries no Google tag and no Sentry. Production ships both.
- The server is HTTP/1.1 on localhost. Production is HTTP/2 behind CloudFront.
- Throttling is simulated. Real visitors are a separate measurement that does not exist yet.

So the job answers "did we make it slower", not "how fast is it for a trader in Pune".

## The budgets

| Assertion | `/` | `/marketplace` | `/features/strategy-builder` | The other ten |
|---|---:|---:|---:|---:|
| `categories:performance` | ≥ 0.80 | ≥ 0.85 | ≥ 0.85 | ≥ 0.85 |
| `resource-summary:total:size` | ≤ 325,000 | ≤ 325,000 | ≤ 271,000 | ≤ 237,000 |
| `resource-summary:script:size` | ≤ 181,000 | ≤ 208,000 | ≤ 146,000 | ≤ 121,000 |
| `resource-summary:font:size` | ≤ 81,000 | ≤ 81,000 | ≤ 81,000 | ≤ 81,000 |
| `largest-contentful-paint` | ≤ 3,600 ms | ≤ 3,000 ms | ≤ 3,000 ms | ≤ 3,000 ms |

On every page: SEO and accessibility = 1.00, best practices ≥ 0.96, CLS ≤ 0.1, TBT ≤ 200 ms.

Bytes sit about 10% above measured, because they repeat exactly. Timings are looser, because a
shared runner's do not. All are judged on the median run; Lighthouse CI's default is the best run,
so `aggregationMethod` is set on each group.

## Why the pages are built the way they are

Each of these undoes something that was measured. Removing one brings the cost back.

1. **The auth client is loaded on demand.** `src/auth/sessionPresence.js` decides. A public page
   gets it only when there is a stored session or an auth redirect in the address.
2. **Preload hints captured by the prerender are dropped.** The snapshot kept up to 60
   `modulepreload` links per page, which competed with the stylesheet. This is why the marketplace
   became slower when it was first prerendered: 1.55 s to first paint on a throttled phone, against
   0.9 s without them.
3. **The page's own code is loaded before the prerendered page is replaced.** Otherwise the visitor
   sees the page, then a loading screen, then the page (`src/lazyRoute.js`, `src/main.jsx`).
4. **Inter is preloaded ahead of the stylesheet**, and Arial and Roboto are scaled to its
   proportions for when it is late (`src/styles/fonts.css`). The homepage used to move by 0.190 as
   the font arrived. It also made the browser measure the largest paragraph a second time when the
   app took over, because the same text in Inter is a few pixels larger.
5. **Landing sections below the second are skipped until they are near the screen**
   (`content-visibility` in `landing.css`). The page is 28,756 px tall on a phone. With the processor
   slowed four times, its first layout took 505 ms, and 126 ms with this.
6. **React replaces a prerendered page in short slices** (`startTransition` in `src/main.jsx`). As
   one block it took about 440 ms.
7. **CloudFront keeps HTML for a day** (`s-maxage` in `06-frontend-deploy.yml`). Every page view used
   to wait while it asked the bucket in Singapore whether the page had changed: 0.5 to 1.1 s from
   Chicago. Each deploy clears the edge.

Items 5 and 6 cut blocking time on `/` from about 260 ms to 50 ms (three alternating Lighthouse runs).
On a throttled phone profile the page appears at 0.98 s instead of 1.26 s (median of nine). Merging the small icon chunks was tried and dropped: four fewer requests, 7 KB more script.

**A machine that has Inter installed hides item 4.** Check font changes on one that does not.

## What is still slow

- **The app's stylesheet is one file for every page**, 16 KB compressed.
- **The marketplace still loads axios** for its listing requests.
- **The cookie notice is the largest text on a phone** on `/` and `/marketplace`. It is in the static
  page and paints with everything else, so it does not delay the measurement, and its wording and
  equal buttons are a consent decision and not a performance one.

## Running it yourself

```bash
cd algo22-terminal
VITE_API_URL=http://localhost:9223 npm run build && npm run prerender
npm run audit:lighthouse               # collect, then assert
npm run audit:lighthouse:summary       # the table, from .lighthouseci/
```

To re-calibrate from a CI run rather than from your machine:

```bash
gh run download <run-id> --name lighthouse-reports --dir ci-lh
node scripts/summarise-lighthouse.mjs ../ci-lh
```
