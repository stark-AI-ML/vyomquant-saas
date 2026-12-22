# Phase 4 plan: the remaining pages

The evidence is in `inventory/pages.md`. Its screenshots are in `phase4/inventory-shots/` and its raw numbers in `phase4/inventory-sweep.json`. Nothing here is built yet. **Approved 2026-12-22.** The answers to Q1–Q5 are recorded at the end and in `STATUS.md`.

## Scope

**In:** page bodies, in the order the brief sets.
1. Dashboard
2. Strategies and strategy detail
3. Backtester
4. Paper Trading
5. Live Trading
6. Signal Trace
7. Trade History
8. Risk
9. Exchange
10. Marketplace (the public `/marketplace` is the same component)
11. Leaderboard
12. Copy Trading
13. TradingView alerts (not in the brief's list; added here)
14. Billing
15. Profile
16. Support
17. Notifications
18. Auth and wizard: sign in, sign up, wizard, 2FA, reset and update password
19. Public pages: download, legal, blog

**Portfolio** is left out. `/app/portfolio/*` redirects to Trade History (PORTFOLIO-REMOVED-01), so there is no page.

**Out:**
- the shell and the Strategy Builder (Phase 3);
- the backend, API paths and payloads;
- authentication, guards and `supabase.js`;
- `apiClient.js` idempotency;
- financial calculations;
- risk enforcement;
- billing amounts and payment integration;
- exchange permission scopes;
- every confirmation dialog and MFA step, which are kept exactly as they are.

**Rules (unchanged from earlier phases):**
- **Wording:** legal, risk, pricing and safety text stays word for word.
- **No invented values:** no metric is invented, and a missing value is `—`, never `0`.
- **Design system:** tokens and `components/ds` only; no new design system, library, router or state library.
- **Tests:** a test that asserts wording or structure I would change is shown to you with its replacement before it is edited.

## How each page goes

The brief's cycle is: inventory, audit, mockup, approval, build, verify. Proposed mechanics:
1. **Inventory and audit**, in `inventory/<page>.md`.
   - What the page is for, its primary action, and every state: loading, empty, error, populated, stale, live/paper/backtest.
   - Its tables and how they behave at 768 and on a phone if the gate allows it.
   - Keyboard paths.
   - Contrast.
   - Each finding gets an id and a severity.
2. **Mockup.** Screenshots of the proposed page from a throwaway branch, at 1440 and 768, in both themes, next to the "before" shots. A mockup made in another tool would not reflect the real components, so it isn't used. I stop and wait for your approval here.
3. **Build** on its own branch, as one PR per page.
4. **Verify** as below, then report complete, partial or unverified, and stop.

## What every page PR will aim for

These are drawn from the brief's priorities and the cross-page patterns in `inventory/pages.md` §3. Each page applies only the parts that its own audit finds and you approve.
- **One obvious primary action.** The brand fill is used for one action per page, the thing the page exists for (proposals per page come in its audit). Selected filters and toggles stop using the brand fill. They use a selected style instead: `ds/Tabs` already has one (`aria-selected` and an underline); a segmented toggle would get an outline plus the brand wash, and `aria-pressed`. This affects Marketplace "All", Billing "Monthly" and Download's three equal buttons.
- **Prose in sans, figures in mono.** Monospace stays for prices, sizes, P&L, IDs, codes and timestamps; sentences, labels and error text move to the sans face. The biggest cases are Paper Trading (94% mono), Dashboard (63%), Wizard (62%), Support (60%) and Signal Trace (50%).
- **The same loading, empty and error states.**
  - Pages that hand-roll these states use `ds/LoadingState`, `ds/EmptyState` and `ds/ErrorState` with the existing words.
  - Copy Trading gets the error state it is missing; today its body is blank when its read fails.
- **Less text before the content.** Pages over the 400-character standing-prose target are trimmed, by moving explanation into disclosures or help text, never by deleting it. The pages are Trade History 831, Strategies 644, Signal Trace 541 and Marketplace 498. Legal and risk text is not touched.
- **Unmistakable mode.** Every money-bearing surface shows LIVE, PAPER or BACKTEST through `TradingEnvironmentBadge`, visible without scrolling. Pages that carry no money stay unlabelled.
- **Headings.** Each state has an `h1`; today the strategy-detail error state, the Wizard and the Blog while it loads have none.
- **Contrast.** The axe failures go to zero: Paper Trading 22, sign-up 10, sign-in 8, Profile 5, and one each on download, legal and blog in light.
- **Mobile.** Fix Legal's 105px horizontal overflow at 390. Readable tables on a phone depend on Q2.

## Verification per PR

This is the brief's list:
- `npm run prebuild && npm run build && npm run lint`, with no new warnings;
- `npx vitest run`, green;
- Playwright `layout` and `a11y`;
- screenshots at 1440, 1280, 1024, 768, 430, 390 and 320 in both themes, with reduced motion on and off (below 768 a gated page shows the gate, and that is what is captured);
- no horizontal overflow, contrast regression or new console error;
- landing LCP, CLS and bundle size against the baseline;
- a separate reviewer agent.

Anything that needs a real backend, including every populated state, is reported **unverified** until Q1 is answered.

## Open questions (blocking)

- **Q1. Populated states.** Every `/app` page has only been seen in its unreachable-backend state. A table, a primary action or a hierarchy can't be judged against an error screen. Options:
  - **(a) Seeded test account (recommended).** You give me a seeded account on a non-production environment: `TEST_BASE_URL` plus `A11Y_STORAGE_STATE`, with a few strategies, a paper session, trades and a subscription.
  - **(b) Mocked responses in Playwright.** Only for layout checks, and the screenshots are watermarked "TEST DATA". The steering rules forbid fabricated financial values in screenshots, so this needs your explicit OK.
  - **(c) Error states only.** Proceed with what can be seen and mark every populated state unverified.
- **Q2. Phones.** The 768px gate stays (Phase 3, Q2). The read-only list is Dashboard, Live Trading, Paper Trading, Strategies, Trade History and Signal Trace. Options:
  - Keep it, so "readable tables on mobile" applies only to those six pages.
  - Add read-only views of more pages, such as Notifications, Leaderboard and Marketplace browsing. Each addition is a safety decision you make page by page.
- **Q3. One PR per page, or group the small ones?** Grouping three pairs would save three review rounds:
  - Leaderboard + Copy Trading + TradingView alerts (112, 226 and 228 lines);
  - Reset + update password with the auth PR;
  - download + legal + blog as one public-pages PR.

  The brief says one per page.
- **Q4. Approve the two cross-page rules above before the first page?**
  1. The brand fill only for the page's primary action.
  2. Prose in sans, mono for figures and codes.

  Each page would otherwise ask the same question again.
- **Q5. Order.** The brief's order, with Portfolio dropped and TradingView alerts added after Copy Trading. Or start with the pages that have measured defects: Paper Trading (22 contrast failures, 94% mono), then auth (18 contrast failures), then Legal's mobile overflow?

## Answers (2026-12-22)

- **Q1:** seeded account, option (a). The owner provides it. Until then, populated states are reported unverified.
- **Q2:** keep the six phone read-only pages.
- **Q3:** group the small pages into three PRs:
  - Leaderboard + Copy Trading + TradingView alerts;
  - reset/update password with the auth PR;
  - download + legal + blog.
- **Q4:** both cross-page rules approved.
- **Q5:** defects first: Paper Trading, then auth, then Legal's phone overflow. After that, the brief's order.
