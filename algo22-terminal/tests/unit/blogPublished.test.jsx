/** The blog, and the links to it, once an article is published. */

import { cleanup, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import Footer from '../../src/components/landing/Footer.jsx';
import Navbar from '../../src/components/landing/Navbar.jsx';
import BlogArticle from '../../src/pages/blog/BlogArticle.jsx';
import BlogHome from '../../src/pages/blog/BlogHome.jsx';

const status = vi.hoisted(() => ({ published: true }));
vi.mock('virtual:blog-status', () => ({
  get HAS_PUBLISHED_ARTICLES() { return status.published; },
}));

vi.mock('../../src/lib/blog/index.js', async (importOriginal) => {
  const real = await importOriginal();
  const { categoryBySlug } = await import('../../src/lib/blog/categories.js');
  const make = (slug, title, category) => ({
    slug, title, category, draft: false, description: title, excerpt: title, tags: ['x'],
    author: 'VyomQuant Research', publishedAt: '2026-12-24', readingTime: 3, haystack: title,
    Component: () => <h2 id="one">Section one</h2>,
  });
  const articles = [
    make('fees', 'How fees add up', 'backtesting'), make('sizing', 'Sizing a position', 'risk-management'),
  ];
  return {
    ...real,
    allArticles: () => articles,
    publishedArticles: () => articles,
    articleBySlug: (slug) => articles.find((a) => a.slug === slug) ?? null,
    activeCategories: () => articles.map((a) => ({ ...categoryBySlug(a.category), count: 1 })),
    relatedArticles: () => [],
    searchIndex: () => articles,
  };
});

const show = (path, element = null) => render(
  <MemoryRouter initialEntries={[path]}>
    {element ?? (
      <Routes>
        <Route path="/blog" element={<BlogHome />} />
        <Route path="/blog/:slug" element={<BlogArticle />} />
      </Routes>
    )}
  </MemoryRouter>,
);
const found = () => within(screen.getByRole('region', { name: 'Find research' }))
  .getAllByRole('heading', { level: 3 }).map((h) => h.textContent);

beforeEach(() => {
  cleanup();
  status.published = true;
});

describe('topic links', () => {
  it('lead to the blog page, never to an address the edge answers with a 404', () => {
    for (const path of ['/blog', '/blog/fees']) {
      const { container, unmount } = show(path);
      const hrefs = [...container.querySelectorAll('a')].map((a) => a.getAttribute('href'));
      expect(hrefs.filter((href) => href.startsWith('/blog/category'))).toEqual([]);
      expect(hrefs).toContain('/blog?topic=backtesting#find');
      unmount();
    }
  });

  it('show only that topic, and an unknown one shows everything', () => {
    show('/blog?topic=backtesting#find');
    expect(found()).toEqual(['How fees add up']);
    expect(screen.getByRole('button', { name: 'Backtesting' }).getAttribute('aria-pressed')).toBe('true');
    cleanup();
    show('/blog?topic=nope');
    expect(found()).toHaveLength(2);
  });

  it('can be cleared', async () => {
    show('/blog?topic=backtesting');
    await userEvent.click(screen.getByRole('button', { name: /clear filters/i }));
    await waitFor(() => expect(found()).toHaveLength(2));
  });
});

describe('the Blog link on the public pages', () => {
  it('is in the top bar, the phone menu and the footer', async () => {
    show('/', <><Navbar /><Footer /></>);
    expect(screen.getAllByRole('link', { name: 'Blog' }).map((a) => a.getAttribute('href')))
      .toEqual(['/blog', '/blog']);
    await userEvent.click(screen.getByRole('button', { name: /open navigation menu/i }));
    expect(screen.getAllByRole('link', { name: 'Blog' })).toHaveLength(3);
  });

  it('is absent while nothing is published', () => {
    status.published = false;
    show('/', <><Navbar /></>);
    expect(screen.queryByRole('link', { name: 'Blog' })).toBeNull();
  });
});
