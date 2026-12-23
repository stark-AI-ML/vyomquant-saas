/**
 * tests/unit/pages/billingTrialOffer.test.jsx — starting a trial from the billing page.
 *
 * WHY THIS FILE EXISTS, AND THE DEFECT IT CLOSES
 * ---------------------------------------------
 * BILL-TRIAL-01 shipped the trial, and it was reported as not visible in the billing UI. It
 * wasn't: the page had the trial PANEL (what you see once you are already in a trial) and
 * `handleCheckout` had grown a `startTrial` argument, but **no control ever passed `true`**.
 * The plan cards called `handleCheckout(plan.id, plan.denomination)` and nothing else, so a
 * signed-in trader had no way to start a trial anywhere in the product. The landing page
 * advertised an offer that could only be taken by someone without an account.
 *
 * That is the gap these tests hold shut. The first one — that a trial CTA exists and sends
 * `start_trial: true` — is the whole bug.
 *
 * THE TWO CONTROLS ARE SEPARATE ON PURPOSE
 * ----------------------------------------
 * A trial and a full-price purchase are different commitments: one registers a standing
 * mandate. A single button whose meaning depended on state is how a trader ends up with an
 * autopay instruction they did not ask for, so the card renders both and each says which it
 * is. The full-price button also changes its own label when a trial is offered beside it,
 * because the catalogue's marketing wording ("Start Automating") would not tell anyone which
 * of the two buttons charges them ₹999 today.
 *
 * ELIGIBILITY IS THE SERVER'S, AND AN ABSENT ANSWER IS A REFUSAL
 * -------------------------------------------------------------
 * `planOffersTrial` treats a null eligibility as "show the catalogue offer", which is correct
 * for the anonymous pricing page and wrong here. The page converts the absence into
 * `{eligible: false}`, so a failed read hides the offer rather than advertising a trial the
 * account may already have used — the last test asserts that direction specifically.
 */
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import React from 'react';
import { render, screen, waitFor, fireEvent } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';

/*
 * `vi.hoisted` because `vi.mock` factories are lifted above every `const` in the file, so a
 * factory closing over an ordinary top-level binding throws `Cannot access 'x' before
 * initialization`. Same pattern as `billingSocketLifecycle.test.jsx`, for the same reason.
 */
const { mockBilling, wsMock } = vi.hoisted(() => ({
  mockBilling: {
    getPlans: vi.fn(),
    getEntitlements: vi.fn(),
    getInvoices: vi.fn(),
    getTrialEligibility: vi.fn(),
    createCheckout: vi.fn(),
    verifyPayment: vi.fn(),
    verifySubscription: vi.fn(),
    cancelSubscription: vi.fn(),
    resumeSubscription: vi.fn(),
    setCurrency: vi.fn(),
  },
  wsMock: { subscribe: vi.fn(() => () => {}), on: vi.fn(() => () => {}), off: vi.fn() },
}));

vi.mock('../../../src/websocketClient', () => ({ default: wsMock }));

vi.mock('../../../src/api', async () => {
  // `isAuthenticated` comes from the REAL transport rather than being stubbed: a `vi.mock`
  // factory replaces the whole module, and `useEntitlements.load()` calls it unguarded, so an
  // omitted export surfaces as an unhandled error with every test still reporting as passed.
  // `tests/test_api_mock_factories_declare_isauthenticated.py` is the guard for that.
  const { isAuthenticated, getToken } = await import('../../../src/apiClient');
  const api = { billing: mockBilling };
  return { api, endpoints: api, default: api, isAuthenticated, getToken };
});

const { funnel, runRazorpayCheckout } = vi.hoisted(() => ({
  funnel: { trackTrialStarted: vi.fn(), trackPurchase: vi.fn() },
  runRazorpayCheckout: vi.fn(),
}));
vi.mock('../../../src/analytics/funnel', () => funnel);
vi.mock('../../../src/utils/razorpayCheckout', async (original) => ({
  ...(await original()),
  runRazorpayCheckout,
}));

import Billing from '../../../src/pages/Billing';

const {
  getPlans,
  getEntitlements,
  getInvoices,
  getTrialEligibility,
  createCheckout,
} = mockBilling;

