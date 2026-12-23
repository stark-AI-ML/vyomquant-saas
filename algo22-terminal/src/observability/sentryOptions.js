/**
 * What the browser reports to Sentry.
 *
 * ERRORS ONLY BY DEFAULT, which is what the Privacy Policy says Sentry is for. No session replay: it
 * records the screen, and the policy promises recording only with consent and never of signed-in pages.
 *
 * PAGE SPEED IS OPT-IN TWICE. Core Web Vitals travel on the page-load trace, and a trace is sampled
 * only when `VITE_SENTRY_TRACES_SAMPLE_RATE` is set at build time and the visitor has accepted
 * analytics. Extend the policy's Sentry entry before setting the rate. docs/seo/MEASUREMENT.md.
 */

import { hasAnalyticsConsent } from '../legal/consent.js';

/** The query and fragment of any URL or path inside a string. */
const URL_TAIL = /((?:[a-z][a-z0-9+.-]*:\/\/|\/)[^\s?#"'<>]*)[?#][^\s"'<>]*/gi;

/**
 * Remove query strings and fragments, at any depth. A sign-in return carries `?code=` and an old
 * recovery link `#access_token=`; both are credentials.
 */
export function withoutUrlTails(value) {
  if (typeof value === 'string') return value.replace(URL_TAIL, '$1');
  if (Array.isArray(value)) return value.map(withoutUrlTails);
  if (value !== null && typeof value === 'object') {
    return Object.fromEntries(Object.entries(value).map(([key, item]) => [key, withoutUrlTails(item)]));
  }
  return value;
}

/** Only the parts of an event that carry addresses; the rest can hold references to live objects. */
export function scrubEvent(event) {
  const clean = { ...event };
  for (const field of ['message', 'transaction', 'breadcrumbs', 'extra', 'spans']) {
    if (clean[field] !== undefined) clean[field] = withoutUrlTails(clean[field]);
  }
  if (clean.request) {
    clean.request = withoutUrlTails(clean.request);
    delete clean.request.query_string;
    delete clean.request.cookies;
  }
  if (clean.contexts?.trace) {
    clean.contexts = { ...clean.contexts, trace: withoutUrlTails(clean.contexts.trace) };
  }
  if (clean.exception?.values) {
    clean.exception = {
      ...clean.exception,
      values: clean.exception.values.map((item) => ({ ...item, value: withoutUrlTails(item.value) })),
    };
  }
  return clean;
}

/** A rate from 0 to 1. Anything else is 0, so a typo turns measurement off and never up. */
export function parseSampleRate(raw) {
  const rate = Number.parseFloat(raw);
  return rate > 0 && rate <= 1 ? rate : 0;
}

/**
 * @param {typeof import('@sentry/react')} Sentry
 * @param {string | undefined} rawRate `VITE_SENTRY_TRACES_SAMPLE_RATE`
 */
export function sentryOptions(Sentry, rawRate) {
  const rate = parseSampleRate(rawRate);
  return {
    sendDefaultPii: false,
    beforeSend: scrubEvent,
    ...(rate > 0
      ? {
        // Page loads only. API calls would add a span each and say nothing about page speed.
        integrations: [
          Sentry.browserTracingIntegration({
            instrumentNavigation: false,
            traceFetch: false,
            traceXHR: false,
          }),
        ],
        tracesSampler: () => (hasAnalyticsConsent() ? rate : 0),
        tracePropagationTargets: [],
        beforeSendTransaction: scrubEvent,
        beforeSendSpan: withoutUrlTails,
      }
      : {}),
  };
}
