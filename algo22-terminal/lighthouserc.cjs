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
 * WHY THESE FOUR DOCUMENTS
 * ========================
 * `scripts/prerender.mjs` snapshots every page in `SITEMAP_PAGES` into its own HTML
 * document, and `infra/cloudfront/spa-rewrite-v2.js` maps the public URL onto it -- `/` is
 * served from `/home/index.html`, `/download` from `/download/index.html`. Those documents
 * are what a crawler and a first-time visitor actually receive, so they are what is
 * measured. Auditing `dist/index.html` instead would measure the empty SPA shell, which no
 * public URL serves.
 *
 * Four of the seven, not all seven. `/legal/terms` stands in for the four legal documents:
 * they are one component rendering different prose from `src/legal/documents.js`, so the
 * other three would re-measure the same code path for three more minutes of runner time.
 * `/`, `/download` and `/marketplace` are each their own page and each an acquisition
 * surface, so each is measured on its own.
 *
 * `/features/backtesting` WAS absent while it carried `sitemap: null`, because nothing
 * prerendered it and there was no document to audit. It was advertised on 2026-12-20, which
 * made `prerender.mjs` snapshot it, and `tests/unit/lighthouseConfig.test.js` failed until
 * it was added here -- which is precisely the drift that test exists to catch.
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

// Measured, not guessed: `npm run prerender` writes exactly these paths, and the CloudFront
// function maps the public URL in the comment onto each one.
const PRERENDERED_DOCUMENTS = [
  'home/index.html', //                 -> /
  'download/index.html', //             -> /download
  'marketplace/index.html', //          -> /marketplace
  'legal/terms/index.html', //          -> /legal/terms
  'features/backtesting/index.html', // -> /features/backtesting
];

/*
 * `http://localhost` with no port, on purpose.
 *
 * Lighthouse CI starts its own static server on an EPHEMERAL port and rewrites the port of
 * every URL here to match. Hard-coding a port would be a guess that breaks the moment that
 * port is taken; omitting the host entirely is not accepted by the collector.
 */
const urls = PRERENDERED_DOCUMENTS.map((doc) => `http://localhost/${doc}`);

