/**
 * What the platform can do with each exchange, for the public pages.
 *
 * Each column has one source in the backend, and `tests/unit/productPages.test.jsx` fails when a
 * row stops matching it:
 *   the rows         `exchange_executor.ExchangeExecutorFactory.SUPPORTED_EXCHANGES`
 *   practice         `sandbox=` in `core/exchange_certification.py`
 *   withdrawalCheck  the `parse_<exchange>` functions in `backend/exchange_key_permissions.py`
 */
export const EXCHANGES = Object.freeze([
  Object.freeze({ id: 'binance', name: 'Binance', practice: true, withdrawalCheck: true }),
  Object.freeze({ id: 'bybit', name: 'Bybit', practice: true, withdrawalCheck: true }),
  Object.freeze({ id: 'okx', name: 'OKX', practice: true, withdrawalCheck: true }),
  Object.freeze({ id: 'coinbase', name: 'Coinbase', practice: false, withdrawalCheck: false }),
  Object.freeze({ id: 'kraken', name: 'Kraken', practice: false, withdrawalCheck: false }),
  Object.freeze({ id: 'kucoin', name: 'KuCoin', practice: false, withdrawalCheck: false }),
])
