/**
 * Phase 4 (Dashboard) — the two shared-component changes it made.
 *
 * D-4: `ds/DataTable`'s sideways-scroll box joins the tab order ONLY while it overflows,
 *      so a keyboard user can scroll a wide table and a table that fits gains no tab stop.
 * D-2: `ds/Alert`'s action takes its own row below `sm`, so on a phone it no longer
 *      squeezes the message into a narrow column.
 */
import React from 'react';
import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';

import DataTable from '../../../src/components/ds/DataTable';
import { Alert } from '../../../src/components/ds/Alert';
import { useScrollOverflow } from '../../../src/components/ds/useScrollOverflow';

const COLUMNS = [
  { key: 'market', header: 'Market', align: 'text', format: 'symbol', priority: 1 },
  { key: 'pnl', header: 'P&L', align: 'numeric', priority: 1 },
];
const ROWS = [{ id: 'a', market: 'BTC/USDT', pnl: 12.5 }];

const scrollBox = () => document.querySelector('table').parentElement;

/** jsdom lays nothing out; give every element the widths a real browser would measure. */
function withWidths(scrollWidth, clientWidth, fn) {
  const sw = Object.getOwnPropertyDescriptor(HTMLElement.prototype, 'scrollWidth');
  const cw = Object.getOwnPropertyDescriptor(HTMLElement.prototype, 'clientWidth');
  Object.defineProperty(HTMLElement.prototype, 'scrollWidth', { configurable: true, get: () => scrollWidth });
  Object.defineProperty(HTMLElement.prototype, 'clientWidth', { configurable: true, get: () => clientWidth });
  try {
    fn();
  } finally {
    if (sw) Object.defineProperty(HTMLElement.prototype, 'scrollWidth', sw);
    if (cw) Object.defineProperty(HTMLElement.prototype, 'clientWidth', cw);
  }
}

afterEach(cleanup);

describe('DataTable — the scroll box is focusable only while it overflows (Phase 4, D-4)', () => {
  it('a table that fits gains no tab stop', () => {
    withWidths(300, 300, () => {
      render(<DataTable caption="Open positions" columns={COLUMNS} rows={ROWS} />);
    });
    expect(scrollBox().hasAttribute('tabindex')).toBe(false);
    expect(scrollBox().getAttribute('role')).toBe(null);
  });

  it('a table wider than its box is a focusable region named by the caption', () => {
    withWidths(900, 300, () => {
      render(<DataTable caption="Open positions" columns={COLUMNS} rows={ROWS} />);
    });
    expect(scrollBox().getAttribute('tabindex')).toBe('0');
    expect(screen.getByRole('region', { name: 'Open positions' })).toBe(scrollBox());
  });
});

describe('Alert — the action wraps under the text on a phone (Phase 4, D-2)', () => {
  it('the action row takes the full width below sm and returns beside the text from sm', () => {
    render(
      <MemoryRouter>
        <Alert severity="warning" title="Risk circuit breaker triggered" action={{ label: 'Review Risk Settings', to: '/app/risk' }}>
          The engine reports the breaker is no longer armed.
        </Alert>
      </MemoryRouter>,
    );
    const actionRow = screen.getByRole('link', { name: 'Review Risk Settings' }).parentElement;
    for (const cls of ['basis-full', 'order-last', 'pl-[22px]', 'sm:basis-auto', 'sm:order-none', 'sm:pl-0']) {
      expect(actionRow.classList.contains(cls)).toBe(true);
    }
    const alert = actionRow.parentElement;
    expect(alert.classList.contains('flex-wrap')).toBe(true);
    expect(alert.classList.contains('sm:flex-nowrap')).toBe(true);
  });
});


function VerticalBox() {
  const [ref, scrolls] = useScrollOverflow('y');
  return <ul ref={ref} data-testid="box" data-scrolls={String(scrolls)}><li>one</li></ul>;
}

function withHeights(scrollHeight, clientHeight, fn) {
  const sh = Object.getOwnPropertyDescriptor(HTMLElement.prototype, 'scrollHeight');
  const ch = Object.getOwnPropertyDescriptor(HTMLElement.prototype, 'clientHeight');
  Object.defineProperty(HTMLElement.prototype, 'scrollHeight', { configurable: true, get: () => scrollHeight });
  Object.defineProperty(HTMLElement.prototype, 'clientHeight', { configurable: true, get: () => clientHeight });
  try {
    fn();
  } finally {
    if (sh) Object.defineProperty(HTMLElement.prototype, 'scrollHeight', sh);
    if (ch) Object.defineProperty(HTMLElement.prototype, 'clientHeight', ch);
  }
}

describe('useScrollOverflow — the vertical case (Phase 4, D-4: the Dashboard strategy list)', () => {
  it('reports false when the content fits and true when it is taller than the box', () => {
    withHeights(200, 200, () => render(<VerticalBox />));
    expect(screen.getByTestId('box').getAttribute('data-scrolls')).toBe('false');
    cleanup();
    withHeights(800, 288, () => render(<VerticalBox />));
    expect(screen.getByTestId('box').getAttribute('data-scrolls')).toBe('true');
  });
});

describe('DataTable — a sticky-header table that only scrolls vertically (Phase 4, D-4 review)', () => {
  it('is focusable when it is taller than its box, even if it fits sideways', () => {
    withWidths(300, 300, () => {
      withHeights(900, 300, () => {
        render(<DataTable caption="Trades" columns={COLUMNS} rows={ROWS} stickyHeader />);
      });
    });
    expect(screen.getByRole('region', { name: 'Trades' }).getAttribute('tabindex')).toBe('0');
  });

  it('without a sticky header, vertical overflow alone does not add a tab stop', () => {
    withWidths(300, 300, () => {
      withHeights(900, 300, () => {
        render(<DataTable caption="Trades" columns={COLUMNS} rows={ROWS} />);
      });
    });
    expect(scrollBox().hasAttribute('tabindex')).toBe(false);
  });
});
