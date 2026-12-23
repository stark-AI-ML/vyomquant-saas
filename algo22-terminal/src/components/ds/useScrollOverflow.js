/**
 * useScrollOverflow — is this scroll box actually scrolling? (Phase 4, Dashboard D-4)
 *
 * A box that scrolls can only be scrolled from the keyboard if it can take focus (axe
 * `scrollable-region-focusable`). Making every such box focusable would add a tab stop
 * that does nothing whenever the content fits, so callers make the box focusable ONLY
 * while this returns true.
 *
 * @param {'x'|'y'|'both'} axis Which direction the box scrolls in. `'both'` is true when
 *   either direction overflows (a sticky-header table scrolls both ways).
 * @returns {[import('react').RefObject<HTMLElement>, boolean]} The ref to put on the box,
 *   and whether its content is currently larger than it along `axis`.
 */
import { useEffect, useRef, useState } from 'react';

export function useScrollOverflow(axis = 'x') {
  const ref = useRef(null);
  const [overflows, setOverflows] = useState(false);

  useEffect(() => {
    const box = ref.current;
    if (!box) return undefined;
    const wide = () => box.scrollWidth > box.clientWidth + 1;
    const tall = () => box.scrollHeight > box.clientHeight + 1;
    const measure = () => setOverflows(axis === 'y' ? tall() : axis === 'both' ? wide() || tall() : wide());
    measure();
    if (typeof ResizeObserver !== 'function') return undefined;
    const observer = new ResizeObserver(measure);
    observer.observe(box);
    for (const child of box.children) observer.observe(child);
    return () => observer.disconnect();
  });

  return [ref, overflows];
}

export default useScrollOverflow;
