/**
 * Links to the landing page's sections, and the scroll that makes them work.
 *
 * React Router changes the URL without moving the page, so a link to `/#pricing` needs something
 * to do the scrolling: `useHashScroll` in `LandingPage`. That covers a click on `/` itself, a
 * click from another public page, and a visitor who opens `/#pricing` directly.
 */

import { useEffect, useRef } from 'react'
import { useLocation } from 'react-router-dom'

/** `#pricing` as an address that works from any page. */
export const sectionPath = (href) => `/${href}`

/** Scroll to the section the URL names, on arrival and on every later click. */
export function useHashScroll() {
  // `key` changes on every navigation, so clicking the same link twice scrolls twice.
  const { hash, key } = useLocation()
  const arrived = useRef(false)

  useEffect(() => {
    const firstRun = !arrived.current
    arrived.current = true
    if (!hash) return
    // `getElementById`, not `querySelector`: a sign-in callback can put anything after the `#`.
    const target = document.getElementById(hash.slice(1))
    // On arrival, jump. After that `auto` defers to `html { scroll-behavior }`, which is smooth
    // unless the visitor asked for reduced motion.
    target?.scrollIntoView?.({ behavior: firstRun ? 'instant' : 'auto' })
  }, [hash, key])
}
