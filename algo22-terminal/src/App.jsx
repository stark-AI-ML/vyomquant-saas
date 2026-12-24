import React, { useState, useEffect, lazy, Suspense } from "react";
import { Routes, Route, Navigate, Outlet, useNavigate, useLocation } from 'react-router-dom';
import { isDesktopApp } from './runtime/desktop';
import ErrorBoundary from './components/ErrorBoundary';
import VyomQuantLogo from './components/brand/VyomQuantLogo';
import CookieConsent from './components/legal/CookieConsent';
import PageViewTracker from './analytics/PageViewTracker';
import { trackSignUpCompleted } from './analytics/funnel';
import RouteMetadata from './seo/RouteMetadata';
import ScrollToTop from './components/ScrollToTop';
import { AUTH_REDIRECT_PATH } from './config';
import { lazyRoute } from './lazyRoute';
import { needsAuthClient, supabaseSessionStorageKey } from './auth/sessionPresence';

// Public routes (lazy)
const LandingPage    = lazyRoute(() => import('./components/landing/LandingPage'));
const DownloadPage   = lazyRoute(() => import('./components/download/DownloadPage'));
const BacktestingPage = lazyRoute(() => import('./components/features/BacktestingPage'));
const StrategyBuilderPage = lazyRoute(() => import('./components/features/StrategyBuilderPage'));
const PaperTradingPage = lazyRoute(() => import('./components/features/PaperTradingPage'));
const AutomatedTradingPage = lazyRoute(() => import('./components/features/AutomatedTradingPage'));
const RiskManagementPage = lazyRoute(() => import('./components/features/RiskManagementPage'));
const TradingViewPage = lazyRoute(() => import('./components/features/TradingViewPage'));
const ExchangesPage = lazyRoute(() => import('./components/features/ExchangesPage'));
const SecurityPage = lazyRoute(() => import('./components/features/SecurityPage'));
const AboutPage = lazyRoute(() => import('./components/features/AboutPage'));
const NotFound       = lazyRoute(() => import('./pages/NotFound'));
const AdminDashboard = lazy(() => import('./components/admin/AdminDashboard'));
const AdminMarketplaceReview = lazy(() => import('./pages/AdminMarketplaceReview'));
const AdminPayouts = lazy(() => import('./pages/AdminPayouts'));
const LegalPageRoute = lazyRoute(() => import('./components/legal/LegalPage'));

// Research / Blog (lazy — BLOG-01 / BLOG-03)
const BlogHome     = lazyRoute(() => import('./pages/blog/BlogHome'));
const BlogCategory = lazy(() => import('./pages/blog/BlogCategory'));
const BlogArticle  = lazyRoute(() => import('./pages/blog/BlogArticle'));

// Auth / onboarding pages (lazy)
const AuthPage  = lazy(() => import('./pages/AuthPage'));
const TwoFA     = lazy(() => import('./pages/TwoFA'));
const Wizard    = lazy(() => import('./pages/Wizard'));
const ResetPasswordPage = lazy(() => import('./pages/ResetPasswordPage'));

// Authenticated shell & pages (lazy)
const AuthenticatedShell  = lazy(() => import('./components/shell/AuthenticatedShell'));
const SupportCenter       = lazy(() => import('./components/SupportCenter'));
const NotificationCenter  = lazy(() => import('./components/NotificationCenter'));
const Dashboard           = lazy(() => import('./pages/Dashboard'));
const LiveTrading         = lazy(() => import('./pages/LiveTrading'));
const Strategies          = lazy(() => import('./pages/Strategies'));
const StrategyDetail      = lazy(() => import('./pages/StrategyDetail'));
const SignalTrace         = lazy(() => import('./pages/SignalTrace'));
const StrategyBuilder     = lazy(() => import('./pages/StrategyBuilder'));
const Backtester          = lazy(() => import('./pages/Backtester'));
const StrategyMarketplace = lazy(() => import('./pages/StrategyMarketplace'));
const PublicMarketplace = lazyRoute(() => import('./pages/PublicMarketplace'));
const Leaderboard = lazy(() => import('./pages/Leaderboard'));
const TradingView = lazy(() => import('./pages/TradingView'));
const CopyTrading = lazy(() => import('./pages/CopyTrading'));
const ExchangeManager     = lazy(() => import('./pages/ExchangeManager'));
const RiskSettings        = lazy(() => import('./pages/RiskSettings'));
const Billing             = lazy(() => import('./pages/Billing'));
const Profile             = lazy(() => import('./pages/Profile'));
const TradeHistory        = lazy(() => import('./pages/TradeHistory'));
const PaperTrading        = lazy(() => import('./pages/PaperTrading'));

