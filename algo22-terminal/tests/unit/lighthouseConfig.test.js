/**
 * tests/unit/lighthouseConfig.test.js — `15 Lighthouse` measures the published pages, at their
 * published addresses, against a budget each.
 *
 * TWO FAILURES THIS EXISTS FOR
 * ============================
 * The list in `lighthouserc.cjs` and `SITEMAP_PAGES` are independent, so a new public page could be
 * prerendered, shipped, and measured by nothing while the job stays green.
 *
 * And until Release D the list held file paths such as `/legal/terms/index.html`. The app has no
 * route there, so it showed its 404 page, and that is what was measured.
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

/** The address each configured URL opens. */
const auditedPages = () => config.ci.collect.url.map((url) => new URL(url).pathname);

describe('lighthouserc.cjs', () => {
  it('measures every published page, and nothing else', () => {
    expect(auditedPages().sort()).toEqual(SITEMAP_PAGES.map((page) => page.path).sort());
  });

  it('opens them on the server it starts', () => {
    const { startServerCommand, startServerReadyPattern, staticDistDir, url } = config.ci.collect;
    // With `staticDistDir` set, Lighthouse CI ignores the command and serves file paths.
    expect(staticDistDir).toBeUndefined();
    const [, port] = startServerCommand.match(/^node scripts\/serve-dist\.mjs --port (\d+)$/);
    for (const address of url) expect(new URL(address).port).toBe(port);
    expect(startServerReadyPattern).toBe('Serving on');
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
    // The build calls its API at the audit server; anywhere else is refused by the page's CSP.
    expect(workflow).toContain(`VITE_API_URL: ${new URL(config.ci.collect.url[0]).origin}\n`);
  });
});
