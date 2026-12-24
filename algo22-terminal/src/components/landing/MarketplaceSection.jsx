/**
 * MarketplaceSection — discover and subscribe (`#marketplace`).
 *
 * Ruled horizontal 3-step strip on the open canvas (zero identical SaaS card grid).
 * Preserves all exact copy, Trader plan boundary, and public `/marketplace` link.
 */

import { Link } from 'react-router-dom'
import { ArrowUpRight, Compass, Rocket, ShoppingCart } from 'lucide-react'
import { motion } from 'motion/react'

import { Reveal, viewRevealProps } from './landingMotion'

const STEPS = [
  {
    icon: Compass,
    title: 'Discover',
    body:
      'Browse the public catalogue without an account. Filter by category, sort by trending, and open a listing to see its backtest evidence, risk metrics and the conditions it trades.',
    glyph: 'text-brand',
    wash: 'bg-brand-wash',
  },
  {
    icon: ShoppingCart,
    title: 'Subscribe',
    body:
      'Subscribe to the strategies that fit your approach. Pricing is set by the creator and charged through the same gateway as your plan. Marketplace subscriptions start with Trader.',
    glyph: 'text-status-warning',
    wash: 'bg-status-warning-wash',
  },
  {
    icon: Rocket,
    title: 'Deploy',
    body:
      'Run a subscribed strategy in your own trading environment, paper first. You monitor it and your own risk controls apply — the creator never touches your exchange keys.',
    glyph: 'text-env-paper',
    wash: 'bg-env-paper-wash',
  },
]

export default function MarketplaceSection() {
  return (
    <section
      id="marketplace"
      className="border-t border-line-default/80 bg-surface-panel/55 py-16 backdrop-blur-[2px] lg:py-22"
      aria-label="VyomQuant Strategy Marketplace"
    >
      <div className="section-container">
        <div className="section-inner">
          <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
            <Reveal className="max-w-2xl">
              <h2 className="text-3xl font-black leading-[1.08] tracking-[-0.03em] text-content-primary sm:text-4xl lg:text-[2.625rem]">
                Don&rsquo;t Build Everything From Scratch.
              </h2>
              <p className="mt-4 text-base leading-relaxed text-content-secondary sm:text-lg">
                Discover systematic strategies created by other VyomQuant users, subscribe to the ones
                that fit your approach, and deploy them through your connected trading environment.
              </p>
            </Reveal>

            <Link
              to="/marketplace"
              className="landing-press landing-arrow-link inline-flex shrink-0 items-center justify-center gap-2 self-start rounded-xl border border-brand/40 bg-brand-wash px-6 py-3 text-sm font-bold text-brand hover:bg-brand/15 md:self-auto"
            >
              Explore Marketplace
              <ArrowUpRight className="landing-arrow-glyph h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          <ol className="mt-10 grid border-y border-line-default md:grid-cols-3">
            {STEPS.map(({ icon: Icon, title, body, glyph, wash }, index) => (
              <motion.li
                key={title}
                {...viewRevealProps({ x: -12, y: 0, duration: 0.42, delay: index * 0.08 })}
                className="landing-row-hover border-b border-line-subtle py-6 md:border-b-0 md:border-r md:px-6 md:first:pl-0 md:last:border-r-0 md:last:pr-0 last:border-b-0"
              >
                <div className="flex items-center gap-3">
                  <span className={`inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${wash}`}>
                    <Icon className={`h-4 w-4 ${glyph}`} aria-hidden="true" />
                  </span>
                  <span className="font-mono text-small font-bold tabular-nums text-content-secondary">
                    {String(index + 1).padStart(2, '0')}
                  </span>
                </div>
                <h3 className="mt-4 text-lg font-bold text-content-primary">{title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-content-secondary">{body}</p>
              </motion.li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  )
}
