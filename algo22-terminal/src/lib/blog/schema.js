/**
 * src/lib/blog/schema.js — what an article's frontmatter must contain, and why.
 *
 * THIS FILE IS A GATE, NOT A TYPE HINT. `validateArticle` is run over every article file by
 * `tests/unit/blogContent.test.js`, so a malformed article fails the suite rather than
 * rendering a page with an empty `<title>` or a canonical pointing at nothing.
 *
 * THE RULE THAT MATTERS MOST IS `draft`. An article is published only when `draft` is
 * explicitly `false`. A missing `draft` key is treated as a DRAFT, not as published --
 * fail-closed, because the failure mode in the other direction is publishing something
 * nobody reviewed under a brand that sells trading software. Everything downstream
 * (sitemap, RSS, search index, related articles, prerender) reads `publishedArticles()`,
 * never the raw list.
 */

/**
 * An article is `.mdx` (written here, may use components) or `.md` (published from Growth OS by
 * `scripts/import-blog-article.mjs`). MDX reads `.md` as plain Markdown: no JSX, no expressions,
 * no imports, so text written by a model can never run as code.
 */
export const ARTICLE_FILE = /\.mdx?$/;

/** The slug a file name stands for. */
export function articleStem(filename) {
  return filename.replace(/^.*[/\\]/, '').replace(ARTICLE_FILE, '');
}

/** Words per minute used for the reading-time estimate. */
export const WORDS_PER_MINUTE = 225;

/**
 * Fields every article must declare, with the check each one has to pass.
 *
 * `slug` is deliberately NOT derived from the filename. A filename is a convenience for the
 * person editing; the slug is a permanent public URL, and deriving one from the other means
 * renaming a file silently breaks every inbound link and the canonical with it. Declaring it
 * makes the URL an explicit editorial decision. `validateArticle` still asserts the two
 * agree, so the convenience holds without the coupling.
 */
const REQUIRED = {
  slug: (v) => typeof v === 'string' && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(v),
  title: (v) => typeof v === 'string' && v.trim().length >= 10 && v.length <= 120,
  description: (v) => typeof v === 'string' && v.trim().length >= 50 && v.length <= 200,
  excerpt: (v) => typeof v === 'string' && v.trim().length >= 40,
  category: (v) => typeof v === 'string' && v.length > 0,
  tags: (v) => Array.isArray(v) && v.length > 0 && v.every((t) => typeof t === 'string' && t.length > 0),
  author: (v) => typeof v === 'string' && v.trim().length > 0,
  publishedAt: (v) => typeof v === 'string' && isIsoDate(v),
  draft: (v) => typeof v === 'boolean',
};

/** Optional fields, validated only when present. */
const OPTIONAL = {
  updatedAt: (v) => typeof v === 'string' && isIsoDate(v),
  image: (v) => typeof v === 'string' && v.startsWith('/'),
  imageAlt: (v) => typeof v === 'string' && v.trim().length >= 10,
  seoTitle: (v) => typeof v === 'string' && v.length <= 120,
  seoDescription: (v) => typeof v === 'string' && v.length <= 200,
  related: (v) => Array.isArray(v) && v.every((s) => typeof s === 'string'),
};

/** Articles in this category report somebody else's news, so they must say whose. */
export const NEWS_CATEGORY = 'market-news';

const MIN_SLIDES = 3;
const MAX_SLIDES = 8;
const MAX_SOURCES = 8;

// eslint-disable-next-line no-control-regex -- matching control characters is the point
const UNSAFE = /[<>\\\u0000-\u001f\u007f-\u009f\u200b-\u200f\u2028-\u202e\u2060-\u2069\ufeff]/;

const isLine = (value, low, high) => typeof value === 'string' && value.trim() === value
  && value.length >= low && value.length <= high && !UNSAFE.test(value);
const isRecord = (value) => value !== null && typeof value === 'object' && !Array.isArray(value);
const isItems = (value, low, high) => Array.isArray(value) && value.length >= low
  && value.length <= high && value.every((item) => isLine(item, 1, 90));

