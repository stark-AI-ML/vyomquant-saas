/**
 * Checks on the static HTML of the public pages, as text.
 *
 * Shared by `scripts/prerender.mjs`, which refuses to write a page that shows an error,
 * `scripts/validate-seo.mjs` and `tests/unit/prerenderedHtml.test.js`. No DOM and no dependency:
 * the documents are this project's own output.
 */

import { CATEGORY_COPY, CODE_COPY, CONTEXT_COPY } from '../design/errorCopy.js';
import { CANONICAL_ORIGIN, CANONICAL_REDIRECTS, PUBLIC_PAGES } from './canonical.js';

/** Addresses a public page may link to that are not in `PUBLIC_PAGES`. */
const OTHER_LINKABLE = Object.freeze(['/app', '/blog', '/rss.xml']);

/** Served from the bucket by the desktop release workflow, so never present in `dist/`. */
const DOWNLOADS_PREFIX = '/downloads/';

/** Every headline the app can put on a failed panel. */
const ERROR_HEADLINES = Object.freeze([
  ...new Set(
    [CATEGORY_COPY, CODE_COPY, CONTEXT_COPY]
      .flatMap((table) => Object.values(table))
      .map((copy) => copy?.headline)
      .filter((headline) => typeof headline === 'string' && headline !== ''),
  ),
]);

const decode = (text) =>
  text
    .replace(/&nbsp;/g, ' ')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&amp;/g, '&');

/** The contents of each text node, trimmed. Scripts and styles are not text. */
function textNodes(html) {
  return html
    .replace(/<(script|style)\b[\s\S]*?<\/\1>/gi, '')
    .split(/<[^>]*>/)
    .map((text) => decode(text).trim())
    .filter(Boolean);
}

/** Everything a reader sees, plus the title. Unchanged by a rebuild that only renames assets. */
export function visibleText(html) {
  return textNodes(html).join('\n');
}

/** The value of one property anywhere in a JSON-LD tree. */
function* references(node) {
  if (Array.isArray(node)) {
    for (const item of node) yield* references(item);
  } else if (node !== null && typeof node === 'object') {
    const keys = Object.keys(node);
    if (keys.length === 1 && keys[0] === '@id') yield node['@id'];
    else for (const value of Object.values(node)) yield* references(value);
  }
}

/**
 * Problems with the JSON-LD of one page: a block that does not parse, no `WebPage` for this address,
 * a trail that does not end here, a pointer to an entity the page does not declare, or a rating.
 *
 * @param {string} html
 * @param {string} url The page's canonical URL.
 * @returns {string[]}
 */
export function checkStructuredData(html, url) {
  const problems = [];
  const entities = [];
  for (const [, raw] of html.matchAll(
    /<script[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g,
  )) {
    try {
      const parsed = JSON.parse(raw);
      entities.push(...(parsed['@graph'] ?? [parsed]));
    } catch (error) {
      problems.push(`a JSON-LD block does not parse: ${error.message}`);
    }
  }

  const ofType = (type) => entities.filter((entity) => entity['@type'] === type);
  const pages = ofType('WebPage');
  if (pages.length !== 1 || pages[0].url !== url) {
    problems.push(`expected one WebPage for ${url}, found [${pages.map((page) => page.url).join(', ')}]`);
  }
  const trails = ofType('BreadcrumbList');
  const expectedTrails = url === `${CANONICAL_ORIGIN}/` ? 0 : 1;
  if (trails.length !== expectedTrails) {
    problems.push(`expected ${expectedTrails} BreadcrumbList, found ${trails.length}`);
  } else if (expectedTrails === 1 && trails[0].itemListElement.at(-1)?.item !== url) {
    problems.push('the breadcrumb trail does not end at this page');
  }

  const declared = new Set(entities.map((entity) => entity['@id']).filter(Boolean));
  for (const id of new Set(references(entities))) {
    if (!declared.has(id)) problems.push(`refers to ${id}, which the page does not declare`);
  }
  if (/"(?:aggregateRating|review)"\s*:/.test(JSON.stringify(entities))) {
    problems.push('declares a rating or review, and VyomQuant publishes none');
  }
  return problems;
}

/**
 * Error states visible in a document: a `ds/Panel` in `error` or `unauthorised`, or an element
 * whose whole text is an authored error headline. Whole text, so prose that happens to contain
 * the same words is not a match.
 */
export function findErrorStates(html) {
  const found = [...html.matchAll(/data-panel-state="(error|unauthorised)"/g)].map(
    (match) => `panel state "${match[1]}"`,
  );
  const texts = new Set(textNodes(html));
  for (const headline of ERROR_HEADLINES) {
    if (texts.has(headline)) found.push(`"${headline}"`);
  }
  return [...new Set(found)];
}

/** Same-site links as `{ path, hash }`, from relative and absolute hrefs alike. `from` is the page's path. */
export function internalLinks(html, from = '/') {
  const links = [];
  for (const [, raw] of html.matchAll(/<a\b[^>]*?\shref="([^"]*)"/gi)) {
    const url = new URL(decode(raw), `${CANONICAL_ORIGIN}${from}`);
    if (url.origin === CANONICAL_ORIGIN) links.push({ path: url.pathname, hash: url.hash.slice(1) });
  }
  return links;
}

/**
 * Links that lead nowhere, and sitemap pages nothing links to.
 *
 * @param {Map<string, string>} documents Route path to prerendered HTML.
 * @returns {{ broken: string[], orphans: string[] }}
 */
export function checkLinks(documents) {
  const known = new Set([
    ...PUBLIC_PAGES.map((page) => page.path),
    ...Object.keys(CANONICAL_REDIRECTS),
    ...OTHER_LINKABLE,
    ...documents.keys(),
  ]);
  const broken = [];
  const linked = new Set();

  for (const [from, html] of documents) {
    for (const { path, hash } of internalLinks(html, from)) {
      if (path.startsWith(DOWNLOADS_PREFIX)) continue;
      if (!known.has(path)) {
        broken.push(`${from} links to ${path}, which is not a public page`);
        continue;
      }
      if (path !== from) linked.add(path);
      const target = documents.get(path);
      if (hash !== '' && target !== undefined && !target.includes(`id="${hash}"`)) {
        broken.push(`${from} links to ${path}#${hash}, and ${path} has no such id`);
      }
    }
  }

  return {
    broken: [...new Set(broken)],
    orphans: [...documents.keys()].filter((path) => !linked.has(path)),
  };
}
