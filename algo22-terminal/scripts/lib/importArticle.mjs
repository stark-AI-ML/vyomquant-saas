/**
 * Turn one entry of the Growth OS blog feed into an article file, or say why not.
 *
 * The feed is outside this repository, so nothing in it is trusted. An entry supplies text and a
 * few plain fields. The author, the date and the published state are set here, and the body has to
 * be ordinary Markdown: prose, lists, tables and code samples. It cannot carry HTML, image files,
 * front matter, or a link to another site, because a generated citation cannot be checked by a
 * script. Outside links appear in one place only: the sources, which Growth OS takes from its news
 * database or from pages it opened, and never from the model. Pictures arrive as data and are drawn
 * here (`src/lib/blog/figures.js`). See docs/seo/BLOG-PUBLISHING.md.
 */

import remarkGfm from 'remark-gfm';
import remarkParse from 'remark-parse';
import { unified } from 'unified';

import { AUTHOR_NAMES } from '../../src/lib/blog/authors.js';
import { CATEGORY_SLUGS } from '../../src/lib/blog/categories.js';
import { validateArticle } from '../../src/lib/blog/schema.js';
import { CANONICAL_ORIGIN, PUBLIC_PAGES } from '../../src/seo/canonical.js';

export const FEED_VERSION = 1;
export const MIN_WORDS = 400;
export const MAX_WORDS = 4000;
const MAX_BODY = 40_000;
const MAX_SLUG = 80;
const AUTHOR = AUTHOR_NAMES[0];

const ALLOWED_NODES = new Set([
  'root', 'paragraph', 'heading', 'text', 'emphasis', 'strong', 'delete', 'inlineCode', 'code',
  'list', 'listItem', 'blockquote', 'link', 'table', 'tableRow', 'tableCell', 'thematicBreak',
  'break',
]);

/** Control characters, and the invisible ones that can make text read differently from its source. */
// eslint-disable-next-line no-control-regex -- matching control characters is the point
const HIDDEN = /[\u0000-\u0008\u000b-\u001f\u007f-\u009f\u200b-\u200f\u2028-\u202e\u2060-\u2069\ufeff]/;

/** A line that stands for a picture: `[[figure:its-id]]`, with nothing beside it. */
const FIGURE = /\[\[figure:([a-z0-9-]*)\]\]/;

const isText = (value) => typeof value === 'string' && value.trim() !== '';

function* walk(node) {
  yield node;
  for (const child of node.children ?? []) yield* walk(child);
}

function linkProblem(url, articleSlugs) {
  const local = url.startsWith(`${CANONICAL_ORIGIN}/`) ? url.slice(CANONICAL_ORIGIN.length) : url;
  const path = local.split('#')[0];
  if (path === '' && local.startsWith('#')) return null;
  if (PUBLIC_PAGES.some((page) => page.path === path)) return null;
  if (articleSlugs.some((slug) => path === `/blog/${slug}`)) return null;
  return `link to '${url}' is not a public page of this site`;
}

/**
 * The body as it is stored. Every `$` is escaped, since `$5 to $10` would otherwise be typeset as a
 * formula, and each figure's line becomes an image. One pass from the end, because every edit moves
 * the offsets after it.
 */
function finish(body, tree, at, figures) {
  const edits = [];
  for (const node of walk(tree)) {
    if (node.type !== 'text') continue;
    const { start, end } = node.position;
    for (let i = start.offset; i < end.offset; i += 1) {
      if (body[i] === '\\') i += 1;
      else if (body[i] === '$') edits.push({ from: i, to: i, put: '\\' });
    }
  }
  for (const { id, alt } of figures) {
    const { start, end } = at.get(id);
    edits.push({ from: start.offset, to: end.offset, put: `![${alt.replace(/[[\]*_`$&!~|]/g, '\\$&')}](#figure-${id})` });
  }
  return edits.sort((a, b) => b.from - a.from)
    .reduce((text, { from, to, put }) => text.slice(0, from) + put + text.slice(to), body);
}

