/**
 * The Supabase client is downloaded only when a page load has a use for it.
 *
 * Every row here is a way of arriving at the site. The dangerous mistake is not loading it when a
 * session or an auth redirect depends on it, so each of those is driven through the real
 * `PasswordRecoveryHandler` and not only through the predicate.
 */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

import { act, cleanup, render, waitFor } from '@testing-library/react';
import { BrowserRouter, useNavigate } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { PasswordRecoveryHandler } from '../../src/App';
import { SITEMAP_PAGES } from '../../src/seo/canonical.js';
import {
  hasStoredSession,
  isPublicPath,
  needsAuthClient,
  supabaseSessionStorageKey,
} from '../../src/auth/sessionPresence';
import { supabase } from '../../src/supabase';

/*
 * The real module, watched, and not `vi.mock`: when a redirect makes the handler import the client
 * twice at once, Vitest gives the second import the real module anyway. With no key configured this
 * is the stand-in client, which makes no requests.
 */
const auth = { listener: null, session: null };

const PROJECT_URL = 'https://app.vyomquant.in';
const SESSION_KEY = 'sb-app-auth-token';

let navigate;
function Navigator() {
  navigate = useNavigate();
  return null;
}

const arriveAt = (url) => {
  window.history.replaceState(null, '', url);
  return render(
    <BrowserRouter>
      <Navigator />
      <PasswordRecoveryHandler />
    </BrowserRouter>,
  );
};

/** Long enough for a dynamic import that was going to happen to have happened. */
const settle = () => act(() => new Promise((resolve) => setTimeout(resolve, 30)));

beforeEach(() => {
  vi.stubEnv('VITE_SUPABASE_URL', PROJECT_URL);
  auth.listener = null;
  auth.session = null;
  vi.spyOn(supabase.auth, 'getSession').mockImplementation(async () => ({ data: { session: auth.session } }));
  vi.spyOn(supabase.auth, 'onAuthStateChange').mockImplementation((callback) => {
    auth.listener = callback;
    return { data: { subscription: { unsubscribe: () => {} } } };
  });
  sessionStorage.clear();
  localStorage.clear();
});

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  vi.unstubAllEnvs();
  sessionStorage.clear();
  localStorage.clear();
  window.history.replaceState(null, '', '/');
});

describe('which addresses are public', () => {
  it('counts every page in the sitemap', () => {
    const loading = SITEMAP_PAGES.map((page) => page.path).filter((path) => !isPublicPath(path));
    expect(loading).toEqual([]);
  });

  it.each([
    '/', '/download', '/marketplace', '/features/backtesting', '/legal', '/legal/terms', '/blog', '/blog/a-post',
  ])('%s is public', (path) => expect(isPublicPath(path)).toBe(true));

  it.each([
    '/signin', '/signup', '/reset-password', '/2fa', '/wizard', '/app', '/app/marketplace', '/admin/payouts',
    '/marketplaces', '/downloads/x', '/anything-else',
  ])('%s is not, so it keeps the client', (path) => expect(isPublicPath(path)).toBe(false));
});

describe('the storage key', () => {
  it('is the one supabase-js uses', () => {
    expect(supabaseSessionStorageKey('https://abcd.supabase.co')).toBe('sb-abcd-auth-token');
    expect(supabaseSessionStorageKey(PROJECT_URL)).toBe(SESSION_KEY);
    expect(supabaseSessionStorageKey('')).toBeNull();
  });

  it('does not mistake a leftover PKCE verifier for a session', () => {
    localStorage.setItem(`${SESSION_KEY}-code-verifier`, 'x');
    expect(hasStoredSession()).toBe(false);
  });
});