/** The pages `scripts/prerender.mjs` writes as finished HTML. */
const PRERENDERED_ROUTES = {
  '/': LandingPage,
  '/download': DownloadPage,
  '/features/backtesting': BacktestingPage,
  '/features/strategy-builder': StrategyBuilderPage,
  '/features/paper-trading': PaperTradingPage,
  '/features/automated-trading': AutomatedTradingPage,
  '/features/risk-management': RiskManagementPage,
  '/integrations/exchanges': ExchangesPage,
  '/integrations/tradingview': TradingViewPage,
  '/security': SecurityPage,
  '/about': AboutPage,
  '/marketplace': PublicMarketplace,
  '/legal/privacy': LegalPageRoute,
  '/legal/terms': LegalPageRoute,
  '/legal/risk': LegalPageRoute,
  '/legal/refund': LegalPageRoute,
  '/blog': BlogHome,
};

/** An article has one segment under `/blog/`, the same rule the edge function applies. */
const ARTICLE_PATH = /^\/blog\/[^/]+$/;

/**
 * Loads the code of a page that arrived as finished HTML, so that `main.jsx` can replace that
 * HTML with the same content rather than with a loading screen. Any other address that arrived
 * with content is the 404 document. Never rejects: a chunk that fails to load is the router's
 * error to show.
 */
export function preloadPrerenderedRoute(pathname) {
  const path = pathname.length > 1 ? pathname.replace(/\/+$/, '') : pathname;
  const known = PRERENDERED_ROUTES[path] ?? (ARTICLE_PATH.test(path) ? BlogArticle : NotFound);
  return known.preload().catch(() => {});
}

/**
 * The route `Suspense` fallback for the PUBLIC and AUTH routes — `/`, `/download`, the
 * five `/legal/*`, the public `/marketplace`, `/admin/waitlist`, `/signin`, `/signup`,
 * `/2fa` and `/wizard`.
 *
 * DELIBERATELY NOT `ShellRouteFallback`. Those routes render outside the shell, and
 * `routeTitle` answers for `/app/*` only — so a page header here would either carry no
 * title at all or, worse, a sidebar route title over the sign-in screen, labelling a
 * page that has no shell to label. This reserves the viewport and claims nothing else.
 *
 * `bg-surface-canvas` rather than the `background: '#080A0E'` literal this carried
 * before: the token resolves to that exact colour in `styles/tokens.css`, which is the
 * one place the value is written down (Requirement 1.1). `min-h-screen` replaces the
 * inline `minHeight: '100vh'` for the same reason of staying in the utility layer.
 *
 * `role="status"` with an `sr-only` name, because a blank screen announces nothing: a
 * screen-reader user waiting on a chunk otherwise gets silence.
 */
const PUBLIC_FALLBACK = (
  <div
    className="flex min-h-screen w-full items-center justify-center bg-surface-canvas"
    role="status"
    aria-busy="true"
  >
    {/* BRAND-01. This was a bare canvas-coloured rectangle, and it is what a visitor sees for
        the duration of the landing page's chunk fetch on a cold load — the product's genuine
        first frame. The mark is the only thing in it, `aria-hidden` via `alt=""` so the
        `role="status"` region still announces "Loading" and nothing else.

        It is still CLAIMING NOTHING: no spinner, no progress bar, no text beyond the existing
        screen-reader label. The reason this element exists (see the docblock) is that it
        reserves the viewport without asserting anything about the page arriving into it, and a
        static mark does not change that. `opacity-80` keeps it quieter than the page it is
        standing in for, so the transition reads as the app arriving rather than as the logo
        being replaced. */}
    <VyomQuantLogo height={56} alt="" className="opacity-80" />
    <span className="sr-only">Loading</span>
  </div>
);

