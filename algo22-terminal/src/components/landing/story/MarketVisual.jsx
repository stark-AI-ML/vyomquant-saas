/**
 * MarketVisual — animated, auto-cycling Discover ⇄ Publish (90/10) switcher inside StoryShowcase.
 *
 * Matches the choreographed feel of ProveVisual & PaperLiveVisual:
 *   - Smooth `layoutId` sliding pill + progress timer bar
 *   - Animated `Creator view` ⇄ `Trader view` label transition
 *   - Staggered entrance + sequential active-step highlight on both Buyer (01→03) and Creator (Build→Earn) flows
 *   - Animated 90% / 10% net-revenue split bars
 *   - Pauses immediately on hover, focus, click, or reduced motion
 *
 * Preserves exact Pro Quant & Business qualifier and net-revenue handling disclosure.
 */

import { Suspense, lazy, useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowUpRight, BadgeCheck, Coins, Compass, ListChecks, Rocket, ShoppingCart, Wrench } from 'lucide-react'
import { AnimatePresence, motion } from 'motion/react'

import { hasStoredSession } from '../../../auth/sessionPresence'
import CreatorLink from '../CreatorLink'
import { EASE_OUT, INDICATOR_SPRING, hasIntersectionObserver, sideSlideVariants } from '../landingMotion'

const EntitledCreatorLink = lazy(() => import('../EntitledCreatorLink'))

const CYCLE_MS = 3400

const BUYER_STEPS = [
  { icon: Compass, title: 'Discover', body: 'Browse the public catalogue without an account. Inspect backtest evidence and risk metrics.' },
  { icon: ShoppingCart, title: 'Subscribe', body: 'Pricing is set by the creator through the same gateway. Subscriptions start with Trader.' },
  { icon: Rocket, title: 'Deploy', body: 'Run paper first with your own risk controls — the creator never touches your exchange keys.' },
]

const CREATOR_STEPS = [
  { icon: Wrench, title: 'Build', body: 'Design on the same visual builder you trade with.' },
  { icon: BadgeCheck, title: 'Validate', body: 'Completed backtest and real order block verified server-side.' },
  { icon: ListChecks, title: 'List', body: 'Reviewed before going public. Set your subscription price.' },
  { icon: Coins, title: 'Earn', body: 'Subscribers pay through the platform; your share settles cleanly.' },
]

