/**
 * EXCH-02: the server stores a key it could not fully check and says so in `key_warnings`. Nothing
 * on screen used to repeat it, so the person who could fix the key was never told.
 */
import fs from 'node:fs';
import path from 'node:path';

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';

import { api } from '../../src/api';
import { exchangeKeyWarnings } from '../../src/lib/exchangeKeyWarnings';
import ExchangeManager from '../../src/pages/ExchangeManager';

vi.mock('../../src/api', () => ({
  isAuthenticated: () => false,
  api: {
    exchange: {
      list: vi.fn(), getSupported: vi.fn(), getAuthSchema: vi.fn(), testConnection: vi.fn(),
      saveKeys: vi.fn(), delete: vi.fn(), testStoredConnection: vi.fn(), reconnect: vi.fn(),
    },
  },
}));

const CODES = ['withdrawal_permission_unverified', 'ip_allowlist_not_enabled'];

async function save(answer) {
  api.exchange.saveKeys.mockResolvedValue(answer);
  render(<ExchangeManager />);
  fireEvent.click(await screen.findByText('Kraken'));
  fireEvent.change(await screen.findByPlaceholderText('Enter API Key'), { target: { value: 'k' } });
  fireEvent.change(screen.getByPlaceholderText('Enter Secret Key'), { target: { value: 's' } });
  fireEvent.click(screen.getByRole('button', { name: /Save Keys/i }));
  await screen.findByText(/encrypted and stored securely/i);
}

describe('warnings about a key that was just saved', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    api.exchange.list.mockResolvedValue([]);
    api.exchange.getSupported.mockResolvedValue({
      exchanges: [{ id: 'kraken', display_name: 'Kraken', spot_support: true }],
    });
    api.exchange.getAuthSchema.mockResolvedValue({
      exchange_id: 'kraken',
      display_name: 'Kraken',
      fields: [
        { name: 'api_key', label: 'API Key', type: 'password', required: true, placeholder: 'Enter API Key' },
        { name: 'secret_key', label: 'Secret Key', type: 'password', required: true, placeholder: 'Enter Secret Key' },
      ],
    });
  });
  afterEach(cleanup);

  it('shows both, naming the exchange', async () => {
    await save({ status: 'ok', key_warnings: CODES });
    expect(screen.getByText(/could not check whether this key can withdraw funds\. Sign in to Kraken/)).toBeTruthy();
    expect(screen.getByText(/works from any IP address/)).toBeTruthy();
  });

  it('shows none when the server sent none', async () => {
    await save({ status: 'ok' });
    expect(screen.queryByText(/withdraw funds/)).toBeNull();
    expect(screen.queryByText(/any IP address/)).toBeNull();
  });

  it('has a sentence for every code the server can send', () => {
    const source = fs.readFileSync(
      path.resolve(__dirname, '../../../backend_app/routers/exchange.py'), 'utf-8',
    );
    const sent = [...source.matchAll(/warnings\.append\("([a-z_]+)"\)/g)].map((match) => match[1]);
    expect(sent.length).toBeGreaterThan(0);
    expect(exchangeKeyWarnings({ key_warnings: sent }, { venue: 'Kraken' })).toHaveLength(sent.length);
  });

  it('ignores unknown codes, malformed answers and test-environment keys', () => {
    expect(exchangeKeyWarnings({ key_warnings: ['toString', 'new_code'] }, { venue: 'X' })).toEqual([]);
    expect(exchangeKeyWarnings(undefined, { venue: 'X' })).toEqual([]);
    expect(exchangeKeyWarnings({ key_warnings: CODES }, { venue: 'X', sandbox: true })).toEqual([]);
  });
});