/** One `/api/billing/plans` entry, with the trial terms the server sends. */
const planRow = ({ id, name, monthly, renewalMinor, annualMinor }) => ({
  id,
  name,
  description: `${name} plan`,
  currency: 'INR',
  currency_symbol: '₹',
  localized_price: monthly,
  decimals: 2,
  features: ['strategy_builder', 'backtesting'],
  cta_label: 'Start Automating',
  is_custom_priced: false,
  recommended: id === 'pro',
  checkout_currency: 'INR',
  annual: annualMinor
    ? {
        localized_price: annualMinor / 100,
        monthly_equivalent: Math.round(annualMinor / 1200),
        savings_percent: 17,
        checkout_amount_minor: annualMinor,
        checkout_currency: 'INR',
      }
    : null,
  trial: renewalMinor
    ? {
        trial_days: 10,
        trial_amount_minor: 100,
        trial_currency: 'INR',
        trial_price_source: 'gateway_minimum',
        renewal_amount_minor: renewalMinor,
        renewal_currency: 'INR',
        renewal_interval: 'month',
        plan: id,
        plan_name: name,
        tier: id.toUpperCase(),
        autopay: true,
        cancellable_until_charge: true,
      }
    : null,
  trial_annual: annualMinor
    ? {
        trial_days: 10,
        trial_amount_minor: 100,
        trial_currency: 'INR',
        trial_price_source: 'gateway_minimum',
        renewal_amount_minor: annualMinor,
        renewal_currency: 'INR',
        renewal_interval: 'year',
        plan: id,
        plan_name: name,
        tier: id.toUpperCase(),
        autopay: true,
        cancellable_until_charge: true,
      }
    : null,
});

const PLANS = {
  currency: 'INR',
  currency_symbol: '₹',
  plans: [
    planRow({ id: 'free', name: 'Free', monthly: 0, renewalMinor: null, annualMinor: null }),
    planRow({ id: 'starter', name: 'Trader', monthly: 499, renewalMinor: 49900, annualMinor: 499000 }),
    planRow({ id: 'pro', name: 'Pro Quant', monthly: 999, renewalMinor: 99900, annualMinor: 999000 }),
  ],
};

/** A FREE account: nothing to cancel, everything to offer. */
const FREE_ENTITLEMENTS = {
  plan: 'free',
  display_name: 'Free',
  features: [],
  quotas: {},
  usage: {},
  subscription_status: 'active',
  cancel_at_period_end: false,
  is_trialing: false,
  trial_consumed: false,
  has_gateway_subscription: false,
};

const mount = () =>
  render(
    <MemoryRouter>
      <Billing />
    </MemoryRouter>,
  );