export default function MarketVisual({ isActive = false, onCycleComplete }) {
  const [tab, setTab] = useState('publish')
  const [hovered, setHovered] = useState(false)
  const [userPicked, setUserPicked] = useState(false)
  const [stepIdx, setStepIdx] = useState(0)
  const stepsShownRef = useRef(1)
  const onCompleteRef = useRef(onCycleComplete)
  onCompleteRef.current = onCycleComplete
  const canAnimate = hasIntersectionObserver()

  const autoRun = isActive && !hovered && !userPicked
  const stepCount = tab === 'publish' ? CREATOR_STEPS.length : BUYER_STEPS.length

  useEffect(() => {
    if (isActive) stepsShownRef.current = 1
  }, [isActive])

  useEffect(() => {
    setStepIdx(0)
  }, [tab])

  useEffect(() => {
    if (!autoRun) return undefined
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches) return undefined
    const timer = window.setTimeout(() => {
      if (stepsShownRef.current >= 2) {
        stepsShownRef.current = 1
        onCompleteRef.current?.()
        return
      }
      stepsShownRef.current += 1
      setTab((prev) => (prev === 'publish' ? 'discover' : 'publish'))
    }, CYCLE_MS)
    return () => window.clearTimeout(timer)
  }, [autoRun, tab])

  // Gentle sequential step highlight on whichever side is showing
  useEffect(() => {
    if (!isActive || hovered) return undefined
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches) return undefined
    const id = window.setInterval(() => {
      setStepIdx((s) => (s + 1) % stepCount)
    }, Math.floor(CYCLE_MS / stepCount))
    return () => window.clearInterval(id)
  }, [isActive, hovered, stepCount, tab])

  return (
    <div
      className="flex h-full flex-col justify-between gap-4"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onFocusCapture={() => setHovered(true)}
      onBlurCapture={() => setHovered(false)}
    >
      {/* Side switcher + animated perspective label */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div
          className="inline-flex w-fit rounded-full border border-line-default bg-surface-canvas/80 p-1"
          role="group"
          aria-label="Marketplace perspective"
        >
          {[
            { id: 'discover', label: 'Subscribe & deploy' },
            { id: 'publish',  label: 'Publish & earn 90/10' },
          ].map((item) => {
            const on = tab === item.id
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => { setUserPicked(true); setTab(item.id) }}
                aria-pressed={on}
                className={`landing-press relative rounded-full px-4 py-1.5 text-xs font-semibold transition-colors ${
                  on ? 'text-content-inverse' : 'text-content-secondary hover:text-content-primary'
                }`}
              >
                {on ? (
                  <motion.span
                    layoutId="market-tab-pill"
                    transition={INDICATOR_SPRING}
                    aria-hidden="true"
                    className="absolute inset-0 overflow-hidden rounded-full bg-brand"
                  >
                    {autoRun ? (
                      <span
                        key={`mk-${item.id}`}
                        style={{ '--story-cycle': `${CYCLE_MS}ms` }}
                        data-paused={hovered ? 'true' : 'false'}
                        className="story-tab-progress block h-full w-full bg-content-primary/20"
                      />
                    ) : null}
                  </motion.span>
                ) : null}
                <span className="relative">{item.label}</span>
              </button>
            )
          })}
        </div>

        {/* Animated Creator view <-> Trader view badge */}
        <div className="relative h-4 min-w-[5.25rem] overflow-hidden text-right">
          <AnimatePresence mode="wait" initial={false}>
            <motion.span
              key={tab}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.18, ease: EASE_OUT }}
              className="block font-mono text-micro font-semibold text-brand"
            >
              {tab === 'publish' ? 'Creator view' : 'Trader view'}
            </motion.span>
          </AnimatePresence>
        </div>
      </div>

      {/* Balanced content slot so toggling sides never causes vertical void */}
      <div className="flex flex-1 flex-col justify-between overflow-hidden">
        <AnimatePresence mode="wait" custom={tab === 'publish' ? 1 : -1} initial={false}>
          {tab === 'discover' ? (
            <motion.div
              key="discover"
              custom={-1}
              variants={sideSlideVariants}
              initial="enter"
              animate="center"
              exit="exit"
              className="flex flex-1 flex-col justify-between gap-4"
            >
              <ol className="flex flex-1 flex-col justify-evenly divide-y divide-line-default/80 rounded-2xl border border-line-default bg-surface-canvas/75 px-4">
                {BUYER_STEPS.map(({ icon: Icon, title, body }, i) => {
                  const lit = isActive && stepIdx === i
                  return (
                    <motion.li
                      key={title}
                      {...(canAnimate
                        ? {
                            initial: { opacity: 0, x: -10 },
                            animate: { opacity: lit ? 1 : 0.72, x: 0 },
                            transition: { duration: 0.28, delay: i * 0.06, ease: EASE_OUT },
                          }
                        : {})}
                      className="flex items-start gap-3.5 py-4"
                    >
                      <span
                        className={`mt-0.5 inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border transition-colors duration-200 ${
                          lit
                            ? 'border-brand/55 bg-brand/20'
                            : 'border-transparent bg-brand-wash'
                        }`}
                      >
                        <Icon className="h-4 w-4 text-brand" aria-hidden="true" />
                      </span>
                      <div>
                        <p className="text-sm font-bold text-content-primary">
                          <span className={`mr-2 font-mono text-micro transition-colors ${
                            lit ? 'text-brand' : 'text-content-secondary'
                          }`}>
                            0{i + 1}
                          </span>
                          {title}
                        </p>
                        <p className="mt-1 text-xs leading-relaxed text-content-secondary sm:text-sm">{body}</p>
                      </div>
                    </motion.li>
                  )
                })}
              </ol>

              <Link
                to="/marketplace"
                className="landing-press landing-arrow-link inline-flex w-full items-center justify-center gap-2 rounded-full border border-brand/45 bg-brand-wash px-5 py-3 text-sm font-bold text-brand hover:bg-brand/15"
              >
                Explore Marketplace
                <ArrowUpRight className="landing-arrow-glyph h-4 w-4" aria-hidden="true" />
              </Link>
            </motion.div>
          ) : (
            <motion.div
              key="publish"
              custom={1}
              variants={sideSlideVariants}
              initial="enter"
              animate="center"
              exit="exit"
              className="flex flex-1 flex-col justify-between gap-3.5"
            >
              {/* Animated 90/10 split card */}
              <div className="rounded-2xl border border-brand/30 bg-surface-canvas/75 p-4">
                <div className="flex items-baseline justify-between gap-4">
                  <span className="text-sm font-bold text-content-primary">Strategy creator</span>
                  <motion.span
                    {...(canAnimate
                      ? {
                          initial: { opacity: 0, y: 6 },
                          animate: { opacity: 1, y: 0 },
                          transition: { duration: 0.28, ease: EASE_OUT },
                        }
                      : {})}
                    className="font-mono text-figure font-black tabular-nums text-brand"
                  >
                    90%
                  </motion.span>
                </div>
                <div className="mt-2 h-2.5 overflow-hidden rounded-full bg-surface-raised">
                  <motion.div
                    {...(canAnimate
                      ? {
                          initial: { scaleX: 0 },
                          animate: { scaleX: 1 },
                          transition: { duration: 0.52, ease: EASE_OUT },
                        }
                      : {})}
                    style={{ transformOrigin: 'left center' }}
                    className="h-full w-[90%] rounded-full bg-brand"
                  />
                </div>

                <div className="mt-3.5 flex items-baseline justify-between gap-4">
                  <span className="text-xs font-semibold text-content-secondary">VyomQuant platform fee</span>
                  <motion.span
                    {...(canAnimate
                      ? {
                          initial: { opacity: 0, y: 4 },
                          animate: { opacity: 1, y: 0 },
                          transition: { duration: 0.26, delay: 0.08, ease: EASE_OUT },
                        }
                      : {})}
                    className="font-mono text-base font-bold tabular-nums text-content-secondary"
                  >
                    10%
                  </motion.span>
                </div>
                <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-surface-raised">
                  <motion.div
                    {...(canAnimate
                      ? {
                          initial: { scaleX: 0 },
                          animate: { scaleX: 1 },
                          transition: { duration: 0.4, delay: 0.12, ease: EASE_OUT },
                        }
                      : {})}
                    style={{ transformOrigin: 'left center' }}
                    className="h-full w-[10%] rounded-full bg-content-muted"
                  />
                </div>

                <p className="mt-3.5 text-xs leading-relaxed text-content-secondary">
                  Calculated on marketplace subscription revenue, after payment, refund and chargeback
                  handling. Reversals net out of earnings. Marketplace publishing is available to{' '}
                  <strong className="text-content-primary">Pro Quant and Business users.</strong>
                </p>
              </div>

              <ol className="grid grid-cols-2 gap-2.5">
                {CREATOR_STEPS.map(({ icon: Icon, title, body }, i) => {
                  const lit = isActive && stepIdx === i
                  return (
                    <motion.li
                      key={title}
                      {...(canAnimate
                        ? {
                            initial: { opacity: 0, y: 8 },
                            animate: { opacity: lit ? 1 : 0.78, y: 0 },
                            transition: { duration: 0.26, delay: 0.08 + i * 0.055, ease: EASE_OUT },
                          }
                        : {})}
                      className={`rounded-xl border px-3.5 py-2.5 transition-colors duration-200 ${
                        lit
                          ? 'border-brand/55 bg-brand-wash'
                          : 'border-line-default bg-surface-raised/80'
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        <Icon className="h-3.5 w-3.5 text-brand" aria-hidden="true" />
                        <span className="text-xs font-bold text-content-primary">{title}</span>
                      </div>
                      <p className="mt-1 text-micro leading-snug text-content-secondary">{body}</p>
                    </motion.li>
                  )
                })}
              </ol>

              {hasStoredSession() ? (
                <Suspense fallback={<CreatorLink />}>
                  <EntitledCreatorLink />
                </Suspense>
              ) : (
                <CreatorLink />
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  )
}
