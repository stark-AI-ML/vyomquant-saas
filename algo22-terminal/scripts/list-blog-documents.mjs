#!/usr/bin/env node
/** Print the blog pages and images a build must contain, one per line. Nothing while nothing is published. */
import { articleImages, shareImage } from './lib/articleImages.mjs';
import { publishedArticles } from './lib/publishedArticles.mjs';
import { blogRoutes, documentPathFor } from './lib/prerenderRoutes.mjs';

for (const { path } of blogRoutes()) console.log(documentPathFor(path));
for (const article of publishedArticles().articles) {
  for (const { path } of [...articleImages(article), shareImage(article)]) console.log(path.slice(1));
}
