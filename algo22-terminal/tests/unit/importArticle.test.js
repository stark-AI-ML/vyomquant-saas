/**
 * What the site accepts from the Growth OS feed. Each refusal here is something that would
 * otherwise be published without a developer looking at it.
 */

import { describe, expect, it } from 'vitest';

import { MIN_WORDS, nextArticle, prepareArticle } from '../../scripts/lib/importArticle.mjs';
import { parseFrontmatter } from '../../scripts/lib/publishedArticles.mjs';
import { mdxPlugin } from '../../mdx.config.mjs';

const PROSE = Array.from({ length: MIN_WORDS / 2 }, () => 'word').join(' ');
const BODY = `Opening line.\n\n## First\n\n${PROSE}\n\n## Second\n\n${PROSE}\n`;

const entry = (over = {}) => ({
  slug: 'fees-and-slippage',
  title: 'How fees and slippage add up',
  description: 'A worked look at what trading costs do to a strategy that trades often.',
  excerpt: 'Costs grow with the number of trades, and a backtest that ignores them misleads.',
  category: 'backtesting',
  tags: ['fees', 'slippage'],
  body: BODY,
  ...over,
});
const context = (over = {}) => ({
  today: '2026-12-24', slugs: [], titles: [], publicSlugs: [], ...over,
});
const problemsOf = (over, ctx) => prepareArticle(entry(over), context(ctx)).problems.join('\n');

describe('an accepted article', () => {
  it('is written as plain Markdown, published today by the research desk', () => {
    const { problems, filename, source } = prepareArticle(entry(), context());
    expect(problems).toEqual([]);
    expect(filename).toBe('fees-and-slippage.md');
    expect(parseFrontmatter(source, filename)).toMatchObject({
      slug: 'fees-and-slippage', author: 'VyomQuant Research', publishedAt: '2026-12-24',
      draft: false, tags: ['fees', 'slippage'],
    });
  });

  it('takes no author, date, draft state or image from the feed', () => {
    const { source } = prepareArticle(
      entry({ author: 'Someone', publishedAt: '2020-01-01', draft: true, image: '/x.png' }), context(),
    );
    expect(source).not.toMatch(/Someone|2020|true|x\.png/);
  });

  it('cannot add a frontmatter field through a line break or a quote', () => {
    const { source } = prepareArticle(
      entry({ title: 'A "quoted" title\nimage: /evil.png' }), context(),
    );
    expect(source.split('\n')[2]).toBe(`title: "A 'quoted' title image: /evil.png"`);
    expect(parseFrontmatter(source, 'x.md').image).toBeUndefined();
  });

  it('shows dollar amounts as text, not as a formula, and leaves code alone', async () => {
    const body = `${BODY}\nFrom $5 to $10, or \\$7.\n\n\`$HOME\`\n\n\`\`\`bash\necho $A $B\n\`\`\`\n`;
    const { source } = prepareArticle(entry({ body }), context());
    expect(source).toContain('From \\$5 to \\$10, or \\$7.');
    expect(source).toContain('`$HOME`');
    expect(source).toContain('echo $A $B');
    const { code } = await mdxPlugin().transform(source, '/x/fees-and-slippage.md');
    expect(code).not.toContain('katex');
    expect(code).toContain('From $5 to $10, or $7.');
  });

  it('never runs as code: braces, imports and tags in a .md file stay text', async () => {
    const { code } = await mdxPlugin().transform(
      '---\ntitle: x\n---\n\nimport a from "b"\n\n{globalThis.pwned}\n\n<img src=x onerror=alert(1)>\n',
      '/x/fees-and-slippage.md',
    );
    expect(code).toContain('{globalThis.pwned}');
    expect(code).not.toMatch(/^import a|onerror/m);
  });
});

describe('a refused article', () => {
  it.each([
    ['HTML', '<b>x</b>'],
    ['a script', '<script>alert(1)</script>'],
    ['an image', '![x](https://example.com/x.png)'],
    ['a link to another site', '[x](https://example.com/)'],
    ['a bare address', 'See https://example.com/paper for more.'],
    ['a script link', '[x](javascript:alert(1))'],
    ['a private page', '[x](/app/dashboard)'],
    ['an article that is not published', '[x](/blog/not-there)'],
    ['a look-alike host', '[x](https://www.vyomquant.in.example.com/)'],
    ['a reference link', '[x][1]\n\n[1]: https://example.com/'],
    ['a page title inside the text', '# Title'],
    ['an invisible character', 'a\u202eb'],
  ])('contains %s', (_, extra) => {
    expect(problemsOf({ body: `${BODY}\n${extra}\n` })).not.toBe('');
  });

  it.each([
    ['a path as the slug', { slug: '../../../index' }],
    ['a reserved slug', { slug: 'category' }],
    ['an unknown topic', { category: 'made-up' }],
    ['a short description', { description: 'Too short.' }],
    ['markup in the title', { title: 'Fees <b>and</b> slippage' }],
    ['no tags', { tags: [] }],
    ['a body that is not text', { body: { toString: () => BODY } }],
    ['too little to read', { body: '## A\n\nshort\n\n## B\n\nshort' }],
    ['no sections', { body: `${PROSE} ${PROSE}` }],
  ])('has %s', (_, over) => {
    expect(problemsOf(over)).not.toBe('');
  });

  it('repeats a slug or a title', () => {
    expect(problemsOf({}, { slugs: ['fees-and-slippage'] })).toContain('already exists');
    expect(problemsOf({}, { titles: ['how fees AND slippage add up'] })).toContain('already exists');
  });
});

describe('links it does accept', () => {
  it('are public pages, published articles and its own sections', () => {
    const body = `${BODY}\n[a](/features/backtesting) [b](https://www.vyomquant.in/security) [c](/blog/known) [d](#first)\n`;
    expect(problemsOf({ body }, { publicSlugs: ['known'] })).toBe('');
  });
});

describe('the next article', () => {
  it('is the first new one, and a refused one does not hold it up', () => {
    const feed = { version: 1, articles: [
      entry({ slug: 'old' }), entry({ slug: 'broken', body: 'x' }), entry(), entry({ slug: 'later' }),
    ] };
    const { article, refused } = nextArticle(feed, context({ slugs: ['old'] }));
    expect(article.slug).toBe('fees-and-slippage');
    expect(refused.map((r) => r.slug)).toEqual(['broken']);
  });

  it('is nothing for an empty feed, and an unknown feed is an error', () => {
    expect(nextArticle({ version: 1, articles: [] }, context()).article).toBeNull();
    expect(() => nextArticle({ version: 2, articles: [] }, context())).toThrow(/version 1/);
    expect(() => nextArticle([], context())).toThrow();
  });
});
