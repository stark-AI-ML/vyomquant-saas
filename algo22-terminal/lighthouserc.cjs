/**
 * lighthouserc.cjs — what `15 Lighthouse` measures, and on which documents.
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
 * document, and `infra/cloudfront/spa-rewrite-v2.js` maps the public URL onto it --
 * `/` is served from `/home/index.html`, `/download` from `/download/index.html`. Those
 * documents are what a crawler and a first-time visitor actually receive, so they are what
 * is measured. Auditing `dist/index.html` instead would measure the empty SPA shell, which
 * no public URL serves.
 *
 * Four of the seven, not all seven. `/legal/terms` stands in for the four legal documents:
 * they are one component rendering different prose from `src/legal/documents.js`, so the
 * other three would re-measure the same code path for three more minutes of runner time.
 * `/`, `/download` and `/marketplace` are each their own page and each an acquisition
 * surface, so each is measured on its own.
 *
 * `/features/backtesting` is ABSENT, and must be added the day it is advertised. It
 * carries `sitemap: null`, so `prerender.mjs` does not snapshot it and there is no
 * document here to audit. `tests/unit/lighthouseConfig.test.js` fails if a prerendered
 * page is missing from this list, which is what will catch that.
 *
 * WHAT A GREEN RUN DOES NOT MEAN
 * ==============================
 * This is a LAB measurement of a build made WITHOUT backend credentials, and it is
 * optimistic against production in two specific ways worth stating where people read the
 * badge:
 *
 *   1. No `VITE_GA_TRACKING_ID` and no `VITE_SENTRY_DSN`, so neither the Google tag nor
 *      the Sentry loader is in the measured bundle. Production ships both.
 *   2. Simulated throttling on a runner, not a real device on a real network.
 *
 * So it answers "did WE make it slower" and not "how fast is it for a trader in Pune". The
 * second question needs field data from real sessions, which is a separate change.
 */

// Measured, not guessed: `npm run prerender` writes exactly these paths, and the CloudFront
// function maps the public URL in the comment onto each one.
const PRERENDERED_DOCUMENTS = [
  'home/index.html', //        -> /
  'download/index.html', //    -> /download
  'marketplace/index.html', // -> /marketplace
  'legal/terms/index.html', // -> /legal/terms
];

/*
 * `http://localhost` with no port, on purpose.
 *
 * Lighthouse CI starts its own static server on an EPHEMERAL port and rewrites the port of
 * every URL here to match. Hard-coding a port would be a guess that breaks the moment the
 * port is taken; omitting the host entirely is not accepted by the collector.
 */
const urls = PRERENDERED_DOCUMENTS.map((doc) => `http://localhost/${doc}`);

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
       * smallest number with a median, and a median discards the single slow outlier that
       * a noisy neighbour produces. Measured cost at four URLs: about four minutes.
       */
      numberOfRuns: 3,
      settings: {
        // `--no-sandbox` because the runner executes as root in a container, where Chrome's
        // sandbox refuses to start. `--headless=new` is the supported headless mode in the
        // Chromium the pinned Playwright ships.
        chromeFlags: '--headless=new --no-sandbox --disable-dev-shm-usage',
      },
    },
    upload: {
      /*
       * FILESYSTEM, not `temporary-public-storage`.
       *
       * The default upload target publishes every report to a public Google-hosted URL.
       * These documents are public pages, so there is no secret in them -- but a build of
       * an unmerged branch is not something to publish by default, and the workflow
       * attaches the same reports as an artifact, which is readable by anyone who can read
       * the repository and by nobody else.
       */
      target: 'filesystem',
      outputDir: './.lighthouseci',
    },
  },
};
