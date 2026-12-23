/**
 * The one sentence of legal text that every public page shows, on its own so that the footer does
 * not bring the four full documents (15 KB compressed) with it. `documents.js` re-exports it.
 */

/**
 * The one-paragraph risk summary shown in the landing footer.
 *
 * SINGLE-SOURCED FOR THE SAME REASON AS THE DOCUMENTS. This paragraph lived in
 * components/landing/Footer.jsx as literal JSX and had drifted into saying two
 * inaccurate things:
 *
 *   "Paper trading mode is enabled by default" — implies live trading is a
 *   setting the reader can switch on. It is not: it is operator-granted per
 *   account (see Terms section 4). This was the same false implication the
 *   Terms carried, in a second place, which is exactly how the first one
 *   survived so long.
 *
 *   "all execution decisions are made by the user" — not true of an automated
 *   trading platform. The user decides the STRATEGY; once started, the strategy
 *   decides the orders, which is the single most important risk to convey and
 *   the opposite of what that sentence said.
 *
 * It is a SUMMARY and says so, pointing at the Risk Disclosure as authoritative.
 */
export const SUMMARY_DISCLAIMER =
  'Algorithmic trading involves substantial risk of loss and you can lose all '
  + 'the money you trade with. Past performance of backtests does not guarantee '
  + 'future results. VyomQuant provides software infrastructure only and never '
  + 'takes custody of your funds; you choose and configure the strategies, and a '
  + 'strategy you start can place orders on your own exchange account without '
  + 'asking you again. VyomQuant is not a registered investment adviser and '
  + 'nothing here is financial advice. See the Risk Disclosure.';
