# Frontend redesign: status

Read this first when resuming. Each phase gets one branch and one PR. The owner merges; Claude never pushes to `main`, merges or deploys.

## Current phase

**Phase 3 (the builder and app shell) is complete (2026-12-22).** Every step is on `main`: 3e scroll fix (#582), 3a (#584), 3c, 3b and 3d together (#609; they had been merged into the stacked branches, not main), and the rest of 3e (#610). Next: Phase 4 (remaining pages, one PR per page). Its plan is written (`phase4-plan.md`) and awaits approval.

## Done

- [x] Phase 0 baseline: build, lint, vitest, Playwright layout and a11y, bundle sizes, landing LCP/CLS. Results are in `AUDIT.md` §1.
- [x] Screenshots of every public route at 1440 and 390, in `baseline/`.
- [x] Comparison with 5 of 6 competitors from their public pages (Cryptohopper refused automated fetch).
- [x] `AUDIT.md`: comparison table, where we are stronger and weaker, ranked fixes F1–F14.
- [x] Phase 0 approved by the owner (2026-12-17).
- [x] Identity step: grill-me interview (2 rounds) and 3 directions; the owner chose B with C's voice (2026-12-17).
- [x] Extra skills reviewed and installed, project-only, under `.claude/skills/` (see "Installed skills").

## Pending

- [ ] Seeded test account for `/app/*`: `TEST_BASE_URL` plus an `A11Y_STORAGE_STATE` file. Until it exists, every `/app/*` page is **unverified**.
- [x] `inventory/landing.md` and `phase1-plan.md` written (2026-12-17).
- [x] Plan questions answered (2026-12-17): Q1 by PR #573; Q2, Q3 and Q4 approved ("Accept your proposals").
- [x] Phase 1a implemented: 11 bands, still D9 graph, F1 (footer mojibake), F2 (no trailing order), F3 (banner on phones), D2 (first visit dark). Verification is in the PR body.
- [x] Q2 follow-up: `/download` must carry every install warning and checksum line before the download band can shrink on `/`. Phase 4 (download and blog, DL-2) added the band's last missing line, the same-account sentence with the release-notes-and-checksums link, word for word. Shrinking the band on `/` is still a separate decision; until it is taken, the band stays whole.
- [x] Phase 1a merged (PR #575, 2026-12-17).
- [x] Phase 2, step 1: ADR-0008 and the steering exception merged (PR #576, 2026-12-17).
- [x] Phase 2, step 2: the self-wiring graph merged (PR #577, 2026-12-17).
- [x] Phase 2, step 3: the builder showcase (`#build`) at the top of the Logic chapter merged (PR #580).
- [x] Phase 3 inventory and plan written (2026-12-17); plan merged (PR #581).
- [x] Phase 3: the builder and app shell, complete (2026-12-22).
- [x] Phase 3, step 1 (3e scroll fix) merged (PR #582).
- [x] Phase 3, step 2 (3a) merged (PR #584): compact palette rows with details behind a disclosure (9 rows visible at 1440x900, was 2), named port chips (`close · PRICE_SERIES`), named handle rows on canvas nodes with 2+ ports on a side, and Enter/Space on a row adds the block at the canvas centre. Screenshots are in `phase3/3a/`. Deferred: `NodePreview.jsx` muted text (one axe node, dark theme), to 3c.
- [x] Phase 3, step 3 (3c) merged (PR #609): the two banners above the canvas become one header line shared with the action-refusal reasons: "N errors · M warnings — first message", a "Go to <block>" button that cycles through affected blocks, and "Show list" when the backend report is authoritative. The local-check note appears once. Issue rows name the block ("MACD (n-2)"). Go to centres the block (no animation under reduced motion) and moves focus to the inspector heading. Text in `NodePreview.jsx`, `NodeTrace.jsx` and the palette count moves from the muted token to secondary; axe on the builder is now 0 in both themes. Screenshots are in `phase3/3c/`. Not done: making the status strip's check count a link to the panel.
- [x] Phase 3, step 4 (3b) merged (PR #609): one zoom cluster, on the canvas (the toolbar's zoom in, zoom out and fit view are gone, Q4), restyled to tokens in both themes with the attribution kept; React Flow's interactivity toggle removed, because it could turn dragging and connecting back on under a deployed version's read-only lock; every fit capped at 100%, so a first drop lands at natural size (was up to 2x); lane labels never ellipsised (a lane too narrow for its name, as at 1024, shows its icon and number, with the full label kept in its accessible text and title). Also fixed: in review mode (768–1023px) the canvas rendered 0px wide on `main`, so a strategy opened there showed nothing; a new layout spec covers it. Screenshots are in `phase3/3b/`.
- [x] Phase 3, step 5 (3d) merged (PR #609): the empty canvas offers two actions instead of a monospace hint: "Add a data block" (opens the library, clears a search that hides Market Data, expands it and focuses its first add button, so Enter adds a block; a ring marks it after a pointer click too) and "Start from a template" (`/app/strategies?templates=1`, the F1 quick start). The DATA sentence is unchanged under them. Review mode keeps its own sentence with no actions. Screenshots are in `phase3/3d/`.
- [x] Phase 3, step 6 (rest of 3e) merged (PR #610): twelve sidebar entries, a keyboard-focus label on the icon rail, Notifications on `ds/PageHeader`, one font for page titles, and the Paper Trading pill names the price stream. Screenshots are in `phase3/3e/`.
- [ ] Phase 4: remaining pages, one PR per page. Inventory (`inventory/pages.md`) and plan (`phase4-plan.md`) written 2026-12-22; plan approved 2026-12-22 (decisions below). First page: Paper Trading.
  - [x] Paper Trading (#619): contrast, sans prose, "simulated" phone banner. Audit: `inventory/paper-trading.md`.
  - [x] Phone header, title first (PT-4, #620): `inventory/phone-header.md`.
  - [x] Sign-in pages (#623): contrast, plain button wording, one label style, wizard `<h1>`, reset page on `ds/Field`, and the reset button now submits on click. Audit: `inventory/auth.md`. 2FA, the email-code step and wizard steps 2–4 are unverified until the seeded account exists.
  - [x] Legal pages (#624): the decorative glow no longer widens the page at phone widths (was 105px at 390). The dev-only review box is on tokens and passes contrast. Tabs and links are in sans. Audit: `inventory/legal.md`.
  - [x] Dashboard (#627): the phone scroll no longer ends on blank space. Alert actions stack under the text on phones (`ds/Alert`). Wide or tall tables and the strategy list can be scrolled from the keyboard (`ds/DataTable`, new `ds/useScrollOverflow`). Light-theme status tokens are darker (warning #92400E, live/profit #115E59), so badges and alerts pass on their washes. Panel links are in sentence case. Audit: `inventory/dashboard.md`. The populated state was checked with the repo's mock fixtures; real data is unverified.
  - [x] Strategies and detail (#630):
    - The list's card labels are in sans, with values in mono.
    - "New strategy" is the only brand-filled button; each card's Deploy is now secondary.
    - The card grid uses proper list markup.
    - On the detail page, cards stack on a phone, all 16 tabs are reachable, and 31 low-contrast text colours are fixed.
    - The detail page no longer sets mono page-wide; figures keep it.
    - Audit: `inventory/strategies.md`. Checked with mock data shaped like the unit tests; real data is unverified.
  - [x] Backtester (#632):
    - The six headline figures wrap (3 × 2 at 1440, one row only on a very wide panel) instead of overlapping.
    - Below 1024px the page is one column; the form is no longer a 200px strip at 768.
    - Saved runs span the full width, so Delete is visible at 1440.
    - Help and error text in the market and interval pickers is sans (shared with the Strategy Builder); symbols keep mono.
    - Audit: `inventory/backtester.md`. Checked with mock data shaped like the unit tests; real data is unverified.
  - [x] Live Trading (#633):
    - The selected deployment, the one Stop deployment acts on, is marked in the table: a tinted row, a brand bar and `aria-current` (new optional `ds/DataTable` `selectedRowId`).
    - The Execution attribution and Position and risk figures wrap with their panel width (4 + 3 at 1440), so labels stay on one line and figures line up.
    - Audit: `inventory/live-trading.md`. Checked with mock data shaped like the unit tests; real data is unverified.
  - [x] Signal Trace (#637):
    - Bug fix: the strategy column shows the strategy's name. Since #449 every signal read "Removed strategy <id>" because the name never reached the cell.
    - Between 768 and 1023px the Strategy and Environment filters render in the page body, so they no longer cover the title.
    - The connection banner's sentence is sans; the status word keeps mono.
    - Audit: `inventory/signal-trace.md`. Checked with mock data shaped like the unit tests; real data is unverified.
  - [x] Trade History (#640):
    - Bug fix in `ds/DataTable`: below 1024px a table with an expand column was 2,600px wide, so Trade History showed only its Time column. At 768 it is now 618px with seven columns visible.
    - Sortable column headings are uppercase like the others, in every `ds/DataTable`.
    - Audit: `inventory/trade-history.md`. Checked with mock data shaped like the unit tests; real data is unverified.
  - [x] Risk (#642):
    - The Portfolio limits field hints pass contrast (they were 3.2:1 in dark).
    - "Save Changes" is the only brand-filled button; "Save portfolio limits" is secondary.
    - "Allocation" and the "No limit" placeholder are sans; figures keep mono. The Portfolio limits panel no longer touches the panel below it.
    - Audit: `inventory/risk.md`. Checked with mock data shaped like the unit tests; real data is unverified.
  - [x] Exchange (#645):
    - Connection cards lay out the same whatever the exchange's name: below 36rem of card width the name and status take the first row and the actions sit below.
    - The Connected date is mono.
    - Audit: `inventory/exchange.md`. Checked with mock data shaped like the unit tests; real data is unverified.
  - [x] Marketplace (#648):
    - Listing-card figures line up along each row when a label wraps.
    - The selected category chip is outlined and tinted (as in `ds/FilterBar`) instead of brand-filled.
    - Audit: `inventory/marketplace.md`. Checked with mock data shaped like the unit tests; real data is unverified.
  - [x] Leaderboard (#651):
    - The trading pair after each name is readable (was 3.2:1 in dark, an axe serious violation).
    - The page has the 24px inset the other pages have.
    - The table headers use `ds/DataTable`'s header style.
    - Audit: `inventory/leaderboard.md`. Checked with mock data shaped like the unit tests; real data is unverified.
  - [x] Copy Trading (#653):
    - The follow details, listing id and accrued line are readable (were 2.77:1 dark, 4.26:1 light).
    - Follow cards sit on the panel surface, so the red Stop button passes contrast (was 4.1:1 on the inset fill).
    - The page has a 24px inset.
    - Audit: `inventory/copy-trading.md`. Checked with mock data shaped like the unit tests; real data is unverified.
  - [x] TradingView (#654):
    - The alert-URL details and alert times are readable (were 2.77:1 dark, 4.26:1 light).
    - Alert-URL cards sit on the panel surface, so the red Revoke button passes contrast (was 4.1:1).
    - The page has a 24px inset, and each alert time is mono.
    - Audit: `inventory/tradingview.md`. Checked with mock data shaped like the unit tests; real data is unverified.
  - [x] Billing (#657):
    - 15 pieces of text are readable (were 3.0–3.2:1 in dark), including the plan descriptions and the history labels.
    - The selected Monthly/Annual toggle is outlined instead of brand-filled, with keyboard focus drawn outside it.
    - The receipt note no longer names an API endpoint (wording approved). Plan-card buttons are unchanged.
    - Audit: `inventory/billing.md`. Checked with mock data shaped like the unit tests; real data is unverified.
  - [x] Profile (#662):
    - Field labels, the @handle, access times and the payout panel's helper text are readable (were 2.77–3.2:1 in dark; access times 4.26:1 in light).
    - Payout dates, amounts and bank references are mono, with amounts right-aligned; access times are mono.
    - Audit: `inventory/profile.md`. Checked with mock data shaped like the unit tests; real data is unverified.
    - Follow-ups, done in the follow-up batch A: Admin Payouts' muted text and sans figures (now secondary, with dates, ids, amounts and bank references in mono). The Security Logs item was stale: that page was removed (SECLOG-REMOVED-01), and Profile's Recent access panel, its only successor, already sets times in mono (P-3).
  - [x] Support (#665):
    - Prose (subjects, messages, buttons, labels) is in sans; ticket ids, times, codes and status chips use the mono token (was the browser's generic monospace throughout).
    - Labels, times and counters are readable (were 3.01:1 in dark); cards sit on the panel surface, so the OPEN badge and Close Ticket pass.
    - The empty state's Create New Ticket is outlined, leaving New Support Request as the one brand-filled action.
    - Audit: `inventory/support.md`. Checked with mock data shaped like the unit tests; real data is unverified.
    - Follow-up, done in batch A: the ticket-row hover now shows (the border moved from inline style to classes).
  - [x] Notifications (#667):
    - Category filters are in sans; times, the category chip and the Strategy / Venue details use the mono token.
    - Times, details, read messages, the empty-state line and the preferences panel's descriptions are readable (were 2.86–3.2:1 in dark); unread messages are brighter than read ones.
    - Each row's text block is its open button, with Mark as read and Dismiss beside it rather than nested inside (axe nested-interactive). Clicking the severity icon or the row's padding no longer opens a notification (approved).
    - Audit: `inventory/notifications.md`. Checked with mock data shaped like the unit tests; real data is unverified.
  - [x] Download and blog (#669):
    - `/download`: Launch Web App is outlined, leaving the download as the one brand-filled action; the home band's same-account sentence and release-notes link are added word for word.
    - Blog: timestamps, counts and meta text are readable (were 4.46:1); a literal `\n` in `blog.css` that disabled the product band's padding rule is fixed.
    - Audit: `inventory/download-blog.md`. Static pages; the only article is the draft fixture, which only the dev server serves.
  - Phase 4's page list is done. Open follow-ups are listed under each page above; the owner asked for all of them (2026-12-24), in follow-up batches A and B and this outline change.
  - Follow-up: Launch Web App's outline on `/download` uses `line-strong` (that button only; `btn-ghost` is shared). It is still low contrast on the dark card (about 1.6:1, was 1.3:1), which WCAG accepts for a button border because the label identifies the control.

## Decisions

- 2026-12-17: Phase 3 plan approved as proposed. Q1: Leaderboard and Copy Trading go under Practise & Discover after Marketplace; TradingView alerts go under Build & Test after Backtester. Q2: keep the 768px gate for now; lifting it for read-only pages is revisited in Phase 4. Q3: add keyboard "add block". Q4: keep the on-canvas zoom controls and remove the toolbar's duplicate zoom in, zoom out and fit. Q5: Paper Trading's chip becomes "PRICE STREAM DISCONNECTED". Q6: scroll fix first, then 3a, 3c, 3b, 3d, then the rest of 3e.
- 2026-12-22: Phase 3e (rest) approved and built: twelve sidebar entries (Q1), a keyboard-focus label on the icon rail, Notifications on `ds/PageHeader`, one font for page titles, and the Paper Trading pill reads "PRICE STREAM DISCONNECTED" / "PRICE STREAM CONNECTED" (Q5). The nav-contract tables and `.kiro` design §6.3 / Requirement 2.1 now list the twelve ("Approve all four"). `/app/tradingview` is now gated below the 768px floor like other unlisted pages; it used to inherit read-only phone access through Strategies. Merged (PR #610).
- 2026-12-24: Download and blog mockup approved as shown (DL-1 Launch Web App outlined, leaving the download as the one brand-filled action; DL-2 the home band's same-account sentence and notes link added to `/download` word for word; BL-1 the blog's timestamps, counts and meta text move from muted (4.46:1) to content-secondary, with the blog design system's colour table changed to match; BL-2 a literal `\n` in `blog.css` fixed, so the product band's padding rule applies). Built in its own PR; audit in `inventory/download-blog.md`. Follow-ups: both Linux tabs are badged Recommended on Linux; a wide KaTeX formula cannot take keyboard focus at 320px.
- 2026-12-24: The owner asked for every open Phase 4 follow-up to be implemented. Decisions: on Linux the download page recommends the AppImage only; the home page's download band stays whole for now; the two checks red on `main` are investigated in their own PRs. Batch A (bugs and uncovered pages): Support row hover, the single Linux badge, the blog's display formula takes keyboard focus, the sign-up page's unmet password requirements in readable text, Admin Payouts' text and figures, and a stale comment in `Pricing.jsx`.
- 2026-12-24: Follow-up batch B (shared components, opt-in): `ds/Metric` gains `mono` for a raw value that is a price, date or time (Marketplace card and detail prices, the listing's published date, Exchange's Last verified). This fixes the price's face, not its wrapping: at narrow card widths a long price still breaks, at the space before its currency, because a no-wrap price would overflow into the next cell (MOBILE-RO-04); `ds/DataTable` gains a column-level `mono` for left-aligned ids and timestamps (Live Trading's deployment, worker and started columns). Pages that do not pass either are unchanged. The listing detail's per-environment figures get MK-1's `justify-between`. Billing and Profile move to the 24px inset Risk, Marketplace, Leaderboard, Copy Trading and TradingView use (seven older pages, Dashboard to Exchange, are still at 20px; a separate call). The payout panel takes `ds/Panel`'s frame, header and padding but not its state machine, which would gate the payout form behind Panel's loading and error states.
- 2026-12-23: Strategies mockup approved as shown (S-1 to S-3, SD-1 to SD-5). The tab strip wraps at every width.
- 2026-12-23: Dashboard mockup approved as shown (D-1 to D-5). The light-theme status token change (D-3) was approved separately ("Include token change").
- 2026-12-22: Legal pages mockup approved as shown (L-1 glow clip, L-2 review box on tokens, L-3 sans tabs).
- 2026-12-24: Support mockup approved as shown (SP-1 prose in sans and IDs, times and chips in the mono token; SP-2 contrast on 11 text uses; SP-3 cards on the panel surface; SP-4 one brand-filled action in the empty state). Built in its own PR; audit in `inventory/support.md`. Follow-up: the ticket-row hover never shows (an existing bug). Real data is unverified.
- 2026-12-24: Notifications mockup approved as shown (NT-1 filters in sans, times and IDs in the mono token; NT-2 contrast, unread messages brighter than read; NT-3 the row's text block is the open button, so Mark as read and Dismiss are no longer nested; clicking the icon or padding no longer opens). Built in its own PR; audit in `inventory/notifications.md`. Real data is unverified.
- 2026-12-23: Billing mockup approved as shown (B-1 contrast on 15 text uses, B-2 outlined billing-cycle toggle). Receipt note reworded to the owner's chosen wording (B-3). Plan-card buttons stay as they are ("Leave as is"). Built in its own PR; audit in `inventory/billing.md`. Real data is unverified.
- 2026-12-22: Sign-in pages mockup approved as shown (AU-1 to AU-6). The test edits were allowed: only the button-name lookups change. Also included: the reset page's button was `type="button"`, so a click did nothing; it now submits ("Include in auth PR").
- 2026-12-22: Phase 4 plan approved. Q1: populated states come from a seeded account on a non-production environment (`TEST_BASE_URL` + `A11Y_STORAGE_STATE`), which the owner provides; until then populated states are reported unverified. Q2: keep the six phone read-only pages; no additions. Q3: group the small pages: Leaderboard + Copy Trading + TradingView alerts; reset/update password with auth; download + legal + blog. Q4: one brand-filled primary action per page, with selected filters and toggles using a selected style instead; prose in sans, monospace for figures, codes, IDs and timestamps. Q5: defects first (Paper Trading, then auth, then Legal's phone overflow), then the brief's order with Portfolio dropped and TradingView alerts grouped after Copy Trading.
- 2026-12-17: The owner accepted ADR-0008 by merging PR #576: the hero motion is CSS keyframes, not `motion`, and there is no gradient exception.
- 2026-12-17: Production serves `/` prerendered, and `createRoot` then replaces that DOM. The graph marks `<html data-sg-played>` so the snapshot carries it; the fresh copy continues the sequence from first contentful paint instead of restarting it. Measured locally on a prerendered build: no element's progress ever went backwards across the swap.
- 2026-12-17: Two kept section headings stay where they are ("Keep headings"): "Four things that decide whether a bot survives" opens chapter 4 (Checks), and the product-tour intro opens chapter 3 (Logic). Each now describes more than its own chapter; the owner chose not to move them into a page-level intro.
- 2026-12-17: Phase 1a kept `DownloadSection` whole on `/`. Q2 was approved on the condition that `/download` carries every installer string; it does not (it shows one platform at a time and lacks the "same account" line and the checksum-notes link).
- 2026-12-17: Opening `/` dark (D2) made the a11y sweep measure the landing page in dark for the first time. Muted 10–11px labels failed contrast there (3.01–3.27:1), including three qualifiers in the Pricing capacity table. They now use `content-secondary`; that is the only change inside `Pricing.jsx` (a colour class, no wording, amount or logic).

- 2026-12-17: F8 was answered by identity decision D2. First-time visitors to `/` get the dark theme; a saved choice wins; `/app` is unchanged.

- 2026-12-17: Phase 0 measures production (`app.vyomquant.in`) for screenshots and real-network LCP. Later PRs compare against a local `vite preview` of `main` measured the same way.
- 2026-12-17: Playwright in this container runs through a throwaway override config that points at `/opt/pw-browsers/chromium`. The repo pins 1.59.1, which needs Chromium build 1217, but the container has 1243. The override is not committed. Recreate it when resuming (see the next section).

## Installed skills

All are MIT-licensed. Each upstream licence is copied as `LICENSE.upstream` next to the skill. They were copied unmodified.

| Skill | Source | Commit | Review notes |
| --- | --- | --- | --- |
| grill-me, grilling | github.com/mattpocock/skills (`skills/productivity/`) | `0cf239c83ccd814b53e8d526dd7bef0e9a49aca3` | Instructions only. grill-me calls grilling. |
| better-interface, better-typography, better-colors, better-layout | github.com/jakubkrehel/skills | `f8457b0f6c786ae1342d20ecd85ef8e332d652a2` | Instructions only, no scripts. They hand off to sibling skills that are not installed (accessibility, motion, ui, writing). |
| tastemaker (with its bundled `ideagram`) | github.com/codeswithroh/tastemaker (`skills/tastemaker/`) | `e94338dcfcbec66e27e3db913fd52264bfada882` | Instructions plus 18 Python scripts. Network use goes only through `_netguard.py`, an https-only list of allowed hosts (iconify, openverse, pixabay, jsdelivr, cdnjs). No subprocess, exec or eval was found. Installed at the owner's request (2026-12-17). |

**Rules for using tastemaker here.** Where it conflicts with this project, the project wins: the master prompt, the steering file and the `vyomquant-*` skills.

- No generated palettes. Cyan and the existing tokens stay.
- No shadcn, registry or MCP component pulls, and no second component or icon library.
- No GSAP or CDN scripts. The only animation library is `motion`, and only under `components/landing/**`.
- No stock photos or fetched brand logos. Its truth rules on invented metrics still apply.
- Don't run `fetch_*.py` or `install_cursor.py`.
- Only offline checks are allowed (`check_contrast.py`, `anti_slop_scan.py`, `audit_motion.py`), and only after reading each script.
- Its `.tastemaker/` state files are not written to the repo. Decisions go in `docs/redesign/IDENTITY.md`.

## Open questions for the owner

1. **F5 `/wizard` signed out** shows the error page. The fix may touch the route guard, which is out of UI scope. Is it in scope, and if so, which behaviour do you want (redirect to `/signin`)?
2. The steering file's baseline numbers (4,333 tests) are out of date: the real count is 4,746 tests, 14 skipped. Update them in the Phase 1 PR?
3. Should competitor research retry Cryptohopper manually, or leave it out?

## How to re-run the baseline

```bash
cd algo22-terminal
npm ci && npm run build && npm run lint && npx vitest run
# Playwright: the container's Chromium differs from the pinned version, so use an override config (do not commit it):
cat > pw.local-baseline.config.ts <<'EOF'
import base from './playwright.config';
const exe = { launchOptions: { executablePath: '/opt/pw-browsers/chromium' } };
export default { ...base, use: { ...base.use, ...exe },
  projects: (base.projects ?? []).map((p: any) => ({ ...p, use: { ...p.use, ...exe } })) };
EOF
CI=1 npx playwright test -c pw.local-baseline.config.ts --project=layout --trace off
CI=1 npx playwright test -c pw.local-baseline.config.ts --project=a11y --trace off
rm pw.local-baseline.config.ts
git checkout -- bundle-analysis.html   # the build rewrites it
```
