/**
 * lighthouserc.cjs — what `15 Lighthouse` measures, on which documents, and against what.
 *
 * WHY `.cjs` IN AN ESM PACKAGE
 * ============================
 * `package.json` declares `"type": "module"`, so a `lighthouserc.js` here would be loaded
 * as ESM and Lighthouse CI `require()`s its config. The `.cjs` extension is the explicit
 * CommonJS opt-out. The workflow also passes `--config=./lighthouserc.cjs` rather than
 * relying on the auto-discovery order, so the file that is read is the file that is named.
 *
 * JSON would need no extension dance, and that is exactly why it was rejected: every
 * decision below needs a reason recorded next to it, and JSON cannot hold a comment.
 *
 * WHY THESE DOCUMENTS
 * ===================
 * `scripts/prerender.mjs` snapshots every page in `SITEMAP_PAGES` into its own HTML
 * document, and `infra/cloudfront/spa-rewrite-v2.js` maps the public URL onto it -- `/` is
 * served from `/home/index.html`, `/download` from `/download/index.html`. Those documents
 * are what a crawler and a first-time visitor actually receive, so they are what is
 * measured. Auditing `dist/index.html` instead would measure the empty SPA shell, which no
 * public URL serves.
 *
 * All eight, since Release D. The four legal pages share one component and used to be
 * represented by `/legal/terms`; they are separate pages in search results, and measuring
 * them costs about three minutes of runner time. `tests/unit/lighthouseConfig.test.js` fails
 * when a prerendered page is missing from the list below.
 *
 * WHAT A GREEN RUN DOES NOT MEAN
 * ==============================
 * This is a LAB measurement of a build made WITHOUT backend credentials, and it is
 * optimistic against production in two specific ways worth stating where people read the
 * badge:
 *
 *   1. No `VITE_GA_TRACKING_ID` and no `VITE_SENTRY_DSN`, so neither the Google tag nor the
 *      Sentry loader is in the measured bundle. Production ships both.
 *   2. Simulated throttling on a runner, not a real device on a real network.
 *
 * So it answers "did WE make it slower" and not "how fast is it for a trader in Pune". The
 * second question needs field data from real sessions, which is a separate change.
 */

/*
 * PUBLIC URLS, NOT FILE PATHS. This list used to hold `legal/terms/index.html` and its like,
 * served by Lighthouse CI's own static server. The app has no route at that address, so it
 * replaced the page with the 404 page while it was being measured, and every document scored
 * 66 for SEO because the 404 page is `noindex`. `scripts/serve-dist.mjs` answers at the real
 * addresses, through the CloudFront function that production uses.
 */
const PUBLIC_PAGES = [
  '/',
  '/download',
  '/marketplace',
  '/features/backtesting',
  '/features/strategy-builder',
  '/features/paper-trading',
  '/features/automated-trading',
  '/features/risk-management',
  '/integrations/exchanges',
  '/integrations/tradingview',
  '/security',
  '/about',
  '/legal/terms',
  '/legal/privacy',
  '/legal/risk',
  '/legal/refund',
];

// Fixed, because Lighthouse CI only picks a free port for the server it starts itself.
const PORT = 9223;
const urls = PUBLIC_PAGES.map((page) => `http://localhost:${PORT}${page}`);

