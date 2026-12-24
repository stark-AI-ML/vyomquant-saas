/**
 * What the build works out about the articles: `virtual:blog-build`, and their image files.
 *
 * Images exist in the repository only as data. The build writes one SVG file for each cover and
 * figure and gives the page their addresses, so the drawing code never reaches a browser. The PNG for link previews needs a browser
 * to make, so `scripts/prerender.mjs` writes that one. Registered in both Vite configs, like
 * `mdx.config.mjs` and for the same reason.
 */

import fs from 'node:fs';
import path from 'node:path';

import { ARTICLE_FILE, articleStem, readingTimeFor, validateArticle } from './src/lib/blog/schema.js';
import { articleImages, imagesFor } from './scripts/lib/articleImages.mjs';
import { CONTENT_DIR, parseFrontmatter, publishedArticles } from './scripts/lib/publishedArticles.mjs';

const ID = 'virtual:blog-build';
const RESOLVED = `\0${ID}`;

const files = () => fs.readdirSync(CONTENT_DIR).filter((name) => ARTICLE_FILE.test(name))
  .map((name) => [name, fs.readFileSync(path.join(CONTENT_DIR, name), 'utf-8')]);

/** Every valid article, drafts included: an author previews one in `npm run dev`. */
const previewable = () => files().map(([name, source]) => parseFrontmatter(source, name))
  .filter((article) => validateArticle(article).length === 0);

const exportsOf = (values) => Object.entries(values)
  .map(([name, value]) => `export const ${name} = ${JSON.stringify(value)};`).join('\n');

export function blogBuildPlugin() {
  let articles = () => publishedArticles().articles;
  return {
    name: 'blog-build',
    configureServer(server) {
      articles = previewable;
      server.middlewares.use((request, response, next) => {
        const image = request.url?.startsWith('/assets/blog/')
          && articles().flatMap(articleImages).find((one) => one.path === request.url);
        if (!image) return next();
        response.setHeader('Content-Type', 'image/svg+xml');
        return response.end(image.svg);
      });
    },
    resolveId: (id) => (id === ID ? RESOLVED : undefined),
    load: (id) => (id === RESOLVED ? exportsOf({
      BLOG_IMAGES: Object.fromEntries(articles().map((article) => [article.slug, imagesFor(article)])),
      READING_TIMES: Object.fromEntries(files().map(([name, source]) => [articleStem(name), readingTimeFor(source)])),
    }) : undefined),
    generateBundle() {
      for (const image of publishedArticles().articles.flatMap(articleImages)) {
        this.emitFile({ type: 'asset', fileName: image.path.slice(1), source: image.svg });
      }
    },
  };
}

export default blogBuildPlugin;
