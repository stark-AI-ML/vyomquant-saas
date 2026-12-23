/**
 * The panel state vocabulary, without the reader that produces it.
 *
 * `ds/Panel` needs only these names. Taking them from `usePanelState.js` gave every page with a
 * panel on it the auto-refresh timer, the websocket client and the Paper Trading formatter, the
 * public download page included. `usePanelState.js` re-exports all three.
 */

/**
 * §11.1's eight states, spelled once.
 *
 * Unlike `paperTradingFormat.js`'s eight — which are Paper Trading's eight, and include that
 * page's entitlement and feed conditions — these are the eight every in-scope panel shares.
 * `idle`, `ready` and `refreshing` are among them here, because this hook produces all three
 * and a caller comparing against a bare `'ready'` string is a typo waiting to happen.
 *
 * @type {Readonly<Record<string, string>>}
 */
export const PANEL_STATES = Object.freeze({
  IDLE: 'idle',
  LOADING: 'loading',
  READY: 'ready',
  REFRESHING: 'refreshing',
  EMPTY: 'empty',
  ERROR: 'error',
  UNAVAILABLE: 'unavailable',
  UNAUTHORISED: 'unauthorised',
});

/** The eight, as a list, so `ds/Panel` can be driven by them rather than re-listing them. */
export const ALL_PANEL_STATES = Object.freeze(Object.values(PANEL_STATES));

/**
 * The states in which a panel must NOT render its children (Requirement 14.5, §11.1).
 *
 * `refreshing` is deliberately absent: it is the one state where previous data stays on
 * screen, and it is reachable only from a read that succeeded.
 */
export const STATES_WITHOUT_CHILDREN = Object.freeze([
  PANEL_STATES.IDLE,
  PANEL_STATES.LOADING,
  PANEL_STATES.EMPTY,
  PANEL_STATES.ERROR,
  PANEL_STATES.UNAVAILABLE,
  PANEL_STATES.UNAUTHORISED,
]);
