/**
 * StoryShowcase — cohesive dark obsidian sticky-scroll product tour.
 *
 * Keeps the entire landing page eye-friendly dark obsidian (NO jarring white flash!),
 * shifting smoothly via subtle surface elevation and indigo/cyan ceiling sheen.
 *
 * Left column: 4 crisp editorial chapters scrolling naturally.
 * Right column (lg+): ONE elevated dark-glass sticky stage that smoothly crossfades
 * between balanced interactive visuals. The currently active chapter auto-cycles through
 * its own internal tabs/modes when idle, pausing immediately on hover, focus, or click.
 */

import { useCallback, useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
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

export default function StoryShowcase() {
  const [active, setActive] = useState(0)
  const [storyInView, setStoryInView] = useState(false)
  const [stagePaused, setStagePaused] = useState(false)
  const sectionRef = useRef(null)
  const itemRefs = useRef([])
  const activeRef = useRef(0)

  const selectChapter = (idx, scroll = false) => {
    if (idx !== activeRef.current) {
      activeRef.current = idx
      setActive(idx)
    }
    if (scroll) {
      itemRefs.current[idx]?.scrollIntoView({ behavior: 'smooth', block: 'center' })
    }
  }

  // Advance the showcase smoothly to the next chapter once the current card finishes
  // all of its internal tabs — WITHOUT hijacking window scroll position!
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
      { threshold: 0.15 },
    )
    visObserver.observe(el)
    return () => visObserver.disconnect()
  }, [])

  useEffect(() => {
    if (typeof IntersectionObserver !== 'function') return undefined
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)
        if (!visible.length) return
        const idx = Number(visible[0].target.getAttribute('data-story-index'))
        if (!Number.isNaN(idx) && idx !== activeRef.current) {
          activeRef.current = idx
          setActive(idx)
        }
      },
      { rootMargin: '-38% 0px -42% 0px', threshold: [0.1, 0.35, 0.65] },
    )

    itemRefs.current.forEach((el) => {
      if (el) observer.observe(el)
    })
    return () => observer.disconnect()
  }, [])

  return (
    <MotionConfig reducedMotion="user">
      <section
        id="story"
        ref={sectionRef}
        aria-label="How VyomQuant works"
        className="story-band-shell relative z-10 border-t border-line-default/80 py-14 text-content-primary lg:py-20"
      >
        <div className="section-container">
          <div className="section-inner">
            {/* Compact header + interactive jump pills */}
            <div className="mb-8 flex flex-col gap-5 border-b border-line-default/80 pb-6 lg:flex-row lg:items-end lg:justify-between">
              <div className="max-w-xl">
                <h2 className="text-3xl font-black leading-[1.06] tracking-[-0.03em] text-content-primary sm:text-4xl lg:text-[2.75rem]">
                  From raw idea to live execution.
                </h2>
                <p className="mt-3 text-base leading-relaxed text-content-secondary">
                  Four connected stages built to keep your logic clear and your risk visible.
                </p>
              </div>

              <div className="landing-rail-scroll flex gap-1.5 overflow-x-auto pb-1">
                {CHAPTERS.map((ch, idx) => {
                  const on = idx === active
                  return (
                    <button
                      key={ch.id}
                      type="button"
                      onClick={() => selectChapter(idx, true)}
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
                          className="absolute inset-0 rounded-full bg-brand"
                        />
                      ) : null}
                      <span className="relative">
                        {ch.index} {ch.short}
                      </span>
                    </button>
                  )
                })}
              </div>
            </div>

            {/* Sticky split layout */}
            <div className="grid gap-10 lg:grid-cols-[minmax(0,0.40fr)_minmax(0,0.60fr)] lg:items-start lg:gap-12">
              {/* Left scrolling editorial chapters */}
              <div className="space-y-14 lg:space-y-0">
                {CHAPTERS.map((ch, idx) => {
                  const isCurrent = idx === active
                  const Visual = ch.Visual
                  return (
                    <article
                      key={ch.id}
                      id={ch.id}
                      data-story-index={idx}
                      ref={(el) => { itemRefs.current[idx] = el }}
                      className={`scroll-mt-28 transition-opacity duration-200 lg:flex lg:min-h-[26rem] lg:flex-col lg:justify-center lg:py-8 ${
                        isCurrent ? 'lg:opacity-100' : 'lg:opacity-45 lg:hover:opacity-80'
                      }`}
                    >
                      {ch.anchor ? <span id={ch.anchor} className="sr-only" aria-hidden="true" /> : null}
                      <button
                        type="button"
                        onClick={() => selectChapter(idx)}
                        className="rounded-lg text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
                      >
                        <span className="font-mono text-xs font-bold tracking-wider text-brand">
                          {ch.index} / 04 · {ch.short}
                        </span>
                        <h3 className="mt-3 text-2xl font-black leading-[1.12] tracking-[-0.025em] text-content-primary sm:text-3xl">
                          {ch.title}
                        </h3>
                      </button>
                      <p className="mt-3.5 max-w-[46ch] text-base leading-relaxed text-content-secondary">
                        {ch.body}
                      </p>

                      <ul className="mt-5 flex flex-wrap gap-2">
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
                        className="landing-arrow-link mt-5 inline-flex w-fit items-center gap-1.5 text-sm font-bold text-brand hover:underline"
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

              {/* Right pinned elevated dark-glass stage — balanced height, zero blank unmounts */}
              <div
                className="hidden lg:sticky lg:top-24 lg:block"
                onMouseEnter={() => setStagePaused(true)}
                onMouseLeave={() => setStagePaused(false)}
                onFocusCapture={() => setStagePaused(true)}
                onBlurCapture={() => setStagePaused(false)}
              >
                <div className="story-stage-card overflow-hidden rounded-3xl border border-line-strong/80 p-5 shadow-overlay xl:p-6">
                  <div className="story-stage-grid items-stretch">
                    {CHAPTERS.map((ch, idx) => {
                      const PanelVisual = ch.Visual
                      const isActive = idx === active
                      return (
                        <div
                          key={ch.id}
                          data-active={isActive ? 'true' : 'false'}
                          aria-hidden={isActive ? undefined : 'true'}
                          className="story-stage-panel flex min-h-[396px] flex-col justify-between"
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
                <div className="mt-4 flex items-center justify-center gap-2">
                  {CHAPTERS.map((ch, idx) => (
                    <button
                      key={ch.id}
                      type="button"
                      aria-label={`Jump to ${ch.short}`}
                      onClick={() => selectChapter(idx, true)}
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
      </section>
    </MotionConfig>
  )
}
