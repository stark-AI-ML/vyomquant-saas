/**
 * StoryShowcase — cohesive dark obsidian sticky-scroll AND auto-advancing showcase.
 *
 * On desktop (`lg+`):
 *   - Uses a calm `420vh` scroll runway (~0.8 viewport height per chapter) with ONE pinned
 *     `lg:sticky lg:top-[4.25rem]` frame so scrolling naturally steps through
 *     01 Build -> 02 Prove -> 03 Paper -> Live -> 04 Marketplace at a comfortable reading pace.
 *   - When the visitor stops scrolling and simply watches, finishing the active card's internal tabs
 *     automatically advances BOTH the left text AND the right box in lockstep (no scroll-jacking!).
 *   - Clicking a pill, dot, or deep-link hash (`/#marketplace`, `/#checks`, etc.) switches immediately.
 * On mobile (`<lg`):
 *   - Normal compact vertical stack with inline visuals (zero sticky runway).
 */

import { useCallback, useEffect, useRef, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import { MotionConfig, motion } from 'motion/react'

import { INDICATOR_SPRING } from './landingMotion'
import BuildVisual from './story/BuildVisual'
import ProveVisual from './story/ProveVisual'
import PaperLiveVisual from './story/PaperLiveVisual'
import MarketVisual from './story/MarketVisual'

const CHAPTERS = [
  {
    id: 'logic',
    anchor: 'build',
    index: '01',
    short: 'Build',
    title: 'Wire logic you can inspect in seconds.',
    body: 'Compose real market feeds, indicators, math, logic gates, ML nodes, and order blocks on one canvas. Typed ports stop invalid wiring as you draw it.',
    points: ['7 block families', '8 typed ports', 'Zero Python setup'],
    link: { label: 'Strategy builder overview', to: '/features/strategy-builder' },
    Visual: BuildVisual,
  },
  {
    id: 'checks',
    index: '02',
    short: 'Prove',
    title: 'Research designed to break fragile ideas.',
    body: 'VectorBT runs the historical pass; Monte Carlo, walk-forward folds, sensitivity sweeps, and benchmark checks expose overfitting before you commit capital.',
    points: ['100–1,000 Monte Carlo runs', 'Fees & slippage included', 'Reproducible checksums'],
    link: { label: 'How backtesting works', to: '/features/backtesting' },
    Visual: ProveVisual,
  },
  {
    id: 'paper-live',
    index: '03',
    short: 'Paper → Live',
    title: 'Paper by default. Real funds only when you promote.',
    body: 'Strategies launch against real market prices with isolated decimal balances. When promoted to live, real orders route to your exchange with pre-trade risk limits armed.',
    points: ['Isolated paper accounting', 'Pre-trade risk preflight', 'Exits never blocked'],
    link: { label: 'Paper & risk mechanics', to: '/features/paper-trading' },
    Visual: PaperLiveVisual,
  },
  {
    id: 'marketplace',
    anchor: 'creators',
    index: '04',
    short: 'Marketplace',
    title: 'Trade proven blueprints — or publish yours.',
    body: 'Browse strategies free without an account and subscribe from Trader without sharing exchange keys. Pro Quant and Business users publish for 90% of net subscription revenue.',
    points: ['Free public catalogue', 'Creator never sees your keys', '90 / 10 revenue share'],
    link: { label: 'Browse the marketplace', to: '/marketplace' },
    Visual: MarketVisual,
  },
]

const HASH_TO_INDEX = {
  '#logic': 0,
  '#build': 0,
  '#checks': 1,
  '#paper-live': 2,
  '#marketplace': 3,
  '#creators': 3,
}

export default function StoryShowcase() {
  const [active, setActive] = useState(0)
  const [storyInView, setStoryInView] = useState(false)
  const [stagePaused, setStagePaused] = useState(false)
  const sectionRef = useRef(null)
  const activeRef = useRef(0)
  const lastScrollIdxRef = useRef(0)
  const { hash } = useLocation()

  const selectChapter = (idx) => {
    if (idx !== activeRef.current) {
      activeRef.current = idx
      setActive(idx)
    }
  }

  // Deep-links like /#marketplace or /#checks select the matching chapter cleanly
  useEffect(() => {
    if (hash in HASH_TO_INDEX) {
      const idx = HASH_TO_INDEX[hash]
      activeRef.current = idx
      lastScrollIdxRef.current = idx
      setActive(idx)
    }
  }, [hash])

  // Natural scroll-driven switching on desktop (`lg+`): scrolling down the 240vh runway
  // steps 01 -> 02 -> 03 -> 04 smoothly. Idle periods never fight auto-advance because
  // we only switch when the scroll notch itself changes!
  useEffect(() => {
    let raf = 0
    const handleScroll = () => {
      if (raf) return
      raf = window.requestAnimationFrame(() => {
        raf = 0
        if (window.innerWidth < 1024) return
        const el = sectionRef.current
        if (!el) return
        const rect = el.getBoundingClientRect()
        const headerOffset = 68
        const scrollable = rect.height - window.innerHeight + headerOffset
        if (scrollable <= 80) return
        // Only track while the visitor is inside the runway
        if (rect.top > headerOffset || rect.bottom < window.innerHeight) return
        const progress = Math.min(0.999, Math.max(0, (headerOffset - rect.top) / scrollable))
        const idx = Math.floor(progress * CHAPTERS.length)
        if (idx !== lastScrollIdxRef.current) {
          lastScrollIdxRef.current = idx
          activeRef.current = idx
          setActive(idx)
        }
      })
    }
    window.addEventListener('scroll', handleScroll, { passive: true })
    return () => {
      if (raf) window.cancelAnimationFrame(raf)
      window.removeEventListener('scroll', handleScroll)
    }
  }, [])

  // Idle auto-advance: when the active card finishes its internal tabs, advance BOTH
  // left text and right visual together in lockstep (zero window scroll-jacking!)
  const handleCycleComplete = useCallback((idx) => {
    if (idx !== activeRef.current) return
    const next = (idx + 1) % CHAPTERS.length
    activeRef.current = next
    setActive(next)
  }, [])

  useEffect(() => {
    const el = sectionRef.current
    if (!el || typeof IntersectionObserver !== 'function') return undefined
    const visObserver = new IntersectionObserver(
      ([entry]) => setStoryInView(entry.isIntersecting),
      { threshold: 0.1 },
    )
    visObserver.observe(el)
    return () => visObserver.disconnect()
  }, [])

  return (
    <MotionConfig reducedMotion="user">
      <section
        id="story"
        ref={sectionRef}
        aria-label="How VyomQuant works"
        className="story-band-shell relative z-10 border-t border-line-default/80 py-14 text-content-primary lg:min-h-[420vh] lg:py-0"
      >
        {/* Pinned viewport-centered stage on desktop (normal flow on mobile) */}
        <div className="lg:sticky lg:top-[4.25rem] lg:flex lg:min-h-[calc(100svh-4.25rem)] lg:items-center lg:py-10">
          <div className="section-container w-full">
            <div className="section-inner">
              {/* Compact header + interactive jump pills */}
              <div className="mb-8 flex flex-col gap-4 border-b border-line-default/80 pb-5 lg:flex-row lg:items-end lg:justify-between">
                <div className="max-w-xl">
                  <h2 className="text-3xl font-black leading-[1.06] tracking-[-0.03em] text-content-primary sm:text-4xl lg:text-[2.5rem]">
                    From raw idea to live execution.
                  </h2>
                  <p className="mt-2.5 text-sm leading-relaxed text-content-secondary sm:text-base">
                    Four connected stages built to keep your logic clear and your risk visible.
                  </p>
                </div>

                <div className="landing-rail-scroll isolate flex gap-1.5 overflow-x-auto pb-1">
                  {CHAPTERS.map((ch, idx) => {
                    const on = idx === active
                    return (
                      <button
                        key={ch.id}
                        type="button"
                        onClick={() => selectChapter(idx)}
                        aria-pressed={on}
                        className={`landing-press relative shrink-0 rounded-full border px-3.5 py-1.5 font-mono text-xs font-semibold transition-colors ${
                          on
                            ? 'border-brand/50 text-content-inverse'
                            : 'border-line-default bg-surface-panel/80 text-content-secondary hover:border-line-strong hover:text-content-primary'
                        }`}
                      >
                        {on ? (
                          <motion.span
                            layoutId="story-nav-pill"
                            transition={INDICATOR_SPRING}
                            aria-hidden="true"
                            className="absolute inset-0 -z-10 rounded-full bg-brand"
                          />
                        ) : null}
                        <span className="relative z-10">
                          {ch.index} {ch.short}
                        </span>
                      </button>
                    )
                  })}
                </div>
              </div>

              {/* Balanced side-by-side layout: wide breathing gap + larger interactive showcase box */}
              <div
                className="grid gap-10 lg:grid-cols-[minmax(0,0.36fr)_minmax(0,0.64fr)] lg:items-center lg:gap-16 xl:gap-20"
                onMouseEnter={() => setStagePaused(true)}
                onMouseLeave={() => setStagePaused(false)}
                onFocusCapture={() => setStagePaused(true)}
                onBlurCapture={() => setStagePaused(false)}
              >
                {/* Left synchronized editorial text (stacked on mobile, crossfading in lockstep on lg+) */}
                <div className="story-copy-grid">
                  {CHAPTERS.map((ch, idx) => {
                    const isCurrent = idx === active
                    const Visual = ch.Visual
                    return (
                      <article
                        key={ch.id}
                        id={ch.id}
                        data-active={isCurrent ? 'true' : 'false'}
                        className="story-copy-panel scroll-mt-28"
                      >
                        {ch.anchor ? <span id={ch.anchor} className="sr-only" aria-hidden="true" /> : null}
                        <span className="font-mono text-xs font-bold tracking-wider text-brand">
                          {ch.index} / 04 · {ch.short}
                        </span>
                        <h3 className="mt-3 text-2xl font-black leading-[1.1] tracking-[-0.025em] text-content-primary sm:text-3xl lg:text-[2.15rem]">
                          {ch.title}
                        </h3>
                        <p className="mt-4 max-w-[42ch] text-base leading-relaxed text-content-secondary">
                          {ch.body}
                        </p>

                        <ul className="mt-6 flex flex-wrap gap-2">
                          {ch.points.map((pt) => (
                            <li
                              key={pt}
                              className="rounded-full border border-line-default bg-surface-panel/80 px-3 py-1 font-mono text-micro font-medium text-content-primary"
                            >
                              {pt}
                            </li>
                          ))}
                        </ul>

                        <Link
                          to={ch.link.to}
                          className="landing-arrow-link mt-6 inline-flex w-fit items-center gap-1.5 text-sm font-bold text-brand hover:underline"
                        >
                          {ch.link.label}
                          <ArrowRight className="landing-arrow-glyph h-3.5 w-3.5" aria-hidden="true" />
                        </Link>

                        {/* Mobile / tablet inline visual */}
                        <div className="story-stage-card mt-6 rounded-2xl border border-line-strong/70 p-4 shadow-panel sm:p-5 lg:hidden">
                          <Visual isActive={false} />
                        </div>
                      </article>
                    )
                  })}
                </div>

                {/* Right enlarged elevated dark-glass stage */}
                <div className="hidden lg:block">
                  <div className="story-stage-card overflow-hidden rounded-3xl border border-line-strong/80 p-6 shadow-overlay xl:p-7">
                    <div className="story-stage-grid items-stretch">
                      {CHAPTERS.map((ch, idx) => {
                        const PanelVisual = ch.Visual
                        const isActive = idx === active
                        return (
                          <div
                            key={ch.id}
                            data-active={isActive ? 'true' : 'false'}
                            aria-hidden={isActive ? undefined : 'true'}
                            className="story-stage-panel flex min-h-[436px] flex-col justify-between"
                          >
                            <PanelVisual
                              isActive={isActive && storyInView && !stagePaused}
                              onCycleComplete={() => handleCycleComplete(idx)}
                            />
                          </div>
                        )
                      })}
                    </div>
                  </div>

                  {/* Progress dots */}
                  <div className="mt-5 flex items-center justify-center gap-2">
                    {CHAPTERS.map((ch, idx) => (
                      <button
                        key={ch.id}
                        type="button"
                        aria-label={`Jump to ${ch.short}`}
                        onClick={() => selectChapter(idx)}
                        className={`landing-press h-1.5 rounded-full transition-all duration-200 ${
                          idx === active ? 'w-8 bg-brand' : 'w-2 bg-line-strong hover:bg-content-secondary'
                        }`}
                      />
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </MotionConfig>
  )
}
