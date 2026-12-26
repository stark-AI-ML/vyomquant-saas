/**
 * CreatorSection — the publisher side of the marketplace (`#creators`).
 *
 * Left: ruled 4-step Build -> Validate -> List -> Earn rail.
 * Right: crisp 90/10 split panel with GPU scaleX animated bars, net-revenue note,
 * Pro Quant & Business qualifier, and lazy EntitledCreatorLink CTA.
 */

import { Suspense, lazy } from 'react'
import { BadgeCheck, Coins, ListChecks, Wrench } from 'lucide-react'
import { motion } from 'motion/react'

import { hasStoredSession } from '../../auth/sessionPresence'
import CreatorLink from './CreatorLink'
import { EASE_OUT, Reveal, hasIntersectionObserver } from './landingMotion'

const EntitledCreatorLink = lazy(() => import('./EntitledCreatorLink'))

const STAGES = [
  {
    icon: Wrench,
    title: 'Build',
    body: 'Design the strategy on the canvas with the same builder you trade with.',
  },
  {
    icon: BadgeCheck,
    title: 'Validate',
    body:
      'A completed backtest and a real order block are required before a strategy can be listed. Ownership is checked server-side.',
  },
  {
    icon: ListChecks,
    title: 'List',
    body:
      'Submit it for review and set your subscription price. Nothing reaches the public catalogue on submission alone.',
  },
  {
    icon: Coins,
    title: 'Earn',
    body: 'Subscribers pay through the platform. Your share settles to your account.',
  },
]

export default function CreatorSection() {
  const canReveal = hasIntersectionObserver()
  return (
    <section
      id="creators"
      className="border-t border-line-default/80 py-16 lg:py-22"
      aria-label="Strategy creators"
    >
      <div className="section-container">
        <div className="section-inner">
          <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_23rem] lg:items-start lg:gap-14">
            <div>
              <Reveal>
                <h2 className="text-3xl font-black leading-[1.08] tracking-[-0.03em] text-content-primary sm:text-4xl">
                  Publish a strategy. Subscribers pay for it.
                </h2>
                <p className="mt-4 max-w-2xl text-base leading-relaxed text-content-secondary sm:text-lg">
                  Build strategies on VyomQuant, validate them, publish eligible strategies to the
                  marketplace and earn from subscribers.
                </p>
              </Reveal>

              <ol className="mt-8 grid border-y border-line-default sm:grid-cols-2">
                {STAGES.map(({ icon: Icon, title, body }, index) => (
                  <li
                    key={title}
                    className={`landing-row-hover border-b border-line-subtle py-5 sm:px-5 ${
                      index % 2 === 0 ? 'sm:border-r sm:pl-0' : 'sm:pr-0'
                    } ${index >= 2 ? 'sm:border-b-0' : ''} last:border-b-0`}
                  >
                    <div className="flex items-center gap-2.5">
                      <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-brand-wash">
                        <Icon className="h-4 w-4 text-brand" aria-hidden="true" />
                      </span>
                      <span className="font-mono text-small font-bold tabular-nums text-content-secondary">
                        {String(index + 1).padStart(2, '0')}
                      </span>
                      <p className="text-base font-bold text-content-primary">{title}</p>
                    </div>
                    <p className="mt-2 text-sm leading-relaxed text-content-secondary">{body}</p>
                  </li>
                ))}
              </ol>
            </div>

            <aside className="rounded-2xl border border-brand/30 bg-surface-panel/90 p-6 backdrop-blur-sm sm:p-7">
              <p className="font-mono text-xs font-bold uppercase tracking-[0.14em] text-brand">
                Revenue share
              </p>

              <div className="mt-5 space-y-5">
                <div>
                  <div className="flex items-baseline justify-between gap-3">
                    <span className="text-sm font-semibold text-content-primary">
                      Strategy creator
                    </span>
                    <span className="font-mono text-figure font-black tabular-nums text-content-primary">
                      90%
                    </span>
                  </div>
                  <div
                    className="mt-2 h-2 overflow-hidden rounded-full bg-surface-inset"
                    role="presentation"
                  >
                    <motion.div
                      {...(canReveal
                        ? {
                            initial: { scaleX: 0 },
                            whileInView: { scaleX: 1 },
                            viewport: { once: true, amount: 'some' },
                            transition: { duration: 0.72, ease: EASE_OUT },
                          }
                        : {})}
                      style={{ transformOrigin: 'left center' }}
                      className="h-full w-[90%] rounded-full bg-brand"
                    />
                  </div>
                </div>

                <div>
                  <div className="flex items-baseline justify-between gap-3">
                    <span className="text-sm font-semibold text-content-secondary">
                      VyomQuant
                    </span>
                    <span className="font-mono text-section font-bold tabular-nums text-content-secondary">
                      10%
                    </span>
                  </div>
                  <div
                    className="mt-2 h-2 overflow-hidden rounded-full bg-surface-inset"
                    role="presentation"
                  >
                    <motion.div
                      {...(canReveal
                        ? {
                            initial: { scaleX: 0 },
                            whileInView: { scaleX: 1 },
                            viewport: { once: true, amount: 'some' },
                            transition: { duration: 0.55, delay: 0.14, ease: EASE_OUT },
                          }
                        : {})}
                      style={{ transformOrigin: 'left center' }}
                      className="h-full w-[10%] rounded-full bg-content-muted"
                    />
                  </div>
                </div>
              </div>

              <p className="mt-5 text-xs leading-relaxed text-content-secondary sm:text-sm">
                Calculated on marketplace subscription revenue, after the marketplace&rsquo;s
                payment, refund and chargeback handling. Reversals net out of earnings.
              </p>

              <p className="mt-4 rounded-lg border border-line-default bg-surface-raised/80 px-3.5 py-2.5 text-xs font-semibold text-content-primary sm:text-sm">
                Marketplace publishing is available to Pro Quant and Business users.
              </p>

              {hasStoredSession() ? (
                <Suspense fallback={<CreatorLink />}>
                  <EntitledCreatorLink />
                </Suspense>
              ) : (
                <CreatorLink />
              )}
            </aside>
          </div>
        </div>
      </div>
    </section>
  )
}
