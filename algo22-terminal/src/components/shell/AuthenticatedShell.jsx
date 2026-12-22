/**
 * AuthenticatedShell.jsx — SEO-07 bundle split.
 *
 * Houses the entire authenticated `/app/*` shell (`AppStateProvider`, `LoadingProvider`,
 * `ResponsiveGate`, `ReacceptanceGate`, `Sidebar`, `TopBar`, `ToastContainer`,
 * `useNotificationStream`, and `SHELL_FALLBACK`) so public marketing routes (`/`,
 * `/download`, `/marketplace`, `/features/backtesting`, `/legal/*`, `/blog/*`) do not
 * download or parse the terminal shell on first visit.
 */

import React, { useState, useEffect, useCallback, Suspense } from 'react';
import { Outlet, useNavigate, useLocation } from 'react-router-dom';

import { AppStateProvider } from '../../AppState';
import Sidebar from '../Sidebar';
import TopBar from '../TopBar';
import ResponsiveGate, { SIDEBAR_WIDTH_PX, useViewportAccess } from './ResponsiveGate';
import AccountMenu from './AccountMenu';
import { NAV_ENTRIES, routeTitle } from './navigation';
import ReacceptanceGate from '../legal/ReacceptanceGate';
import { PageHeader } from '../ds/PageHeader';
import { LoadingState } from '../ds/LoadingState';
import { useNotificationStream } from '../../hooks/useNotificationStream';
import { ToastContainer, LoadingProvider } from '../common/primitives';

export function ShellRouteFallback() {
  const { pathname } = useLocation();
  const title = routeTitle(pathname);

  return (
    <div className="flex w-full min-w-0 flex-col gap-4 p-6">
      {title === null ? null : <PageHeader title={title} />}
      <LoadingState
        kind="skeleton-table"
        label={title === null ? 'Loading page' : `Loading ${title}`}
      />
    </div>
  );
}

export const SHELL_FALLBACK = <ShellRouteFallback />;

function navigationTargetForId(id) {
  if (typeof id !== 'string' || id === '') return null;

  const entry = NAV_ENTRIES.find((navEntry) => navEntry.id === id);
  if (entry) return entry.path;

  const appPath = `/app/${id}`;
  if (routeTitle(appPath) !== null) return appPath;

  if (id === 'landing') return '/';

  return null;
}

function ShellGrid({ toasts, removeToast }) {
  const { sidebarMode } = useViewportAccess();
  useNotificationStream();

  return (
    <>
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-md focus:border focus:border-line-default focus:bg-surface-panel focus:px-4 focus:py-2 focus:text-small focus:font-medium focus:text-content-primary focus:outline-none focus:ring-2 focus:ring-brand"
      >
        Skip to main content
      </a>

      <div aria-live="polite">
        <ToastContainer toasts={toasts} onRemove={removeToast} />
      </div>

      <div
        data-shell-grid=""
        className="bg-surface-canvas"
        style={{
          display: 'grid',
          gridTemplateColumns: `${SIDEBAR_WIDTH_PX[sidebarMode === 'rail' ? 'rail' : 'expanded']}px 1fr`,
          gridTemplateRows: 'min-content 1fr',
          height: '100%',
          width: '100%',
          minWidth: 0,
        }}
      >
        <div style={{ gridColumn: 1, gridRow: '1 / -1', minWidth: 0, overflow: 'hidden' }}>
          <Sidebar accountMenu={<AccountMenu />} />
        </div>

        <div style={{ gridColumn: 2, gridRow: 1, minWidth: 0 }}>
          <TopBar />
        </div>

        <main
          id="main-content"
          tabIndex={-1}
          data-clarity-mask="true"
          style={{
            gridColumn: 2,
            gridRow: 2,
            display: 'flex',
            flexDirection: 'column',
            minWidth: 0,
            minHeight: 0,
            overflowY: 'auto',
            scrollbarGutter: 'stable',
            position: 'relative',
            paddingBottom: 'var(--consent-banner-height, 0px)',
          }}
        >
          <Suspense fallback={SHELL_FALLBACK}>
            <Outlet />
          </Suspense>
        </main>
      </div>
    </>
  );
}

function AppShell() {
  const navigate = useNavigate();
  const location = useLocation();

  const [toasts, setToasts] = useState([]);
  const addToast = useCallback((type, message) => {
    const id = crypto.randomUUID();
    setToasts((prev) => [...prev, { id, type, message }]);
    return id;
  }, []);
  const removeToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  useEffect(() => {
    window.showToast = addToast;
    return () => { delete window.showToast; };
  }, [addToast]);

  useEffect(() => {
    const handleNavigate = (e) => {
      if (!e.detail) return;
      const target = navigationTargetForId(e.detail);
      if (target === null) {
        console.warn(
          `[App] Ignoring 'navigate' event: "${e.detail}" is not a route id in `
            + 'components/shell/navigation.js.',
        );
        return;
      }
      navigate(target);
    };
    const handleAuthExpired = () => {
      sessionStorage.removeItem('token');
      navigate('/');
    };
    const handleStorageChange = (e) => {
      if (e.key === 'token' && !e.newValue) navigate('/');
    };

    window.addEventListener('navigate', handleNavigate);
    window.addEventListener('auth-expired', handleAuthExpired);
    window.addEventListener('storage', handleStorageChange);
    return () => {
      window.removeEventListener('navigate', handleNavigate);
      window.removeEventListener('auth-expired', handleAuthExpired);
      window.removeEventListener('storage', handleStorageChange);
    };
  }, [navigate]);

  return (
    <ResponsiveGate pathname={location.pathname}>
      <ReacceptanceGate />
      <ShellGrid toasts={toasts} removeToast={removeToast} />
    </ResponsiveGate>
  );
}

export default function AuthenticatedShell() {
  return (
    <AppStateProvider>
      <LoadingProvider>
        <AppShell />
      </LoadingProvider>
    </AppStateProvider>
  );
}
