# Publishing blog articles from Growth OS

Articles are written and approved in Growth OS (`narendra2212/vyomquant-os-growth`,
`docs/website-blog.md`). This repository collects them.

`16 Publish Article` runs every hour. It reads the public feed, takes the oldest article that is not
here yet, checks it, builds and tests the site with it, commits one Markdown file plus the
regenerated sitemap, feeds and `llms.txt` to `main`, and starts the gates and the frontend deploy.
One article per run. Growth OS holds no key to this repository, and the workflow does nothing while
the repository variable `BLOG_FEED_URL` is unset.

## What the feed supplies

```json
{"version": 1, "articles": [{"slug": "", "title": "", "description": "", "excerpt": "",
  "category": "", "tags": [""], "body": "Markdown",
  "slides": [{"title": "", "text": ""}],
  "figures": [{"id": "", "kind": "bars", "title": "", "alt": "", "caption": "", "rows": []}],
  "sources": [{"publisher": "", "title": "", "url": "https://", "publishedAt": "2026-01-31"}],
  "revision": 2}]}
```

`slides` is optional: three to eight cards of plain text, shown above the article. Each has a title
and at least one of `text`, `value` (a large figure), `items` (a list) and `columns` (two short
lists). They are part of the page's HTML, so nothing is hidden from a search engine or a screen reader.

`figures` is optional: one to six pictures, supplied as data and never as image files. The kinds are
`bars`, `line`, `flow` and `decision`. Each stands where the body has `[[figure:its-id]]` on a line of
its own. `src/lib/blog/figures.js` draws them at build time as SVG files, together with a cover for
every article and a PNG card for link previews. A chart that names no source is labelled "Example
figures". The files go to `/assets/blog/` with a hash of their content in the name, and are listed in
the sitemap. Growth OS draws its preview with a copy of `figures.js`
(`growth_api/app/data/figures.js` there); copy the file again after changing it.

`sources` are the only links to other sites an article can carry, listed under the text. A guide may
have one to eight. In `market-news` two to eight are required, from at least two different sites, and
the page is marked as a `NewsArticle` that cites them.

`revision` is absent for the first version. A higher one replaces the article at the same address and
sets `updatedAt`. Only a file that came from the feed and is still published can be replaced; one
written here, or withdrawn here with `draft: true`, stays as it is.

`src/lib/blog/schema.js` holds the exact limits. Growth OS mirrors them, so change both together.

The feed is untrusted. `algo22-terminal/scripts/lib/importArticle.mjs` holds the rules: 400 to 4000
words, at least two `##` sections, no HTML, linked images or footnotes, and links only to our own public
pages and published articles. The author, the date and the published state are set here, not by the
feed. Imported articles are `.md`, which is read as plain Markdown, so nothing in one can run as
code. Articles written by hand stay `.mdx`. A refused entry is listed in the run's log and skipped.

To check an article without publishing it:

```bash
cd algo22-terminal
node scripts/import-blog-article.mjs --feed ../feed.json --dry-run
```

## Turning it on

1. Growth OS is deployed with `BLOG_ENABLED`, and its feed answers.
2. Set the repository variable `BLOG_FEED_URL` (Settings, Secrets and variables, Actions, Variables)
   to `https://growth.vyomquant.in/public/blog-feed.json`.
3. Approve and publish an article in Growth OS, then run `16 Publish Article` by hand with
   `dry_run` ticked and read the log.

## The first article: one extra step

The edge function answers 404 for every address under `/blog/` while `BLOG_PRERENDERED` is `false`,
and must keep doing so until the pages exist. So, once, after the first article has been deployed:

1. Confirm `blog/index.html` and `blog/<slug>/index.html` are in `s3://vyomquant-frontend/` and are
   not empty.
2. In a pull request, set `BLOG_PRERENDERED` to `true` in `infra/cloudfront/spa-rewrite-v2.js` and
   update the test that expects `false`.
3. Save the live function, then publish the new one: the commands and the rollback are in
   `docs/cloudfront-spa-rewrite-proposal.md`.
4. Check that `/blog` and the article return 200 with their own titles, that `/download` still
   works, and that `/nonexistent-xyz` is still 404. If any differs, publish the saved function again.

Do step 2 to 4 the same day. Until then the article opens from the blog page but its own address,
which is in the sitemap, returns 404 to a search engine. Later articles need none of this.

With the flag on, an address under `/blog/` that was never published reaches a missing S3 object and
shows S3's 403 error instead of our not-found page.

## Correcting, withdrawing, stopping

- **Correct** an article with *Ask for a new version* or *Improve the article* in Growth OS, or by
  editing its file here. Add `updatedAt: "YYYY-MM-DD"`. A later version from Growth OS replaces the
  edit.
- **Withdraw** one by setting `draft: true` and running `npm run sitemap`, `npm run feeds` and
  `npm run llms`. Keep the file, or
  the next run imports the article again while Growth OS still lists it.
- **Stop** by deleting `BLOG_FEED_URL`, or by turning off `BLOG_ENABLED` in Growth OS.

## Limits

- The publish job pushes to `main` with the workflow's own token. If a branch rule is added that
  requires pull requests, allow GitHub Actions to bypass it or change the job to open one.
- Every article ships inside the blog bundle. At about 25 articles, load them separately
  (`src/lib/blog/index.js`).