// Extracted to AuthenticatedShell.jsx and ResetPasswordPage.jsx (SEO-07 bundle split).

// Whether a token is DEMONSTRABLY past its own `exp`.
//
// Only a token this can PROVE is dead returns true. A non-JWT, a malformed one, or a JWT
// carrying no `exp` returns false and is left exactly as it was: the job here is to stop
// presenting a credential that is certainly spent, not to invent a policy for shapes it
// cannot read. The SIGNATURE is deliberately not checked - the server holds the secret and
// rejects a forgery on every request. What only the client can notice is that the token it
// is about to present has already expired.
function isDemonstrablyExpiredJwt(token) {
  if (typeof token !== "string") return false;
  const segments = token.split(".");
  if (segments.length !== 3) return false;
  try {
    const b64 = segments[1].replace(/-/g, "+").replace(/_/g, "/");
    const payload = JSON.parse(atob(b64 + "=".repeat((4 - (b64.length % 4)) % 4)));
    if (typeof payload?.exp !== "number") return false;
    return payload.exp * 1000 <= Date.now();
  } catch {
    return false;
  }
}

// FE-01: the paths where an arriving PKCE `?code=` should be WAITED FOR AND THEN FORWARDED
// to the dashboard. `getAuthRedirectUrl` (config.js) hands Supabase this exact path for
// every OTP/sign-up/resend/OAuth call site; `/signin`/`/signup`/`/` are here because
// `PasswordRecoveryHandler` below forwards a `code` landing on any of those three toward
// the dashboard once it resolves (the same thing it used to do for a stray implicit hash).
//
// `/reset-password` IS NOW A LEGITIMATE `?code=` LANDING PATH AND IS STILL DELIBERATELY
// ABSENT FROM THIS LIST -- read as "sign-in redirects", not "all auth redirects". The
// *Forgot password?* control (`pages/AuthPage.jsx`) passes
// `redirectTo: getAuthRedirectUrl("/reset-password")`, so recovery codes do arrive there.
// Adding it here would be actively wrong twice over: `hasPendingAuthCodeExchange` would
// start returning true on that route, and the forwarding branch below would then bounce
// the user to the dashboard the moment the exchange resolved -- i.e. straight off the form
// they came to use, with their password unchanged. Keeping it out is also why that route
// needs no guard-level pending state: it sits outside `AuthGuard`/`GuestGuard` entirely
// (see its `<Route>`), so nothing bounces an arriving user while supabase-js's own
// `detectSessionInUrl` completes the exchange that `updateUser` then depends on.
const _AUTH_REDIRECT_LANDING_PATHS = [AUTH_REDIRECT_PATH, "/signin", "/signup", "/"];

// Exported for tests (FE-01) -- not used by any other module. Renamed from
// `_isLegitimateAuthHashLandingPath`: it now gates a query-string `code=`, not a hash.
export function _isLegitimateAuthRedirectLandingPath(pathname) {
  return _AUTH_REDIRECT_LANDING_PATHS.includes(pathname);
}

// FE-01: true when the current URL looks like an in-flight PKCE callback this browser
// might be mid-exchange for -- a `code` query parameter, landing on one of the paths
// Supabase is actually ever told to redirect to. `exchangeCodeForSession` (triggered
// automatically by `detectSessionInUrl` in src/supabase.js) is a network round-trip, so
// `sessionStorage` has not been populated yet on the very first render of a route that
// just arrived this way. `AuthGuard`/`GuestGuard` use this to show a brief loading state
// and wait for that exchange to settle instead of bouncing the arriving user to `/signin`
// (or rendering the sign-in form over them) before Supabase has even answered.
export function hasPendingAuthCodeExchange() {
  return (
    typeof window !== "undefined" &&
    typeof window.location.search === "string" &&
    /(?:^|[?&])code=/.test(window.location.search) &&
    _isLegitimateAuthRedirectLandingPath(window.location.pathname)
  );
}

