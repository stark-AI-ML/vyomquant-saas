import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Lock } from 'lucide-react';

import { Inp } from '../components/common/primitives';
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
    <div style={{ background: token.surface.canvas, minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <div style={{ background: token.surface.raised, border: `1px solid ${token.line.default}`, borderRadius: 18, padding: 36, width: 450 }}>
        <h1 style={{ color: token.content.primary, fontWeight: 900, fontSize: token.text.page /* was 22: page heading */, marginBottom: 20, textAlign: 'center' }}>
          Reset Password
        </h1>
        {success ? (
          <div style={{ color: token.status.profit.fg, fontSize: token.text.body /* was 13: sentence */, textAlign: 'center', background: `${alpha(token.status.profit.fg, 7)}`, padding: 12, borderRadius: 8 }}>
            Password updated! Redirecting to dashboard...
          </div>
        ) : (
          <form onSubmit={handleUpdate} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <Inp
              lbl="New Password"
              ph="••••••••••••"
              type="password"
              icon={Lock}
              val={password}
              onChange={(e) => setPassword(e.target.value)}
              disabled={loading}
            />
            <Button variant="primary" size="md" className="w-full justify-center mt-2" disabled={loading}>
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
