# Phase 4 — Notifications: inventory, audit and mockup

Route: `/app/notifications`, `components/NotificationCenter.jsx` (736 lines, inline styles on `design/tokens.js`). Below the list it renders `components/NotificationPreferences.jsx` (Tailwind classes), which Profile no longer embeds.

What it shows:
- a header with the unread count, Refresh, **Mark All Read** (the one brand-filled action) and Clear;
- search, an Unread Only toggle and nine category filters;
- the list: a severity icon, title, category chip, unread dot, time, message and a details line (Strategy, Venue, Ticket), with Mark as read and Dismiss buttons;
- the notification preferences switches.

Reads: `GET /api/notifications` and `/api/notifications/settings`.

Writes: mark read, mark all read, delete, delete all, and the preference switches.

**Notification logic, the API and every word on the page are out of scope and unchanged.** This audit is visual and structural only.

**Populated state.** The probe serves fixtures shaped like `tests/unit/pages/notificationCenter.test.jsx` and `tests/unit/components/notificationPreferences.test.jsx`. They are synthetic and in `phase4/notifications/probe-mocks.cjs`: four notifications (two unread, with Strategy, Venue and Ticket details) and the stored preferences. The empty state has no notifications. Real data is **unverified** until the seeded account (plan Q1) exists.

## Findings

| # | Finding |
|---|---|
| NT-1 | **Fonts.** The nine category filters (All, Trade, Strategy…) are prose set in the browser's generic `monospace`. The category chip, the time and the Strategy / Venue details also use the generic `monospace`, not the mono token. |
| NT-2 | **Text in the non-text token.** These are:<br>- the time;<br>- the Strategy / Venue line;<br>- a read notification's message;<br>- the empty-state sentence;<br>- the preferences panel's intro, switch descriptions and closing note.<br><br>All are `content.muted`. axe measures 2.86–3.2:1 in dark and 4.44:1 in light (times and details). |
| NT-3 | **Buttons inside a button.** Each row is itself a button (`role="button"`, to open the notification), and "Mark as read" and "Dismiss" sit inside it. axe flags this as serious (`nested-interactive`): screen readers may not reach or announce the inner buttons. |

Looked at and **not changed here**:
- **Surfaces.** The search, filters and list use `surface.raised`, but no text on them fails, so they are unchanged.
- **One brand-filled action** (Mark All Read). The selected filter is outlined. Both are as plan Q4 wants.
- **The icon-only Mark as read / Dismiss buttons and the search clear button** keep the muted token: they are icons.
- No overflow, and one h1.
- Console errors: 12, the same before and after.

## Mockup (proposed, not yet committed)

| # | Change |
|---|---|
| NT-1 | The category filters move to `token.font.sans`. The category chip, the time (now with tabular figures) and the Strategy / Venue details use `token.font.mono`. |
| NT-2 | The time, the details line and the empty-state sentence move to `content.secondary`. A notification's message is now `content.primary` when unread and `content.secondary` when read (was secondary and muted), so read and unread still differ. The three muted texts in the preferences panel move to `text-content-secondary`. |
| NT-3 | The button role, tab stop and Enter/Space handling move from the whole row to its text block (title, message, details). "Mark as read" and "Dismiss" become its siblings. Clicking the text opens the notification as before; clicking the severity icon or the row's padding no longer does. The row loses its pointer cursor; the text block has it. The text block is named by the title (`aria-labelledby`) and described by the message and details (`aria-describedby`), so a screen reader announces the title, not every word in the block. No visible change. |

### Result of the mockup

| | Before | After |
|---|---|---|
| axe serious/critical, list | dark: color-contrast ×14; light: color-contrast ×5 and nested-interactive ×4 | 0 |
| axe serious/critical, empty | dark: color-contrast ×6 | 0 |
| Brand-filled | Mark All Read | Mark All Read |
| Overflow | 0 | 0 |
| Console errors | 12 | 12 |

Comparisons, before on top: `phase4/notifications/cmp-1440-dark.jpg` and `cmp-1440-light.jpg`. The preferences panel, before on the left: `cmp-prefs-1440.jpg`.
