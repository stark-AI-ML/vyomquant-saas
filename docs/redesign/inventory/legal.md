# Phase 4 — legal pages: inventory, audit, mockup and build

Routes: `/legal/terms`, `/legal/privacy`, `/legal/risk`, `/legal/refund`. All four render
`components/legal/LegalPage.jsx`, and the text comes from `src/legal/documents`. No document
text changes in this step.

Captured at 1440, 390 and 320, in dark and light, against the local dev server (24 combinations).

## Findings

| # | Finding |
|---|---|
| L-1 | **Horizontal overflow on every legal page: 105px at 390, 140px at 320.** The cause is the decorative background glow, a fixed `w-[600px]` blurred circle centred on the page. Its wrapper is `absolute inset-0` but does not clip, so the glow widens the document. |
| L-2 | The *Pending legal review* box fails axe *color-contrast* in light: `text-amber-400` on its own wash is 1.52:1. It also uses raw Tailwind amber rather than tokens. The box is **dev and preview only** (`import.meta.env.MODE !== 'production'`), so customers never see it. After L-1, its long file paths (e.g. `tests/test_legal01_documents_and_acceptance.py`) were the only thing still 32px too wide at 320. |
| L-3 | Prose in monospace, against the Q4 rule: the *VyomQuant Legal* label, the four document tabs and the footer links. The *Version … · effective …* line is a version ID and a date, so it keeps mono. |

## Mockup (approved as shown, 2026-12-22)

| # | Change |
|---|---|
| L-1 | `overflow-hidden` on the glow's wrapper. The glow looks the same; it no longer widens the page. |
| L-2 | The box uses `border-status-warning bg-status-warning-wash`. Its heading becomes `text-content-primary` (the warning token itself is only 4.07:1 on its wash in light). The notes list gets `break-words`. |
| L-3 | `font-mono` is dropped from the label, the tabs and the footer links. |

### Result of the mockup

- **Overflow:** before, 16 of the 24 combinations overflowed (every 390 and 320 one). After, 0.
- **axe serious/critical:** before, 12 combinations (all 12 light ones, one node each: the review-box heading). After, 0 across all 24.
- **Tests:** the related unit tests (lighthouse config and the font and colour guards) pass with the mockup.

Comparisons: `docs/redesign/phase4/legal/cmp-*.jpg`, with before on the left.
`note-after-light.jpg` is the dev-only review box after the change.

## Build verification

| Check | Result |
|---|---|
| `npm run prebuild && npm run build` | pass |
| `npm run lint` | 116 warnings, 0 errors (same as `main`) |
| `npx vitest run` (full) | 254 files: 4,915 passed, 14 skipped, 1 failed. The failure is `portfolioLimitsPanel.test.jsx > saves the whole set`, a component this change does not touch. Its 1s `waitFor` timed out while the build and browser matrix shared the CPU. Run alone, it passed 3 times out of 3 |
| dead-tailwind guard (after the build) | pass |
| Playwright `layout` / `a11y` | 34 passed / 20 passed |
| Matrix: 4 documents × 1440/1280/1024/768/430/390/320 × dark/light × reduced motion on/off (112) | axe serious/critical 0, horizontal overflow 0, one `<h1>` on each |
| Console errors | 2 per load, the local Supabase-config warnings, the same as on `main` |

Not re-measured: landing LCP/CLS and the bundle (no landing code changed).

## Reviewer (separate agent)

No findings at any severity. It confirmed:
- the scope;
- that the token classes exist;
- that `overflow-hidden` clips only the glow, since the content is a sibling.

The longest unbroken strings in the legal sections (`grievance@vyomquant.com`, the CIN) fit at 320 without `break-words`.
