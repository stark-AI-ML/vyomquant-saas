# Phase 4 — Download and blog: inventory, audit and mockup

Plan Q3 groups these small public pages.

| Route | File | Notes |
|---|---|---|
| `/download` | `components/download/DownloadPage.jsx` and `PlatformArtifact.jsx` | Static: reads `design/desktopReleases.js` and `design/downloadCards.js`. |
| `/blog` | `pages/blog/BlogHome.jsx` | The editorial layer: `components/blog/BlogChrome.jsx` and `blog.css`, light-first, documented in `docs/blog/blog-design-system.md`. |
| `/blog/:slug` | `pages/blog/BlogArticle.jsx` | The one article is the `draft: true` pipeline fixture, which only the dev server serves; production builds leave it out. |
| `/blog/category/:category` | `pages/blog/BlogCategory.jsx` | Shows "Not found" while no article is published. |

No API calls, so no fixtures are needed. Wording is unchanged except where noted (DL-2 copies an existing sentence word for word).

## Findings

| # | Finding |
|---|---|
| DL-1 | **Two brand-filled actions.** "Launch Web App" and "Download · 79.3 MiB" are both brand-filled (plan Q4: one primary per page; on this page the download is the primary). "Launch Web App" uses `btn-primary`, which hard-codes the dark theme's `#00D4FF`. In light it therefore shows bright cyan beside the light theme's blue download button. |
| DL-2 | **The open STATUS item.** The Q2 follow-up says `/download` must carry every installer line before the home page's download band can shrink. It lacks the band's closing sentence: "The desktop terminals connect to the same account, strategies and history … read the full release notes and checksums", with its link. |
| BL-1 | **Timestamps and meta text in the non-text token.** `blog.css` sets 11 text rules in `--color-content-muted`: reading time, dates, the breadcrumb's current page, the search status, the "Contents" and footer headings, counts, the section intro and table captions. axe measures 4.46:1 on the blog's background in both themes, just under 4.5. `docs/blog/blog-design-system.md` assigns "Timestamps, counts" to muted, so that row changes too. |
| BL-2 | **A CSS rule that never applied.** `blog.css:220` has a literal `\n` in the middle of the line. The browser therefore discards the rule after it, `.vq-blog__section:has(> .vq-blog__product) { padding-top: 1rem }`. |

Looked at and **not changed here**:
- **Both Linux tabs are badged "Recommended"** on a Linux machine. That comes from `tab.id.startsWith('linux')`, which is logic, not styling. A follow-up, if wanted.
- **A wide formula on a phone.** At 320px a KaTeX display formula scrolls sideways but cannot take keyboard focus (axe `scrollable-region-focusable`). Only the draft fixture, served by the dev server alone, has one. A follow-up for the MDX renderer, which already handles code blocks this way.
- **The search placeholder** keeps muted; placeholder text conventionally sits below body contrast.
- **The blog's layout, type scale and serif**, which are documented and deliberate.
- No overflow on any route; one h1 each. (One `/blog` probe row reported no h1. That was a page-load timing artifact and did not recur.)

## Mockup (proposed, not yet committed)

| # | Change |
|---|---|
| DL-1 | "Launch Web App" moves from `btn-primary` to the existing `btn-ghost` (outlined). The download button stays the one brand-filled action. Same label and link. |
| DL-2 | The band's sentence and link are added word for word below the download panel, in sans (`text-sm`, `content-secondary`). This closes the STATUS Q2 follow-up's last missing line. Shrinking the home page band remains a separate decision. |
| BL-1 | The 11 text rules move to `--color-content-secondary`, except the breadcrumb's current page, which moves to `--color-content-primary` so it still stands apart from the crumb links (which are secondary); the placeholder keeps muted. In the design-system doc, "Timestamps, counts" moves to `--color-content-secondary`, with a note on why. |
| BL-2 | The literal `\n` becomes a real line break, so the product-band rule applies. |

### Result of the mockup

| | Before | After |
|---|---|---|
| axe serious/critical, `/download` | 0 | 0 |
| axe serious/critical, `/blog`, article, category | color-contrast (4.46:1) on all three | 0 |
| Brand-filled on `/download` | 2 (Launch Web App, Download) | 1 (Download) |
| Overflow | 0 | 0 |

Comparisons, before on the left: `phase4/download-blog/cmp-dl-dark.jpg`, `cmp-dl-light.jpg` and `cmp-article-light.jpg` (the article change is slight: 4.46:1 to secondary).