// Synchronously extracts auth token from sessionStorage.
//
// FE-01 history: this used to ALSO read `window.location.hash` for `access_token=` -- at
// first unconditionally on every guarded route, then (a first FE-01 pass, commit 83c8a8c)
// only on an allowlisted path -- and adopt whatever it found as the session if the token
// was not demonstrably expired. Both were defects, and the second only narrowed where the
// defect was reachable through THIS function specifically: a non-expired token in a hash
// proves only that Supabase signed it for SOMEONE, not that it was issued to this browser,
// and `@supabase/supabase-js`'s OWN `detectSessionInUrl` was separately adopting the exact
// same hash on ANY route the moment the page loaded -- before any React code ran at all --
// and bridging it into this app's session via the `onAuthStateChange` listener in
// `PasswordRecoveryHandler` below. That SDK-level path was never narrowed by the first
// FE-01 pass, and it is the one a login-CSRF link actually used.
//
// The real fix is `flowType: 'pkce'` in src/supabase.js. A legitimate OAuth / magic-link /
// sign-up redirect now lands as `?code=...`, never `#access_token=...`, and supabase-js
// exchanges that code for a session only if THIS browser also holds the matching
// `code_verifier` it generated when the flow was started -- an attacker's own valid `code`
// has no such verifier here, so the exchange fails and nothing is adopted. supabase-js now
// also actively REJECTS a stray `#access_token=` hash once `flowType: 'pkce'` is
// configured (a flow-type mismatch), rather than adopting it the way it used to. So this
// function has nothing left to safely read out of a hash: a real redirect never produces
// one for these flows any more, and one that still arrives is either the attack this
// finding is about or a stale pre-PKCE email link -- and the SDK itself now refuses both.
// A resolved PKCE exchange reaches `sessionStorage` via the same `onAuthStateChange`
// bridge; see `hasPendingAuthCodeExchange` and `useGuardedAuthToken` above/below for how
// the guards wait for that bridge instead of reading a hash by hand.
export function getEffectiveToken() {
  let token = sessionStorage.getItem("token");
  // An expired token is not a session. Both guards read this one function, so discarding it
  // here is what stops `AuthGuard` admitting a dead credential to the shell - every read
  // behind it would 401 - and what stops `GuestGuard` bouncing a signed-out user off
  // `/signin` forever because a spent token was still sitting in storage.
  if (isDemonstrablyExpiredJwt(token)) {
    sessionStorage.removeItem("token");
    token = null;
  }
  return token;
}

/**
 * FE-01: the one place `AuthGuard` and `GuestGuard` both decide "is there a session",
 * now that the answer can require waiting on an in-flight PKCE code exchange rather than
 * being available synchronously the way a hash-borne implicit token was.
 *
 * Returns `{ pending: true, token: null }` while supabase-js's own init/exchange promise
 * is still outstanding for a `code` on an allowlisted landing path (see
 * `hasPendingAuthCodeExchange`), and `{ pending: false, token }` once that has settled --
 * or immediately, with no render delay, when there was never anything to wait for (the
 * overwhelmingly common case: a normal in-app navigation with an already-established
 * `sessionStorage` token or none at all).
 */
function useGuardedAuthToken() {
  const [state, setState] = useState(() => {
    const token = getEffectiveToken();
    if (token) return { pending: false, token };
    return hasPendingAuthCodeExchange()
      ? { pending: true, token: null }
      : { pending: false, token: null };
  });

  useEffect(() => {
    if (!state.pending) return;
    let cancelled = false;
    // `getSession()` awaits supabase-js's own `initializePromise`, which is the SAME
    // promise running the automatic `exchangeCodeForSession` this is waiting on -- so this
    // resolves only once the SDK has either adopted a genuine code (verifier matched) or
    // given up (no match / error), never before. Its own result is not read directly:
    // the `onAuthStateChange` listener in `PasswordRecoveryHandler` is what writes
    // `sessionStorage`, exactly as it does for every other sign-in path, so re-reading
    // `getEffectiveToken()` here is what stays in sync with that single source of truth
    // rather than trusting this call's session shape a second way.
    import('./supabase')
      .then(({ supabase }) => supabase.auth.getSession())
      .finally(() => {
        if (!cancelled) setState({ pending: false, token: getEffectiveToken() });
      });
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.pending]);

  return state;
}

