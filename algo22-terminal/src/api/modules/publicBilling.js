/**
 * The one billing read a visitor with no account makes.
 *
 * Apart from `billing.js` so that the homepage's price list does not import the authenticated
 * client. `billingApi.getPublicPlans` is this same function.
 */

import { publicGet } from '../../publicApi';

export const publicBillingApi = {
  /**
   * The same catalogue, read WITHOUT a session.
   *
   * `GET /api/billing/plans` is public — no auth dependency, no rate limit — because the pricing
   * page has to price itself for a visitor who has no account yet. This variant exists so that
   * surface does not go through the authenticated transport: `get` attaches whatever token is in
   * `sessionStorage` and routes a 401 into the shell's `auth:expired` handler, which for an
   * anonymous visitor on a marketing page would be a sign-out prompt triggered by reading a price
   * list.
   *
   * Server-resolved currency, exactly as the authenticated read: the response's `currency` is
   * decided from the caller's IP (or the explicit override), and `plans[].localized_price` is
   * already in it. The caller renders; it does not convert.
   *
   * @param {string} [currency] Optional display-currency override, e.g. "EUR".
   * @returns {Promise<{plans: Array, currency: string, currency_symbol: string, base_currency: string, supported_currencies: Array}>}
   */
  getPublicPlans: (currency) =>
    publicGet('/api/billing/plans', currency ? { currency } : {}),
};

export default publicBillingApi;