describe('Billing page — starting a trial', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    sessionStorage.setItem('token', 'test-token');
    getPlans.mockResolvedValue(PLANS);
    getEntitlements.mockResolvedValue(FREE_ENTITLEMENTS);
    getInvoices.mockResolvedValue([]);
    getTrialEligibility.mockResolvedValue({
      eligible: true,
      reason: null,
      message: null,
      trial_days: 10,
      eligible_plans: ['starter', 'pro', 'enterprise'],
      trial_amount_minor: 100,
      trial_currency: 'INR',
    });
    createCheckout.mockResolvedValue({
      provider: 'razorpay',
      is_trial: true,
      subscription_id: 'sub_test',
      key_id: 'rzp_live_x',
      checkoutUrl: null,
      amount: 100,
      currency: 'INR',
      trial_days: 10,
    });
  });

  afterEach(() => {
    sessionStorage.clear();
  });

  it('offers a trial CTA on each eligible plan, and sends start_trial', async () => {
    // THE BUG THIS FILE EXISTS FOR. Before the fix no control passed `startTrial`, so a
    // signed-in trader could not start a trial from anywhere in the product.
    mount();

    const cta = await waitFor(() => screen.getByTestId('billing-trial-cta-pro'));
    expect(cta.textContent).toMatch(/Start 10-day trial/);
    expect(cta.textContent).toMatch(/₹1\.00/);

    fireEvent.click(cta);

    await waitFor(() => expect(createCheckout).toHaveBeenCalled());
    expect(createCheckout.mock.calls[0][0]).toMatchObject({
      tier: 'pro',
      start_trial: true,
    });
  });

  it('counts a trial or a purchase only after the payment is verified', async () => {
    const press = async (name) => {
      const { unmount } = mount();
      fireEvent.click((await screen.findAllByRole('button', { name }))[0]);
      await waitFor(() => expect(runRazorpayCheckout).toHaveBeenCalled());
      await waitFor(() => expect(screen.getByText('outcome text')).toBeTruthy());
      unmount();
    };
    const TRIAL = /start (your )?10-day trial/i;

    runRazorpayCheckout.mockResolvedValue({ status: 'dismissed', message: 'outcome text' });
    await press(TRIAL);
    expect(funnel.trackTrialStarted).not.toHaveBeenCalled();

    runRazorpayCheckout.mockResolvedValue({ status: 'verified', message: 'outcome text' });
    await press(TRIAL);
    expect(funnel.trackTrialStarted).toHaveBeenCalledExactlyOnceWith({ plan: 'starter', interval: 'month' });
    expect(funnel.trackPurchase).not.toHaveBeenCalled();

    // Asked for a trial, given an ordinary checkout: that is a purchase.
    createCheckout.mockResolvedValue({ provider: 'razorpay', is_trial: false, order_id: 'order_1', key_id: 'rzp_live_x' });
    await press(TRIAL);
    expect(funnel.trackPurchase).toHaveBeenCalledExactlyOnceWith({ product: 'plan', plan: 'starter', interval: 'month' });
    expect(funnel.trackTrialStarted).toHaveBeenCalledTimes(1);
  });

  it('states the trial charge and the price that follows it, in one sentence', async () => {
    // Same rule as the pricing page, enforced in the same place: both figures in ONE element,
    // so no layout can separate the appealing half from the price.
    mount();

    const offer = await waitFor(() => screen.getByTestId('billing-trial-offer-pro'));
    expect(offer.textContent).toMatch(/₹1\.00 for 10 days/);
    expect(offer.textContent).toMatch(/999/);
    expect(offer.textContent).toMatch(/cancel anytime/i);
  });

  it('keeps a full-price purchase available, and labels which is which', async () => {
    // Two commitments, two buttons. The full-price one drops the catalogue's marketing wording
    // when a trial sits beside it, because "Start Automating" does not say which charges ₹999.
    mount();

    await waitFor(() => screen.getByTestId('billing-trial-cta-pro'));

    /*
      Every eligible card carries a "Subscribe at full price" button, so the text alone is
      ambiguous and `getByText` throws on multiple matches. Targeted by the amount, which is
      the thing that distinguishes them and the thing this assertion is actually about: the
      Pro card's full-price control must quote ₹999, not the trial's ₹1.
    */
    const full = screen.getByRole('button', { name: /Subscribe at full price — ₹999\.00/ });
    expect(full).not.toBeNull();

    fireEvent.click(full);
    await waitFor(() => expect(createCheckout).toHaveBeenCalled());
    // The decisive assertion: the full-price button must NOT register a mandate.
    expect(createCheckout.mock.calls[0][0]).toMatchObject({ tier: 'pro' });
    expect(createCheckout.mock.calls[0][0].start_trial).toBeUndefined();
  });

  it('never offers a trial on Free', async () => {
    mount();
    await waitFor(() => screen.getByTestId('billing-trial-cta-pro'));
    expect(screen.queryByTestId('billing-trial-cta-free')).toBeNull();
    expect(screen.queryByTestId('billing-trial-offer-free')).toBeNull();
  });

  it('offers no trial once the account has used it', async () => {
    getTrialEligibility.mockResolvedValue({
      eligible: false,
      reason: 'TRIAL_ALREADY_USED',
      message: 'This account has already used its 10-day trial. One trial per account.',
      trial_days: 10,
      eligible_plans: ['starter', 'pro', 'enterprise'],
      trial_amount_minor: 100,
      trial_currency: 'INR',
    });
    mount();

    await waitFor(() => expect(getTrialEligibility).toHaveBeenCalled());
    await waitFor(() => expect(getPlans).toHaveBeenCalled());
    expect(screen.queryByTestId('billing-trial-cta-pro')).toBeNull();
    expect(screen.queryByTestId('billing-trial-offer-pro')).toBeNull();
    /*
      The ordinary purchase path is untouched, and reverts to the catalogue's own wording:
      "Subscribe at full price" only exists to disambiguate from a trial button beside it, so
      with no trial on offer there is nothing to disambiguate from.
    */
    expect(screen.queryByRole('button', { name: /Subscribe at full price/ })).toBeNull();
    expect(screen.getAllByRole('button', { name: /Start Automating/ }).length).toBeGreaterThan(0);
  });

  it('offers no trial when the eligibility read failed', async () => {
    /*
      FAILS CLOSED, and this is the direction that matters. An absent eligibility is converted
      to `{eligible: false}` by the page rather than passed to `planOffersTrial`, which would
      read the absence as "show the catalogue offer" — correct for an anonymous visitor,
      wrong for an account that may already have used its trial. A hidden offer costs a
      reload; an offer that opens a full-price checkout costs ₹999.
    */
    getTrialEligibility.mockRejectedValue(new Error('upstream 503'));
    mount();

    await waitFor(() => expect(getPlans).toHaveBeenCalled());
    expect(screen.queryByTestId('billing-trial-cta-pro')).toBeNull();
  });
});

