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
  const news = {
    ...make('pause', 'An exchange pauses withdrawals', 'market-news'),
    slides: [
      { title: 'What happened', text: 'Withdrawals stopped.' },
      { title: 'How long', value: '6 hours', text: 'Reported by both.' },
      { title: 'Check', columns: [{ title: 'Now', items: ['Balances'] }, { title: 'Later', items: ['Limits'] }] },
    ],
    sources: [
      { publisher: 'CoinDesk', title: 'Exchange pauses', url: 'https://www.coindesk.com/a', publishedAt: '2026-12-23' },
      { publisher: 'The Block', title: 'Exchange halts', url: 'https://www.theblock.co/b' },
    ],
  };
  const articles = [
    {
      ...make('fees', 'How fees add up', 'backtesting'),
      images: {
        cover: { path: '/assets/blog/fees-cover.abc.svg', width: 1200, height: 420 },
        figures: { costs: { path: '/assets/blog/fees-figure-costs.abc.svg', width: 520, height: 300, alt: 'Two bars, one twice the other', caption: 'Twice the trades, twice the cost.' } },
      },
      Component: ({ components: { p: P, img: Img } }) => (
        <><h2 id="one">Section one</h2><P>Text around it.</P><P><Img src="#figure-costs" alt="short" /></P></>
      ),
    }, make('sizing', 'Sizing a position', 'risk-management'),
  ];
  return {
    ...real,
    allArticles: () => articles,
    publishedArticles: () => articles,
    articleBySlug: (slug) => [...articles, news].find((a) => a.slug === slug) ?? null,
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

describe('an article with figures', () => {
  it('shows each picture with its size, description and caption, outside the paragraph', () => {
    show('/blog/fees');
    const picture = screen.getByRole('img', { name: 'Two bars, one twice the other' });
    expect(picture.getAttribute('src')).toBe('/assets/blog/fees-figure-costs.abc.svg');
    expect(picture.getAttribute('height')).toBe('300');
    expect(picture.closest('figure').textContent).toBe('Twice the trades, twice the cost.');
    expect(picture.closest('p')).toBeNull();
    screen.getByText('Text around it.');
  });
});

describe('a news article with slides', () => {
  const page = () => show('/blog/pause');

  it('shows every slide as text, in order, before the body', () => {
    page();
    const slides = screen.getByRole('region', { name: 'The main points' });
    expect(within(slides).getAllByRole('heading', { level: 3 }).map((h) => h.textContent))
      .toEqual(['What happened', 'How long', 'Check']);
    for (const text of ['1 of 3', '6 hours', 'Balances', 'Limits']) within(slides).getByText(text);
    const body = document.getElementById('article-content');
    expect(slides.compareDocumentPosition(body) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });

  it('can be stepped through, and a button at the end keeps its focus', async () => {
    const size = { clientWidth: 300, scrollWidth: 900 };
    const spies = Object.entries(size)
      .map(([key, value]) => vi.spyOn(HTMLElement.prototype, key, 'get').mockReturnValue(value));
    page();
    const track = screen.getByRole('list', { name: 'The main points' });
    track.scrollBy = vi.fn(({ left }) => { track.scrollLeft += left || 300; track.dispatchEvent(new Event('scroll')); });
    const next = screen.getByRole('button', { name: 'Next slide' });
    expect(screen.getByRole('button', { name: 'Previous slide' }).getAttribute('aria-disabled')).toBe('true');
    await userEvent.click(next);
    await userEvent.click(next);
    await waitFor(() => expect(next.getAttribute('aria-disabled')).toBe('true'));
    await userEvent.click(next);
    expect(track.scrollBy).toHaveBeenCalledTimes(2);
    expect(document.activeElement).toBe(next);
    spies.forEach((spy) => spy.mockRestore());
  });

  it('links to its sources without endorsing them, and other articles have neither', () => {
    page();
    const links = within(screen.getByRole('region', { name: 'Sources' })).getAllByRole('link');
    expect(links.map((a) => a.getAttribute('href'))).toEqual(['https://www.coindesk.com/a', 'https://www.theblock.co/b']);
    expect(links.every((a) => a.rel === 'nofollow noopener noreferrer')).toBe(true);
    cleanup();
    show('/blog/fees');
    expect(screen.queryByRole('region', { name: /Sources|main points/ })).toBeNull();
  });
});
