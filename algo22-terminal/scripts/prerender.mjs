#!/usr/bin/env node
/**
 * scripts/prerender.mjs — snapshot the public routes into their own HTML documents.
 *
 * NOT PART OF `npm run build`, AND THAT IS DELIBERATE. The documents this writes cannot be
 * served until the `spa-rewrite` CloudFront Function is replaced: v1 rewrites every
 * extensionless path to `/index.html` before the S3 origin is consulted, so
 * `dist/download/index.html` would be uploaded and never read. Wiring this into `build`
 * before that approval lands would ship dead weight and give a false impression that
 * prerendering is live. Run it explicitly:
 *
 *     npm run build && npm run prerender
 *
 * See docs/cloudfront-spa-rewrite-proposal.md for the rollout order, which deploys these
 * objects FIRST and publishes the function second — in that order there is no window where
 * a route points at a missing key.
 *
 * WHY PLAYWRIGHT AND NOT AN SSR BUILD
 * -----------------------------------
 * An SSR build is not available to this project. `tests/test_react_router_exception_premises.py`
 * holds a documented security exception for a cluster of react-router advisories
 * (CVE-2026-53666 SSR hydration, CVE-2026-21884 SSR ScrollRestoration) whose premises are
 * exactly "no Framework Mode, no SSR build, `createRoot` not `hydrateRoot`". Adopting SSR
 * would fail that test and pull those advisories into scope. A post-build browser snapshot
 * changes none of it: the build stays `vite build`, `src/main.jsx` keeps `createRoot`, and
 * the captured HTML is replaced by the client tree on boot rather than hydrated.
 *
 * `@playwright/test` is already a devDependency and chromium is already provisioned for
 * `.github/workflows/14-a11y.yml`, so this adds no dependency.
 *
 * WHAT IT GUARANTEES, AND HOW
 * ---------------------------
 * For each route it waits for `<link rel="canonical">` to carry that route's OWN canonical
 * before capturing. That is the whole point: `index.html` ships the homepage's canonical as
 * a build-time default, so capturing too early would write seven copies of the homepage's
 * metadata — the exact defect prerendering is meant to fix, made permanent in static files.
 */

// Two functions here run inside the page, not in Node.
/* global window, document */

import { createServer } from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import process from 'node:process';

import { chromium } from '@playwright/test';

import { CANONICAL_ORIGIN } from '../src/seo/canonical.js';
import { findErrorStates } from '../src/seo/prerenderedChecks.js';
import { CARD_SIZE } from './lib/articleCovers.mjs';
import { shareImage } from './lib/articleImages.mjs';
import { documentPathFor, prerenderRoutes } from './lib/prerenderRoutes.mjs';
import { publishedArticles } from './lib/publishedArticles.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DIST = path.join(ROOT, 'dist');

/** The site's own typeface, so a share card does not depend on what the build machine has. */
const cardFont = () => {
  const file = path.join(ROOT, 'node_modules/@fontsource-variable/inter/files/inter-latin-wght-normal.woff2');
  return `@font-face{font-family:Inter;font-weight:100 900;src:url(data:font/woff2;base64,${
    fs.readFileSync(file).toString('base64')})}`;
};

/** The address an unknown path is rendered at, to capture the 404 document. */
const NOT_FOUND_PROBE = '/__prerender_404_probe__';

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.map': 'application/json; charset=utf-8',
  '.xml': 'application/xml; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
};

/**
 * Serve `dist/` the way the CURRENT production function does: assets by path, everything
 * else from the pristine shell.
 *
 * v1 behaviour on purpose, not v2. At prerender time the per-route documents do not exist
 * yet, so serving them would be impossible; and every route must render from the SAME clean
 * shell, or route two would inherit route one's captured metadata.
 */
function serveDist(shellHtml) {
  return createServer((req, res) => {
    const uri = decodeURIComponent((req.url || '/').split('?')[0]);
    const hasExtension = path.extname(uri) !== '';

    if (hasExtension) {
      const filePath = path.join(DIST, uri);
      // Containment check: a traversal in a local tool is still a traversal.
      if (!filePath.startsWith(DIST)) {
        res.writeHead(403).end('forbidden');
        return;
      }
      if (fs.existsSync(filePath) && fs.statSync(filePath).isFile()) {
        res.writeHead(200, { 'content-type': MIME[path.extname(uri)] || 'application/octet-stream' });
        res.end(fs.readFileSync(filePath));
        return;
      }
      res.writeHead(404).end('not found');
      return;
    }

    res.writeHead(200, { 'content-type': MIME['.html'] });
    res.end(shellHtml);
  });
}

