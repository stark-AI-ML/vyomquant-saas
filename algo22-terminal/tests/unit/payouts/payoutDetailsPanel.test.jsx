/** PAY-AUTO-01: the payout-details form sends only what the chosen method needs, and shows masked details back. */
import { describe, expect, it, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor, within } from '@testing-library/react';

const payouts = vi.hoisted(() => ({
  getBeneficiary: vi.fn(),
  saveBeneficiary: vi.fn(),
  getHistory: vi.fn(),
  admin: {},
}));
vi.mock('../../../src/api', () => ({ api: { payouts }, isAuthenticated: () => false }));

import PayoutDetailsPanel, { formatMinor } from '../../../src/components/payouts/PayoutDetailsPanel';

const SAVED_BANK = {
  configured: true,
  method: 'bank_account',
  account_holder_name: 'Asha Creator',
  bank_account_last4: '9012',
  bank_ifsc: 'HDFC0001234',
  vpa: null,
  pan_on_file: true,
  pan_last4: '234F',
  details_changed_at: '2026-11-01T00:00:00Z',
  eligible_for_payouts_from: '2026-11-03T00:00:00Z',
};

beforeEach(() => {
  payouts.getBeneficiary.mockReset();
  payouts.saveBeneficiary.mockReset();
  payouts.getHistory.mockReset();
  payouts.getHistory.mockResolvedValue({ payouts: [] });
});

describe('PayoutDetailsPanel', () => {
  it('opens the form when no details are on file and saves bank details without UPI fields', async () => {
    payouts.getBeneficiary.mockResolvedValue({ configured: false });
    payouts.saveBeneficiary.mockResolvedValue(SAVED_BANK);
    render(<PayoutDetailsPanel />);
    await screen.findByTestId('payout-form');

    fireEvent.change(screen.getByLabelText('Account holder name'), { target: { value: ' Asha Creator ' } });
    fireEvent.change(screen.getByLabelText('Account number'), { target: { value: '1234 5678 9012' } });
    fireEvent.change(screen.getByLabelText('IFSC'), { target: { value: 'hdfc0001234' } });
    fireEvent.change(screen.getByLabelText(/PAN/), { target: { value: 'abcde1234f' } });
    fireEvent.click(screen.getByRole('button', { name: 'Save payout details' }));

    await waitFor(() => expect(payouts.saveBeneficiary).toHaveBeenCalledTimes(1));
    expect(payouts.saveBeneficiary).toHaveBeenCalledWith({
      method: 'bank_account',
      account_holder_name: 'Asha Creator',
      account_number: '123456789012',
      ifsc: 'HDFC0001234',
      pan: 'ABCDE1234F',
    });
    const summary = await screen.findByTestId('payout-summary');
    expect(summary.textContent).toMatch(/ending 9012/);
    expect(summary.textContent).not.toMatch(/123456789012/);
    expect(screen.getByTestId('payout-notice').textContent).toMatch(/48 hours/);
  });

  it('sends a UPI ID when UPI is chosen', async () => {
    payouts.getBeneficiary.mockResolvedValue({ configured: false });
    payouts.saveBeneficiary.mockResolvedValue({ ...SAVED_BANK, method: 'vpa', vpa: 'asha@okhdfc', pan_on_file: false });
    render(<PayoutDetailsPanel />);
    await screen.findByTestId('payout-form');
    fireEvent.click(screen.getByLabelText('UPI ID', { selector: 'input[type="radio"]' }));
    fireEvent.change(screen.getByLabelText('Account holder name'), { target: { value: 'Asha Creator' } });
    fireEvent.change(screen.getByLabelText('UPI ID', { selector: '#payout-vpa' }), { target: { value: ' asha@okhdfc ' } });
    fireEvent.click(screen.getByRole('button', { name: 'Save payout details' }));
    await waitFor(() => expect(payouts.saveBeneficiary).toHaveBeenCalledWith({
      method: 'vpa', account_holder_name: 'Asha Creator', vpa: 'asha@okhdfc',
    }));
  });

  it('shows the server refusal and keeps the form open', async () => {
    payouts.getBeneficiary.mockResolvedValue({ configured: false });
    payouts.saveBeneficiary.mockRejectedValue({ response: { status: 422, data: { detail: 'IFSC must look like ABCD0123456.' } } });
    render(<PayoutDetailsPanel />);
    await screen.findByTestId('payout-form');
    fireEvent.change(screen.getByLabelText('Account holder name'), { target: { value: 'Asha Creator' } });
    fireEvent.change(screen.getByLabelText('Account number'), { target: { value: '123456789' } });
    fireEvent.change(screen.getByLabelText('IFSC'), { target: { value: 'HDFC1234' } });
    fireEvent.click(screen.getByRole('button', { name: 'Save payout details' }));
    expect((await screen.findByTestId('payout-notice')).textContent).toMatch(/IFSC/);
    expect(screen.getByTestId('payout-form')).toBeDefined();
  });

  it('shows saved details masked and the payout history with its bank reference', async () => {
    payouts.getBeneficiary.mockResolvedValue(SAVED_BANK);
    payouts.getHistory.mockResolvedValue({
      payouts: [{ kind: 'creator', id: 'p1', amount_minor: 175770, currency: 'INR', status: 'paid',
        created_at: '2026-11-20T10:00:00Z', utr: 'UTR123' }],
    });
    render(<PayoutDetailsPanel />);
    expect((await screen.findByTestId('payout-summary')).textContent).toMatch(/On file, ending 234F/);
    const table = await screen.findByTestId('payout-history');
    expect(table.textContent).toMatch(/Marketplace earnings/);
    expect(table.textContent).toMatch(/UTR123/);
    expect(table.textContent).toMatch(/Paid/);
    expect(screen.queryByTestId('payout-form')).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: 'Change' }));
    expect(screen.getByLabelText('Account number').value).toBe('');
    expect(screen.getByLabelText('IFSC').value).toBe('HDFC0001234');
  });

  it('shows the INR amount and rate for a payout owed in another currency', async () => {
    payouts.getBeneficiary.mockResolvedValue(SAVED_BANK);
    payouts.getHistory.mockResolvedValue({
      payouts: [{ kind: 'referral', id: 'r1', amount_minor: 4000, currency: 'EUR', status: 'paid',
        created_at: '2026-11-20T10:00:00Z', utr: 'UTR9', sent_amount_minor: 365000, sent_currency: 'INR',
        fx_rate: 91.25, fx_rate_at: '2026-11-20T10:00:00Z' }],
    });
    render(<PayoutDetailsPanel />);
    const fx = await screen.findByTestId('payout-fx-r1');
    expect(fx.textContent).toMatch(/3,650\.00/);
    expect(fx.textContent).toMatch(/91\.25 per EUR/);
  });

  it('formats minor units', () => {
    expect(formatMinor(175770, 'INR')).toMatch(/1,757\.70/);
  });
});

