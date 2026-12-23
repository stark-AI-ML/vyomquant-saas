/**
 * The four conversion events: sign-up started, sign-up completed, trial started, purchase.
 *
 * WHAT LEAVES THE BROWSER IS A CLOSED LIST. Each parameter has a fixed set of values and anything
 * else is dropped, so a call site cannot leak an email, an order id or a strategy name by accident.
 * No amount and no `transaction_id` is sent: the payment provider's id identifies a customer's
 * payment. GA4 therefore counts purchases and reports no revenue. docs/seo/MEASUREMENT.md.
 *
 * Every event goes through `sendEvent`, which needs consent and is off in the desktop app.
 */

import { sendEvent } from './ga.js';

const METHODS = Object.freeze(['email', 'google']);
const PLANS = Object.freeze(['starter', 'pro', 'enterprise']);
const INTERVALS = Object.freeze(['month', 'year']);
const PRODUCTS = Object.freeze(['plan', 'marketplace_strategy']);

/** GA4's own names where it has one (`sign_up`, `purchase`). */
const EVENTS = Object.freeze({
  sign_up_start: { method: METHODS },
  sign_up: { method: METHODS },
  trial_start: { plan: PLANS, billing_interval: INTERVALS },
  purchase: { product: PRODUCTS, plan: PLANS, billing_interval: INTERVALS },
});

const PENDING_KEY = 'vq_signup_pending';
const PENDING_TTL_MS = 60 * 60 * 1000;
/** Allowance for a visitor's clock running ahead of the auth server's. */
const CLOCK_SKEW_MS = 5 * 60 * 1000;

function track(name, params) {
  const allowed = EVENTS[name];
  const clean = {};
  for (const [key, values] of Object.entries(allowed)) {
    if (values.includes(params[key])) clean[key] = params[key];
  }
  return sendEvent(name, clean);
}

const startedMethods = new Set();

/** A valid sign-up form was submitted. Once per method per page load, so a retry is not a second visitor. */
export function trackSignUpStarted(method) {
  if (startedMethods.has(method)) return;
  if (track('sign_up_start', { method })) startedMethods.add(method);
}

/**
 * Remember that a sign-up is waiting for its last step: the emailed code or link, or the return from
 * Google. That step can happen in a fresh page load, so memory is not enough.
 *
 * Written only after a consented event, holds a method and a time, and expires in an hour.
 */
export function rememberSignUp(method) {
  if (!startedMethods.has(method)) return;
  try {
    localStorage.setItem(PENDING_KEY, JSON.stringify({ method, at: Date.now() }));
  } catch {
    // Storage refused: the completion goes uncounted.
  }
}

/**
 * Count the completion when a session arrives for a sign-up started here.
 *
 * "Continue with Google" on the sign-up page also signs in people who already have an account. Their
 * address was confirmed long ago, so only one confirmed since the attempt began counts as new.
 *
 * @param {{email_confirmed_at?: string, created_at?: string} | null | undefined} user
 */
export function trackSignUpCompleted(user) {
  let pending;
  try {
    pending = JSON.parse(localStorage.getItem(PENDING_KEY));
    if (pending === null) return;
    localStorage.removeItem(PENDING_KEY);
  } catch {
    return;
  }
  if (Date.now() - pending.at > PENDING_TTL_MS) return;
  const confirmed = Date.parse(user?.email_confirmed_at ?? user?.created_at ?? '');
  if (!(confirmed >= pending.at - CLOCK_SKEW_MS)) return;
  track('sign_up', { method: pending.method });
}

/** The payment provider confirmed the mandate for a trial. */
export function trackTrialStarted({ plan, interval }) {
  track('trial_start', { plan, billing_interval: interval });
}

/** The payment provider's signature on a payment was verified by the server. */
export function trackPurchase({ product, plan, interval }) {
  track('purchase', { product, plan, billing_interval: interval });
}

export function resetFunnelForTests() {
  startedMethods.clear();
}
