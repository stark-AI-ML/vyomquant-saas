# Phase 4 — legal pages: inventory, audit and mockup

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

## Mockup (proposed, not yet committed)

| # | Change |
|---|---|
| L-1 | `overflow-hidden` on the glow's wrapper. The glow looks the same; it no longer widens the page. |
| L-2 | The box uses `border-status-warning bg-status-warning-wash`. Its heading becomes `text-content-primary` (the warning token itself is only 4.07:1 on its wash in light). The notes list gets `break-words`. |
| L-3 | `font-mono` is dropped from the label, the tabs and the footer links. |

### Result of the mockup

- **Overflow:** before, 16 of the 24 combinations overflowed (every 390 and 320 one). After, 0.
- **axe serious/critical:** before, 4 (the light 1440 combinations; the light 390/320 ones are counted under overflow). After, 0 across all 24.
- **Tests:** the related unit tests (lighthouse config and the font and colour guards) pass with the mockup.

Comparisons: `docs/redesign/phase4/legal/cmp-*.jpg`, with before on the left.
`note-after-light.jpg` is the dev-only review box after the change.
