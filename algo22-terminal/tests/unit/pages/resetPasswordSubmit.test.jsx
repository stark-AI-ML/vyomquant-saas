/**
 * Phase 4 (auth): the Reset Password page's button must submit its form.
 *
 * `ui/Button` renders `type="button"` unless told otherwise. Before this, a click on
 * *Update Password* did nothing; only Enter in the field submitted. These tests click the
 * button itself (not `fireEvent.submit` on the form) so that they fail if the
 * `type="submit"` is ever lost.
 */
import React from 'react';
import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, screen, fireEvent, act, cleanup } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';

const updateUser = vi.fn(async () => ({ error: null }));
vi.mock('../../../src/supabase', () => ({ supabase: { auth: { updateUser } } }));

import ResetPasswordPage from '../../../src/pages/ResetPasswordPage';

afterEach(() => {
  cleanup();
  updateUser.mockClear();
  vi.useRealTimers();
});

function mount() {
  render(
    <MemoryRouter initialEntries={['/reset-password']}>
      <ResetPasswordPage />
    </MemoryRouter>,
  );
}

describe('ResetPasswordPage — the button submits (Phase 4, auth)', () => {
  it('is a submit button', () => {
    mount();
    expect(screen.getByRole('button', { name: 'Update Password' }).getAttribute('type')).toBe('submit');
  });

  it('a click with a password calls updateUser once', async () => {
    vi.useFakeTimers();
    mount();
    fireEvent.change(screen.getByLabelText(/New Password/), { target: { value: 'Str0ng!Passw0rd' } });
    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: 'Update Password' }));
    });
    await act(async () => {
      await vi.runOnlyPendingTimersAsync();
    });
    expect(updateUser).toHaveBeenCalledTimes(1);
    expect(updateUser.mock.calls[0][0]).toEqual({ password: 'Str0ng!Passw0rd' });
  });

  it('a click with an empty field shows the page message and does not call updateUser', async () => {
    mount();
    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: 'Update Password' }));
    });
    expect(screen.getByText('Password cannot be empty.')).toBeTruthy();
    expect(updateUser).not.toHaveBeenCalled();
  });
});
