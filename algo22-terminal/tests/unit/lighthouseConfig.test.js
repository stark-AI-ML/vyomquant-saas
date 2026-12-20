/**
 * tests/unit/lighthouseConfig.test.js — the measured set cannot silently drift from the
 * published set.
 *
 * THE FAILURE THIS EXISTS FOR
 * ===========================
 * `15 Lighthouse` audits a hard-coded list of four prerendered documents. `prerender.mjs`
 * derives what it writes from `SITEMAP_PAGES`. Those two facts are independent, so the day
 * a new public page is added to the route table -- which is the day it starts being
 * advertised to crawlers and visitors -- it is prerendered, shipped, and measured by
 * nothing. The gate stays green because the four documents it does measure are fine.
 *
 * `/features/backtesting` is the live example. It carries `sitemap: null` today, so
 * nothing prerenders it and there is nothing to audit; the moment that becomes a sitemap
 * entry, this test fails until the document is either measured or explicitly represented.
 */

import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { describe, expect, it } from 'vitest';

import { SITEMAP_PAGES } from '../../src/seo/canonical.js';

// The config is CommonJS on purpose (see its own header), so it is `require`d rather than
// imported: a bare `import` of a `.cjs` file from an ESM test is not portable.
const require = createRequire(import.meta.url);
const config = require('../../lighthouserc.cjs');

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');

/**
 * Documents that are deliberately NOT audited, and what stands in for each.
 *
 * The four legal documents are one component rendering different prose from
 * `src/legal/documents.js`, so auditing all four re-measures one code path four times.
 * `/legal/terms` is measured and represents the other three.
 *
 * A page may only be in here with a reason, and the reason has to be "something else
 * measures the same code". "It is probably fine" is what this file exists to refuse.
 */
const REPRESENTED_BY = Object.freeze({
  '/legal/privacy': '/legal/terms',
  '/legal/risk': '/legal/terms',
  '/legal/refund': '/legal/terms',
});

/** The `dist/` path `prerender.mjs` writes a given public route to. */
function documentFor(routePath) {
  if (routePath === '/') return 'home/index.html';
  return `${routePath.replace(/^\//, '')}/index.html`;
}

