import { useEffect } from 'react';
import { useLocation, useNavigationType } from 'react-router-dom';

/**
 * Start a newly opened page at its top.
 *
 * React Router keeps the scroll position when the page changes, so a link in the footer opened the
 * next page part of the way down it. Back and forward are left alone, where the browser restores
 * the position, and so is a link to a section, which `landing/sectionLinks.js` scrolls to.
 */
export default function ScrollToTop() {
  const { pathname, hash } = useLocation();
  const navigationType = useNavigationType();

  useEffect(() => {
    if (navigationType === 'POP' || hash) return;
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
    // Only a new page. The other two describe that same navigation, and a changed fragment or
    // query on one page must not move it.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname]);

  return null;
}
