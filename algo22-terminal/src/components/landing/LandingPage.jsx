/**
 * LandingPage — progressive, blazing-fast public surface at `/`.
 *
 * CRITICAL PATH (eager, ZERO `motion` library!):
 *   Navbar + Hero + HeroLightField (Canvas2D ~2.5 kB) + frameless interactive StrategyGraph
 *
 * PROGRESSIVE BELOW-THE-FOLD (React.lazy + IntersectionObserver prefetch 500px ahead):
 *   StoryShowcase (Groww-style crisp light sticky scroll tour)
 *   -> TrustStrip (calm dark obsidian infrastructure & security row)
 *   -> Pricing (logic untouched, expandable capacity table)
 *   -> DownloadSection (compact single-row bar)
 *   -> FAQ (2-tab switcher)
 *   -> FinalCTA (calm hero-wave echo)
 *   -> Footer (shared across public routes)
 */

import { Suspense, lazy, useEffect, useRef, useState } from 'react'

import { useTheme } from '../../design/theme'
import { useHashScroll } from './sectionLinks'

import Navbar from './Navbar'
import Hero from './Hero'
import './landing.css'

const StoryShowcase = lazy(() => import('./StoryShowcase'))
const TrustStrip = lazy(() => import('./TrustStrip'))
const Pricing = lazy(() => import('./Pricing'))
const DownloadSection = lazy(() => import('./DownloadSection'))
const FAQ = lazy(() => import('./FAQ'))
const FinalCTA = lazy(() => import('./FinalCTA'))
const Footer = lazy(() => import('./Footer'))

function LazySlot({ minHeight, rootMargin = '500px', children }) {
  const ref = useRef(null)
  const [mount, setMount] = useState(
    () =>
      typeof IntersectionObserver !== 'function' ||
      Boolean(typeof window !== 'undefined' && window.location?.hash),
  )

  useEffect(() => {
    if (mount) return undefined
    const el = ref.current
    if (!el) return undefined
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setMount(true)
          observer.disconnect()
        }
      },
      { rootMargin },
    )
    observer.observe(el)
    return () => observer.disconnect()
  }, [mount, rootMargin])

  const placeholder = <div style={{ minHeight }} aria-hidden="true" className="w-full" />

  return (
    <div ref={ref} className="w-full">
      {mount ? <Suspense fallback={placeholder}>{children}</Suspense> : placeholder}
    </div>
  )
}

export default function LandingPage() {
  const { syncToRoute } = useTheme()
  useEffect(() => {
    syncToRoute()
    return () => syncToRoute()
  }, [syncToRoute])
  useHashScroll()

  return (
    <div className="landing-root min-h-screen bg-surface-canvas">
      <Navbar />
      <main id="main-content" tabIndex={-1} className="relative z-10">
        {/* Eager instant first paint — zero motion library, zero below-the-fold weight */}
        <Hero />

        {/* Lazy progressive bands with reserved heights (CLS = 0) */}
        <LazySlot minHeight={1800} rootMargin="600px">
          <StoryShowcase />
        </LazySlot>

        <LazySlot minHeight={260} rootMargin="500px">
          <TrustStrip />
        </LazySlot>

        <LazySlot minHeight={820} rootMargin="500px">
          <Pricing />
        </LazySlot>

        <LazySlot minHeight={140} rootMargin="400px">
          <DownloadSection />
        </LazySlot>

        <LazySlot minHeight={480} rootMargin="400px">
          <FAQ />
        </LazySlot>

        <LazySlot minHeight={360} rootMargin="400px">
          <FinalCTA />
        </LazySlot>
      </main>
      <LazySlot minHeight={320} rootMargin="400px">
        <Footer />
      </LazySlot>
    </div>
  )
}
