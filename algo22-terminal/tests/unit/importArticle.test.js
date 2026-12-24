/**
 * What the site accepts from the Growth OS feed. Each refusal here is something that would
 * otherwise be published without a developer looking at it.
 */

import { describe, expect, it } from 'vitest';

import { MIN_WORDS, nextArticle, prepareArticle } from '../../scripts/lib/importArticle.mjs';
import { parseFrontmatter } from '../../scripts/lib/publishedArticles.mjs';
import { drawFigure } from '../../src/lib/blog/figures.js';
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

const SLIDES = [
  { title: 'Every trade has a price', text: 'A fee, plus the gap between the price you saw and the price you got.' },
  { title: 'An example', value: '0.2%', text: 'Paid on the way in and on the way out: "small" adds up.' },
  { title: 'What to check', items: ['The fee tier', 'The spread: at your size', 'Orders per week'] },
  { title: 'Two tests', columns: [{ title: 'Without costs', items: ['Looks good'] }, { title: 'With costs', items: ['# Honest', 'true'] }] },
];
const SOURCES = [
  { publisher: 'CoinDesk', title: 'Exchange "pauses" withdrawals: what we know', url: 'https://www.coindesk.com/markets/pause?a=1&b=[2]', publishedAt: '2026-12-23' },
  { publisher: 'The Block', title: 'Exchange halts withdrawals', url: 'https://www.theblock.co/post/1' },
];
const NEWS = { category: 'market-news', sources: SOURCES };

describe('slides and sources', () => {
  it('reach the page exactly as sent, through both frontmatter readers', async () => {
    const { problems, source } = prepareArticle(entry({ ...NEWS, slides: SLIDES }), context());
    expect(problems).toEqual([]);
    expect(parseFrontmatter(source, 'x.md')).toMatchObject({ slides: SLIDES, sources: SOURCES });
    const { code } = await mdxPlugin().transform(source, '/x/fees-and-slippage.md');
    // The other reader is the YAML parser of the build, whose result is an object literal.
    const literal = code.slice(code.indexOf('frontmatter = ') + 14, code.indexOf('};\n', code.indexOf('frontmatter = ')) + 1);
    expect(new Function(`return ${literal}`)()).toMatchObject({ slides: SLIDES, sources: SOURCES });
  });

  it.each([
    ['too few slides', SLIDES.slice(0, 2)],
    ['too many slides', Array.from({ length: 9 }, (_, i) => ({ title: `Slide ${i}`, text: 'x' }))],
    ['a slide with only a title', [...SLIDES, { title: 'Nothing here' }]],
    ['a repeated title', [...SLIDES, SLIDES[0]]],
    ['an unknown field', [...SLIDES, { title: 'A picture', image: 'https://example.com/x.png' }]],
    ['a field every object has', [...SLIDES, JSON.parse('{"title":"abc","__proto__":{"text":"x"}}')]],
    ['markup', [...SLIDES, { title: 'Bold', text: '<b>x</b>' }]],
    ['a line break', [...SLIDES, { title: 'Two lines', text: 'a\n---\ndraft: true' }]],
    ['long text', [...SLIDES, { title: 'Long', text: 'x'.repeat(241) }]],
    ['one column', [...SLIDES, { title: 'Half', columns: [{ title: 'a', items: ['b'] }] }]],
    ['text instead of a list', 'slides'],
    ['nothing', null],
  ])('are refused for %s', (_, slides) => {
    expect(problemsOf({ slides })).toContain('slide');
  });

  it.each([
    ['no sources', undefined],
    ['one source', SOURCES.slice(0, 1)],
    ['two reports from one site', [SOURCES[0], { ...SOURCES[0], url: 'https://coindesk.com/other' }]],
    ['a script address', [...SOURCES, { ...SOURCES[0], url: 'javascript:alert(1)' }]],
    ['an unencrypted address', [...SOURCES, { ...SOURCES[0], url: 'http://example.com/' }]],
    ['a sign-in in the address', [...SOURCES, { ...SOURCES[0], url: 'https://www.vyomquant.in@example.com/' }]],
    ['a number for a host', [...SOURCES, { ...SOURCES[0], url: 'https://127.0.0.1/' }]],
    ['an impossible date', [...SOURCES, { ...SOURCES[0], publishedAt: '2026-02-31' }]],
  ])('make a news article refused for %s', (_, sources) => {
    expect(problemsOf({ ...NEWS, sources })).toContain('source');
  });

  it('may support a guide too, where one is enough', () => {
    expect(problemsOf({ sources: SOURCES.slice(1) })).toBe('');
    expect(problemsOf({ sources: [] })).toContain('source');
    expect(prepareArticle(entry({ sources: SOURCES }), context()).source).toContain('sources: [');
  });

  it('are the only outside links', () => {
    expect(problemsOf({ ...NEWS, body: `${BODY}\n[x](${SOURCES[1].url})\n` })).toContain('not a public page');
  });
});