function AuthExchangePendingScreen() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-surface-canvas">
      <span className="font-mono text-xs text-content-muted">Completing sign-in…</span>
    </div>
  );
}

export function safeReturnPath(from) {
  if (typeof from !== 'string') return null;
  if (!from.startsWith('/app/') || from.startsWith('//') || from.includes('\\')) return null;
  return from;
}

export function AuthGuard() {
  const { pending, token: effectiveToken } = useGuardedAuthToken();
  const location = useLocation();
  useEffect(() => {
    if (!pending && effectiveToken) {
      import('./lib/pendingReferral').then(({ flushPendingReferral }) => flushPendingReferral()).catch(() => {});
    }
  }, [pending, effectiveToken]);
  if (pending) return <AuthExchangePendingScreen />;
  if (!effectiveToken) {
    return (
      <Navigate to="/signin" replace state={{ from: `${location.pathname}${location.search}` }} />
    );
  }
  return <Outlet />;
}

export function GuestGuard() {
  const { pending, token: effectiveToken } = useGuardedAuthToken();
  const location = useLocation();
  if (pending) return <AuthExchangePendingScreen />;
  if (effectiveToken) {
    return <Navigate to={safeReturnPath(location.state?.from) || '/app/dashboard'} replace />;
  }
  return <Outlet />;
}

function AdminGuard() {
  const [status, setStatus] = useState('loading');

  useEffect(() => {
    let cancelled = false;
    async function checkAdmin() {
      try {
        const { supabase } = await import('./supabase');
        const { data: { user }, error } = await supabase.auth.getUser();
        if (cancelled) return;
        if (error || !user) { setStatus('denied'); return; }
        const role = user.app_metadata?.role;
        setStatus(role === 'admin' ? 'authorized' : 'denied');
      } catch {
        if (!cancelled) setStatus('denied');
      }
    }
    checkAdmin();
    return () => { cancelled = true; };
  }, []);

  if (status === 'loading') {
    return (
      <div className="flex min-h-screen items-center justify-center bg-surface-canvas">
        <span className="font-mono text-xs text-content-muted">Verifying access…</span>
      </div>
    );
  }
  if (status === 'denied') {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-surface-canvas">
        <div className="text-base font-bold text-content-primary">Access Denied</div>
        <div className="font-mono text-[11px] text-content-muted">Administrator credentials required.</div>
      </div>
    );
  }
  return <Outlet />;
}

/**
 * True once this page load has needed the Supabase client, and from then on.
 *
 * A visitor reading public pages with no session has nothing for the client to do, so it is not
 * downloaded for them (`auth/sessionPresence.js` decides). The answer is re-asked on every
 * navigation, so `/signin` and everything behind it get the client as before, and it never goes
 * back to false: a listener that has started must live as long as the page.
 */
