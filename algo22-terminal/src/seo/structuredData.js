/**
 * JSON-LD describing one page: `WebPage`, its `BreadcrumbList` and, for an article, `BlogPosting`.
 *
 * The company, the site and the product are declared once, in `index.html`, and referred to here by
 * `@id`. Every value comes from the page's own visible metadata. No rating, review, FAQ or price is
 * ever added here: Google requires those to be visible on the page and true.
 */

import { CANONICAL_ORIGIN, canonicalUrlFor, pageMetaFor } from './canonical.js';

export const ORGANIZATION_ID = `${CANONICAL_ORIGIN}/#organization`;
export const WEBSITE_ID = `${CANONICAL_ORIGIN}/#website`;
export const SOFTWARE_ID = `${CANONICAL_ORIGIN}/#software`;
export const BLOG_URL = `${CANONICAL_ORIGIN}/blog`;

/** Pages whose subject is the product itself. */
const ABOUT_THE_PRODUCT = Object.freeze([
  '/', '/download', '/features/backtesting', '/features/strategy-builder',
  '/features/paper-trading', '/features/automated-trading', '/features/risk-management',
  '/integrations/exchanges',
  '/integrations/tradingview', '/security',
]);

/**
 * JSON for a `<script>` element. `<` is escaped because `</script>` inside a string would end the
 * element early, and an article title is free text.
 */
export function serialiseJsonLd(data) {
  return JSON.stringify(data).replace(/</g, '\\u003c');
}

/** @param {{name: string, url: string}[]} trail From below the homepage down to this page. */
function breadcrumbList(url, trail) {
  return {
    '@type': 'BreadcrumbList',
    '@id': `${url}#breadcrumb`,
    itemListElement: [{ name: 'Home', url: `${CANONICAL_ORIGIN}/` }, ...trail].map((crumb, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: crumb.name,
      item: crumb.url,
    })),
  };
}

/** The graph for one page. An empty `trail` is the homepage, which gets no breadcrumb. */
export function pageGraph({ url, title, description, trail = [], about, entities = [] }) {
  const page = {
    '@type': 'WebPage',
    '@id': `${url}#webpage`,
    url,
    name: title,
    description,
    inLanguage: 'en',
    isPartOf: { '@id': WEBSITE_ID },
  };
  if (about) page.about = { '@id': about };
  const graph = [page, ...entities];
  if (trail.length > 0) {
    page.breadcrumb = { '@id': `${url}#breadcrumb` };
    graph.push(breadcrumbList(url, trail));
  }
  return { '@context': 'https://schema.org', '@graph': graph };
}

function subjectOf(path) {
  if (path === '/about') return ORGANIZATION_ID;
  return ABOUT_THE_PRODUCT.includes(path) ? SOFTWARE_ID : undefined;
}

/** The graph for a page in `PUBLIC_PAGES`, or `null` for any other address. */
export function structuredDataFor(pathname) {
  const meta = pageMetaFor(pathname);
  if (meta === null) return null;
  const url = canonicalUrlFor(pathname);
  return pageGraph({
    url,
    title: meta.title,
    description: meta.description,
    trail: meta.breadcrumb ? [{ name: meta.breadcrumb, url }] : [],
    about: subjectOf(meta.path),
  });
}
