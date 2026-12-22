# VYOMQUANT SEO-07 — Infrastructure Audit & Baseline Report

**Audited:** 2026-12-21 UTC  
**Repository:** `Narendra2212/vyomquant-saas`  
**Frontend:** `algo22-terminal/`  
**Production domain:** `https://www.vyomquant.in`  
**`origin/main` SHA:** `8bbb42e68529a9354965f3d59650af13ef64b44f` (PR #602: `kiro/fix-deploy-prerender-gate`)  
**Production release SHA:** `8bbb42e68529a9354965f3d59650af13ef64b44f` (verified via `scripts/check_deploy_freshness.py --ref HEAD`; both backend and frontend match `main`).

> **Scope & Status:** This is a read-only Phase 0 + Phase 1 audit. No application source files, scripts, workflows, or CloudFront configurations were modified. Implementation begins only after approval of this audit and the accompanying remediation plan.

---

## 1. Repository Truth & Production State (Phase 0.1)

| Check | Result |
|---|---|
| Current branch & tree | `main`, clean working tree |
| `origin/main` SHA | `8bbb42e68529a9354965f3d59650af13ef64b44f` |
| Production SHA | `8bbb42e68529a9354965f3d59650af13ef64b44f` (matches `main` on both backend and frontend) |
| Merged SEO PRs | #554 (`seo-03-ai-crawler-policy`), #566 (`seo-01-share-card-and-locale`), #568 (`seo-02-entity-graph`), #579/#588/#589 (`seo-03-sitemap-generator` & `rss-atom-feeds`), #590 (`seo-03-indexnow`), #591/#593/#594/#601 (`seo-04` product page audit, shell routing, `/features/backtesting` page & advertisement), #595 (`seo-03-selfhost-prefixes`), #596 (`seo-06-lighthouse-ci`) |
| Open PRs | Dependabot dependency bumps only (#450–#600); no unmerged SEO feature PRs |
| Recent workflow runs | `03 Deploy` (success), `09 Deploy Freshness` (success at `2026-12-20T23:42:45Z`), `01 PR Check` / `02 Build` / `05 Security` / `11 Layout` / `14 Accessibility` / `15 Lighthouse` (success on `main` / recent PRs; `07 Desktop Build` failed on a dependabot branch) |

### Live Production HTTP Verification (`https://www.vyomquant.in`)

| Path / Host | HTTP Status | Bytes | Content-Type | Observation |
|---|---:|---:|---|---|
| `/` | `200` | 202,745 | `text/html` | Prerendered (`/home/index.html` via CloudFront `spa-rewrite-v2`) |
| `/download` | `200` | 42,208 | `text/html` | Prerendered (`/download/index.html`) |
| `/marketplace` | `200` | 15,960 | `text/html` | Prerendered (`/marketplace/index.html`) |
| `/features/backtesting` | `200` | 40,409 | `text/html` | Prerendered (`/features/backtesting/index.html`) |
| `/legal/terms` | `200` | 30,399 | `text/html` | Prerendered (`/legal/terms/index.html`) |
| `/blog` | `200` | 7,288 | `text/html` | SPA shell (`BLOG_PRERENDERED = false`, intentional while 0 published articles) |
| `/blog/pipeline-smoke-test` | `200` | 7,288 | `text/html` | SPA shell; client-side redirects to `/404` (`draft: true` excluded in prod) |
| `/nonexistent-seo07-probe` | `404` | 11,239 | `text/html` | Real HTTP 404 promoted by `spa-404-status` viewer-response function |
| `/sitemap.xml` | `200` | 1,907 | `application/xml` | 8 canonical `www` URLs |
| `/robots.txt` | `200` | 5,632 | `text/plain` | 11 groups, `Sitemap:` declared |
| `/feed.xml` | `200` | 798 | `application/xml` | Valid empty RSS 2.0 feed |
| `/atom.xml` | `200` | 609 | `application/xml` | Valid empty Atom feed |
| `/llms.txt` | `403` | 111 | `application/xml` | Not present (S3 OAC 403) |
| `https://app.vyomquant.in/` | `200` | 202,745 | `text/html` | Identical S3/CloudFront origin; self-referencing `www` canonical consolidates |
| `http://vyomquant.in/` / `https://vyomquant.in/` | `405` | — | — | `HEAD` returned 405 (`awselb/2.0` / GoDaddy forwarding); apex not on CloudFront |

---

## 2. SEO Architecture Inventory (Phase 0.2)

- **A. Metadata & Canonical (`src/seo/canonical.js`, `src/seo/RouteMetadata.jsx`, `index.html`, `scripts/prerender.mjs`):**
  - Single source of truth `PUBLIC_PAGES` (10 routes: 8 in sitemap, `/signin` & `/signup` indexable with `sitemap: null`).
  - `normalisePath()` strips trailing slashes; `spa-rewrite-v2.js` strips trailing slashes at the edge.
  - `RouteMetadata.jsx` updates `<title>`, `meta[name="description"]`, `meta[name="title"]`, `link[rel="canonical"]`, `og:*`, `twitter:*`, `og:locale` (`en_IN`), and `robots` (`noindex, nofollow` on `PRIVATE_PATH_PREFIXES`).
  - Prerendering via Playwright (`scripts/prerender.mjs`) snapshots all 8 sitemap pages + `/404.html` into `dist/`, so non-JS crawlers receive full initial HTML with route-specific metadata.
  - **Gap:** `index.html` and prerendered pages carry `SoftwareApplication`, `Organization`, and `WebSite` JSON-LD, but `RouteMetadata.jsx` does not update `WebPage` or `BreadcrumbList` per route. Also, `NotFound` (`/404.html`) keeps `index.html`'s fallback title/description and has no `noindex` meta tag (relies on HTTP 404).
- **B. Sitemap & Feeds (`scripts/generate-sitemap.mjs`, `scripts/generate-rss.mjs`):**
  - Both generated from `SITEMAP_PAGES` + `publishedArticles()` (`draft === false` strict fail-closed).
  - Enforced fresh in `package.json` `prebuild` (`--check`).
  - XML well-formedness, duplicate checks, private-path exclusion, and canonical host checks are automated.
- **C. Robots & Crawlers (`src/seo/crawlers.js`, `scripts/generate-robots.mjs`, `public/robots.txt`):**
  - 11 groups (`*` + 10 named crawlers). Distinguishes search/user-fetch (`Googlebot`, `Bingbot`, `OAI-SearchBot`, `ChatGPT-User`, `Claude-SearchBot`, `Claude-User`, `PerplexityBot` = allowed) from training (`GPTBot`, `ClaudeBot`, `Google-Extended` = refused).
  - Every allowed group repeats all 9 `PRIVATE_PATH_PREFIXES` (`/app`, `/admin`, `/api`, `/auth`, `/rest`, `/storage`, `/reset-password`, `/2fa`, `/wizard`).
  - **Gap:** AWS WAF / CloudFront bot-protection rules have not been audited with AWS credentials to confirm allowed AI search bots are not rate-limited or challenged.
- **D. Structured Data (`index.html`, `scripts/validate-seo.mjs`):**
  - `SoftwareApplication` (`#software`, `operatingSystem: "Web"`, `priceCurrency: "INR"`, `publisher: #organization`), `Organization` (`#organization`, `legalName: "Aerora Dynamics Private Limited"`, 5 verified `sameAs` links), `WebSite` (`#website`, `inLanguage: "en"`, `publisher: #organization`).
  - `validate-seo.mjs` verifies JSON parsing, `@id` resolution, canonical `url`, and forbids fabricated `aggregateRating`/`review`.
  - **Gap:** No per-page `WebPage`, `BreadcrumbList` (on `/features/backtesting`, `/download`, `/marketplace`, `/legal/*`), or `Article`/`BlogPosting` + `Person` JSON-LD (needed when blog articles are published). Also, `validate-seo.mjs` only validates `dist/index.html` for JSON-LD, not the prerendered documents in `dist/home/index.html`, `dist/download/index.html`, etc.!
- **E. Blog & Research Publication (`src/pages/blog/*`, `src/lib/blog/*`, `src/content/blog/`):**
  - MDX pipeline with `rehype-katex`, `rehype-slug`, `@shikijs/rehype`, `remark-gfm`, `remark-frontmatter`.
  - `src/content/blog/pipeline-smoke-test.mdx` has `draft: true` and is excluded from prod routes, sitemap, and feeds.
  - **Gap:** Zero published articles. `BlogArticle.jsx` does not emit `Article`/`BlogPosting` JSON-LD yet. `BLOG_PRERENDERED` is `false` in `spa-rewrite-v2.js` (intentional until articles exist).
- **F. AI Search Discoverability:**
  - AI search crawlers (`OAI-SearchBot`, `ChatGPT-User`, `Claude-SearchBot`, `Claude-User`, `PerplexityBot`) are explicitly allowed in `robots.txt`.
  - **Missing:** `/llms.txt` does not exist (`403` in production). No machine-readable navigation index pointing AI agents to canonical public pages (`/`, `/features/backtesting`, `/download`, `/marketplace`, `/legal/*`).
- **G. Technical SEO & Rendering (`infra/cloudfront/spa-rewrite-v2.js`, `spa-404-status.js`, `src/App.jsx`):**
  - Real 404s work in production (`x-vq-softnotfound: promoted`).
  - **Defects found:**
    1. **Orphaned product page:** `/features/backtesting` is in `sitemap.xml` and `Navbar`/`Footer` do not link to it anywhere in `src/`! A crawler following links from `/` cannot discover `/features/backtesting` without reading `sitemap.xml`.
    2. **Broken footer section buttons on subpages:** `Footer.jsx` renders `<button type="button">` for `#market-data`, `#logic`, `#checks`, `#paper-live`, `#security`, `#pricing`, which call `document.querySelector(href)`. On `/download`, `/marketplace`, and `/features/backtesting`, those IDs do not exist, so clicking them does nothing.
    3. **Prerendered HTML not audited by `validate-seo.mjs`:** `validate-seo.mjs` checks `dist/index.html` (the empty SPA shell) rather than `dist/home/index.html`, `dist/download/index.html`, `dist/marketplace/index.html`, `dist/features/backtesting/index.html`, `dist/legal/*/index.html`, and `dist/404.html`.
- **H. Analytics & Webmaster Integrations (`src/bootstrap.js`, `src/components/legal/CookieConsent.jsx`, `scripts/submit-indexnow.mjs`):**
  - Consent-gated GA4 + Clarity (`CookieConsent.jsx`), non-consent-gated Sentry (`bootstrap.js` + `main.jsx`).
  - IndexNow implemented in `scripts/submit-indexnow.mjs`, but `INDEXNOW_KEY` secret is not provisioned and not wired into `06-frontend-deploy.yml`.
  - Google Search Console & Bing Webmaster Tools verification requires account-side action (`docs/search-console-checklist.md`).

---

## 3. Baseline Audit & Engineering Scorecard (Phase 1)

*Note: This custom 100-point engineering score measures technical readiness and implementation completeness across the repository and production. It is not Google's ranking algorithm or Lighthouse's SEO category score.*

| Audit Category | Weight | Score | Status | Key Findings & Severity |
|---|---:|---:|---|---|
| 1. Crawlability & Indexability | 15 | **13 / 15** | Implemented & verified | Real 404s, clean canonicals, private prefixes blocked. **Minor:** `app.vyomquant.in` still serves identical content (relies on `www` canonical); apex TLS/DNS outside repo. |
| 2. Metadata & Canonical Correctness | 10 | **9 / 10** | Implemented & verified | Per-route title, description, canonical, OG, Twitter, `og:locale: en_IN` in prerendered HTML and SPA navigation. **Minor:** `/404.html` lacks explicit `noindex`; `validate-seo.mjs` doesn't check prerendered docs. |
| 3. Structured Data | 10 | **7 / 10** | Partially implemented | Valid `SoftwareApplication`, `Organization`, `WebSite` with `@id` graph. **Medium:** No `WebPage` or `BreadcrumbList` on subpages; no `Article`/`BlogPosting` JSON-LD on `BlogArticle.jsx`. |
| 4. Sitemap, Robots & Feeds | 10 | **9 / 10** | Implemented & verified | Auto-generated, `--check` gated in `prebuild`, 11-group `robots.txt`, valid empty RSS/Atom, draft exclusion verified. **Minor:** IndexNow switched off (`INDEXNOW_KEY` unset). |
| 5. Rendering & Technical SEO | 15 | **12 / 15** | Implemented & verified | Playwright prerendering + CloudFront `spa-rewrite-v2` + `spa-404-status` live. **Medium:** `/features/backtesting` is an orphan page (0 internal links); `Footer.jsx` hash buttons are inert on subpages. |
| 6. Core Web Vitals & Performance | 15 | **5 / 15** | Partially implemented (debt) | **High/Critical:** Homepage Perf **63**, LCP **5,132 ms**, CLS **0.190** (bimodal `0` / `0.190`), entry bundle **815.5 KB** (246 KB gzip) with **158 KB unused JS**, render-blocking Google Fonts (**765 ms**), `CookieConsent` `<p>` is the LCP element across all 5 pages, Sentry loaded in both `main.jsx` and `bootstrap.js`, `vyomquant-logo.webp` 44 KB for 36px height. |
| 7. Content Quality & Internal Linking | 10 | **6 / 10** | Partially implemented | Honest, accurate copy on `/`, `/download`, `/features/backtesting`. **Medium:** 0 published blog articles; `/features/backtesting` unlinked from nav/footer; only 1 feature page exists. |
| 8. Mobile & Accessibility | 5 | **5 / 5** | Implemented & verified | Lighthouse Accessibility **100** across all 5 audited documents; `14 Accessibility` CI gate active. |
| 9. AI Discoverability | 5 | **3 / 5** | Partially implemented | `OAI-SearchBot`, `ChatGPT-User`, `Claude-SearchBot`, `Claude-User`, `PerplexityBot` allowed. **Low/Medium:** No `/llms.txt` navigation index; WAF bot rules unverified. |
| 10. Analytics & Webmaster Verification | 5 | **3 / 5** | Partially implemented | Consent-gated GA4 + Clarity working; IndexNow script ready. **Low/Medium:** IndexNow unconfigured; GSC/Bing verification pending account-side setup. |
| **Total** | **100** | **72 / 100** | | Strong technical SEO foundation; primary gaps are **Core Web Vitals / bundle bloat**, **internal linking**, **per-page JSON-LD**, and **AI/webmaster activation**. |

---

## 4. Lighthouse Baseline (Phase 1)

Measured locally using the CI methodology (`lhci collect --config=./lighthouserc.cjs`, 3 runs per URL, median values, pinned Playwright Chromium `147.0.7727.15`, build without `VITE_GA_TRACKING_ID` or `VITE_SENTRY_DSN`). Machine-readable results saved to `docs/seo/seo-07-lighthouse-baseline.json`.

> **Lab vs. Field:** These are synthetic lab measurements on an unauthenticated build without GA4 or Sentry scripts loaded. Real-user field Core Web Vitals (CrUX / RUM INP, LCP, CLS) are not yet collected and are tracked separately.

| Document | Public URL | Perf | A11y | BP | SEO | FCP | LCP | TBT | CLS (per-run) | Total Bytes | Script Bytes | Font Bytes | Unused JS |
|---|---|---:|---:|---:|---:|---:|---:|---:|---|---:|---:|---:|---:|
| `home/index.html` | `/` | **63** | 100 | 96 | 100 | 4,583 ms | **5,132 ms** | 35 ms | **0.190** (`0, 0.19, 0.19`) | 607,711 | 351,926 | 164,500 | 158,089 |
| `download/index.html` | `/download` | **77** | 100 | 96 | 100 | 3,623 ms | **4,153 ms** | 0 ms | 0.053 (`0.053×3`) | 449,419 | 299,633 | 79,661 | 158,089 |
| `marketplace/index.html` | `/marketplace` | **77** | 100 | 96 | 100 | 3,771 ms | **4,232 ms** | 11 ms | 0.009 (`0.009×3`) | 428,786 | 284,404 | 79,661 | 158,089 |
| `legal/terms/index.html` | `/legal/terms` | **75** | 100 | 96 | 100 | 3,910 ms | **4,456 ms** | 19 ms | 0.000 (`0×3`) | 485,306 | 250,841 | 164,500 | 158,089 |
| `features/backtesting/index.html` | `/features/backtesting` | **79** | 100 | 96 | 100 | 3,480 ms | **4,006 ms** | 1 ms | 0.054 (`0.054×3`) | 415,136 | 265,148 | 79,661 | 158,089 |

### Key Root Causes Identified
1. **Entry bundle bloat (`815.53 KB` raw / `246.34 KB` gzip, `158 KB` unused JS):** `src/App.jsx` statically imports `@sentry/react`, `supabase`, `AppStateProvider`, `wsClient`, `Sidebar`, `TopBar`, `SupportCenter`, `NotificationCenter`, `ReacceptanceGate`, and `useNotificationStream`. Every public visitor downloads the entire authenticated terminal shell before first paint.
2. **Duplicate Sentry loading:** `src/main.jsx` statically bundles `@sentry/react` (including `replayIntegration()`), while `src/bootstrap.js` also injects `https://js.sentry-cdn.com/browser.min.js`.
3. **Render-blocking Google Fonts (`~765 ms` wasted):** `fonts.googleapis.com/css2?...` blocks rendering on all 5 documents, plus `164.5 KB` external font transfer on `/` and `/legal/terms`.
4. **LCP element is `CookieConsent` banner:** Across all 5 pages, Lighthouse identifies `<p class="text-xs leading-snug text-content-secondary md:leading-relaxed">` (inside `CookieConsent.jsx`, mounted in `useEffect` after hydration) as the LCP element, delaying LCP until JS executes and causing bimodal CLS (`0.190` on `/`).
5. **Oversized logo & unminified `theme-boot.js`:** `vyomquant-logo.webp` is `44 KB` (`384×271`) for a `36px`-tall navbar mark; `public/theme-boot.js` is unminified (`2.8 KB` transfer).

---

## 5. Prioritised Remediation Plan (Phase 2–7 Preview)

| Priority | Workstream | Target Files | Expected Impact |
|---|---|---|---|
| **P0 (Critical)** | **Public vs. App Bundle Split & Lazy Sentry:** Lazy-load `AppShell`, `AuthGuard`, `AdminGuard`, `GuestGuard`, `AppStateProvider`, `wsClient`, `supabase`, and `@sentry/react` so public pages (`/`, `/download`, `/marketplace`, `/features/backtesting`, `/legal/*`) ship minimal JS. Remove duplicate Sentry CDN script in `bootstrap.js` or unify into lazy `@sentry/react`. | `src/App.jsx`, `src/main.jsx`, `src/bootstrap.js`, new `src/components/shell/AuthenticatedApp.jsx` (or lazy wrapper) | Cuts entry JS by >50%, eliminates ~158 KB unused JS, major FCP/LCP drop. |
| **P0 (Critical)** | **Eliminate Render-Blocking Fonts & Fix `CookieConsent` LCP/CLS:** Self-host or non-blocking-load Google Fonts (e.g. `media="print" onload="this.media='all'"` + `font-display: swap` or `@fontsource`/local woff2), and fix `CookieConsent.jsx` hydration/CLS so it does not shift layout or dominate LCP. | `index.html`, `src/components/legal/CookieConsent.jsx` | Removes ~765 ms render-blocking CSS; drops CLS below 0.1; LCP shifts to real Hero `<h1>` / copy. |
| **P1 (High)** | **Internal Linking & Navigation Fixes:** Link `/features/backtesting` from `Navbar.jsx` / `LandingPage.jsx` / `Footer.jsx` so it is not an orphan page. Fix `Footer.jsx` section buttons (`#market-data`, `#pricing`, etc.) on subpages to navigate to `/#section` instead of no-op `querySelector`. | `src/components/landing/Footer.jsx`, `src/components/landing/Navbar.jsx`, `src/components/landing/Hero.jsx` or `ChapterChecks.jsx` | Eliminates orphan page; fixes broken footer navigation across all subpages. |
| **P1 (High)** | **Per-Page Structured Data (`WebPage`, `BreadcrumbList`, `Article`):** Extend `RouteMetadata.jsx` (or a dedicated `StructuredData.jsx` helper) to emit valid `WebPage` + `BreadcrumbList` JSON-LD per public route, and `BlogPosting` + `Person` JSON-LD on `BlogArticle.jsx`. | `src/seo/RouteMetadata.jsx`, `src/pages/blog/BlogArticle.jsx` | Richer entity graph on all public & research pages without duplicating `index.html` entities. |
| **P1 (High)** | **Asset & Head Micro-Optimisations:** Serve appropriately sized `vyomquant-logo` variant (e.g. `128px` height WebP/PNG for navbar/footer) and minify `public/theme-boot.js` (via build/script). | `scripts/gen-branding.py`, `src/components/brand/VyomQuantLogo.jsx`, `public/theme-boot.js` | Saves ~38 KB image transfer + ~2 KB render-blocking JS. |
| **P2 (Medium)** | **AI Discoverability (`/llms.txt`) & Quality Gates:** Add `public/llms.txt` as a concise navigation index of real canonical pages. Extend `scripts/validate-seo.mjs` to validate all prerendered documents in `dist/` (unique titles, descriptions, canonicals, JSON-LD, `h1`, image dimensions/alts, broken internal links) and tighten `lighthouserc.cjs` budgets post-optimisation. | `public/llms.txt`, `scripts/validate-seo.mjs`, `algo22-terminal/lighthouserc.cjs` | Closes automated SEO gate gaps for prerendered HTML and AI discovery. |
| **P2 (Medium)** | **Substantive Product & Research Content (Optional / Scope-Confirm):** Additional product pages (`/features/strategy-builder`, `/features/paper-trading`, `/security`) and first reviewed MDX research article(s) per `PRODUCT-PAGE-AUDIT.md`. | `src/seo/canonical.js`, `infra/cloudfront/spa-rewrite-v2.js`, `src/content/blog/*.mdx` | Expands commercial & editorial search footprint (requires content review & CloudFront rollout order). |
