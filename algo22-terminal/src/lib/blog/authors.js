/**
 * Who may sign an article.
 *
 * `BlogPosting.author` tells search engines who is accountable for a claim, so a name has to be
 * registered here before an article can use it. `validateArticle` refuses any other.
 *
 * ONLY REAL PEOPLE, AND ONLY WITH THEIR AGREEMENT. Add a person with `type: 'Person'`, a `url` that
 * identifies them (a profile they control) and, if true, a `jobTitle`. The desk below is the company
 * and is marked up as one, so an unsigned article never implies a person who does not exist.
 */
export const AUTHORS = Object.freeze([
  Object.freeze({ name: 'VyomQuant Research', type: 'Organization' }),
]);

export const AUTHOR_NAMES = Object.freeze(AUTHORS.map((author) => author.name));

export function authorByName(name) {
  return AUTHORS.find((author) => author.name === name) ?? null;
}