/*
 * ═══════════════════════════════════════════════════════════════════════════════════════
 *  THE BUDGETS, AND WHERE EVERY NUMBER CAME FROM
 * ═══════════════════════════════════════════════════════════════════════════════════════
 *
 * MEASURED IN CI, NOT LOCALLY, AND NOT GUESSED. Run 51266647225 on `ubuntu-24.04`, three runs
 * per page, medians:
 *
 *   page                     perf  LCP      TBT    CLS    total    script   font
 *   /                          91  2956ms   96ms   0.000  294463   164279   72823
 *   /marketplace               98  1914ms   23ms   0.000  292725   189005   66872
 *   /download                  96  2451ms   16ms   0.000  214944   109396   66872
 *   /legal/terms               96  2433ms    8ms   0.000  214598   103461   72823
 *   /features/backtesting      96  2362ms   16ms   0.000  205833   100338   66872
 *
 * The other three legal pages are within a few KB of `/legal/terms`. Bytes are from a local
 * collect of the same build, which is sound because transfer size does not depend on the
 * machine. Earlier tables in this file's history measured the app's 404 page: see PUBLIC_PAGES.
 *
 * WHY BYTES ARE THE TIGHT GATE AND TIMINGS ARE LOOSER
 * --------------------------------------------------
 * Bytes are what this team controls and they repeat exactly, so they sit about 10% above
 * measured. Timings on a shared runner do not, so their ceilings sit where only a real
 * regression reaches them. A budget that goes red because a neighbouring job compiled
 * something is a budget that gets deleted.
 */

/**
 * The rules that do not depend on which document is being audited.
 *
 * EVERY ASSERTION HAS TO LIVE IN `assertMatrix`, INCLUDING THESE. Not a style choice:
 * `lhci assert` refuses the config outright -- "Cannot use assertMatrix with other
 * options" -- when `assertions` and `assertMatrix` are both present, which was this file's
 * first shape and was caught by running it. Spreading this constant into each group keeps
 * one definition of each shared rule; repeating them by hand is how two groups drift apart.
 */
const SHARED_ASSERTIONS = {
  /*
   * THE TWO HELD AT A PERFECT SCORE, because they are measured at one and because this
   * programme exists to protect them. A regression in either is a defect, not a trade-off:
   * `14 Accessibility` already holds the rendered page at zero axe findings and
   * `scripts/validate-seo.mjs` holds the documents to the canonical/robots/sitemap
   * contract. These stop either from silently diverging from what Lighthouse reports.
   */
  'categories:seo': ['error', { minScore: 1 }],
  'categories:accessibility': ['error', { minScore: 1 }],

  /*
   * 0.96 IS THE MEASURED VALUE, PINNED RATHER THAN ROUNDED UP TO 1.
   *
   * The missing four points are two audits, both consequences of how this job builds
   * rather than defects in the product: `valid-source-maps` (the deploy deliberately
   * excludes `.map` files from the S3 sync) and `errors-in-console` (the build runs without
   * `VITE_SUPABASE_*`, so `src/supabase.js` logs its configuration refusal). Asserting 1
   * would fail every run for a reason no commit can fix; 0.96 still catches a third thing
   * going wrong.
   */
  'categories:best-practices': ['error', { minScore: 0.96 }],

  /*
   * CLS at Google's "good" boundary. Every page measures 0.000. The homepage used to shift by 0.190
   * when Inter replaced the runner's system font; the preload in `index.html` and the stand-in
   * faces in `src/styles/fonts.css` ended that, and this is what notices if either is lost.
   */
  'cumulative-layout-shift': ['error', { maxNumericValue: 0.1 }],

  /*
   * Lighthouse's own "good" boundary. The homepage measures 96ms and the others under 25ms.
   */
  'total-blocking-time': ['error', { maxNumericValue: 200 }],

  /*
   * OFF. The script budgets below bound the same cost in bytes, and what this audit still names is
   * the shared React and router code that a page needs only part of.
   */
  'unused-javascript': 'off',

  /* The deploy excludes `.map` files from the S3 sync on purpose. */
  'valid-source-maps': 'off',

  /*
   * Off for THIS JOB ONLY, and only because the build has no backend credentials (see the
   * build step in `15-lighthouse.yml`). Production ships configured, and a console error
   * there is a real defect -- it is just not something this particular build can observe.
   */
  'errors-in-console': 'off',
};

