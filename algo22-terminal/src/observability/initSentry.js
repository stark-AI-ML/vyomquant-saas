/**
 * Starts Sentry. Loaded by `main.jsx` after first paint, in a chunk of its own.
 *
 * NAMED IMPORTS ONLY. `import('@sentry/react')` keeps every export, replay included, and because
 * `apiClient.js` already imports the package statically, all of it landed in the entry bundle: 58 kB
 * compressed on every page.
 */

import { browserTracingIntegration, init } from '@sentry/react';

import { sentryOptions } from './sentryOptions.js';

export function initSentry(dsn, tracesSampleRate) {
  init({ dsn, ...sentryOptions({ browserTracingIntegration }, tracesSampleRate) });
}