/*
 * ═══════════════════════════════════════════════════════════════════════════════════════
 *  THE BUDGETS, AND WHERE EVERY NUMBER CAME FROM
 * ═══════════════════════════════════════════════════════════════════════════════════════
 *
 * MEASURED IN CI, NOT LOCALLY, AND NOT GUESSED. Run 50657155179 on `ubuntu-24.04`, three
 * runs per document, medians (`lhci assert` compares against the median too, so this table
 * and the verdict cannot disagree):
 *
 *   document                 perf  LCP      TBT    CLS     total    script    font
 *   /home/index.html           64  5104ms   12ms  0.190   607657   351821  164500
 *   /legal/terms/index.html    78  4409ms    2ms  0.000   485239   250730  164500
 *   /download/index.html       82  3990ms    0ms  0.053   449373   299537   79661
 *   /marketplace/index.html    82  4071ms    0ms  0.009   428743   284308   79661
 *
 * A LOCAL RUN OF THE SAME COMMIT SAID `/download` SCORED 29, with 8,970ms of blocking time.
 * It scores 82 with 0ms here. That gap is a contended Windows laptop, not the page, and it
 * is the whole reason these numbers are taken from the runner that enforces them.
 *
 * WHY BYTES ARE THE ERROR-LEVEL GATE AND TIMINGS ARE LOOSER
 * --------------------------------------------------------
 * Transfer size is what this team actually controls and it is reproducible: the total was
 * IDENTICAL across all three runs for three of the four documents (spread = 0 bytes).
 * `/legal/terms` varied by 33,238 -- exactly one font file, fetched in two runs of three --
 * so the font budget is set above the fetch-everything case rather than at the median.
 *
 * Timings on a shared runner are not reproducible to anything like that precision, so their
 * ceilings sit where only a serious regression can reach them. A budget that goes red
 * because a neighbouring job compiled something is a budget that gets deleted.
 *
 * HEADROOM IS ABOUT 10%, AND THESE ARE A FLOOR UNDER TODAY, NOT A TARGET
 * ---------------------------------------------------------------------
 * They say "do not get worse". They are not a claim that the current numbers are good --
 * they are not. The homepage's CLS of 0.190 is already past Google's 0.1 "good" threshold
 * and its LCP of 5.1s is past 2.5s. Both are recorded as debt in
 * `docs/seo/PERFORMANCE-BUDGETS.md` with the measurements behind them; tightening a number
 * here belongs in the commit that earns it.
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
   * CLS AT THE "POOR" BOUNDARY, NOT THE "GOOD" ONE.
   *
   * Google's thresholds are 0.1 (good) and 0.25 (poor). The homepage shifts by 0.190 on
   * SOME loads and not at all on others -- 1 run in 3 in run 50663295572, enough runs for a
   * 0.190 median in run 50657155179, with no code change between them. A gate at 0.1 would
   * therefore pass or fail on which side of that race the runner landed, which is a coin
   * toss wearing a threshold's clothes. 0.25 fails only on a genuine worsening, and the
   * shift is carried as named debt in docs/seo/PERFORMANCE-BUDGETS.md with the per-run
   * numbers, instead of being hidden behind a passing badge.
   */
  'cumulative-layout-shift': ['error', { maxNumericValue: 0.25 }],

  /*
   * TBT measures 0-12ms across the four documents, so 200ms -- Lighthouse's own "good"
   * boundary -- is more than an order of magnitude of headroom. It is here to catch a
   * commit that starts doing real work on the main thread during load, which is the
   * regression a prerendered page is most likely to suffer.
   */
  'total-blocking-time': ['error', { maxNumericValue: 200 }],

  /*
   * OFF, with the reason recorded rather than left as a silent omission.
   *
   * `unused-javascript` reports ~154 KiB unused on first load, and that is true: the
   * landing page ships the application's entry chunk. Fixing it means splitting the
   * marketing surface from the app bundle -- real work with a real design decision in it,
   * not a budget line. Asserting it today would fail every run and teach everyone to ignore
   * this job.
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
      staticDistDir: './dist',
      url: urls,
      /*
       * THREE RUNS, AND THE ASSERTIONS READ THE MEDIAN.
       *
       * One run on a shared runner is a coin toss: the same commit measured twice can move
       * a performance score by several points on CPU contention alone. Three is the
       * smallest number with a median, and a median discards the single slow outlier a
       * noisy neighbour produces. Measured cost at four URLs: about four minutes.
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
       * PER-DOCUMENT BUDGETS, because one shared number would be set by the heaviest page.
       *
       * The homepage is 607,657 bytes and the marketplace is 428,743. A single total-size
       * budget generous enough for the first would let the second grow by 180 KB without a
       * word, which is most of a second on a slow connection.
       */
      assertMatrix: [
        {
          // The homepage: the full marketing surface, and the heaviest document here.
          matchingUrlPattern: '.*/home/index\\.html$',
          assertions: {
            ...SHARED_ASSERTIONS,
            'categories:performance': ['error', { minScore: 0.55 }],
            'resource-summary:total:size': ['error', { maxNumericValue: 670000 }],
            'resource-summary:script:size': ['error', { maxNumericValue: 390000 }],
            'resource-summary:font:size': ['error', { maxNumericValue: 180000 }],
            'largest-contentful-paint': ['error', { maxNumericValue: 6500 }],
          },
        },
        {
          // Everything else, bounded by the heaviest of the four: `/legal/terms` at
          // 485,239 bytes total, `/download` at 299,537 bytes of script.
          // `/features/backtesting` joined this group when it was advertised. Measured at
          // 415,656 total and 265,040 script -- the lightest document of the five, inside
          // both ceilings with room. Bytes are quoted from a local collect rather than from
          // a CI run, which is sound ONLY because transfer size is the reproducible part
          // (spread was 0 across three CI runs for three of four documents); its TIMINGS
          // from that same local run are not quoted anywhere, for the reason the header
          // gives.
          matchingUrlPattern:
            '.*/(download|marketplace|legal/terms|features/backtesting)/index\\.html$',
          assertions: {
            ...SHARED_ASSERTIONS,
            'categories:performance': ['error', { minScore: 0.7 }],
            'resource-summary:total:size': ['error', { maxNumericValue: 540000 }],
            'resource-summary:script:size': ['error', { maxNumericValue: 330000 }],
            'resource-summary:font:size': ['error', { maxNumericValue: 180000 }],
            'largest-contentful-paint': ['error', { maxNumericValue: 5500 }],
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
