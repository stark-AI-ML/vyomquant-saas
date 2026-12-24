/** Page-level JSON-LD and the metadata a blog page supplies for itself. */
import { beforeEach, describe, expect, it } from 'vitest';
import { act, cleanup, render } from '@testing-library/react';
import fs from 'node:fs';
import path from 'node:path';
import { MemoryRouter, Route, Routes, useNavigate } from 'react-router-dom';

import RouteMetadata, { resetMetadataDefaultsForTests, usePageMetadata } from '../../src/seo/RouteMetadata.jsx';
import { blogArticleMetadata, blogCategoryMetadata, blogHomeMetadata } from '../../src/seo/blogMetadata.js';
import { PUBLIC_PAGES, canonicalUrlFor } from '../../src/seo/canonical.js';
import { checkStructuredData } from '../../src/seo/prerenderedChecks.js';
import { serialiseJsonLd, structuredDataFor } from '../../src/seo/structuredData.js';
import { AUTHORS, AUTHOR_NAMES } from '../../src/lib/blog/authors.js';
import { validateArticle } from '../../src/lib/blog/schema.js';
import { blogRoutes, documentPathFor } from '../../scripts/lib/prerenderRoutes.mjs';

const INDEX = fs.readFileSync(path.resolve(__dirname, '../../index.html'), 'utf8');
const SITE_BLOCKS = INDEX.match(/<script type="application\/ld\+json">[\s\S]*?<\/script>/g).join('');
const wrap = (data) => `${SITE_BLOCKS}<script type="application/ld+json">${serialiseJsonLd(data)}</script>`;

/** An article that exists only here. Nothing in `src/content` is published. */
const article = {
  slug: 'an-example',
  title: 'An example </script><b>title',
  description: 'A description used only by this test.',
  category: 'backtesting',
  tags: ['testing'],
  author: 'VyomQuant Research',
  publishedAt: '2026-01-02',
  updatedAt: '2026-01-05',
  image: '/assets/blog/example.png',
  imageAlt: 'An example image',
  draft: false,
};

const meta = (key) => document.head.querySelector(`meta[property="${key}"], meta[name="${key}"]`)?.content ?? null;
const routeBlock = () => document.head.querySelector('script[data-route-json-ld]');
const canonical = () => document.head.querySelector('link[rel="canonical"]')?.href ?? null;

beforeEach(() => {
  cleanup();
  resetMetadataDefaultsForTests();
  document.head.innerHTML = new DOMParser().parseFromString(INDEX, 'text/html').head.innerHTML
    .replace(/<script(?![^>]*ld\+json)[\s\S]*?<\/script>|<link[^>]*>/g, '');
});

describe('structuredDataFor', () => {
  it('describes every public page correctly, against the entities index.html declares', () => {
    for (const page of PUBLIC_PAGES) {
      expect(checkStructuredData(wrap(structuredDataFor(page.path)), canonicalUrlFor(page.path)), page.path).toEqual([]);
    }
  });

  it('says nothing about a private or unknown address', () => {
    expect(structuredDataFor('/app/dashboard')).toBeNull();
    expect(structuredDataFor('/nothing-here')).toBeNull();
  });
});

describe('checkStructuredData', () => {
  it('catches another page\'s data, a dangling reference, a missing trail and a rating', () => {
    const url = canonicalUrlFor('/download');
    expect(checkStructuredData(wrap(structuredDataFor('/marketplace')), url)).toHaveLength(2);
    expect(checkStructuredData(wrap(structuredDataFor('/')), url)).toHaveLength(2);
    const bad = structuredDataFor('/download');
    bad['@graph'][0].author = { '@id': 'https://example.com/#nobody' };
    bad['@graph'][0].aggregateRating = { ratingValue: 5 };
    expect(checkStructuredData(wrap(bad), url)).toHaveLength(2);
    expect(checkStructuredData(SITE_BLOCKS + '<script type="application/ld+json">{</script>', url).length).toBeGreaterThan(0);
  });
});

