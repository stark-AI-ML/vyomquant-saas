/**
 * @fileoverview Notification Center (`/app/notifications`) — the first test that mounts it.
 *
 * WHY THIS FILE EXISTS
 * ====================
 * `components/NotificationCenter.jsx` is 735 lines on a live route, reached from the bell in
 * `shell/AccountMenu.jsx`, and nothing in the suite rendered it. The only references were a
 * path string in `shell/navigation.test.js` and guard source-scans — the same gap
 * `pages/SupportCenter.jsx` and `components/FirstTradeWizard.jsx` had, and in both of those the
 * first render test found a real defect immediately.
 *
 * THE DEFECT THIS FILE PINS, AND WHY IT IS THE WORST OF THE THREE
 * ==============================================================
 * `fetchNotifications` sets `error` and leaves `notifications` at `[]`. The error banner and
 * the feed are independent, so a FAILED read renders the banner AND the empty state together.
 * The empty state's own copy is:
 *
 *     No Notifications
 *     Your quantitative trading systems and risk engines are running normally.
 *
 * That sentence is an affirmative claim about system health, made at the moment the platform
 * has just failed to read its own notification feed. `SupportCenter.jsx` said "you have no
 * tickets" and `FirstTradeWizard.jsx` crashed; this one reassures a trader that their risk
 * engines are fine on the strength of a read that did not complete. On a platform that routes
 * real orders, that is the worst of the three.
 *
 * `unread_count` has the same shape: `setUnreadCount(data.unread_count || 0)`, so a failed read
 * leaves the count at 0 and the badge silently disappears rather than going unknown.
 *
 * WHAT THIS PINS, AND WHAT IT DELIBERATELY DOES NOT
 * =================================================
 * Behaviour and the words a reader sees. Nothing about pixel sizes — this file still has 17
 * absolute sizes in `absolute-font-sizes.budget.js` and a test pinning `fontSize: 12` would
 * have to be deleted by that commit.
 *
 * `wsClient` is stubbed rather than mocked loosely: the component calls `subscribe` and reads
 * `connectionStatus`, and an unstubbed `subscribe` returning `undefined` makes the cleanup in
 * its `useEffect` throw on unmount, which surfaces as an unhandled error with every test still
 * reporting as passed. `subscribe` therefore returns an unsubscribe function.
 *
 * The api mock declares `isAuthenticated`, per the ratchet that made PR #393 necessary.
 */

import React from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';

import NotificationCenter from '../../../src/components/NotificationCenter';
import { api } from '../../../src/api';
import { token } from '../../../src/design/tokens';

vi.mock('../../../src/api', () => ({
  api: {
    notifications: {
      list: vi.fn(),
      markRead: vi.fn(),
      markAllRead: vi.fn(),
      delete: vi.fn(),
      deleteAll: vi.fn(),
    },
  },
  isAuthenticated: () => false,
}));

vi.mock('../../../src/websocketClient', () => ({
  default: {
    // Returns an unsubscribe function. See the docblock: without it the effect cleanup throws
    // on unmount and lands as an unhandled error while every test still reports as passed.
    subscribe: vi.fn(() => () => {}),
    connectionStatus: 'disconnected',
  },
}));

/** One notification, shaped as `GET /api/notifications` returns it. */
const notification = (overrides = {}) => ({
  id: 'n-1',
  title: 'Drawdown stop armed on BTCUSDT',
  message: 'The position cap was reached and the strategy was halted.',
  category: 'risk',
  read: false,
  created_at: '2026-11-22T10:00:00Z',
  ...overrides,
});

const mount = () =>
  render(
    <MemoryRouter>
      <NotificationCenter />
    </MemoryRouter>,
  );

describe('Notification Center: the route renders, and says what the read returned', () => {
  beforeEach(() => vi.clearAllMocks());
  afterEach(() => cleanup());

  it('mounts without throwing and issues exactly one read', async () => {
    api.notifications.list.mockResolvedValue({ items: [], unread_count: 0 });

    mount();

    await waitFor(() => expect(screen.getByText('Notifications')).toBeDefined());
    expect(api.notifications.list).toHaveBeenCalledTimes(1);
  });

  it('renders a returned notification with its title and message', async () => {
    api.notifications.list.mockResolvedValue({ items: [notification()], unread_count: 1 });

    mount();

    await waitFor(() =>
      expect(screen.getByText(/Drawdown stop armed on BTCUSDT/)).toBeDefined(),
    );
    expect(document.body.textContent).toMatch(/The position cap was reached/);
  });

  it('reports a genuinely empty feed as empty', async () => {
    api.notifications.list.mockResolvedValue({ items: [], unread_count: 0 });

    mount();

    await waitFor(() => expect(screen.getByText('No Notifications')).toBeDefined());

    // An empty feed says it is empty, and nothing more. It used to say the trading systems and
    // risk engines were "running normally" — a health claim this component has no evidence for,
    // even on a successful read.
    expect(document.body.textContent).toMatch(/You have no notifications yet/);
    expect(document.body.textContent).not.toMatch(/running normally/);
    expect(document.body.textContent).not.toMatch(/Failed to load notifications/);
  });

  // ---------------------------------------------------------------------------
  // A failed read is not an empty feed, and must not reassure anybody
  // ---------------------------------------------------------------------------

  it('does not claim the risk engines are running normally when the read failed', async () => {
    api.notifications.list.mockRejectedValue(new Error('upstream 503'));

    mount();

    await waitFor(() =>
      expect(screen.getByText(/Failed to load notifications/)).toBeDefined(),
    );

    // The assertion this file exists for. "Your quantitative trading systems and risk engines
    // are running normally" is a claim about the system, and a read that threw is not evidence
    // for it. A trader reading that sentence beside a failure banner is being told two
    // contradictory things, and the reassuring one is the more legible.
    expect(document.body.textContent).not.toMatch(/running normally/);
  });

  it('does not report an empty feed when the read failed', async () => {
    api.notifications.list.mockRejectedValue(new Error('upstream 503'));

    mount();

    await waitFor(() =>
      expect(screen.getByText(/Failed to load notifications/)).toBeDefined(),
    );

    expect(document.body.textContent).not.toMatch(/No Notifications/);
  });

  it('keeps its own frame when the read fails, so the user is not stranded', async () => {
    api.notifications.list.mockRejectedValue(new Error('upstream 503'));

    mount();

    await waitFor(() =>
      expect(screen.getByText(/Failed to load notifications/)).toBeDefined(),
    );

    // The heading and the search affordance survive a failed read.
    expect(screen.getByText('Notifications')).toBeDefined();
    expect(document.querySelector('input[placeholder="Search notifications..."]')).not.toBeNull();
  });

  it('tolerates a response with no items key rather than throwing on it', async () => {
    // `setNotifications(data.items || [])` is the page's own defence, and this file is about to
    // be rewritten by a typography pass, so the fragility is worth pinning.
    api.notifications.list.mockResolvedValue({});

    mount();

    await waitFor(() => expect(screen.getByText('No Notifications')).toBeDefined());
  });
});

