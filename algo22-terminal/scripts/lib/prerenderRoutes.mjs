/**
 * Every page that is written as finished HTML, and where. Shared by `prerender.mjs`,
 * `validate-seo.mjs`, `submit-indexnow.mjs` and, for the blog, the deploy workflow.
 */

import { CANONICAL_ORIGIN, SITEMAP_PAGES } from '../../src/seo/canonical.js';
import { publishedArticles } from './publishedArticles.mjs';

/**
 * The blog's pages: none until an article is published, then the index and one per article. The same
 * rule as the sitemap, and the same documents `spa-rewrite-v2.js` asks for.
 */
export function blogRoutes(articles = publishedArticles().articles) {
  if (articles.length === 0) return [];
  return ['/blog', ...articles.map((article) => `/blog/${article.slug}`)].map((path) => ({
    path,
    url: `${CANONICAL_ORIGIN}${path}`,
  }));
}

export function prerenderRoutes() {
  return [...SITEMAP_PAGES.map(({ path, url }) => ({ path, url })), ...blogRoutes()];
}

/** The document for a route, relative to `dist/`. The homepage never overwrites the shell. */
export function documentPathFor(route) {
  return route === '/' ? 'home/index.html' : `${route.slice(1)}/index.html`;
}