describe('blog metadata', () => {
  it('produces a valid BlogPosting whose text cannot end the script element', () => {
    const data = blogArticleMetadata(article);
    const html = wrap(data.structuredData);
    expect(checkStructuredData(html, 'https://www.vyomquant.in/blog/an-example')).toEqual([]);
    const posting = data.structuredData['@graph'].find((entity) => entity['@type'] === 'BlogPosting');
    expect(posting).toMatchObject({
      headline: article.title,
      datePublished: '2026-01-02',
      dateModified: '2026-01-05',
      author: { '@type': 'Organization', name: 'VyomQuant Research' },
    });
  });

  it('marks news up as news and cites its sources', () => {
    const urls = ['https://www.coindesk.com/a', 'https://www.theblock.co/b'];
    const data = blogArticleMetadata({ ...article, category: 'market-news', sources: urls.map((url) => ({ url })) });
    expect(checkStructuredData(wrap(data.structuredData), 'https://www.vyomquant.in/blog/an-example')).toEqual([]);
    expect(data.structuredData['@graph'].find((entity) => entity['@type'] === 'NewsArticle').citation).toEqual(urls);
  });

  it('gives a draft, an empty blog and a topic page no canonical and noindex', () => {
    for (const data of [
      blogArticleMetadata({ ...article, draft: true }),
      blogArticleMetadata({ ...article, draft: undefined }),
      blogHomeMetadata(0),
      blogCategoryMetadata({ name: 'Backtesting', description: 'x' }),
      blogCategoryMetadata(null),
    ]) {
      expect(data).toMatchObject({ canonical: null, noindex: true });
      expect(data.structuredData ?? null).toBeNull();
    }
    expect(checkStructuredData(wrap(blogHomeMetadata(2).structuredData), 'https://www.vyomquant.in/blog')).toEqual([]);
  });

  it('refuses an author who is not registered, and registers no invented person', () => {
    const problems = validateArticle({ ...article, author: 'Jane Invented' }, { knownAuthors: AUTHOR_NAMES });
    expect(problems.join()).toMatch(/Jane Invented.*not in the registry/);
    for (const author of AUTHORS) {
      if (author.type === 'Person') expect(author.url, author.name).toMatch(/^https:\/\//);
    }
  });
});

describe('RouteMetadata with a page that describes itself', () => {
  let go;
  function Page() {
    usePageMetadata(blogArticleMetadata(article));
    return null;
  }
  function Nav() {
    go = useNavigate();
    return null;
  }
  const mount = (before) => render(
    <MemoryRouter initialEntries={['/blog/an-example']}>
      <Nav />
      {before && <RouteMetadata />}
      <Routes>
        <Route path="/blog/:slug" element={<Page />} />
        <Route path="*" element={null} />
      </Routes>
      {!before && <RouteMetadata />}
    </MemoryRouter>,
  );

  it.each([true, false])('applies the article whichever effect runs first (%s)', (before) => {
    mount(before);
    expect(document.title).toContain('An example');
    expect(canonical()).toBe('https://www.vyomquant.in/blog/an-example');
    expect(meta('og:type')).toBe('article');
    expect(meta('article:published_time')).toBe('2026-01-02');
    expect(meta('og:image')).toBe('https://www.vyomquant.in/assets/blog/example.png');
    expect(meta('og:image:width')).toBeNull();
    expect(routeBlock().textContent).toContain('BlogPosting');
    expect(routeBlock().textContent).not.toContain('</script>');
  });

  it('leaves nothing of the article behind on the next page', () => {
    mount(true);
    act(() => go('/download'));
    expect(document.title).toContain('Download');
    expect(meta('og:type')).toBe('website');
    expect(meta('article:published_time')).toBeNull();
    expect(meta('og:image:width')).toBe('1200');
    expect(document.head.querySelectorAll('script[data-route-json-ld]')).toHaveLength(1);
    expect(routeBlock().textContent).not.toContain('BlogPosting');
    act(() => go('/app/dashboard'));
    expect(routeBlock()).toBeNull();
    expect(meta('robots')).toBe('noindex, nofollow');
  });
});

describe('blog documents', () => {
  it('are none for an empty archive, and one per article plus the index once published', () => {
    expect(blogRoutes([])).toEqual([]);
    expect(blogRoutes([article]).map(({ path: route }) => documentPathFor(route)))
      .toEqual(['blog/index.html', 'blog/an-example/index.html']);
    expect(documentPathFor('/')).toBe('home/index.html');
  });
});