/**
 * Slides are the article's main points as short text cards, shown above the body.
 *
 * Text and nothing else: a picture of words cannot be read by a search engine, a screen reader or a
 * translator, and does not reflow on a phone. A slide has a title and at least one of `text`,
 * `value` (one large figure), `items` (a list) or `columns` (two lists side by side).
 */
export function slideProblems(slides) {
  if (!Array.isArray(slides) || slides.length < MIN_SLIDES || slides.length > MAX_SLIDES) {
    return [`slides must be a list of ${MIN_SLIDES} to ${MAX_SLIDES}`];
  }
  const checks = {
    title: (v) => isLine(v, 3, 80),
    text: (v) => isLine(v, 1, 240),
    value: (v) => isLine(v, 1, 24),
    items: (v) => isItems(v, 2, 5),
    columns: (v) => Array.isArray(v) && v.length === 2 && v.every((column) => isRecord(column)
      && Object.keys(column).sort().join() === 'items,title'
      && isLine(column.title, 1, 40) && isItems(column.items, 1, 4)),
  };
  const repeated = new Set(slides.map((slide) => slide?.title)).size < slides.length;
  return [...(repeated ? ['two slides have the same title'] : []), ...slides.flatMap((slide, i) => {
    const where = `slide ${i + 1}`;
    if (!isRecord(slide)) return [`${where} is not an object`];
    const problems = Object.entries(slide)
      .filter(([key, value]) => !Object.hasOwn(checks, key) || !checks[key](value))
      .map(([key]) => `${where} has an invalid '${key}'`);
    if (!('title' in slide)) problems.push(`${where} has no title`);
    if (Object.keys(slide).every((key) => key === 'title')) problems.push(`${where} says nothing`);
    return problems;
  })];
}

/** The site a source belongs to, or null if the address is not a plain https web address. */
function sourceHost(url) {
  if (typeof url !== 'string' || url.length > 500 || !/^https:\/\/[\x21-\x7e]+$/.test(url) || UNSAFE.test(url)) return null;
  let parsed;
  try {
    parsed = new URL(url);
  } catch {
    return null;
  }
  if (parsed.username || parsed.password || parsed.port) return null;
  const host = parsed.hostname.replace(/^www\./, '');
  return /^[a-z0-9-]+(\.[a-z0-9-]+)*\.[a-z]{2,}$/.test(host) ? host : null;
}

/** The reports a news article is based on: at least two, from different sites. */
export function sourceProblems(sources) {
  if (!Array.isArray(sources) || sources.length < 2 || sources.length > MAX_SOURCES) {
    return [`sources must be a list of 2 to ${MAX_SOURCES}`];
  }
  const checks = {
    publisher: (v) => isLine(v, 2, 60),
    title: (v) => isLine(v, 5, 300),
    url: (v) => sourceHost(v) !== null,
    publishedAt: (v) => typeof v === 'string' && isIsoDate(v),
  };
  const problems = sources.flatMap((source, i) => {
    const where = `source ${i + 1}`;
    if (!isRecord(source)) return [`${where} is not an object`];
    return [
      ...Object.entries(source)
        .filter(([key, value]) => !Object.hasOwn(checks, key) || !checks[key](value))
        .map(([key]) => `${where} has an invalid '${key}'`),
      ...['publisher', 'title', 'url'].filter((key) => !(key in source))
        .map((key) => `${where} has no ${key}`),
    ];
  });
  const hosts = new Set(sources.map((source) => sourceHost(source?.url)).filter(Boolean));
  if (hosts.size < 2) problems.push('sources must come from at least two different sites');
  return problems;
}

/**
 * A strict `YYYY-MM-DD` check.
 *
 * `new Date('2026-02-31')` does not throw in JavaScript -- it rolls over to 3 March -- so
 * parsing alone would accept a date that does not exist and then silently misorder the
 * archive. Round-tripping through `toISOString` is what catches it.
 */
export function isIsoDate(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const parsed = new Date(`${value}T00:00:00Z`);
  if (Number.isNaN(parsed.getTime())) return false;
  return parsed.toISOString().slice(0, 10) === value;
}

