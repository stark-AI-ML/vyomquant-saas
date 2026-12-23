/** The four conversion events: when they are sent, and that nothing but the closed list leaves. */
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { markGaActive, resetAnalyticsStateForTests } from '../../src/analytics/ga.js';
import {
  rememberSignUp,
  resetFunnelForTests,
  trackPurchase,
  trackSignUpCompleted,
  trackSignUpStarted,
  trackTrialStarted,
} from '../../src/analytics/funnel.js';
import { setAnalyticsConsent } from '../../src/legal/consent.js';

let gtag;
const events = () => gtag.mock.calls.filter(([kind]) => kind === 'event').map(([, name, params]) => [name, params]);
const names = () => events().map(([name]) => name);
const justNow = () => ({ email_confirmed_at: new Date().toISOString() });

beforeEach(() => {
  localStorage.clear();
  resetAnalyticsStateForTests();
  resetFunnelForTests();
  window.history.replaceState(null, '', '/signup?ref=FRIEND&code=secret-code&utm_source=x');
  setAnalyticsConsent(true);
  gtag = vi.fn();
  window.gtag = gtag;
  markGaActive();
});

describe('sign-up', () => {
  it('counts a start once per method and carries no secret from the address', () => {
    trackSignUpStarted('email');
    trackSignUpStarted('email');
    expect(names()).toEqual(['sign_up_start']);
    const [, params] = events()[0];
    expect(params).toEqual({
      method: 'email',
      page_path: '/signup?utm_source=x',
      page_location: `${window.location.origin}/signup?utm_source=x`,
      page_title: document.title,
    });
  });

  it('counts a completion once, when the session of a new account arrives', () => {
    trackSignUpStarted('google');
    rememberSignUp('google');
    trackSignUpCompleted(justNow());
    trackSignUpCompleted(justNow());
    expect(names()).toEqual(['sign_up_start', 'sign_up']);
    expect(events()[1][1].method).toBe('google');
  });

  it('does not count someone who already had an account', () => {
    trackSignUpStarted('google');
    rememberSignUp('google');
    trackSignUpCompleted({ email_confirmed_at: '2026-01-01T00:00:00Z' });
    expect(names()).toEqual(['sign_up_start']);
  });

  it('does not count a sign-in, an abandoned attempt or a session with no user', () => {
    trackSignUpCompleted(justNow());
    localStorage.setItem('vq_signup_pending', JSON.stringify({ method: 'email', at: Date.now() - 2 * 3600e3 }));
    trackSignUpCompleted(justNow());
    localStorage.setItem('vq_signup_pending', JSON.stringify({ method: 'email', at: Date.now() }));
    trackSignUpCompleted(undefined);
    localStorage.setItem('vq_signup_pending', 'not json');
    trackSignUpCompleted(justNow());
    expect(names()).toEqual([]);
  });
});

describe('checkout', () => {
  it('sends the plan and nothing that is not on the list', () => {
    trackTrialStarted({ plan: 'pro', interval: 'month' });
    trackPurchase({ product: 'plan', plan: 'someone@example.com', interval: 'order_123' });
    trackPurchase({ product: 'marketplace_strategy' });
    expect(names()).toEqual(['trial_start', 'purchase', 'purchase']);
    expect(events()[0][1]).toMatchObject({ plan: 'pro', billing_interval: 'month' });
    expect(events()[1][1]).toMatchObject({ product: 'plan' });
    expect(JSON.stringify(events())).not.toMatch(/example\.com|order_123|secret-code|FRIEND/);
  });
});

describe('without consent', () => {
  it('sends nothing and stores nothing', () => {
    setAnalyticsConsent(false);
    window.gtag = gtag;
    trackSignUpStarted('email');
    rememberSignUp('email');
    trackTrialStarted({ plan: 'pro', interval: 'month' });
    trackPurchase({ product: 'plan', plan: 'pro', interval: 'year' });
    expect(events()).toEqual([]);
    expect(localStorage.getItem('vq_signup_pending')).toBeNull();
  });
});
