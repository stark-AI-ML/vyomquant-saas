/**
 * Every public page: one main landmark, and a skip link that can move focus into it.
 */
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import React from 'react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, describe, expect, it } from 'vitest';

import DownloadPage from '../../src/components/download/DownloadPage';
import AboutPage from '../../src/components/features/AboutPage';
import BacktestingPage from '../../src/components/features/BacktestingPage';
import LandingPage from '../../src/components/landing/LandingPage';
import LegalPage from '../../src/components/legal/LegalPage';

const PAGES = {
  '/': LandingPage,
  '/download': DownloadPage,
  '/legal/terms': LegalPage,
  '/features/backtesting': BacktestingPage,
  '/about': AboutPage,
};

afterEach(cleanup);

describe.each(Object.entries(PAGES))('%s', (_route, Page) => {
  it('offers a skip link first, and its target can take focus', () => {
    const { container } = render(<MemoryRouter><Page /></MemoryRouter>);
    const first = container.querySelector('a[href], button');
    expect(first.textContent).toBe('Skip to main content');

    const mains = container.querySelectorAll('main');
    expect(mains).toHaveLength(1);
    expect(first.getAttribute('href')).toBe(`#${mains[0].id}`);
    mains[0].focus();
    expect(document.activeElement).toBe(mains[0]);
  });
});

describe('the mobile menu', () => {
  it('keeps focus off the page it covers, and gives it back on Escape', () => {
    const { container } = render(<MemoryRouter><AboutPage /></MemoryRouter>);
    const main = container.querySelector('main');
    const button = screen.getByRole('button', { name: 'Open navigation menu' });

    fireEvent.click(button);
    expect(main.hasAttribute('inert')).toBe(true);
    expect(container.querySelector('footer').hasAttribute('inert')).toBe(true);

    fireEvent.keyDown(document, { key: 'Escape' });
    expect(main.hasAttribute('inert')).toBe(false);
    expect(document.activeElement).toBe(button);
  });
});