function listen(server) {
  return new Promise((resolve) => {
    server.listen(0, '127.0.0.1', () => resolve(server.address().port));
  });
}

/**
 * Where a route's document goes.
 *
 * THE HOMEPAGE GOES TO `dist/home/index.html`, NOT `dist/index.html`, AND THAT IS THE WHOLE
 * SAFETY PROPERTY OF THIS SCRIPT.
 *
 * The published CloudFront function (v1) rewrites every extensionless path to
 * `/index.html`. If the prerendered homepage were written there, then the moment this
 * artifact reached S3 — before any function change — `/app/dashboard`, `/signin` and every
 * other application route would be served homepage markup. React would replace it a frame
 * later, but the visible result is the landing page flashing over the authenticated product,
 * and a crawler following a link to `/signin` would read the homepage.
 *
 * Writing to `/home/index.html` instead makes the whole artifact INERT under v1: nothing
 * routes to it, `dist/index.html` is still the untouched shell, and production behaviour is
 * byte-for-byte what it is today. The documents can therefore be deployed, verified in S3,
 * and only then switched on by publishing v2 — which is the staged rollout the proposal
 * asks for, expressed as a file layout rather than as a procedure someone has to remember.
 *
 * `spa-rewrite-v2.js` maps BOTH `/` and `/index.html` to `/home/index.html`, so the
 * homepage still serves its prerendered document once the function lands, regardless of
 * when CloudFront applies DefaultRootObject relative to the function.
 */
function outputPathFor(routePath) {
  return path.join(DIST, documentPathFor(routePath));
}

/**
 * Leave marketplace reads unanswered, so the page is captured while it waits rather than after
 * it fails. Runs in the page, before any of its scripts.
 *
 * There is no API behind this server. Listings are live data that a static file must not freeze,
 * and letting the request fail published "Could not load the marketplace" to every crawler. Held
 * open, the page shows its loading state beside its static introduction, which is also what a
 * visitor sees first.
 *
 * In the page and not through `page.route`: the document's own CSP can refuse the request before
 * it reaches the network layer, and a request that never ends would block `networkidle`.
 */
function holdMarketplaceReads() {
  const realFetch = window.fetch;
  window.fetch = function fetch(input, init) {
    const url = typeof input === 'string' ? input : String(input?.url ?? input);
    if (/\/api\/library(?:[/?]|$)/.test(url)) return new Promise(() => {});
    return realFetch.call(this, input, init);
  };
}

const MODULE_PRELOAD = /<link\b[^>]*\brel="modulepreload"[^>]*>/g;

/**
 * Drop the preload hints the running page added for its own chunks.
 *
 * Vite adds one for every chunk it is about to import, and the snapshot kept them all: up to 60
 * per page. In a finished document they are requests made before the stylesheet has arrived, and
 * the scripts then compete with it for the connection. Removing them brought the marketplace's
 * first paint on a throttled phone from 1.55s to 0.93s. Hints that `vite build` wrote into the
 * shell itself are kept.
 */
