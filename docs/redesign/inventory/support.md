# Phase 4 — Support: inventory, audit and mockup

Route: `/app/support`, `components/SupportCenter.jsx` (974 lines, inline styles on `design/tokens.js`).

Views:
- **My Tickets** (the landing view);
- **Knowledge Base & FAQs**;
- **New Support Request** (the form);
- **ticket detail** (thread and reply).

Reads: `GET /api/support/tickets`, `/api/support/tickets/:id` and `/api/support/faqs`.

Writes: create ticket, add comment, close or reopen ticket.

**Ticket logic, validation, the API and every word on the page are out of scope and unchanged.** This audit is visual only.

**Populated state.** The probe serves fixtures shaped like `tests/unit/pages/supportCenter.test.jsx`. They are synthetic and in `phase4/support/probe-mocks.cjs`:
- three tickets (open/high, in progress/medium, resolved/low);
- one ticket detail with a staff reply and a user reply;
- two FAQs.

The empty state has no tickets. Real data is **unverified** until the seeded account (plan Q1) exists. Below 768px the page is gated, which is unchanged (plan Q2).

## Findings

| # | Finding |
|---|---|
| SP-1 | **Nearly everything is monospace.** 69 inline `fontFamily: "monospace"` declarations, the browser's generic monospace and not the mono token, cover:<br>- the tabs, buttons, filters and inputs;<br>- the ticket subjects and the form labels;<br>- the empty-state text, the ticket description and the thread messages.<br><br>Plan Q4 keeps prose in sans, with mono for figures, codes, IDs and timestamps. |
| SP-2 | **Text set in the non-text token.** These are:<br>- the ticket id (#tkt_1);<br>- the Category / Updated / Created lines;<br>- the Strategy ID / Order ID line;<br>- the comment times;<br>- the character counters;<br>- "No replies yet…" and "This ticket is closed…".<br><br>All of them are `token.content.muted`. axe measures 3.01:1 in dark (list and detail) and flags one node in light (detail). |
| SP-3 | **Cards on the raised surface.** Every card (the filter bar, ticket rows, FAQ items, the form, the detail card, thread messages, the reply box) is `surface.raised`. Over it, the red "OPEN" badge measures 4.44:1 and the destructive "Close Ticket" button fails as well, both in dark. This is the same pattern as Copy Trading and TradingView. |
| SP-4 | **Two brand-filled buttons in the empty state.** The header's "New Support Request" and the empty state's "Create New Ticket" are both brand-filled (plan Q4: one primary per page). |

Looked at and **not changed here**:
- **The file's inline-style structure.** Moving it onto `ds/` components (Tabs, Panel, Field, StatusBadge) would be a rewrite. The brief says to improve, not rewrite, so this pass changes token values only.
- **The page inset.** It has its own 24px padding; unchanged.
- **Cards now match the page.** The page container is itself `surface.panel`, so after SP-3 the cards are outlined by their borders rather than lifted (raised on panel was 1.06:1 in dark before, so little is lost). Approved as shown.
- **Ticket-row hover (an existing bug, a follow-up).** The row's inline `border` overrides its `hover:border-brand/40` class, so hovering a row shows nothing. This change didn't cause it.
- **The disabled "Send Reply" button.** Its muted fill is a disabled state, which contrast rules exempt.
- No overflow, and one h1.
- Console errors: 22, the same before and after.

## Mockup (proposed, not yet committed)

| # | Change |
|---|---|
| SP-1 | 52 declarations move to `token.font.sans`: tabs, buttons, filters, form labels and inputs, headings, subjects, descriptions, messages and empty-state text. The other 17 use `token.font.mono` in place of the generic `monospace`: ticket ids, timestamps, the Strategy ID / Order ID line and its inputs, the character counters, and the status, priority, NEW REPLY, STAFF and FAQ-category chips (as in `ds/StatusBadge`). |
| SP-2 | The 11 text uses of `token.content.muted` become `token.content.secondary`. Icons and the disabled-button fill keep muted. |
| SP-3 | The 12 cards move from `surface.raised` to `surface.panel` (the token file's "cards, panels") and keep their borders. Inputs inside them keep `surface.inset`. |
| SP-4 | "Create New Ticket" in the empty state becomes outlined (brand wash, brand border, brand text). The header's "New Support Request" stays the one brand-filled button. Same label and action. |

### Result of the mockup

| | Before | After |
|---|---|---|
| axe serious/critical, list | color-contrast, dark | 0 |
| axe serious/critical, ticket detail (one-off run, 1440) | dark 9 (muted text, OPEN badge, Close Ticket); light 1 | 0 / 0 |
| Brand-filled, empty state | 2 | 1 |
| Overflow | 0 | 0 |
| Console errors | 22 | 22 |

Comparisons, before on top: `phase4/support/cmp-1440.jpg` (list, dark), `cmp-1440-light.jpg`, `cmp-detail-1440.jpg` (ticket detail) and `cmp-empty-1440.jpg` (empty state).
