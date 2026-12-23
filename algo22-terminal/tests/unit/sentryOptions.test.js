/** What the browser may report to Sentry: errors, without credentials, and speed only on request. */
import { beforeEach, describe, expect, it, vi } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';

import { setAnalyticsConsent } from '../../src/legal/consent.js';
import { parseSampleRate, scrubEvent, sentryOptions, withoutUrlTails } from '../../src/observability/sentryOptions.js';

const Sentry = { browserTracingIntegration: vi.fn((options) => ({ name: 'BrowserTracing', options })) };

beforeEach(() => {
  localStorage.clear();
  Sentry.browserTracingIntegration.mockClear();
});

describe('sentryOptions', () => {
  it('reports errors only until a rate is set', () => {
    for (const rate of [undefined, '', '0', 'yes', '-1', '100']) {
      const options = sentryOptions(Sentry, rate);
      expect(options.integrations, String(rate)).toBeUndefined();
      expect(options.tracesSampler, String(rate)).toBeUndefined();
    }
    expect(Sentry.browserTracingIntegration).not.toHaveBeenCalled();
    expect(parseSampleRate('0.2')).toBe(0.2);
  });

  it('measures speed only for visitors who accepted analytics, read at the time', () => {
    const { tracesSampler } = sentryOptions(Sentry, '0.2');
    expect(tracesSampler()).toBe(0);
    setAnalyticsConsent(true);
    expect(tracesSampler()).toBe(0.2);
    setAnalyticsConsent(false);
    expect(tracesSampler()).toBe(0);
  });

  it('never records sessions', () => {
    for (const file of ['src/main.jsx', 'src/observability/initSentry.js', 'src/observability/sentryOptions.js']) {
      const source = fs.readFileSync(path.resolve(__dirname, '../..', file), 'utf8');
      expect(source).not.toMatch(/replayIntegration|replaysSessionSampleRate|replaysOnErrorSampleRate/);
    }
  });
});

describe('the bundle', () => {
  it('takes named imports, so unused parts of the library are not shipped', () => {
    const main = fs.readFileSync(path.resolve(__dirname, '../../src/main.jsx'), 'utf8');
    expect(main).not.toMatch(/import\(["']@sentry/);
  });
});

describe('scrubbing', () => {
  it('removes credentials from every address in an event', () => {
    const event = scrubEvent({
      message: 'failed at https://www.vyomquant.in/reset-password?code=SECRET now',
      transaction: '/reset-password',
      request: { url: 'https://www.vyomquant.in/x#access_token=SECRET', query_string: 'code=SECRET', headers: { Referer: 'https://a.b/c?code=SECRET' } },
      breadcrumbs: [{ data: { from: '/signin?code=SECRET', to: '/app' } }],
      extra: { url: '/api/v1/x?token=SECRET' },
      contexts: { trace: { data: { 'http.url': 'https://a.b/?code=SECRET' } } },
      exception: { values: [{ type: 'Error', value: 'GET /a?code=SECRET' }] },
      spans: [{ description: 'https://a.b/c?code=SECRET' }],
    });
    expect(JSON.stringify(event)).not.toContain('SECRET');
    expect(event.message).toBe('failed at https://www.vyomquant.in/reset-password now');
    expect(event.request.url).toBe('https://www.vyomquant.in/x');
  });

  it('leaves ordinary text alone', () => {
    expect(withoutUrlTails('Why did this fail? #3')).toBe('Why did this fail? #3');
    expect(withoutUrlTails({ n: 1, ok: true, none: null })).toEqual({ n: 1, ok: true, none: null });
  });
});
