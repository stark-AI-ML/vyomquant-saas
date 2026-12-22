# Inventory: pages for Phase 4

Measured on 2026-12-22 on a local dev build of `main` (e565e88b). The setup was the same as the Phase 3 inventories:
- opaque-token admission;
- every `/api`, Supabase and Razorpay request refused;
- consent denied.

The sweep covered 29 routes:
- 1440×900, 1024×768, 768×1024 and 390×844 in the dark theme;
- 1440 in the light theme;
- axe at 1440 and 768.

The raw numbers are in `phase4/inventory-sweep.json`, and screenshots at 1440 and 390 in both themes are in `phase4/inventory-shots/`.

**What this does not show.** With every API refused, each `/app` page renders its unreachable-backend state. **No populated page has been seen**: no strategies, positions, trades, sessions, plans or listings. Phase 4 cannot judge a page's table, hierarchy or primary action from this alone; see question Q1 in `phase4-plan.md`.

The only console errors are the two local "Supabase configuration" messages, because no Supabase project is configured here. Every route showed them, and nothing else.

## 1. What every page already shares

The work in Phases 0 to 3 already did a lot.
- **Shared header:** every shell page uses `ds/PageHeader`, so each has one `h1` in the same type and position.
- **Error states:** every shell page renders a named error state ("No connection to VyomQuant … Try again", with a support reference) instead of a blank or a zero.
- **Overflow:** no `/app` page overflows horizontally at 1440, 1024 or 768.
- **Accessibility:** axe found no serious or critical issue on 15 of the 19 shell routes. The exceptions are listed below.
- **Guard debt:** the guards have cleared absolute font sizes, colour literals, native dialogs and placeholders from every page file. The one exception is NotificationCenter's single native `confirm` on "Clear all", which is still in budget.

## 2. Per page

Each row lists, in order:
- what is labelled at 1440;
- the action styled with the brand fill (the visually "primary" one);
- how much of the visible text is monospace;
- the axe result in dark;
- what happens at 390.

"Phone" means:
- **read-only:** on the `READ_ONLY_ROUTES` list (`dashboard`, `live-trading`, `paper-trading`, `strategies`, `trades`, `signal-trace`);
- **gated:** replaced by the 768px message.