/** The offsets of each figure's line, by id, and what is wrong with them. */
function placesOf(tree, body, ids) {
  const problems = [];
  const at = new Map();
  for (const node of tree.children) {
    const id = node.type === 'paragraph'
      && new RegExp(`^${FIGURE.source}$`).exec(body.slice(node.position.start.offset, node.position.end.offset).trim())?.[1];
    if (!id) continue;
    if (at.has(id)) problems.push(`figure '${id}' is placed twice`);
    at.set(id, node.position);
  }
  const marks = body.match(new RegExp(FIGURE.source, 'g')) ?? [];
  if (marks.length > at.size && problems.length === 0) problems.push('a figure needs a line of its own');
  for (const id of ids) if (!at.has(id)) problems.push(`figure '${id}' is not placed in the body`);
  for (const id of at.keys()) if (!ids.includes(id)) problems.push(`the body names a figure '${id}' that does not exist`);
  return { problems, at };
}

function checkBody(body, articleSlugs) {
  const problems = [];
  const tree = unified().use(remarkParse).use(remarkGfm).parse(body);
  const words = [];
  let sections = 0;
  for (const node of walk(tree)) {
    if (!ALLOWED_NODES.has(node.type)) {
      problems.push(`body contains ${node.type} on line ${node.position?.start.line}, which is not allowed`);
    }
    if (node.type === 'heading') {
      if (node.depth === 2) sections += 1;
      if (node.depth === 1 || node.depth > 4) {
        problems.push(`heading level ${node.depth} on line ${node.position.start.line}: use ## to ####`);
      }
    }
    if (node.type === 'link') {
      const problem = linkProblem(node.url, articleSlugs);
      if (problem !== null) problems.push(problem);
    }
    if (node.type === 'text') words.push(...node.value.split(/\s+/).filter(Boolean));
  }
  if (sections < 2) problems.push('body needs at least two ## sections');
  if (words.length < MIN_WORDS || words.length > MAX_WORDS) {
    problems.push(`body has ${words.length} words; ${MIN_WORDS} to ${MAX_WORDS} are accepted`);
  }
  return { problems, tree };
}

/** One line, double quoted. Quotes inside become single, so both frontmatter readers agree. */
const scalar = (value) => `"${value.trim().replace(/\s+/g, ' ').replace(/["\u201c\u201d]/g, "'")}"`;

/**
 * @param {object} entry one feed article
 * @param {{today: string, slugs: string[], titles: string[], publicSlugs: string[],
 *   imported?: Record<string, {revision: number, publishedAt: string, title: string}>}} context what
 *   exists already; `publicSlugs` are the published ones, which an article may link to; `imported`
 *   are the ones that came from the feed, which a higher `revision` may replace
 * @returns {{problems: string[], filename?: string, source?: string}}
 */
