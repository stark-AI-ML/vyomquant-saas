/**
 * `virtual:blog-status` tells the landing page whether any article is published.
 *
 * Decided at build time, because importing `src/lib/blog/index.js` from the navigation bar would
 * put every article into the landing bundle. Registered in both Vite configs, like
 * `mdx.config.mjs` and for the same reason.
 */

import { publishedArticles } from './scripts/lib/publishedArticles.mjs';

const ID = 'virtual:blog-status';
const RESOLVED = `\0${ID}`;

export function blogStatusPlugin() {
  return {
    name: 'blog-status',
    resolveId: (id) => (id === ID ? RESOLVED : undefined),
    load: (id) => (id === RESOLVED
      ? `export const HAS_PUBLISHED_ARTICLES = ${publishedArticles().articles.length > 0};`
      : undefined),
  };
}

export default blogStatusPlugin;
