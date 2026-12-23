/**
 * F2: the portfolio-limits panel on Risk Settings. The server enforces the limits; this
 * file pins what the panel sends and what it shows.
 */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';

const { risk } = vi.hoisted(() => ({
  risk: {
    getPortfolioLimits: vi.fn(),
    getPortfolio: vi.fn(),
    updatePortfolioLimits: vi.fn(),
  },
}));

vi.mock('../../src/api', () => ({ api: { risk }, isAuthenticated: () => false }));

import PortfolioLimitsPanel, { formFromLimits, limitsFromForm } from '../../src/components/PortfolioLimitsPanel';

const NONE = { max_total_exposure_usd: null, max_daily_loss_usd: null, max_asset_concentration_pct: null };
const BOOK = {
  limits: NONE,
  paper: { exposure_usd: 1800, daily_loss_usd: 25, exposure_by_asset: { BTC: 1200, ETH: 600 } },
  live: { exposure_usd: 0, daily_loss_usd: 0, exposure_by_asset: {} },
};

beforeEach(() => {
  risk.getPortfolioLimits.mockResolvedValue({ available: true, limits: { ...NONE, max_daily_loss_usd: 250 } });
  risk.getPortfolio.mockResolvedValue(BOOK);
  risk.updatePortfolioLimits.mockImplementation(async (body) => ({ available: true, limits: body }));
});

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

describe('limitsFromForm', () => {
  it('turns blanks into null (no limit) and numbers into numbers', () => {
    expect(limitsFromForm({ max_total_exposure_usd: '5000', max_daily_loss_usd: '', max_asset_concentration_pct: ' 40 ' }))
      .toEqual({ body: { max_total_exposure_usd: 5000, max_daily_loss_usd: null, max_asset_concentration_pct: 40 } });
  });

  it('refuses zero, negatives, text and a share above 100', () => {
    expect(limitsFromForm({ max_total_exposure_usd: '0' }).error).toMatch(/positive/);
    expect(limitsFromForm({ max_daily_loss_usd: '-1' }).error).toMatch(/positive/);
    expect(limitsFromForm({ max_daily_loss_usd: 'abc' }).error).toMatch(/positive/);
    expect(limitsFromForm({ max_total_exposure_usd: '10', max_asset_concentration_pct: '101' }).error).toMatch(/100/);
  });

  it('refuses a single-asset limit without an exposure limit, as the server does', () => {
    expect(limitsFromForm({ max_asset_concentration_pct: '40' }).error).toMatch(/total exposure/);
  });

  it('round-trips the stored limits', () => {
    expect(formFromLimits({ ...NONE, max_daily_loss_usd: 250 }))
      .toEqual({ max_total_exposure_usd: '', max_daily_loss_usd: '250', max_asset_concentration_pct: '' });
  });
});

/**
 * The form is on screen just before the stored limits are copied into it. Anything typed in that
 * gap is overwritten, so wait for the stored figure before typing.
 */
const renderLoaded = async () => {
  render(<PortfolioLimitsPanel />);
  await waitFor(() => expect(screen.getByLabelText(/Daily loss/).value).toBe('250'));
};

describe('PortfolioLimitsPanel', () => {
  it('shows the stored limits and both books', async () => {
    render(<PortfolioLimitsPanel />);
    // The field is on screen before the stored value arrives.
    const dailyLoss = await screen.findByLabelText(/Daily loss/);
    await waitFor(() => expect(dailyLoss.value).toBe('250'));
    expect(screen.getByLabelText(/Total exposure/).value).toBe('');
    expect(screen.getByText('Paper bots')).toBeTruthy();
    expect(screen.getByText('Live bots')).toBeTruthy();
    expect(screen.getByLabelText('Paper bots exposure by asset').textContent).toMatch('BTC');
  });

  it('saves the whole set', async () => {
    await renderLoaded();
    fireEvent.change(screen.getByLabelText(/Total exposure/), { target: { value: '5000' } });
    fireEvent.change(screen.getByLabelText(/One asset/), { target: { value: '40' } });
    fireEvent.click(screen.getByRole('button', { name: /Save portfolio limits/ }));
    await waitFor(() => expect(risk.updatePortfolioLimits).toHaveBeenCalledTimes(1));
    expect(risk.updatePortfolioLimits).toHaveBeenCalledWith({
      max_total_exposure_usd: 5000, max_daily_loss_usd: 250, max_asset_concentration_pct: 40,
    });
    expect((await screen.findByRole('status')).textContent).toMatch('Portfolio limits saved.');
  });

  it('does not send an invalid set', async () => {
    await renderLoaded();
    fireEvent.change(screen.getByLabelText(/One asset/), { target: { value: '40' } });
    fireEvent.click(screen.getByRole('button', { name: /Save portfolio limits/ }));
    expect((await screen.findByRole('alert')).textContent).toMatch(/total exposure/);
    expect(risk.updatePortfolioLimits).not.toHaveBeenCalled();
  });

  it("shows the server's refusal", async () => {
    risk.updatePortfolioLimits.mockRejectedValue({ getUserMessage: () => 'Portfolio limits are not available yet.' });
    await renderLoaded();
    fireEvent.change(screen.getByLabelText(/Total exposure/), { target: { value: '100' } });
    fireEvent.click(screen.getByRole('button', { name: /Save portfolio limits/ }));
    expect((await screen.findByRole('alert')).textContent).toMatch('Portfolio limits are not available yet.');
  });

  it('says so before the table exists, and offers no form', async () => {
    risk.getPortfolioLimits.mockResolvedValue({ available: false, limits: null });
    render(<PortfolioLimitsPanel />);
    expect(await screen.findByText('Portfolio limits are not available yet.')).toBeTruthy();
    expect(screen.queryByRole('button', { name: /Save portfolio limits/ })).toBeNull();
  });
});

describe('Phase 4 (risk) — hints, the save button and the placeholder', () => {
  // R-1: `content-muted` is not a text token; the hints failed contrast at 3.2:1.
  it('sets the field hints in a text colour', async () => {
    render(<PortfolioLimitsPanel />);
    const hint = await screen.findByText(/Cost of everything your bots hold/);
    expect(hint.className).toMatch(/\btext-content-secondary\b/);
    expect(hint.className).not.toMatch(/\btext-content-muted\b/);
  });

  // R-2: the page header's "Save Changes" is the one brand-filled action.
  it('renders "Save portfolio limits" as a secondary button', async () => {
    render(<PortfolioLimitsPanel />);
    const button = await screen.findByRole('button', { name: /Save portfolio limits/ });
    expect(button.getAttribute('data-ds-intent')).toBe('secondary');
  });

  // R-3: "No limit" is prose; a typed figure stays mono.
  it('sets the "No limit" placeholder in sans while values stay mono', async () => {
    render(<PortfolioLimitsPanel />);
    const input = await screen.findByLabelText(/Total exposure/);
    expect(input.className).toMatch(/\bfont-mono\b/);
    expect(input.className).toMatch(/placeholder:font-sans/);
  });
});
