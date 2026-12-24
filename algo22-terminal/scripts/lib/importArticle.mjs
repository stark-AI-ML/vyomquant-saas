/**
 * Turn one entry of the Growth OS blog feed into an article file, or say why not.
 *
 * The feed is outside this repository, so nothing in it is trusted. An entry supplies text and a
 * few plain fields. The author, the date and the published state are set here, and the body has to
 * be ordinary Markdown: prose, lists, tables and code samples. It cannot carry HTML, images,
 * front matter, or a link to another site, because a generated citation cannot be checked by a
 * script. Outside links appear in one place only: the sources of a news article, which Growth OS
 * takes from its news database and never from the model. See docs/seo/BLOG-PUBLISHING.md.
 */

import remarkGfm from 'remark-gfm';
import remarkParse from 'remark-parse';
import { unified } from 'unified';

import { AUTHOR_NAMES } from '../../src/lib/blog/authors.js';
import { CATEGORY_SLUGS } from '../../src/lib/blog/categories.js';
import { NEWS_CATEGORY, validateArticle } from '../../src/lib/blog/schema.js';
import { CANONICAL_ORIGIN, PUBLIC_PAGES } from '../../src/seo/canonical.js';

export const FEED_VERSION = 1;
export const MIN_WORDS = 400;
export const MAX_WORDS = 3000;
const MAX_BODY = 30_000;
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

/** The body with every `$` escaped, since `$5 to $10` would otherwise be typeset as a formula. */
function escapeDollars(body, tree) {
  const at = [];
  for (const node of walk(tree)) {
    if (node.type !== 'text') continue;
    const { start, end } = node.position;
    for (let i = start.offset; i < end.offset; i += 1) {
      if (body[i] === '\\') i += 1;
      else if (body[i] === '$') at.push(i);
    }
  }
  return at.reverse().reduce((text, i) => `${text.slice(0, i)}\\${text.slice(i)}`, body);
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
 * @param {{today: string, slugs: string[], titles: string[], publicSlugs: string[]}} context what
 *   exists already; `publicSlugs` are the published ones, which an article may link to
 * @returns {{problems: string[], filename?: string, source?: string}}
 */
export function prepareArticle(entry, { today, slugs, titles, publicSlugs }) {
  if (entry === null || typeof entry !== 'object' || Array.isArray(entry)) {
    return { problems: ['entry is not an object'] };
  }
  const { slug, title, description, excerpt, category, tags, body, slides, sources } = entry;
  const missing = Object.entries({ slug, title, description, excerpt, category, body })
    .filter(([, value]) => !isText(value)).map(([key]) => `${key} is missing`);
  if (!Array.isArray(tags) || tags.length === 0 || tags.length > 8 || !tags.every(isText)) {
    missing.push('tags must be one to eight words');
  }
  if (missing.length > 0) return { problems: missing };

  const problems = [];
  if (slug.length > MAX_SLUG) problems.push(`slug is longer than ${MAX_SLUG} characters`);
  // These have their own addresses under /blog.
  if (['category', 'index', 'rss', 'feed'].includes(slug)) problems.push(`slug '${slug}' is reserved`);
  if (slugs.includes(slug)) problems.push(`'${slug}' already exists`);
  if (titles.some((known) => known.toLowerCase() === title.trim().toLowerCase())) {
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

  const frontmatter = {
    slug, title, description, excerpt, category, tags, author: AUTHOR, publishedAt: today, draft: false,
    ...(slides === undefined ? {} : { slides }),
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
    `publishedAt: "${today}"`,
    'draft: false',
    // JSON on one line, which YAML reads as the same value.
    ...(slides === undefined ? [] : [`slides: ${JSON.stringify(slides)}`]),
    ...(category === NEWS_CATEGORY ? [`sources: ${JSON.stringify(sources)}`] : []),
    '---',
    '',
    escapeDollars(text, checked.tree),
    '',
  ].join('\n');
  return { problems: [], filename, source };
}

/**
 * The next article to publish: the oldest entry that is not here yet and passes every check.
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
    if (context.slugs.includes(entry?.slug)) continue;
    const { problems, filename, source } = prepareArticle(entry, context);
    if (problems.length === 0) return { article: { slug: entry.slug, title: entry.title.trim(), filename, source }, refused };
    refused.push({ slug: isText(entry?.slug) ? entry.slug.slice(0, MAX_SLUG) : '(no slug)', problems });
  }
  return { article: null, refused };
}