/*
  Phase 4 redesign (docs/redesign/inventory/profile.md). Visual only: P-1 helper text and header
  colour, P-2 figures in mono and amounts right-aligned. No payout logic or wording changes.
*/
describe('PayoutDetailsPanel, Phase 4: contrast and figures', () => {
  const SECONDARY = 'var(--color-content-secondary)';

  it('P-1: sets the helper text and the history header in the readable secondary colour', async () => {
    payouts.getBeneficiary.mockResolvedValue(SAVED_BANK);
    render(<PayoutDetailsPanel />);
    const empty = await screen.findByText('No payouts yet.');
    expect(empty.style.color).toBe(SECONDARY);
    expect(screen.getByText(/paid here automatically each week/).style.color).toBe(SECONDARY);
  });

  it('P-2: sets dates, amounts and bank references in mono, amounts right-aligned, the FX line in sans', async () => {
    payouts.getBeneficiary.mockResolvedValue(SAVED_BANK);
    payouts.getHistory.mockResolvedValue({
      payouts: [{ kind: 'referral', id: 'r1', amount_minor: 4000, currency: 'EUR', status: 'paid',
        created_at: '2026-11-20T10:00:00Z', utr: 'UTR9', sent_amount_minor: 365000, sent_currency: 'INR',
        fx_rate: 91.25, fx_rate_at: '2026-11-20T10:00:00Z' }],
    });
    render(<PayoutDetailsPanel />);
    const table = await screen.findByTestId('payout-history');
    expect(table.querySelector('thead tr').style.color).toBe(SECONDARY);
    const header = within(table).getByText('Amount');
    expect(header.style.textAlign).toBe('right');

    const [date, , amount, , reference] = table.querySelectorAll('tbody td');
    for (const cell of [date, amount, reference]) {
      expect(cell.style.fontFamily).toMatch(/JetBrains Mono/);
      expect(cell.style.fontVariantNumeric).toBe('tabular-nums');
    }
    expect(amount.style.textAlign).toBe('right');
    expect(reference.textContent).toBe('UTR9');
    expect(screen.getByTestId('payout-fx-r1').style.fontFamily).toMatch(/Inter/);
  });
});

describe('PayoutDetailsPanel frame (Phase 4 follow-up)', () => {
  it('is a section named by its heading, on the panel surface with a bordered header, like ds/Panel', async () => {
    payouts.getBeneficiary.mockResolvedValue({ configured: false });
    render(<PayoutDetailsPanel />);
    const section = await screen.findByRole('region', { name: 'Payout details' });
    expect(section.getAttribute('data-testid')).toBe('payout-details-panel');
    expect(section.className).toContain('bg-surface-panel');
    const heading = within(section).getByRole('heading', { level: 2, name: 'Payout details' });
    expect(heading.closest('header').className).toContain('border-b');
  });
});
