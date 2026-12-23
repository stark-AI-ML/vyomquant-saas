/** Someone asked to accept a new version is told what changed, not only that something did. */
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';

import { api } from '../../src/api';
import ReacceptanceGate from '../../src/components/legal/ReacceptanceGate';
import { LEGAL_CHANGE_SUMMARY, LEGAL_VERSION } from '../../src/legal/documents';

// This file never signs in; see tests/test_api_mock_factories_declare_isauthenticated.py.
vi.mock('../../src/api', () => ({
  api: { legal: { getMyAcceptance: vi.fn(), accept: vi.fn() } },
  isAuthenticated: () => false,
}));
vi.mock('../../src/supabase', () => ({ supabase: { auth: { signOut: vi.fn() } } }));

afterEach(cleanup);

describe('the re-acceptance dialog', () => {
  it('names the version and what changed', async () => {
    api.legal.getMyAcceptance.mockResolvedValue({ needs_acceptance: true });
    render(<MemoryRouter><ReacceptanceGate /></MemoryRouter>);
    const dialog = await screen.findByRole('dialog');
    expect(dialog.textContent).toContain(LEGAL_VERSION);
    expect(dialog.textContent).toContain(LEGAL_CHANGE_SUMMARY);
  });
});