/*
  Phase 4 redesign (docs/redesign/inventory/billing.md). Visual only: no amount, price, trial
  term or checkout path changes, and the cases above still pin every one of them.
*/
describe('Billing, Phase 4: text contrast, the cycle toggle and the receipt note', () => {
  const classes = (el) => (el.getAttribute('class') || '').split(/\s+/);

  beforeEach(() => {
    vi.clearAllMocks();
    sessionStorage.setItem('token', 'test-token');
    getPlans.mockResolvedValue(PLANS);
    getEntitlements.mockResolvedValue({
      ...FREE_ENTITLEMENTS,
      plan: 'pro',
      display_name: 'Pro Quant',
      renewal_date: '2027-01-04T00:00:00Z',
      trial_consumed: true,
      has_gateway_subscription: true,
    });
    getInvoices.mockResolvedValue([]);
    getTrialEligibility.mockResolvedValue({ eligible: false, reason: null, message: null });
  });

  afterEach(() => {
    sessionStorage.clear();
  });

  it('B-1: sets each plan description in the readable secondary token, not the muted one', async () => {
    mount();
    for (const text of ['Free plan', 'Trader plan', 'Pro Quant plan']) {
      const el = await screen.findByText(text);
      expect(classes(el)).toContain('text-content-secondary');
      expect(classes(el)).not.toContain('text-content-muted');
    }
  });

  it('B-1: sets the Renews label in the secondary token', async () => {
    mount();
    const label = await screen.findByText(/^Renews$/i);
    expect(classes(label)).toContain('text-content-secondary');
    expect(classes(label)).not.toContain('text-content-muted');
  });

  it('B-2: marks the selected billing cycle with the outlined wash, not a brand fill', async () => {
    mount();
    const monthly = await screen.findByRole('button', { name: 'Monthly' });
    const annual = screen.getByRole('button', { name: 'Annual' });
    expect(monthly.getAttribute('aria-pressed')).toBe('true');
    expect(classes(monthly)).toEqual(expect.arrayContaining(['bg-brand-wash', 'text-brand', 'ring-brand']));
    expect(classes(monthly)).not.toContain('bg-brand');

    // The selected button carries an inset brand ring, so keyboard focus is an outline set
    // outside it; a focus ring would only thicken the same inset ring.
    expect(classes(monthly)).toEqual(
      expect.arrayContaining(['focus-visible:outline-2', 'focus-visible:outline-offset-2', 'focus-visible:outline-brand']),
    );
    expect(classes(monthly)).not.toContain('focus-visible:ring-2');

    fireEvent.click(annual);
    expect(annual.getAttribute('aria-pressed')).toBe('true');
    expect(classes(annual)).toContain('bg-brand-wash');
    expect(classes(monthly)).not.toContain('bg-brand-wash');
  });

  it('B-3: words the receipt note for the customer and sets it in the secondary token', async () => {
    getInvoices.mockResolvedValue([
      {
        id: 'a41f27c9-61b4-4d2f-9a07-7c1f5b0e3d88',
        date: '2026-10-04T08:12:44Z',
        amtUSD: null,
        amtINR: 999,
        status: 'paid',
        currency: 'INR',
        provider: 'razorpay',
        providerPaymentId: 'pay_SyNtH3t1cId',
        plan: 'pro',
      },
    ]);
    mount();
    const note = await screen.findByText(
      'No receipt document is available for this charge. The payment reference beside the amount identifies it.',
    );
    expect(note.textContent).not.toMatch(/\/api\/|`/);
    expect(classes(note)).toContain('text-content-secondary');
  });
});
