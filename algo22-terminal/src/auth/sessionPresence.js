/**
 * Does this page load need the Supabase client?
 *
 * The client is about 60 KB compressed, and a visitor reading a public page with no account has
 * nothing for it to do. This module answers from storage and the address bar alone, so the answer
 * costs nothing. IT MUST NEVER IMPORT `../supabase`: that import is what it exists to avoid.
 *
 * It decides whether to LOAD the client, never whether someone is signed in. Every guard still
 * asks `getEffectiveToken()` and the server. So the safe mistake is `true`, which costs a
 * download, and an unknown path therefore answers `true`.
 */

/**
 * The localStorage key supabase-js keeps the session under: `sb-<first hostname label>-auth-token`
 * (its `defaultStorageKey`). Null when the URL is missing or unparseable.
 */
export function supabaseSessionStorageKey(url = import.meta.env.VITE_SUPABASE_URL) {
  try {
    return `sb-${new URL(url).hostname.split('.')[0]}-auth-token`;
  } catch {
    return null;
  }
}

/** Pages that render the same for everyone. Prefixes match whole path segments. */
const PUBLIC_PATHS = Object.freeze([
  '/download', '/marketplace', '/features', '/integrations', '/security', '/about', '/legal', '/blog',
]);

export function isPublicPath(pathname) {
  return pathname === '/'
    || PUBLIC_PATHS.some((base) => pathname === base || pathname.startsWith(`${base}/`));
}

/** An auth redirect in flight: a PKCE `?code=`, or anything Supabase puts in the fragment. */
function hasAuthCallback({ search = '', hash = '' }) {
  return /[?&]code=/.test(search)
    || /[#&](?:access_token|refresh_token|error_code|type)=/.test(hash);
}

/** A mirrored token in this tab, or a session supabase-js persisted in this browser. */
export function hasStoredSession() {
  try {
    if (window.sessionStorage.getItem('token')) return true;
    const key = supabaseSessionStorageKey();
    return Boolean(key && window.localStorage.getItem(key));
  } catch {
    // Storage is blocked, so no session can have been kept in it.
    return false;
  }
}

/** @param {{pathname: string, search?: string, hash?: string}} [location] */
export function needsAuthClient(location = window.location) {
  return !isPublicPath(location.pathname) || hasAuthCallback(location) || hasStoredSession();
}