/** The document each configured URL points at, without the ephemeral port. */
function auditedDocuments() {
  return config.ci.collect.url.map((url) => new URL(url).pathname.replace(/^\//, ''));
}

describe('lighthouserc.cjs', () => {
  it('audits the built documents, not the empty SPA shell', () => {
    // `dist/index.html` is the shell `App.jsx` boots into. No public URL serves it --
    // CloudFront maps `/` onto `/home/index.html` -- so auditing it would measure a blank
    // page and report a flattering number for a document nobody receives.
    expect(auditedDocuments()).not.toContain('index.html');
    expect(config.ci.collect.staticDistDir).toBe('./dist');
  });

  it('measures every prerendered page, or names what represents it', () => {
    const audited = auditedDocuments();
    const unmeasured = [];

    for (const page of SITEMAP_PAGES) {
      const doc = documentFor(page.path);
      if (audited.includes(doc)) continue;
      if (REPRESENTED_BY[page.path]) continue;
      unmeasured.push(page.path);
    }

    expect(unmeasured).toEqual([]);
  });

  it('only represents a page by one that is actually measured', () => {
    // A stand-in that is itself unmeasured represents nothing. This catches the edit that
    // drops `/legal/terms` from the URL list while leaving the three entries pointing at
    // it, which would otherwise read as full coverage.
    const audited = auditedDocuments();
    for (const [represented, representative] of Object.entries(REPRESENTED_BY)) {
      expect(
        audited,
        `${represented} is represented by ${representative}, which is not audited`,
      ).toContain(documentFor(representative));
    }
  });

  it('leaves the port to the collector', () => {
    // Lighthouse CI starts its static server on an ephemeral port and rewrites the port of
    // every configured URL to match. A hard-coded port here would be a guess that breaks
    // the moment that port is in use on a runner.
    for (const url of config.ci.collect.url) {
      expect(url).toMatch(/^http:\/\/localhost\/[^:]+$/);
    }
  });

  it('runs enough times for a median to mean something', () => {
    // `lhci assert` takes the median, which needs an odd count of at least three to
    // discard a single noisy-neighbour outlier rather than average it in.
    expect(config.ci.collect.numberOfRuns).toBeGreaterThanOrEqual(3);
    expect(config.ci.collect.numberOfRuns % 2).toBe(1);
  });

  it('keeps the reports out of public storage', () => {
    // The default `temporary-public-storage` target publishes every report to a public
    // Google-hosted URL. These are public pages, so nothing in them is secret -- but a
    // build of an unmerged branch should not be published by default, and the workflow
    // attaches the same reports as a repository-scoped artifact instead.
    expect(config.ci.upload.target).toBe('filesystem');
  });

  it('gives every audited document exactly one budget group', () => {
    /*
     * THE SILENT FAILURE THIS CATCHES: a URL added to `collect.url` that no
     * `matchingUrlPattern` matches is collected, reported, and asserted against NOTHING.
     * `lhci assert` exits 0, the job is green, and the new page has no budget at all.
     *
     * Two groups matching the same document is the opposite mistake and is also caught:
     * the stricter one silently wins, so the looser one reads as the budget while not
     * being it.
     */
    for (const url of config.ci.collect.url) {
      const matches = config.ci.assert.assertMatrix.filter((group) =>
        new RegExp(group.matchingUrlPattern).test(url),
      );
      expect(matches, `${url} matched ${matches.length} budget groups`).toHaveLength(1);
    }
  });

  it('keeps every assertion inside the matrix', () => {
    // `lhci assert` REFUSES A CONFIG that has both -- "Cannot use assertMatrix with other
    // options" -- and refuses it at run time, so the mistake surfaces as a red job with a
    // cryptic message rather than as anything a reader would spot in review. This file had
    // exactly that shape first.
    expect(config.ci.assert.assertions).toBeUndefined();
    expect(config.ci.assert.preset).toBeUndefined();
    expect(config.ci.assert.assertMatrix.length).toBeGreaterThan(0);
  });

  it('applies the document-independent rules to every group', () => {
    // The shared rules are spread into each group from one constant. If a future edit
    // replaces a spread with a hand-written list, this fails rather than letting one group
    // quietly stop checking SEO or accessibility.
    for (const group of config.ci.assert.assertMatrix) {
      expect(group.assertions['categories:seo']).toEqual(['error', { minScore: 1 }]);
      expect(group.assertions['categories:accessibility']).toEqual(['error', { minScore: 1 }]);
      expect(group.assertions['cumulative-layout-shift']).toBeDefined();
    }
  });

  it('budgets the bytes it claims to budget', () => {
    // The byte budgets are the error-level gate (see PERFORMANCE-BUDGETS.md), so their
    // absence is the regression that matters most, and a missing key in a config object is
    // invisible.
    for (const group of config.ci.assert.assertMatrix) {
      for (const key of [
        'resource-summary:total:size',
        'resource-summary:script:size',
        'resource-summary:font:size',
      ]) {
        const assertion = group.assertions[key];
        expect(assertion, `${group.matchingUrlPattern} is missing ${key}`).toBeDefined();
        expect(assertion[0]).toBe('error');
        expect(assertion[1].maxNumericValue).toBeGreaterThan(0);
      }
    }
  });

  it('is the file the workflow actually names', () => {
    // The workflow passes `--config=./lighthouserc.cjs` rather than relying on Lighthouse
    // CI's auto-discovery order, so a second config file appearing in this directory
    // cannot quietly take over. This asserts the two still agree.
    const workflow = require('node:fs').readFileSync(
      path.join(ROOT, '..', '.github', 'workflows', '15-lighthouse.yml'),
      'utf-8',
    );
    expect(workflow).toContain('--config=./lighthouserc.cjs');
    expect(workflow).toContain('npm run prerender');
  });
});
