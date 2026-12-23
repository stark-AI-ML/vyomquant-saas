#!/usr/bin/env node
/**
 * scripts/generate-llms.mjs — write `public/llms.txt` from the route table and published articles.
 *
 *     node scripts/generate-llms.mjs            # write
 *     node scripts/generate-llms.mjs --check    # fail if the committed file is stale
 *
 * A plain list of the public pages in the format https://llmstxt.org describes. No search engine or
 * assistant has said it uses the file, so expect nothing from it. It is generated because a second,
 * hand-kept description of the product would drift from the first.
 *
 * Only what the sitemap already advertises. No instructions to a model: text aimed at one that a
 * visitor cannot see is the hidden-text pattern this programme rules out.
 */

import fs from 'node:fs';
import path from 'node:path';
import process from 'node:process';
import { fileURLToPath } from 'node:url';

import { CANONICAL_ORIGIN, SITEMAP_PAGES, pageMetaFor } from '../src/seo/canonical.js';
import { publishedArticles } from './lib/publishedArticles.mjs';

const TARGET = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', 'public', 'llms.txt');

const entry = (name, url, description) => `- [${name}](${url}): ${description}`;

const section = (heading, lines) => (lines.length === 0 ? [] : [`## ${heading}`, '', ...lines, '']);

function render() {
  const pages = SITEMAP_PAGES.filter(({ path: route }) => route !== '/').map(({ path: route, url }) => {
    const { breadcrumb, description } = pageMetaFor(route);
    return { legal: route.startsWith('/legal/'), line: entry(breadcrumb, url, description) };
  });
  const { articles } = publishedArticles();

  return [
    '# VyomQuant',
    '',
    `> ${pageMetaFor('/').description}`,
    '',
    'Made by Aerora Dynamics Private Limited, India. Trading can lose you all the money you put in,',
    'and backtest results do not predict future returns.',
    '',
    ...section('Product', pages.filter((page) => !page.legal).map((page) => page.line)),
    ...section('Research', articles.map((article) => (
      entry(article.title, `${CANONICAL_ORIGIN}/blog/${article.slug}`, article.description)
    ))),
    ...section('Legal', pages.filter((page) => page.legal).map((page) => page.line)),
  ].join('\n');
}

const generated = render();
if (process.argv.includes('--check')) {
  const existing = fs.existsSync(TARGET) ? fs.readFileSync(TARGET, 'utf-8').replace(/\r\n/g, '\n') : null;
  if (existing !== generated) {
    console.error('llms.txt is STALE. Run: node scripts/generate-llms.mjs');
    process.exit(1);
  }
  console.log('llms.txt is up to date');
} else {
  fs.writeFileSync(TARGET, generated, 'utf-8');
  console.log(`wrote public/llms.txt (${generated.length} bytes)`);
}