/**
 * Estimate reading time from raw MDX source.
 *
 * Fenced code is EXCLUDED rather than counted. A 60-line Python listing is not read at
 * 225 words per minute, and counting it inflates the estimate on exactly the articles whose
 * readers skim code fastest. Frontmatter, import statements and JSX tags are stripped for
 * the same reason: they are not prose.
 *
 * @param {string} source raw article file contents
 * @returns {number} whole minutes, minimum 1
 */
export function readingTimeFor(source) {
  const prose = String(source)
    .replace(/^---\n[\s\S]*?\n---\n/, '')
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/`[^`]*`/g, ' ')
    .replace(/^import .*$/gm, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\$\$[\s\S]*?\$\$/g, ' ')
    .replace(/\$[^$\n]*\$/g, ' ');
  const words = prose.split(/\s+/).filter((w) => /[\p{L}\p{N}]/u.test(w));
  return Math.max(1, Math.round(words.length / WORDS_PER_MINUTE));
}

/**
 * Validate one article's frontmatter.
 *
 * Returns ALL problems rather than throwing on the first. An editor fixing an article wants
 * the whole list, not one error per build.
 *
 * @param {object} frontmatter
 * @param {{filename?: string, knownCategories?: string[], knownAuthors?: string[]}} [context]
 * @returns {string[]} empty when valid
 */
export function validateArticle(frontmatter, context = {}) {
  const problems = [];
  const where = context.filename ? `${context.filename}: ` : '';

  if (frontmatter === null || typeof frontmatter !== 'object') {
    return [`${where}frontmatter is missing or not an object`];
  }

  for (const [field, check] of Object.entries(REQUIRED)) {
    if (!(field in frontmatter)) {
      problems.push(`${where}missing required field '${field}'`);
      continue;
    }
    if (!check(frontmatter[field])) {
      problems.push(`${where}field '${field}' is invalid: ${JSON.stringify(frontmatter[field])}`);
    }
  }

  for (const [field, check] of Object.entries(OPTIONAL)) {
    if (field in frontmatter && !check(frontmatter[field])) {
      problems.push(`${where}optional field '${field}' is invalid: ${JSON.stringify(frontmatter[field])}`);
    }
  }

  if ('slides' in frontmatter) {
    problems.push(...slideProblems(frontmatter.slides).map((text) => `${where}${text}`));
  }
  // News without its sources is an unsupported claim, and sources anywhere else are outside links
  // that no rule here covers.
  if (frontmatter.category === NEWS_CATEGORY) {
    problems.push(...sourceProblems(frontmatter.sources).map((text) => `${where}${text}`));
  } else if ('sources' in frontmatter) {
    problems.push(`${where}'sources' is only for the ${NEWS_CATEGORY} category`);
  }

  // An image without alt text is an accessibility failure that reaches production as a
  // silently undescribed hero on every share card, so the pair is required together.
  if (frontmatter.image && !frontmatter.imageAlt) {
    problems.push(`${where}'image' is set but 'imageAlt' is missing`);
  }

  if (frontmatter.updatedAt && frontmatter.publishedAt
      && isIsoDate(frontmatter.updatedAt) && isIsoDate(frontmatter.publishedAt)
      && frontmatter.updatedAt < frontmatter.publishedAt) {
    problems.push(`${where}'updatedAt' (${frontmatter.updatedAt}) precedes 'publishedAt' (${frontmatter.publishedAt})`);
  }

  if (context.knownCategories && frontmatter.category
      && !context.knownCategories.includes(frontmatter.category)) {
    problems.push(
      `${where}category '${frontmatter.category}' is not in the registry `
      + `(${context.knownCategories.join(', ')})`,
    );
  }

  if (context.knownAuthors && typeof frontmatter.author === 'string'
      && !context.knownAuthors.includes(frontmatter.author)) {
    problems.push(
      `${where}author '${frontmatter.author}' is not in the registry (src/lib/blog/authors.js)`,
    );
  }

  if (context.filename && typeof frontmatter.slug === 'string') {
    const stem = articleStem(context.filename);
    if (stem !== frontmatter.slug) {
      problems.push(`${where}slug '${frontmatter.slug}' does not match filename stem '${stem}'`);
    }
  }

  return problems;
}

export default {
  validateArticle, slideProblems, sourceProblems, readingTimeFor, isIsoDate, WORDS_PER_MINUTE, NEWS_CATEGORY,
};
