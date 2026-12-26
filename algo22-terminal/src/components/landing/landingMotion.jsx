/**
 * Shared motion helpers & progressive LazyBand loader for below-the-fold landing sections.
 * Loaded only by lazy chunks (NOT by Hero or Navbar!) so first paint stays ultra-fast.
 */

import { Suspense, useEffect, useRef, useState } from 'react'
import { motion } from 'motion/react'

export const EASE_OUT = [0.23, 1, 0.32, 1]
export const EASE_IN_OUT = [0.77, 0, 0.175, 1]
export const INDICATOR_SPRING = { type: 'spring', stiffness: 420, damping: 36, mass: 0.8 }

export const hasIntersectionObserver = () => typeof IntersectionObserver === 'function'

export function viewRevealProps({ x = 0, y = 14, scale = 1, duration = 0.5, delay = 0 } = {}) {
  if (!hasIntersectionObserver()) return {}
  return {
    initial: { opacity: 0, x, y, ...(scale !== 1 ? { scale } : {}) },
    whileInView: { opacity: 1, x: 0, y: 0, ...(scale !== 1 ? { scale: 1 } : {}) },
    viewport: { once: true, amount: 'some' },
    transition: { duration, delay, ease: EASE_OUT },
  }
}

export const sideSlideVariants = {
  enter: (direction = 1) => ({
    opacity: 0,
    x: direction >= 0 ? 28 : -28,
  }),
  center: {
    opacity: 1,
    x: 0,
    transition: {
      x: { duration: 0.28, ease: EASE_OUT },
      opacity: { duration: 0.2, ease: EASE_OUT },
    },
  },
  exit: (direction = 1) => ({
    opacity: 0,
    x: direction >= 0 ? -24 : 24,
    transition: {
      x: { duration: 0.18, ease: EASE_OUT },
      opacity: { duration: 0.14, ease: EASE_OUT },
    },
  }),
}

export function Reveal({ children, className = '', delay = 0, x = 0, y = 14, as = 'div' }) {
  const Component = motion[as] || motion.div
  return (
    <Component className={className} {...viewRevealProps({ x, y, duration: 0.5, delay })}>
      {children}
    </Component>
  )
}

/**
 * Viewport-triggered lazy boundary with reserved minHeight so CLS stays 0.
 * Mounts immediately when IntersectionObserver is absent (unit tests / legacy browsers)
 * OR when the page opens directly on a hash anchor pointing inside the band.
 */
export function LazyBand({ children, minHeight = 240, id, eager = false, rootMargin = '500px' }) {
  const ref = useRef(null)
  const [shouldLoad, setShouldLoad] = useState(
    () => eager || !hasIntersectionObserver() || Boolean(typeof window !== 'undefined' && window.location?.hash),
  )

  useEffect(() => {
    if (shouldLoad) return undefined
    const el = ref.current
    if (!el) return undefined
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setShouldLoad(true)
          observer.disconnect()
        }
      },
      { rootMargin },
    )
    observer.observe(el)
    return () => observer.disconnect()
  }, [shouldLoad, rootMargin])

  const fallback = (
    <div
      style={{ minHeight }}
      aria-hidden="true"
      className="w-full"
    />
  )

  return (
    <div ref={ref} id={id} className="w-full">
      {shouldLoad ? <Suspense fallback={fallback}>{children}</Suspense> : fallback}
    </div>
  )
}
