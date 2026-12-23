/**
 * The name of each desktop download, and what its card says when there is no build to offer.
 *
 * `design/pageFields.js` declares these four alongside every other field and reads the words from
 * here. They live apart because two public pages render them, and importing that declaration cost
 * each visitor the audit of every page in the application (31 KB compressed).
 */

const RUN_IN_BROWSER = ' Run VyomQuant in the browser instead — the web platform is the '
  + 'supported way to trade today.';

/** Keyed by `DownloadPage.jsx`'s tab ids. */
export const DOWNLOAD_CARDS = Object.freeze({
  windows: Object.freeze({
    label: 'Windows installer',
    reason: 'No Windows installer is published for this release, so there is nothing to '
      + 'download here.' + RUN_IN_BROWSER,
  }),
  macos: Object.freeze({
    label: 'macOS DMG',
    reason: 'No macOS build has been produced for this release, so there is nothing to '
      + 'download here.' + RUN_IN_BROWSER,
  }),
  linuxAppImage: Object.freeze({
    label: 'Linux AppImage',
    reason: 'No Linux AppImage has been produced for this release, so there is nothing to '
      + 'download here.' + RUN_IN_BROWSER,
  }),
  linuxDeb: Object.freeze({
    label: 'Linux DEB package',
    reason: 'No Debian package has been produced for this release, so there is nothing to '
      + 'download here.' + RUN_IN_BROWSER,
  }),
});
