/**
 * An article's images and their addresses. The build that writes the files, the page, the sitemap
 * and the structured data all get them from here, so an address and its file cannot differ.
 *
 * Each name holds a hash of the picture, because everything under /assets/ is cached for a year.
 */

import { createHash } from 'node:crypto';

import { categoryBySlug } from '../../src/lib/blog/categories.js';
import { drawFigure } from '../../src/lib/blog/figures.js';
import { ART_SIZE, coverArt, shareCard } from './articleCovers.mjs';

function image(slug, name, svg, type, rest) {
  const hash = createHash('sha256').update(svg).digest('hex').slice(0, 10);
  return { path: `/assets/blog/${slug}-${name}.${hash}.${type}`, svg, ...rest };
}

const coverImage = (article) => image(article.slug, 'cover', coverArt(article), 'svg', ART_SIZE);

const figureImage = (article, figure) => {
  const { svg, width, height } = drawFigure(figure);
  return image(article.slug, `figure-${figure.id}`, svg, 'svg', { width, height });
};

/** A PNG, because few sites show an SVG beside a link. `prerender.mjs` photographs the drawing. */
export const shareImage = (article) => image(
  article.slug, 'share', shareCard(article, categoryBySlug(article.category)?.name ?? ''), 'png', {},
);

/** Every SVG file an article needs. */
export function articleImages(article) {
  return [coverImage(article), ...(article.figures ?? []).map((figure) => figureImage(article, figure))];
}

/** What the page needs to know: addresses and sizes, without the drawings. */
export function imagesFor(article) {
  const plain = ({ path, width, height }) => ({ path, width, height });
  return {
    cover: plain(coverImage(article)),
    share: shareImage(article).path,
    figures: Object.fromEntries((article.figures ?? []).map((figure) => [
      figure.id, { ...plain(figureImage(article, figure)), alt: figure.alt, caption: figure.caption },
    ])),
  };
}