| # | Page (route) | h1 | Mode label | Brand-filled actions | Mono text | axe (dark) | Phone | Notes |
|---|---|---|---|---|---|---|---|---|
| 1 | Dashboard (`/app/dashboard`) | Command Center | LIVE chip + LIVE/PAPER switch | none | **63%** | 0 | read-only; "Emergency halt" says it needs 768px | 3,070 lines; standing-prose budget 168 |
| 2 | Strategies (`/app/strategies`) | Strategies | none on page | "New strategy" | 20% | 0 | read-only | 3,318 lines; standing prose **644** |
| 2b | Strategy detail (`/app/strategies/:id`) | **none in its error state** | none | none | 0% | 0 | not gated | 130 inline `style={{}}`; "Strategy not found" has no heading |
| 3 | Backtester (`/app/backtest`) | Backtester | BACKTEST | none | 33% | 0 | gated | standing prose 101 |
| 4 | Paper Trading (`/app/paper-trading`) | Paper Trading | PAPER strip | none | **94%** | **22 contrast** | read-only | 4,588 lines, 137 inline styles; prose such as error text is set in monospace |
| 5 | Live Trading (`/app/live-trading`) | Live Trading | LIVE strip | none | 38% | 0 | read-only | standing prose 135 |
| 6 | Signal Trace (`/app/signal-trace`) | Signal Trace | LIVE/PAPER/BACKTEST filter | none | 50% | 0 | read-only | standing prose 541 |
| 7 | Trade History (`/app/trades`) | Trade History | LIVE/PAPER | none | 21% | 0 | read-only | standing prose **831**, the highest |
| — | Portfolio (`/app/portfolio/*`) | redirects to Trade History | — | — | — | — | — | No page left (PORTFOLIO-REMOVED-01). Nothing to redesign. |
| 8 | Risk (`/app/risk`) | Risk Management | none | "Save Changes" | 22% | 0 | gated | 5 alerts in the error state |
| 9 | Exchange (`/app/exchange`) | Exchange Connections | none | none | 8% | 0 | gated | |
| 10 | Marketplace (`/app/marketplace`) | Strategy Marketplace | none | **"All" (a filter)** | 13% | 0 | gated | A selected filter wears the primary fill. Standing prose 498. |
| 11 | Leaderboard (`/app/leaderboard`) | Leaderboard | none | none | 11% | 0 | gated | 112 lines |
| 12 | Copy Trading (`/app/copy-trading`) | Copy trading | none | none | 0% | 0 | gated | 226 lines; with requests refused the body is **empty under the header**: no error, no empty state |
| 12b | TradingView alerts (`/app/tradingview`) | TradingView alerts | none | "Create strategy and alert URL" | 15% | 0 | gated | Not in the Phase 4 order; added after Copy Trading |
| 13 | Billing (`/app/billing`) | Subscription & Billing | none | **"Monthly" (a toggle)** | 19% | 0 | gated | A selected toggle wears the primary fill |
| 14 | Profile (`/app/profile`) | Profile & Account | none | none | 8% | **5 contrast** | gated | |
| 15 | Support (`/app/support`) | Support & Help Center | none | "New Support Request" | **60%** | 0 | gated | 974 lines, 128 inline styles |
| 16 | Notifications (`/app/notifications`) | Notifications | none | none | 11% | 0 | gated | Header moved to `PageHeader` in 3e |
| 17 | Sign in (`/signin`) | Sign In to Terminal | — | "SIGN IN →" | 0% | **8 contrast** | full page | Uppercase CTAs with arrows |
| 17 | Sign up (`/signup`) | Create Your Account | — | "CREATE ACCOUNT & SEND OTP →" | 0% | **10 contrast** | full page | |
| 17 | Wizard (`/wizard`) | **none** | — | "Continue →" | **62%** | 0 | full page | 4-step header with no `h1` |
| 17 | 2FA (`/2fa`) | (redirected to the dashboard with a session) | — | — | — | — | — | Not reachable in this setup; needs a real MFA state |
| 17 | Reset password (`/reset-password`) | Reset Password | — | "Update Password" | 33% | 0 | full page | Type tokens since #614 |
| 18 | Download (`/download`) | Download VyomQuant Terminal | — | **three**: "Start free", "Launch Web App", "Download · 79.3 MiB" | 23% | 1 contrast (light) | full page | Three equal primaries |
| 18 | Legal (`/legal/terms`) | Terms of Service | — | none | 16% | 1 contrast (light) | **105px horizontal overflow at 390** | Legal text must stay word for word |
| 18 | Blog (`/blog`) | **none**: the page stayed on "Loading" | — | none | 0% | 1 contrast (light, 768) | full page | Content did not load with requests refused; needs a check with real content |
| — | Public marketplace (`/marketplace`) | Strategy Marketplace | — | "All" (a filter) | 0% | 0 | full page | Same component as #10 |
| — | 404 | Page not found | — | "Go to the home page" | 20% | 0 | full page | Fine as it is |

## 3. Patterns across pages

1. **Monospace prose.** These pages set sentences in monospace: Paper Trading (94% of visible text), Dashboard (63%), the Wizard (62%), Support (60%) and Signal Trace (50%). That includes error messages and section descriptions. The design system keeps mono for figures, codes, IDs and timestamps; prose is meant to be sans.
2. **No clear primary action, or the wrong thing looks primary.**
   - 11 of 19 shell pages have no brand-filled action at all, even where one is obvious: "Start a session" on Paper Trading, "Run backtest" on the Backtester, "Connect an exchange" on Exchange.
   - On Marketplace and Billing, the brand fill marks a *selected filter or toggle*, which reads as the page's main action.
   - Download has three equal primaries.
3. **Long standing text before the content.** The standing-prose budget measures text before a page's first data region. Trade History (831), Strategies (644), Signal Trace (541) and Marketplace (498) carry the most; the target is 400.
4. **Error states are consistent; loading and empty states are not.**
   - Every page uses the shared error copy.
   - Use of `LoadingState`/`EmptyState` varies: Paper Trading, Risk, Billing, Profile, Marketplace, Leaderboard, Copy Trading and TradingView use neither in their source, and render their own.
   - Copy Trading shows nothing under its header when its read fails: no error and no empty state.
5. **Mode labelling.**
   - Dashboard, Backtester, Paper and Live label their mode without scrolling.
   - Trade History and Signal Trace show modes as filters.
   - Strategies, Marketplace, Leaderboard and Copy Trading show no mode, which may be right where nothing there is money-bearing. Each page's audit decides this against the populated state.
6. **Tables.** Dashboard, Backtester, Paper Trading, Billing and Trade History use tables when populated. None rendered here (no data), so how readable they are on a phone is **unmeasured**.
7. **Missing headings.**
   - The strategy-detail error state, the Wizard and the Blog (while loading) have no `h1`.
   - The 2FA page could not be reached in this setup.
