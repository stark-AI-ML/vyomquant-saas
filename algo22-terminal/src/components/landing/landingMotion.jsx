/**
 * Shared motion helpers & curves for the landing page.
 * Single source of easing/spring feel across every section and side transition.
 * Gracefully degrades to static visible content when IntersectionObserver is unavailable
 * (e.g. legacy browsers or jsdom unit tests).
 */

import { motion } from 'motion/react'

export const EASE_OUT = [0.23, 1, 0.32, 1]
export const EASE_IN_OUT = [0.77, 0, 0.175, 1]
export const EASE_DRAWER = [0.32, 0.72, 0, 1]
export const INDICATOR_SPRING = { type: 'spring', stiffness: 420, damping: 36, mass: 0.8 }

/** Whether the runtime supports IntersectionObserver (required by motion's whileInView). */
export const hasIntersectionObserver = () => typeof IntersectionObserver === 'function'

/** Helper props for safe whileInView animations that never hide or throw without IO. */
export function viewRevealProps({ x = 0, y = 14, scale = 1, duration = 0.5, delay = 0 } = {}) {
  if (!hasIntersectionObserver()) {
    return {}
  }
  return {
    initial: { opacity: 0, x, y, ...(scale !== 1 ? { scale } : {}) },
    whileInView: { opacity: 1, x: 0, y: 0, ...(scale !== 1 ? { scale: 1 } : {}) },
    viewport: { once: true, amount: 'some' },
    transition: { duration, delay, ease: EASE_OUT },
  }
}

/** Directional horizontal slide variants for tab/step/inspector side transitions. */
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
      x: { duration: 0.2, ease: EASE_OUT },
      opacity: { duration: 0.14, ease: EASE_OUT },
    },
  }),
}

/**
 * Calm section reveal using composite-only properties (`opacity` + `transform`).
 * Uses `amount: 'some'` so tall mobile sections always trigger cleanly.
 */
export function Reveal({
  children,
  className = '',
  delay = 0,
  x = 0,
  y = 14,
  as = 'div',
}) {
  const Component = motion[as] || motion.div
  const animProps = viewRevealProps({ x, y, duration: 0.5, delay })
  return (
    <Component className={className} {...animProps}>
      {children}
    </Component>
  )
}
