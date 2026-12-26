/**
 * Head metadata for the blog, built from frontmatter. Applied by `usePageMetadata`.
 *
 * An empty blog, a draft and a topic page are all `noindex` with no canonical. Topic pages stay that
 * way after publication: nothing links to them (`topicPath` filters `/blog` instead), they are not
 * prerendered, and the edge function answers `/blog/category/*` with a 404.
 */

import { authorByName } from '../lib/blog/authors.js';
import { categoryBySlug } from '../lib/blog/categories.js';
import { NEWS_CATEGORY } from '../lib/blog/schema.js';
import { CANONICAL_ORIGIN, DEFAULT_SHARE_IMAGE } from './canonical.js';
import { BLOG_URL, ORGANIZATION_ID, pageGraph } from './structuredData.js';

const BLOG_ID = `${BLOG_URL}#blog`;
const BLOG_NAME = 'VyomQuant Research';
const HOME_TITLE = 'VyomQuant Research — Systematic Trading Methodology';
const HOME_DESCRIPTION =
  'Research notes on building and running automated trading systems: methodology, measurement, and '
  + 'the ways a strategy that looks good on history fails live.';

const blogEntity = {
  '@type': 'Blog',
  '@id': BLOG_ID,
  name: BLOG_NAME,
  url: BLOG_URL,
  inLanguage: 'en',
  publisher: { '@id': ORGANIZATION_ID },
};

/** @param {number} published How many articles are published. */
export function blogHomeMetadata(published) {
  const live = published > 0;
  return {
    title: HOME_TITLE,
    description: HOME_DESCRIPTION,
    canonical: live ? BLOG_URL : null,
    noindex: !live,
    structuredData: live
      ? pageGraph({
        url: BLOG_URL,
        title: HOME_TITLE,
        description: HOME_DESCRIPTION,
        trail: [{ name: 'Research', url: BLOG_URL }],
        entities: [blogEntity],
      })
      : null,
  };
}

export function blogCategoryMetadata(category) {
  return {
    title: category === null ? 'Topic not found — VyomQuant Research' : `${category.name} — VyomQuant Research`,
    description: category === null ? HOME_DESCRIPTION : category.description,
    canonical: null,
    noindex: true,
  };
}

function authorEntity(name) {
  const author = authorByName(name);
  if (author === null || author.type !== 'Person') {
    // The research desk is the company, so it carries the company's identity and address.
    return { '@type': 'Organization', name, url: `${CANONICAL_ORIGIN}/`, parentOrganization: { '@id': ORGANIZATION_ID } };
  }
  return {
    '@type': 'Person',
    name,
    ...(author.url ? { url: author.url } : {}),
    ...(author.jobTitle ? { jobTitle: author.jobTitle } : {}),
    worksFor: { '@id': ORGANIZATION_ID },
  };
}

/** @param {object} article An article from `lib/blog/index.js`. */
export function blogArticleMetadata(article) {
  // A search result shows about 60 characters, so a long title keeps the room for itself.
  const branded = `${article.title} — VyomQuant Research`;
  const title = article.seoTitle ?? (branded.length > 65 ? article.title : branded);
  const description = article.seoDescription ?? article.description;
  const section = categoryBySlug(article.category)?.name ?? article.category;
  const image = article.image ?? article.images?.share;
  const base = {
    title,
    description,
    image,
    imageAlt: article.image ? article.imageAlt : image && `Cover of the article: ${article.title}`,
    canonical: null,
    noindex: true,
  };
  if (article.draft !== false) return base;

  const url = `${BLOG_URL}/${article.slug}`;
  const modified = article.updatedAt ?? article.publishedAt;
  const posting = {
    '@type': article.category === NEWS_CATEGORY ? 'NewsArticle' : 'BlogPosting',
    '@id': `${url}#article`,
    url,
    headline: article.title,
    description,
    image: `${CANONICAL_ORIGIN}${image ?? DEFAULT_SHARE_IMAGE}`,
    datePublished: article.publishedAt,
    dateModified: modified,
    author: authorEntity(article.author),
    publisher: { '@id': ORGANIZATION_ID },
    mainEntityOfPage: { '@id': `${url}#webpage` },
    isPartOf: { '@id': BLOG_ID },
    articleSection: section,
    keywords: article.tags,
    inLanguage: 'en',
    ...(article.sources ? { citation: article.sources.map((source) => source.url) } : {}),
  };
  return {
    ...base,
    canonical: url,
    noindex: false,
    article: { publishedTime: article.publishedAt, modifiedTime: modified, section },
    structuredData: pageGraph({
      url,
      title,
      description,
      trail: [{ name: 'Research', url: BLOG_URL }, { name: article.title, url }],
      entities: [blogEntity, posting],
    }),
  };
}
