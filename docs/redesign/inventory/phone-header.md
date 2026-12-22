# Phone header: title first (PT-4)

This change was found in the Paper Trading audit (`paper-trading.md`, PT-4) and approved on 2026-12-22 as its own PR: "title first, controls scroll".

## Problem

Below 768px, `ds/PageHeader` let the title yield to the controls beside it. At 390, five of the six read-only pages cut their `h1`, for example "Paper …". This was measured with every API refused. The header's fixed 64px height is a requirement (2.2) that route transitions depend on, so the title can't simply wrap onto more lines.

## Change

- **`ds/PageHeader`, below `md` only:**
  - The title column no longer shrinks. It takes its natural width, capped at the full width minus 3rem, so an icon button stays reachable.
  - The controls beside it keep scrolling inside whatever space is left. That was already their behaviour (MOBILE-RO-03).
  - Without a breadcrumb, the title row may wrap, so a chip that doesn't fit (an environment chip) drops under the title instead of cutting it. With a breadcrumb the row stays on one line: a wrapped row measured 4px past the 64px block there.
  - At `md` and wider, every class reverts to what it was before.
- **Paper Trading:** on a phone, the price-stream chip moves to `PageHeader`'s existing phone row, in exactly one slot, as Dashboard and Trade History already do. Without the move it would scroll out of view.

## Result (offline state, six read-only routes)

| Route | Title cut at 390, before | Title cut at 390, after |
|---|---|---|
| Dashboard | yes | no (still cut at 320) |
| Live Trading | no | no |
| Paper Trading | yes | no |
| Strategies | yes | no |
| Trade History | yes | no |
| Signal Trace | yes | no |

**Still cut:**
- Dashboard at 320, where "Command Center" plus the environment chip doesn't fit even when wrapped.
- Signal Trace's detail route below 768, which has a breadcrumb and so doesn't wrap.

**Controls that now scroll more:** on Strategies and Trade History, the disabled actions and their written reasons sit further to the right. They can still be reached by scrolling the header's control row.

## Verification

- **Build:** passes.
- **Lint:** 116 warnings, the same as `main`.
- **vitest:** 4,912 passed and 14 skipped. That includes 2 new `PageHeader` tests, which fail without the change.
- **Playwright:** `layout` 34 passed; `a11y` 20 passed.
- **Matrix:** six routes at 1440, 1280, 1024, 768, 430, 390 and 320, in dark and light, with reduced motion on and off.
  - 0 horizontal overflow.
  - The header is 64px everywhere.
  - axe is clean, apart from the 22 Paper Trading contrast nodes that #619 fixes; this branch started from the older `main`. After `main` (with #619) was merged in, Paper Trading at 320, 390 and 1440 shows 0 axe serious or critical, 0 overflow, the full title, and the stream chip in the phone row (`paper-trading-390-dark-merged.jpg`).
- **Screenshots:** phone captures in `phase4/phone-header/`, with the full table in `matrix.txt`.
- **Reviewer agent:** no high or medium findings. Its one low finding, a comment left behind when the chip moved, is fixed.
- **Unverified:** populated states (Q1).