describe('a visitor with no session', () => {
  it.each(['/', '/marketplace', '/download', '/legal/privacy', '/?utm_source=x', '/marketplace?q=code', '/#pricing'])(
    'reads %s without the client',
    async (url) => {
      arriveAt(url);
      await settle();
      expect(needsAuthClient()).toBe(false);
      expect(auth.listener).toBeNull();
    },
  );

  it('gets it on reaching the sign-in page, and signing in is then recorded', async () => {
    arriveAt('/');
    await settle();
    expect(auth.listener).toBeNull();

    act(() => navigate('/signin'));
    await waitFor(() => expect(auth.listener).toBeTypeOf('function'));

    auth.listener('SIGNED_IN', { access_token: 'fresh' });
    expect(sessionStorage.getItem('token')).toBe('fresh');
  });

  it('is still listening after going back to a public page', async () => {
    arriveAt('/signin');
    await waitFor(() => expect(auth.listener).toBeTypeOf('function'));
    auth.listener = null;
    act(() => navigate('/marketplace'));
    // The handler re-subscribes on every navigation, so there must be a new listener here.
    await waitFor(() => expect(auth.listener).toBeTypeOf('function'));
    expect(needsAuthClient()).toBe(false);
  });

  it('gets it when they sign in from another tab', async () => {
    arriveAt('/marketplace');
    await settle();
    act(() => {
      window.dispatchEvent(new StorageEvent('storage', { key: 'vq.theme', newValue: 'light' }));
    });
    await settle();
    expect(auth.listener).toBeNull();

    act(() => {
      window.dispatchEvent(new StorageEvent('storage', { key: SESSION_KEY, newValue: '{}' }));
    });
    await waitFor(() => expect(auth.listener).toBeTypeOf('function'));
  });
});

describe('arrivals that depend on the client', () => {
  it('a returning user on a public page', async () => {
    localStorage.setItem(SESSION_KEY, '{"access_token":"x"}');
    arriveAt('/marketplace');
    await waitFor(() => expect(auth.listener).toBeTypeOf('function'));

    auth.listener('INITIAL_SESSION', { access_token: 'restored' });
    expect(sessionStorage.getItem('token')).toBe('restored');
    auth.listener('SIGNED_OUT', null);
    expect(sessionStorage.getItem('token')).toBeNull();
  });

  it('a signed-in tab on a public page', async () => {
    sessionStorage.setItem('token', 'live');
    arriveAt('/');
    await waitFor(() => expect(auth.listener).toBeTypeOf('function'));
  });

  it('an OAuth or email-link code on the homepage, which goes on to the dashboard', async () => {
    auth.session = { access_token: 'exchanged' };
    arriveAt('/?code=abc');
    await waitFor(() => expect(window.location.pathname).toBe('/app/dashboard'));
    expect(auth.listener).toBeTypeOf('function');
  });

  it('a refused code, which stays where it is', async () => {
    arriveAt('/?code=forged');
    await waitFor(() => expect(auth.listener).toBeTypeOf('function'));
    await settle();
    expect(window.location.pathname).toBe('/');
    expect(sessionStorage.getItem('token')).toBeNull();
  });

  it('a password-reset code, which stays on the reset form', async () => {
    auth.session = { access_token: 'recovery' };
    arriveAt('/reset-password?code=abc');
    await waitFor(() => expect(auth.listener).toBeTypeOf('function'));
    await settle();
    expect(window.location.pathname).toBe('/reset-password');
  });

  it('an old recovery link on the homepage, which is sent to the reset form', async () => {
    arriveAt('/#access_token=old&type=recovery');
    await waitFor(() => expect(window.location.pathname).toBe('/reset-password'));
    expect(sessionStorage.getItem('token')).toBe('old');
    expect(window.location.hash).toBe('');
    await waitFor(() => expect(auth.listener).toBeTypeOf('function'));
  });

  it('an expired link, whose error arrives in the fragment', () => {
    expect(needsAuthClient({ pathname: '/', hash: '#error=access_denied&error_code=otp_expired' })).toBe(true);
  });
});

describe('nothing on a public page pulls the client in by import', () => {
  const read = (file) => readFileSync(join(__dirname, '../../src', file), 'utf8');

  it.each(['auth/sessionPresence.js', 'auth/authClientReady.js', 'publicApi.js', 'apiClient.js', 'App.jsx'])(
    '%s has no static import of supabase',
    (file) => expect(read(file)).not.toMatch(/^\s*(?:import|export)\b[^;]*from\s+['"][^'"]*supabase(?:\.js)?['"]/m),
  );

  it('supabase.js announces itself, which is what connects apiClient', () => {
    expect(read('supabase.js')).toContain('announceAuthClient(supabase);');
  });
});