export function prepareArticle(entry, { today, slugs, titles, publicSlugs, imported = {} }) {
  if (entry === null || typeof entry !== 'object' || Array.isArray(entry)) {
    return { problems: ['entry is not an object'] };
  }
  const { slug, title, description, excerpt, category, tags, body, slides, sources, figures, revision = 1 } = entry;
  const missing = Object.entries({ slug, title, description, excerpt, category, body })
    .filter(([, value]) => !isText(value)).map(([key]) => `${key} is missing`);
  if (!Array.isArray(tags) || tags.length === 0 || tags.length > 8 || !tags.every(isText)) {
    missing.push('tags must be one to eight words');
  }
  if (!Number.isInteger(revision) || revision < 1 || revision > 9999) missing.push('revision must be a whole number from 1');
  if (missing.length > 0) return { problems: missing };

  const current = Object.hasOwn(imported, slug) ? imported[slug] : null;
  const replaces = current !== null && revision > current.revision;

  const problems = [];
  if (slug.length > MAX_SLUG) problems.push(`slug is longer than ${MAX_SLUG} characters`);
  // These have their own addresses under /blog.
  if (['category', 'index', 'rss', 'feed'].includes(slug)) problems.push(`slug '${slug}' is reserved`);
  if (slugs.includes(slug) && !replaces) problems.push(`'${slug}' already exists`);
  if (titles.filter((known) => !replaces || known !== current.title).some((known) => known.toLowerCase() === title.trim().toLowerCase())) {
    problems.push(`an article titled '${title.trim()}' already exists`);
  }
  if (body.length > MAX_BODY) return { problems: [...problems, `body is over ${MAX_BODY} characters`] };

  const fields = { title, description, excerpt, ...Object.fromEntries(tags.map((t, i) => [`tag ${i + 1}`, t])) };
  for (const [key, value] of Object.entries(fields)) {
    if (/[\\<>]/.test(value) || HIDDEN.test(value)) problems.push(`${key} contains a character that is not allowed`);
  }
  if (tags.some((tag) => tag.length > 40)) problems.push('a tag is longer than 40 characters');
  if (excerpt.length > 400) problems.push('excerpt is over 400 characters');

  const text = body.replace(/\r\n?/g, '\n').trim();
  if (HIDDEN.test(text)) problems.push('body contains hidden or control characters');
  const checked = checkBody(text, publicSlugs);
  problems.push(...checked.problems);
  const placed = placesOf(checked.tree, text, Array.isArray(figures) ? figures.map((f) => f?.id) : []);
  problems.push(...placed.problems);

  const frontmatter = {
    slug, title, description, excerpt, category, tags, author: AUTHOR,
    publishedAt: replaces ? current.publishedAt : today,
    ...(replaces ? { updatedAt: today } : {}),
    draft: false,
    revision: String(revision),
    ...(slides === undefined ? {} : { slides }),
    ...(figures === undefined ? {} : { figures }),
    ...(sources === undefined ? {} : { sources }),
  };
  const filename = `${slug}.md`;
  problems.push(...validateArticle(frontmatter, {
    filename, knownCategories: CATEGORY_SLUGS, knownAuthors: AUTHOR_NAMES,
  }));
  if (problems.length > 0) return { problems };

  const source = [
    '---',
    `slug: ${slug}`,
    `title: ${scalar(title)}`,
    `description: ${scalar(description)}`,
    `excerpt: ${scalar(excerpt)}`,
    `category: ${category}`,
    'tags:',
    ...tags.map((tag) => `  - ${scalar(tag)}`),
    `author: ${scalar(AUTHOR)}`,
    `publishedAt: "${frontmatter.publishedAt}"`,
    ...(replaces ? [`updatedAt: "${today}"`] : []),
    'draft: false',
    `revision: "${revision}"`,
    // JSON on one line, which YAML reads as the same value.
    ...(slides === undefined ? [] : [`slides: ${JSON.stringify(slides)}`]),
    ...(figures === undefined ? [] : [`figures: ${JSON.stringify(figures)}`]),
    ...(sources === undefined ? [] : [`sources: ${JSON.stringify(sources)}`]),
    '---',
    '',
    finish(text, checked.tree, placed.at, figures ?? []),
    '',
  ].join('\n');
  return { problems: [], filename, source, updated: replaces };
}

/**
 * The next article to publish: the oldest entry that is new, or newer than the version here, and
 * passes every check.
 *
 * One at a time, so each article gets its own commit and its own test run, and a mistake in the
 * feed cannot publish a batch.
 */
export function nextArticle(feed, context) {
  if (feed === null || typeof feed !== 'object' || feed.version !== FEED_VERSION
    || !Array.isArray(feed.articles)) {
    throw new Error(`the feed is not a version ${FEED_VERSION} blog feed`);
  }
  const refused = [];
  for (const entry of feed.articles) {
    const known = context.imported?.[entry?.slug];
    if (context.slugs.includes(entry?.slug) && !(known && entry.revision > known.revision)) continue;
    const { problems, filename, source, updated } = prepareArticle(entry, context);
    if (problems.length === 0) return { article: { slug: entry.slug, title: entry.title.trim(), filename, source, updated }, refused };
    refused.push({ slug: isText(entry?.slug) ? entry.slug.slice(0, MAX_SLUG) : '(no slug)', problems });
  }
  return { article: null, refused };
}