function useAuthClientNeeded() {
  const { pathname } = useLocation();
  const [needed, setNeeded] = useState(() => needsAuthClient());

  useEffect(() => {
    if (needed) return undefined;
    if (needsAuthClient()) {
      setNeeded(true);
      return undefined;
    }
    // Signing in from another tab. The client used to pick that up through its own channel; with
    // no client here, the browser's storage event is what says a session now exists.
    const onStorage = (event) => {
      if (event.newValue && event.key === supabaseSessionStorageKey()) setNeeded(true);
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, [needed, pathname]);

  return needed;
}

export function PasswordRecoveryHandler() {
  const navigate = useNavigate();
  const authClientNeeded = useAuthClientNeeded();
  useEffect(() => {
    if (!authClientNeeded) return undefined;
    let cancelled = false;
    let unsubscribe = null;
    const hash = window.location.hash;
    if (hash && hash.includes("type=recovery")) {
      const params = new URLSearchParams(hash.startsWith("#") ? hash.substring(1) : hash);
      const token = params.get("access_token");
      if (token && !isDemonstrablyExpiredJwt(token)) {
        sessionStorage.setItem("token", token);
        window.history.replaceState(null, "", window.location.pathname);
        navigate("/reset-password", { replace: true });
      }
    }

    const pendingCode =
      hasPendingAuthCodeExchange() &&
      window.location.pathname !== AUTH_REDIRECT_PATH;

    Promise.all([import('./supabase'), import('./auth/sessionEvents')])
      .then(([{ supabase }, { carriesLiveSession }]) => {
        if (cancelled) return;
        if (pendingCode) {
          supabase.auth.getSession().then(({ data }) => {
            if (!cancelled && data?.session?.access_token) {
              navigate(AUTH_REDIRECT_PATH, { replace: true });
            }
          });
        }
        if (supabase?.auth?.onAuthStateChange) {
          const { data: authListener } = supabase.auth.onAuthStateChange((event, session) => {
            if (session?.access_token && carriesLiveSession(event)) {
              sessionStorage.setItem("token", session.access_token);
              trackSignUpCompleted(session.user);
            } else if (event === "SIGNED_OUT") {
              sessionStorage.removeItem("token");
            }
          });
          unsubscribe = () => authListener?.subscription?.unsubscribe?.();
        }
      })
      .catch(() => {});

    return () => {
      cancelled = true;
      if (unsubscribe) unsubscribe();
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [navigate, authClientNeeded]);
  return null;
}

export function RootRoute() {
  if (isDesktopApp()) return <Navigate to="/signin" replace />;

  return (
    <Suspense fallback={PUBLIC_FALLBACK}>
      <LandingPage />
    </Suspense>
  );
}

// ROOT ROUTING WRAPPER
export default function AppWrapper() {
  return (
    <ErrorBoundary>
      <PasswordRecoveryHandler />
      <CookieConsent />
      <RouteMetadata />
      <ScrollToTop />
      <Routes>
        <Route path="/" element={<RootRoute />} />
        <Route path="/download" element={<Suspense fallback={PUBLIC_FALLBACK}><DownloadPage /></Suspense>} />
        <Route path="/features/backtesting" element={<Suspense fallback={PUBLIC_FALLBACK}><BacktestingPage /></Suspense>} />
        <Route path="/features/strategy-builder" element={<Suspense fallback={PUBLIC_FALLBACK}><StrategyBuilderPage /></Suspense>} />
        <Route path="/features/paper-trading" element={<Suspense fallback={PUBLIC_FALLBACK}><PaperTradingPage /></Suspense>} />
        <Route path="/features/automated-trading" element={<Suspense fallback={PUBLIC_FALLBACK}><AutomatedTradingPage /></Suspense>} />
        <Route path="/features/risk-management" element={<Suspense fallback={PUBLIC_FALLBACK}><RiskManagementPage /></Suspense>} />
        <Route path="/integrations/exchanges" element={<Suspense fallback={PUBLIC_FALLBACK}><ExchangesPage /></Suspense>} />
        <Route path="/integrations/tradingview" element={<Suspense fallback={PUBLIC_FALLBACK}><TradingViewPage /></Suspense>} />
        <Route path="/security" element={<Suspense fallback={PUBLIC_FALLBACK}><SecurityPage /></Suspense>} />
        <Route path="/about" element={<Suspense fallback={PUBLIC_FALLBACK}><AboutPage /></Suspense>} />
        <Route path="/legal" element={<Navigate to="/legal/terms" replace />} />
        <Route path="/legal/privacy" element={<Suspense fallback={PUBLIC_FALLBACK}><LegalPageRoute type="privacy" /></Suspense>} />
        <Route path="/legal/terms" element={<Suspense fallback={PUBLIC_FALLBACK}><LegalPageRoute type="terms" /></Suspense>} />
        <Route path="/legal/risk" element={<Suspense fallback={PUBLIC_FALLBACK}><LegalPageRoute type="risk" /></Suspense>} />
        <Route path="/legal/refund" element={<Suspense fallback={PUBLIC_FALLBACK}><LegalPageRoute type="refund" /></Suspense>} />

        <Route path="/marketplace" element={<Suspense fallback={PUBLIC_FALLBACK}><PublicMarketplace /></Suspense>} />

        <Route path="/blog" element={<Suspense fallback={PUBLIC_FALLBACK}><BlogHome /></Suspense>} />
        <Route path="/blog/category/:category" element={<Suspense fallback={PUBLIC_FALLBACK}><BlogCategory /></Suspense>} />
        <Route path="/blog/:slug" element={<Suspense fallback={PUBLIC_FALLBACK}><BlogArticle /></Suspense>} />

        <Route element={<AdminGuard />}>
          <Route path="/admin/waitlist" element={<Suspense fallback={PUBLIC_FALLBACK}><AdminDashboard /></Suspense>} />
          <Route path="/admin/marketplace" element={<Suspense fallback={PUBLIC_FALLBACK}><AdminMarketplaceReview /></Suspense>} />
          <Route path="/admin/payouts" element={<Suspense fallback={PUBLIC_FALLBACK}><AdminPayouts /></Suspense>} />
        </Route>

        <Route element={<GuestGuard />}>
          <Route path="/signin" element={<Suspense fallback={PUBLIC_FALLBACK}><AuthPage mode="signin" /></Suspense>} />
          <Route path="/signup" element={<Suspense fallback={PUBLIC_FALLBACK}><AuthPage mode="signup" /></Suspense>} />
        </Route>

        <Route path="/reset-password" element={<Suspense fallback={PUBLIC_FALLBACK}><ResetPasswordPage /></Suspense>} />
        <Route path="/2fa" element={<Suspense fallback={PUBLIC_FALLBACK}><TwoFA /></Suspense>} />
        <Route path="/wizard" element={<Suspense fallback={PUBLIC_FALLBACK}><Wizard /></Suspense>} />

        <Route element={<AuthGuard />}>
          <Route element={<Suspense fallback={PUBLIC_FALLBACK}><AuthenticatedShell /></Suspense>}>
            <Route path="/app" element={<Navigate to="/app/dashboard" replace />} />
            <Route path="/app/dashboard" element={<Dashboard />} />
            <Route path="/app/live-trading" element={<LiveTrading />} />
            <Route path="/app/strategies" element={<Strategies />} />
            <Route path="/app/strategies/:strategyId" element={<StrategyDetail />} />
            <Route path="/app/tradingview" element={<TradingView />} />
            <Route path="/app/signal-trace" element={<SignalTrace />} />
            <Route path="/app/signal-trace/:signalId" element={<SignalTrace />} />
            <Route path="/app/builder" element={<StrategyBuilder />} />
            <Route path="/app/backtest" element={<Backtester />} />
            <Route path="/app/backtester" element={<Backtester />} />
            <Route path="/app/marketplace" element={<StrategyMarketplace />} />
            <Route path="/app/leaderboard" element={<Leaderboard />} />
            <Route path="/app/copy-trading" element={<CopyTrading />} />
            <Route path="/app/exchange" element={<ExchangeManager />} />
            <Route path="/app/risk" element={<RiskSettings />} />
            <Route path="/app/billing" element={<Billing />} />
            <Route path="/app/profile" element={<Profile />} />
            <Route path="/app/portfolio/*" element={<Navigate to="/app/trades" replace />} />
            <Route path="/app/trades" element={<TradeHistory />} />
            <Route path="/app/paper-trading" element={<PaperTrading />} />
            <Route path="/app/2fa" element={<TwoFA />} />
            <Route path="/app/support" element={<SupportCenter />} />
            <Route path="/app/notifications" element={<NotificationCenter />} />
            <Route path="/app/*" element={<NotFound variant="app" />} />
          </Route>
        </Route>

        <Route path="*" element={<Suspense fallback={PUBLIC_FALLBACK}><NotFound /></Suspense>} />
      </Routes>
      {/* After the routes: effects run in this order, and a page view reports the title they set. */}
      <PageViewTracker />
    </ErrorBoundary>
  );
}
