/**
 * MarketVisual — interactive Discover ⇄ Publish (90/10) switcher inside StoryShowcase.
 * Preserves exact Pro Quant & Business qualifier and net-revenue handling disclosure.
 */

import { Suspense, lazy, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowUpRight, BadgeCheck, Coins, Compass, ListChecks, Rocket, ShoppingCart, Wrench } from 'lucide-react'
import { AnimatePresence, motion } from 'motion/react'

import { hasStoredSession } from '../../../auth/sessionPresence'
import CreatorLink from '../CreatorLink'
import { EASE_OUT, INDICATOR_SPRING, hasIntersectionObserver, sideSlideVariants } from '../landingMotion'

const EntitledCreatorLink = lazy(() => import('../EntitledCreatorLink'))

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

export default function MarketVisual() {
  const [tab, setTab] = useState('publish')
  const canAnimate = hasIntersectionObserver()

  return (
    <div className="flex flex-col gap-5">
      {/* Side switcher */}
      <div
        className="inline-flex w-fit rounded-full border border-line-default bg-surface-inset p-1"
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
              onClick={() => setTab(item.id)}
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
                  className="absolute inset-0 rounded-full bg-brand"
                />
              ) : null}
              <span className="relative">{item.label}</span>
            </button>
          )
        })}
      </div>

      <div className="overflow-hidden">
        <AnimatePresence mode="wait" custom={tab === 'publish' ? 1 : -1} initial={false}>
          {tab === 'discover' ? (
            <motion.div
              key="discover"
              custom={-1}
              variants={sideSlideVariants}
              initial="enter"
              animate="center"
              exit="exit"
              className="space-y-4"
            >
              <ol className="divide-y divide-line-default rounded-2xl border border-line-default bg-surface-inset px-4">
                {BUYER_STEPS.map(({ icon: Icon, title, body }, i) => (
                  <li key={title} className="flex items-start gap-3.5 py-3.5">
                    <span className="mt-0.5 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-brand-wash">
                      <Icon className="h-4 w-4 text-brand" aria-hidden="true" />
                    </span>
                    <div>
                      <p className="text-sm font-bold text-content-primary">
                        <span className="mr-2 font-mono text-micro text-content-secondary">0{i + 1}</span>
                        {title}
                      </p>
                      <p className="mt-0.5 text-xs leading-relaxed text-content-secondary">{body}</p>
                    </div>
                  </li>
                ))}
              </ol>

              <Link
                to="/marketplace"
                className="landing-press landing-arrow-link inline-flex w-full items-center justify-center gap-2 rounded-full border border-brand/40 bg-brand-wash px-5 py-3 text-sm font-bold text-brand hover:bg-brand/15"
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
              className="space-y-4"
            >
              {/* Animated 90/10 split card */}
              <div className="rounded-2xl border border-brand/30 bg-surface-inset p-5">
                <div className="flex items-baseline justify-between gap-4">
                  <span className="text-sm font-bold text-content-primary">Strategy creator</span>
                  <span className="font-mono text-figure font-black tabular-nums text-content-primary">90%</span>
                </div>
                <div className="mt-2 h-2.5 overflow-hidden rounded-full bg-surface-panel">
                  <motion.div
                    {...(canAnimate
                      ? { initial: { scaleX: 0 }, animate: { scaleX: 1 }, transition: { duration: 0.65, ease: EASE_OUT } }
                      : {})}
                    style={{ transformOrigin: 'left center' }}
                    className="h-full w-[90%] rounded-full bg-brand"
                  />
                </div>

                <div className="mt-4 flex items-baseline justify-between gap-4">
                  <span className="text-xs font-semibold text-content-secondary">VyomQuant platform fee</span>
                  <span className="font-mono text-base font-bold tabular-nums text-content-secondary">10%</span>
                </div>
                <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-surface-panel">
                  <motion.div
                    {...(canAnimate
                      ? { initial: { scaleX: 0 }, animate: { scaleX: 1 }, transition: { duration: 0.5, delay: 0.14, ease: EASE_OUT } }
                      : {})}
                    style={{ transformOrigin: 'left center' }}
                    className="h-full w-[10%] rounded-full bg-content-muted"
                  />
                </div>

                <p className="mt-4 text-xs leading-relaxed text-content-secondary">
                  Calculated on marketplace subscription revenue, after payment, refund and chargeback
                  handling. Reversals net out of earnings. Marketplace publishing is available to{' '}
                  <strong className="text-content-primary">Pro Quant and Business users.</strong>
                </p>
              </div>

              <ol className="grid grid-cols-2 gap-2.5">
                {CREATOR_STEPS.map(({ icon: Icon, title, body }) => (
                  <li key={title} className="rounded-xl border border-line-default bg-surface-raised px-3.5 py-3">
                    <div className="flex items-center gap-2">
                      <Icon className="h-3.5 w-3.5 text-brand" aria-hidden="true" />
                      <span className="text-xs font-bold text-content-primary">{title}</span>
                    </div>
                    <p className="mt-1 text-micro leading-snug text-content-secondary">{body}</p>
                  </li>
                ))}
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