function dropCapturedPreloads(html, shellHtml) {
  const own = new Set((shellHtml.match(MODULE_PRELOAD) ?? []).map((tag) => tag.match(/href="([^"]+)"/)?.[1]));
  return html.replace(MODULE_PRELOAD, (tag) => (own.has(tag.match(/href="([^"]+)"/)?.[1]) ? tag : ''));
}

async function capture(page, origin, routePath, expectedCanonical, shellHtml) {
  await page.goto(`${origin}${routePath}`, { waitUntil: 'networkidle' });

  if (expectedCanonical !== null) {
    /*
     * THE ASSERTION THAT MAKES THIS WORTH DOING. RouteMetadata.jsx rewrites the canonical
     * in an effect, and index.html carries none, so immediately after load the document has
     * no canonical at all. Waiting on the route's own canonical is the signal that the app
     * has finished describing itself.
     */
    await page.waitForFunction(
      (expected) => {
        const link = document.head.querySelector('link[rel="canonical"]');
        return link !== null && link.getAttribute('href') === expected;
      },
      expectedCanonical,
      { timeout: 30_000 },
    );
  }

  // One <h1> means the route's own content has rendered, not just its head.
  await page.waitForSelector('h1', { timeout: 30_000 });

  const html = dropCapturedPreloads(
    `<!doctype html>\n${await page.evaluate(() => document.documentElement.outerHTML)}`,
    shellHtml,
  );

  // Stop here rather than write the file: a published error is indexed as the page's content.
  const errors = findErrorStates(html);
  if (errors.length > 0) {
    throw new Error(`${routePath} rendered an error state: ${errors.join('; ')}`);
  }
  return html;
}

async function main() {
  if (!fs.existsSync(path.join(DIST, 'index.html'))) {
    console.error('ERROR: dist/index.html not found. Run `npm run build` first.');
    process.exit(2);
  }

  /*
   * `dist/index.html` IS READ AND NEVER WRITTEN. It stays exactly as `vite build` produced
   * it, which is what keeps this artifact safe to deploy while v1 is still published: v1
   * sends every extensionless path here, so an untouched shell means untouched production
   * behaviour. See outputPathFor() for the rest of the argument.
   *
   * No separate `shell.html` is produced any more. An earlier revision wrote one because
   * the homepage was being prerendered INTO `index.html` and application routes needed a
   * clean copy to fall back to. Now that the homepage goes to `home/index.html`,
   * `index.html` is already that clean copy — a second identical file would be one more
   * object to keep in step for no benefit.
   */
  const shellHtml = fs.readFileSync(path.join(DIST, 'index.html'), 'utf-8');
  console.log(
    `index.html   left untouched (${(shellHtml.length / 1024).toFixed(1)} kB shell) `
    + '-- application routes keep using it',
  );

  const server = serveDist(shellHtml);
  const port = await listen(server);
  const origin = `http://127.0.0.1:${port}`;

  const browser = await chromium.launch();
  const context = await browser.newContext({
    // No storage state, so no session can leak into a public document. Explicit rather
    // than incidental: a prerender that picked up an authenticated session would bake
    // signed-in markup into a file served to everyone.
    storageState: undefined,
    viewport: { width: 1440, height: 900 },
    // Names no operating system, so /download offers all of them instead of the one this
    // script happens to run on.
    userAgent: 'VyomQuantPrerender/1.0',
  });

  // Analytics consent is never granted here, so GA does not load and the prerender does
  // not register as a visit. The consent banner is part of the captured markup, which is
  // correct: a first-time visitor sees it.
  const page = await context.newPage();
  await page.addInitScript(holdMarketplaceReads);

  const written = [];
  try {
    for (const entry of prerenderRoutes()) {
      const html = await capture(page, origin, entry.path, entry.url, shellHtml);
      const target = outputPathFor(entry.path);
      fs.mkdirSync(path.dirname(target), { recursive: true });
      fs.writeFileSync(target, html, 'utf-8');
      written.push(path.relative(DIST, target).replace(/\\/g, '/'));
      console.log(
        `${entry.path.padEnd(16)} -> dist/${path.relative(DIST, target).replace(/\\/g, '/')}`
        + `  (${(html.length / 1024).toFixed(1)} kB)`,
      );
    }

    /*
     * The 404 document, rendered from the app's own NotFound route rather than hand-written,
     * so it carries the real shell, the real styling and the real navigation. The
     * distribution's CustomErrorResponses serve this with a 404 status; the function never
     * rewrites to it, because a viewer-request function cannot set a status and doing so
     * would reproduce the soft 404.
     */
    const notFoundHtml = await capture(page, origin, NOT_FOUND_PROBE, null, shellHtml);
    fs.writeFileSync(path.join(DIST, '404.html'), notFoundHtml, 'utf-8');
    written.push('404.html');
    console.log(`${'(404)'.padEnd(16)} -> dist/404.html  (${(notFoundHtml.length / 1024).toFixed(1)} kB)`);

    // The picture other sites show beside a link to an article. It has to be a PNG, and this is the
    // one step of the build that has a browser.
    const camera = await browser.newPage({ viewport: CARD_SIZE });
    for (const article of publishedArticles().articles) {
      const card = shareImage(article);
      const target = path.join(DIST, card.path);
      fs.mkdirSync(path.dirname(target), { recursive: true });
      await camera.setContent(`<style>${cardFont()}body{margin:0}svg{display:block}</style>${card.svg}`);
      await camera.evaluate(() => document.fonts.ready);
      await camera.screenshot({ path: target });
      console.log(`share card       -> dist${card.path}`);
    }
  } finally {
    await browser.close();
    server.close();
  }

  console.log(`\nPrerendered ${written.length} document(s) into dist/ for ${CANONICAL_ORIGIN}`);
  console.log('These are inert until spa-rewrite v2 is published. See');
  console.log('docs/cloudfront-spa-rewrite-proposal.md for the rollout order.\n');
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
