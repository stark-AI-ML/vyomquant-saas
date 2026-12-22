import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';

import { Field } from '../components/ds/Field';
import { Button } from '../components/ui/Button';
import { token } from '../design/tokens';
import { alpha } from '../design/alpha';
import { getAuthRedirectUrl } from '../config';

export default function ResetPasswordPage() {
  const navigate = useNavigate();
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  const handleUpdate = async (e) => {
    e.preventDefault();
    if (!password) {
      setError('Password cannot be empty.');
      return;
    }
    setLoading(true);
    setError('');
    setSuccess(false);
    try {
      const { supabase } = await import('../supabase');
      const { error: supaError } = await supabase.auth.updateUser(
        { password },
        { emailRedirectTo: getAuthRedirectUrl() },
      );
      if (supaError) throw supaError;
      setSuccess(true);
      setTimeout(() => navigate('/app/dashboard'), 2000);
    } catch (err) {
      setError(err.message || 'Failed to update password.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ background: token.surface.canvas, minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: token.space['4'] }}>
      <div style={{ background: token.surface.raised, border: `1px solid ${token.line.default}`, borderRadius: 18, padding: 36, width: '100%', maxWidth: 450 }}>
        <h1 style={{ color: token.content.primary, fontWeight: 900, fontSize: token.text.page /* was 22: page heading */, marginBottom: 20, textAlign: 'center' }}>
          Reset Password
        </h1>
        {success ? (
          <div style={{ color: token.status.profit.fg, fontSize: token.text.body /* was 13: sentence */, textAlign: 'center', background: `${alpha(token.status.profit.fg, 7)}`, padding: 12, borderRadius: 8 }}>
            Password updated! Redirecting to dashboard...
          </div>
        ) : (
          <form onSubmit={handleUpdate} noValidate style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            {/* Phase 4 (auth): `ds/Field`, as sign-in's email field already is — a visible
                `<label htmlFor>` in the sans face, in place of `Inp`'s monospace capitals. 
                `noValidate` on the form keeps `handleUpdate` the only check, so an empty submit
                still shows this page's own message rather than the browser's popup. */}
            <Field
              id="reset-new-password"
              label="New Password"
              placeholder="••••••••••••"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              disabled={loading}
              disabledReason="Your new password is being saved."
              autoComplete="new-password"
              required
            />
            {/* Phase 4 (auth): `type="submit"`. `ui/Button` renders `type="button"` unless told
                otherwise, so before this a click did nothing and only Enter in the field submitted. */}
            <Button type="submit" variant="primary" size="md" className="w-full justify-center mt-2" disabled={loading}>
              {loading ? 'Updating...' : 'Update Password'}
            </Button>
            {!!error && (
              <div style={{ marginTop: 10, color: token.status.loss.fg, fontSize: token.text.body /* was 12: error sentence */, textAlign: 'center' }}>{error}</div>
            )}
          </form>
        )}
      </div>
    </div>
  );
}
