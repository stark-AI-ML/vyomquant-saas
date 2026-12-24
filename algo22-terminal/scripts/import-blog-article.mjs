#!/usr/bin/env node
/**
 * Fetch the approved articles from Growth OS and write the next one to `src/content/blog/`.
 *
 *   node scripts/import-blog-article.mjs --feed https://…/public/blog-feed.json
 *   node scripts/import-blog-article.mjs --feed ./feed.json --dry-run
 *
 * Prints what it did. With GITHUB_OUTPUT set it also reports `slug`, empty when there is nothing
 * new. Refused entries are printed as warnings and do not hold up the ones behind them.
 */

import fs from 'node:fs';
import path from 'node:path';

import { ARTICLE_FILE, articleStem } from '../src/lib/blog/schema.js';
import { nextArticle } from './lib/importArticle.mjs';
import { CONTENT_DIR, parseFrontmatter, publishedArticles } from './lib/publishedArticles.mjs';

const MAX_FEED_BYTES = 2_000_000;

async function readFeed(source) {
  if (!/^https?:/i.test(source)) return JSON.parse(fs.readFileSync(source, 'utf-8'));
  if (!source.startsWith('https://')) throw new Error('the feed address must use https');
  const response = await fetch(source, {
    redirect: 'error', signal: AbortSignal.timeout(30_000), headers: { accept: 'application/json' },
  });
  if (!response.ok) throw new Error(`the feed answered HTTP ${response.status}`);
  const chunks = [];
  let size = 0;
  for await (const chunk of response.body) {
    size += chunk.length;
    if (size > MAX_FEED_BYTES) throw new Error(`the feed is over ${MAX_FEED_BYTES} bytes`);
    chunks.push(chunk);
  }
  return JSON.parse(Buffer.concat(chunks).toString('utf-8'));
}

/** GitHub reads `%`, CR and LF in a workflow command, so text from the feed is encoded. */
const encode = (text) => text.replace(/%/g, '%25').replace(/\r/g, '%0D').replace(/\n/g, '%0A');

const args = process.argv.slice(2);
const feedSource = args[args.indexOf('--feed') + 1];
if (!args.includes('--feed') || !feedSource) {
  console.error('usage: import-blog-article.mjs --feed <https address or file> [--dry-run]');
  process.exit(2);
}

const files = fs.readdirSync(CONTENT_DIR).filter((name) => ARTICLE_FILE.test(name));
const { article, refused } = nextArticle(await readFeed(feedSource), {
  today: new Date().toISOString().slice(0, 10),
  slugs: files.map(articleStem),
  titles: files
    .map((name) => parseFrontmatter(fs.readFileSync(path.join(CONTENT_DIR, name), 'utf-8'), name)?.title)
    .filter(Boolean),
  publicSlugs: publishedArticles().articles.map((known) => known.slug),
});

for (const { slug, problems } of refused) {
  const text = `${slug}: ${problems.join('; ')}`;
  console.log(process.env.GITHUB_ACTIONS ? `::warning title=Article refused::${encode(text)}` : `REFUSED ${text}`);
}

if (article === null) console.log('Nothing new to publish.');
else if (args.includes('--dry-run')) console.log(article.source);
else {
  // `wx` fails if the file exists, so an article can never be overwritten.
  fs.writeFileSync(path.join(CONTENT_DIR, article.filename), article.source, { flag: 'wx' });
  console.log(`Wrote src/content/blog/${article.filename}`);
}

if (process.env.GITHUB_OUTPUT) {
  // The slug matched ^[a-z0-9]+(-[a-z0-9]+)*$ above, so it cannot add a line of its own.
  fs.appendFileSync(process.env.GITHUB_OUTPUT, `slug=${article?.slug ?? ''}\n`);
}