/*
  Phase 4 redesign (docs/redesign/inventory/notifications.md). NT-1 fonts, NT-2 text contrast,
  NT-3 no buttons nested inside the row's open button. No wording or logic changes.
*/
describe('Notification Center, Phase 4: fonts, contrast and no nested buttons', () => {
  // Compared through the browser's own normalisation, so a change to the font stacks or
  // variable names in design/tokens.js does not break these.
  const norm = (prop, value) => {
    const el = document.createElement('span');
    el.style[prop] = value;
    return el.style[prop];
  };
  const SANS = norm('fontFamily', token.font.sans);
  const MONO = norm('fontFamily', token.font.mono);
  const PRIMARY = norm('color', token.content.primary);
  const SECONDARY = norm('color', token.content.secondary);
  // Old enough that the row shows a date, not "3d ago".
  const CREATED = '2020-01-15T10:00:00Z';

  beforeEach(() => {
    vi.clearAllMocks();
    api.notifications.markRead.mockResolvedValue({});
    api.notifications.list.mockResolvedValue({
      items: [
        notification({ created_at: CREATED, exchange: 'binance' }),
        notification({ id: 'n-2', title: 'Key rotated', message: 'The old key was revoked.', read: true, created_at: CREATED }),
      ],
      unread_count: 1,
    });
  });

  afterEach(() => {
    cleanup();
  });

  it('NT-1: sets the category filters in sans, and the time and details in mono', async () => {
    mount();
    await screen.findByText('Drawdown stop armed on BTCUSDT');
    expect(screen.getByRole('button', { name: 'Trade' }).style.fontFamily).toBe(SANS);
    const [time] = screen.getAllByText(new Date(CREATED).toLocaleDateString());
    expect(time.style.fontFamily).toBe(MONO);
    expect(screen.getByText(/Venue: BINANCE/).style.fontFamily).toBe(MONO);
  });

  it('NT-2: sets the time and details in the readable secondary colour', async () => {
    mount();
    await screen.findByText('Drawdown stop armed on BTCUSDT');
    const [time] = screen.getAllByText(new Date(CREATED).toLocaleDateString());
    expect(time.style.color).toBe(SECONDARY);
    expect(screen.getByText(/Venue: BINANCE/).parentElement.style.color).toBe(SECONDARY);
  });

  it('NT-2: keeps read and unread messages apart without the non-text muted colour', async () => {
    mount();
    const unread = await screen.findByText('The position cap was reached and the strategy was halted.');
    expect(unread.style.color).toBe(PRIMARY);
    expect(screen.getByText('The old key was revoked.').style.color).toBe(SECONDARY);
  });

  it('NT-3: opens from the text block, with Mark as read and Dismiss beside it, not inside it', async () => {
    mount();
    const title = await screen.findByText('Drawdown stop armed on BTCUSDT');
    const open = title.closest('[role="button"]');
    expect(open).not.toBeNull();
    expect(within(open).queryAllByRole('button')).toHaveLength(0);
    const markRead = screen.getByTitle('Mark as read');
    expect(open.contains(markRead)).toBe(false);
    fireEvent.click(open);
    await waitFor(() => expect(api.notifications.markRead).toHaveBeenCalledWith('n-1'));
  });

  it('NT-3: names the open button by the title and describes it by the message, and opens on Enter', async () => {
    mount();
    const open = await screen.findByRole('button', { name: 'Drawdown stop armed on BTCUSDT' });
    expect(open.getAttribute('aria-describedby')).toMatch(/-message .*-details$/);
    fireEvent.keyDown(open, { key: 'Enter' });
    await waitFor(() => expect(api.notifications.markRead).toHaveBeenCalledWith('n-1'));
  });
});