module.exports = {
  ci: {
    collect: {
      startServerCommand: `node scripts/serve-dist.mjs --port ${PORT}`,
      startServerReadyPattern: 'Serving on',
      url: urls,
      /*
       * THREE RUNS, AND THE ASSERTIONS READ THE MEDIAN, which discards the one slow run a noisy
       * neighbour produces. `aggregationMethod` has to say so on every group below: Lighthouse CI
       * judges the best run by default. The eight pages take about six minutes.
       */
      numberOfRuns: 3,
      settings: {
        // `--no-sandbox` because the runner executes as root in a container, where Chrome's
        // sandbox refuses to start. `--headless=new` is the supported headless mode in the
        // Chromium the pinned Playwright ships.
        chromeFlags: '--headless=new --no-sandbox --disable-dev-shm-usage',
      },
    },

    assert: {
      /*
       * PER-PAGE BUDGETS, because one shared number would be set by the heaviest page and let the
       * lighter ones grow into it.
       */
      assertMatrix: [
        {
          // The homepage: 294,463 bytes, 164,279 of them script.
          matchingUrlPattern: '^http://localhost:\\d+/$',
          aggregationMethod: 'median',
          assertions: {
            ...SHARED_ASSERTIONS,
            'categories:performance': ['error', { minScore: 0.8 }],
            'resource-summary:total:size': ['error', { maxNumericValue: 325000 }],
            'resource-summary:script:size': ['error', { maxNumericValue: 181000 }],
            'resource-summary:font:size': ['error', { maxNumericValue: 81000 }],
            'largest-contentful-paint': ['error', { maxNumericValue: 3600 }],
          },
        },
        {
          // The marketplace: 292,725 bytes. It carries the API client that the others do not.
          matchingUrlPattern: '/marketplace$',
          aggregationMethod: 'median',
          assertions: {
            ...SHARED_ASSERTIONS,
            'categories:performance': ['error', { minScore: 0.85 }],
            'resource-summary:total:size': ['error', { maxNumericValue: 325000 }],
            'resource-summary:script:size': ['error', { maxNumericValue: 208000 }],
            'resource-summary:font:size': ['error', { maxNumericValue: 81000 }],
            'largest-contentful-paint': ['error', { maxNumericValue: 3000 }],
          },
        },
        {
          // Renders the builder's own node cards and connection check: 246,614 bytes, 132,764 of
          // them script.
          matchingUrlPattern: '/features/strategy-builder$',
          aggregationMethod: 'median',
          assertions: {
            ...SHARED_ASSERTIONS,
            'categories:performance': ['error', { minScore: 0.85 }],
            'resource-summary:total:size': ['error', { maxNumericValue: 271000 }],
            'resource-summary:script:size': ['error', { maxNumericValue: 146000 }],
            'resource-summary:font:size': ['error', { maxNumericValue: 81000 }],
            'largest-contentful-paint': ['error', { maxNumericValue: 3000 }],
          },
        },
        {
          // Everything else, bounded by the heaviest: `/download` at 214,944 bytes, 109,396 of
          // them script.
          matchingUrlPattern: '/(download|legal/[a-z]+|features/(automated-trading|backtesting|paper-trading|risk-management)|integrations/(exchanges|tradingview)|security|about)$',
          aggregationMethod: 'median',
          assertions: {
            ...SHARED_ASSERTIONS,
            'categories:performance': ['error', { minScore: 0.85 }],
            'resource-summary:total:size': ['error', { maxNumericValue: 237000 }],
            'resource-summary:script:size': ['error', { maxNumericValue: 121000 }],
            'resource-summary:font:size': ['error', { maxNumericValue: 81000 }],
            'largest-contentful-paint': ['error', { maxNumericValue: 3000 }],
          },
        },
      ],
    },

    upload: {
      /*
       * FILESYSTEM, not `temporary-public-storage`.
       *
       * The default upload target publishes every report to a public Google-hosted URL.
       * These documents are public pages, so nothing in them is secret -- but a build of an
       * unmerged branch should not be published by default, and the workflow attaches the
       * same reports as an artifact, readable by anyone who can read the repository and by
       * nobody else.
       */
      target: 'filesystem',
      outputDir: './.lighthouseci',
    },
  },
};
