import { readFileSync } from 'node:fs';
import { join } from 'node:path';

import { cleanup, render, screen } from '@testing-library/react';
import { Suspense } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { preloadPrerenderedRoute } from '../../src/App';
import { lazyRoute } from '../../src/lazyRoute';
import { SITEMAP_PAGES } from '../../src/seo/canonical';

afterEach(cleanup);

const load = () => Promise.resolve({ default: () => <p>page</p> });

/** Counts how often the loading screen was drawn at all, however briefly. */
function harness(Route) {
  const fallback = vi.fn(() => <p>loading</p>);
  const Fallback = () => fallback();
  render(<Suspense fallback={<Fallback />}><Route /></Suspense>);
  return fallback;
}

describe('lazyRoute', () => {
  it('draws the page on the first render once it is preloaded', async () => {
    const Route = lazyRoute(load);
    await Route.preload();
    const fallback = harness(Route);
    expect(screen.getByText('page')).toBeTruthy();
    expect(fallback).not.toHaveBeenCalled();
  });

  it('behaves like React.lazy when it was not', async () => {
    const fallback = harness(lazyRoute(load));
    expect(await screen.findByText('page')).toBeTruthy();
    expect(fallback).toHaveBeenCalled();
  });
});

describe('preloadPrerenderedRoute', () => {
  it('knows every page that is written as HTML', () => {
    // A page missing from the table would load the 404 page's code instead of its own, and its
    // visitors would get the flash this exists to remove.
    const app = readFileSync(join(__dirname, '../../src/App.jsx'), 'utf8');
    const start = app.indexOf('const PRERENDERED_ROUTES');
    const table = app.slice(start, app.indexOf('};', start));
    for (const { path } of SITEMAP_PAGES) expect(table, path).toContain(`'${path}':`);
  });

  it('resolves for an unknown address, so rendering is never held up', async () => {
    await expect(preloadPrerenderedRoute('/no-such-page')).resolves.toBeUndefined();
  });
});
