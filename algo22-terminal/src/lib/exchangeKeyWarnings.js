/**
 * What to tell someone about the exchange key they just saved.
 *
 * `POST /api/exchanges/keys` answers with `key_warnings` when it stored a key it could not fully
 * vouch for (`routers/exchange.py`, EXCH-02). An unrecognised code is dropped: the page has no
 * sentence for it, and a raw code helps nobody.
 */
const MESSAGES = Object.freeze({
  withdrawal_permission_unverified: (venue) =>
    `We could not check whether this key can withdraw funds. Sign in to ${venue} and make sure `
    + 'withdrawals are switched off for it.',
  ip_allowlist_not_enabled: (venue) =>
    `This key works from any IP address. If ${venue} allows it, restrict the key to trusted `
    + 'addresses.',
});

/**
 * @param {unknown} response the body of a successful save
 * @param {{venue: string, sandbox?: boolean}} context a test-environment key holds practice funds,
 *   so neither warning applies to it
 * @returns {string[]}
 */
export function exchangeKeyWarnings(response, { venue, sandbox = false }) {
  const codes = response?.key_warnings;
  if (sandbox || !Array.isArray(codes)) return [];
  return codes.filter((code) => Object.hasOwn(MESSAGES, code)).map((code) => MESSAGES[code](venue));
}