const FIGURES = [
  { id: 'costs', kind: 'bars', title: 'What costs take', alt: 'Bars: $40 at [maker] fees and $100 at taker_fees', caption: 'More trades, more cost.', unit: '$', rows: [{ label: 'Maker', value: 40 }, { label: 'Taker', value: 100 }] },
  { id: 'over-time', kind: 'line', title: 'Before and after costs', alt: 'Two lines that start together and separate', caption: 'The gap widens.', x: ['Jan', 'Feb'], rows: [{ label: 'Before', values: [0, 2] }, { label: 'After', values: [0, -1] }] },
  { id: 'steps', kind: 'flow', title: 'Alert to order', alt: 'Three steps from an alert to an order', caption: 'In this order.', rows: [{ label: 'Alert' }, { label: 'Check', text: 'Limits' }, { label: 'Order' }] },
  { id: 'ready', kind: 'decision', title: 'Is it ready?', alt: 'Two questions with what to do after a no', caption: 'Stop at a no.', end: 'Run it on paper', rows: [{ label: 'Costs in?', text: 'Add them' }, { label: 'Unseen data?', text: 'Split it' }] },
];
const WITH_FIGURES = `It costs $5.\n\n[[figure:costs]]\n\n${BODY}\n[[figure:over-time]]\n\n[[figure:steps]]\n\nThen $6.\n\n[[figure:ready]]\n`;
const change = (i, over) => FIGURES.map((figure, n) => (n === i ? { ...figure, ...over } : figure));

describe('figures', () => {
  it('are placed where the body asks, beside escaped amounts, and read back unchanged', async () => {
    const { problems, source } = prepareArticle(entry({ figures: FIGURES, body: WITH_FIGURES }), context());
    expect(problems).toEqual([]);
    expect(parseFrontmatter(source, 'x.md').figures).toEqual(FIGURES);
    expect(source).toContain('It costs \\$5.\n\n![Bars: \\$40 at \\[maker\\] fees and \\$100 at taker\\_fees](#figure-costs)');
    expect(source).toContain('Then \\$6.\n\n![Two questions with what to do after a no](#figure-ready)');
    const { code } = await mdxPlugin().transform(source, '/x/fees-and-slippage.md');
    expect(code).toContain('alt: "Bars: $40 at [maker] fees and $100 at taker_fees"');
  });

  it.each([
    ['none', []],
    ['an unknown kind', change(0, { kind: 'photo' })],
    ['an address', change(0, { src: 'https://example.com/x.png' })],
    ['no description', change(0, { alt: '' })],
    ['markup', change(0, { title: 'Costs <script>' })],
    ['a path as its name', change(0, { id: '../x' })],
    ['a repeated name', change(1, { id: 'costs' })],
    ['a negative bar', change(0, { rows: [{ label: 'a', value: -1 }, { label: 'b', value: 2 }] })],
    ['a number as text', change(0, { rows: [{ label: 'a', value: '1' }, { label: 'b', value: 2 }] })],
    ['only zeros', change(0, { rows: [{ label: 'a', value: 0 }, { label: 'b', value: 0 }] })],
    ['a series of another length', change(1, { rows: [{ label: 'a', values: [1] }] })],
    ['a source the article does not have', change(0, { source: 'CoinDesk' })],
    ['a field of another kind', change(2, { unit: '$' })],
    ['no last step', change(3, { end: undefined })],
  ])('are refused with %s', (_, figures) => {
    expect(problemsOf({ figures, body: WITH_FIGURES })).toMatch(/figure/);
  });

  it.each([
    ['missing from the body', WITH_FIGURES.replace('[[figure:steps]]', '')],
    ['placed twice', `${WITH_FIGURES}\n[[figure:steps]]\n`],
    ['inside a sentence', WITH_FIGURES.replace('[[figure:steps]]', 'See [[figure:steps]] here.')],
    ['unknown', `${WITH_FIGURES}\n[[figure:other]]\n`],
  ])('are refused when %s', (_, body) => {
    expect(problemsOf({ figures: FIGURES, body })).toMatch(/figure/);
  });

  it('say in the picture whether the numbers are examples', () => {
    expect(drawFigure(FIGURES[0]).svg).toContain('Example figures');
    expect(drawFigure({ ...FIGURES[0], source: 'CoinDesk' }).svg).toContain('Source: CoinDesk');
    for (const figure of FIGURES) {
      const { svg } = drawFigure({ ...figure, title: 'A & B "quoted"' });
      const parsed = new DOMParser().parseFromString(svg, 'image/svg+xml');
      expect(parsed.querySelector('parsererror')).toBeNull();
      expect(svg).not.toMatch(/NaN|undefined|Infinity/);
    }
    expect(drawFigure(change(1, { rows: [{ label: 'Flat', values: [5, 5] }] })[1]).svg).not.toMatch(/NaN|Infinity/);
  });
});

describe('a newer version of an article', () => {
  const here = { slugs: ['fees-and-slippage'], titles: ['How fees and slippage add up'],
    imported: { 'fees-and-slippage': { revision: 1, publishedAt: '2026-11-02', title: 'How fees and slippage add up' } } };

  it('replaces it, keeps its first date and says when it changed', () => {
    const { article } = nextArticle({ version: 1, articles: [entry({ revision: 2 })] }, context(here));
    expect(article.updated).toBe(true);
    expect(parseFrontmatter(article.source, 'x.md')).toMatchObject({ publishedAt: '2026-11-02', updatedAt: '2026-12-24', revision: '2' });
  });

  it('is ignored when it is not newer, or when the article was not published from the feed', () => {
    const feed = (revision) => ({ version: 1, articles: [entry({ revision })] });
    expect(nextArticle(feed(1), context(here)).article).toBeNull();
    expect(nextArticle(feed(2), context({ ...here, imported: {} })).article).toBeNull();
    expect(nextArticle(feed('2'), context({ slugs: [] })).refused).toHaveLength(1);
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
