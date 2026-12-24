/**
 * Hero — asymmetric terminal-door split above the fold.
 *
 * Left column: concise live-mode chip, bold balanced headline, clear subline,
 * primary + secondary CTAs, and 4 quiet reassurance items.
 * Right column: the living StrategyGraph compiling, evaluating, and refusing
 * an illegal wire inside a crisp hairline terminal frame.
 */

import { Link } from 'react-router-dom'
import { ArrowRight, Check, ShieldCheck } from 'lucide-react'
import { motion } from 'motion/react'

import StrategyGraph from './StrategyGraph'
import { EASE_OUT } from './landingMotion'

const REASSURANCES = [
  'Paper trading is the default mode',
  'Your exchange keys, encrypted',
  '10-day trial on every paid plan',
  'Cancel any time',
]

export default function Hero() {
  return (
    <section
      className="relative pt-24 pb-14 sm:pt-28 sm:pb-16 lg:min-h-[min(92vh,54rem)] lg:pt-28 lg:pb-16 lg:flex lg:items-center"
      aria-label="VyomQuant overview"
    >
      <div className="section-container w-full">
        <div className="section-inner">
          <div className="grid items-center gap-10 lg:grid-cols-[minmax(0,0.86fr)_minmax(0,1.14fr)] lg:gap-10 xl:gap-14">
            {/* Editorial left column */}
            <div className="max-w-xl">
              <motion.span
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.4, ease: EASE_OUT }}
                className="mb-6 inline-flex items-center gap-2.5 rounded-full border border-brand/25 bg-brand-wash px-3.5 py-1.5"
              >
                <span className="h-1.5 w-1.5 rounded-full bg-brand" aria-hidden="true" />
                <span className="text-xs font-semibold text-brand">
                  Early access · Paper trading by default
                </span>
              </motion.span>

              <motion.h1
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.56, ease: EASE_OUT }}
                className="text-4xl font-black leading-[1.03] tracking-[-0.035em] text-content-primary sm:text-5xl lg:text-[3.5rem] xl:text-[3.85rem]"
              >
                Build crypto strategies you can see.
              </motion.h1>

              <motion.p
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.48, delay: 0.09, ease: EASE_OUT }}
                className="mt-5 max-w-[46ch] text-base leading-relaxed text-content-secondary sm:text-lg"
              >
                Test them on paper first. Connect an exchange only when you decide to.
              </motion.p>

              <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.44, delay: 0.16, ease: EASE_OUT }}
                className="mt-8 flex w-full flex-col gap-3 sm:w-auto sm:flex-row sm:flex-wrap sm:items-center"
              >
                <Link
                  to="/signup"
                  className="landing-press landing-arrow-link inline-flex w-full items-center justify-center gap-2 whitespace-nowrap rounded-xl bg-brand px-5 py-3.5 text-sm font-bold text-content-inverse shadow-raised hover:bg-brand-hover sm:w-auto lg:px-6 xl:text-base"
                >
                  Build your first strategy free
                  <ArrowRight className="landing-arrow-glyph h-4 w-4 shrink-0" aria-hidden="true" />
                </Link>
                <Link
                  to="/marketplace"
                  className="landing-press inline-flex w-full items-center justify-center gap-2 whitespace-nowrap rounded-xl border border-line-strong bg-surface-panel/80 px-5 py-3.5 text-sm font-semibold text-content-primary backdrop-blur-sm hover:border-brand/45 hover:bg-surface-raised sm:w-auto lg:px-6 xl:text-base"
                >
                  Browse strategies
                </Link>
              </motion.div>

              <motion.ul
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.36, delay: 0.22, ease: EASE_OUT }}
                className="mt-7 grid grid-cols-1 gap-x-6 gap-y-2 sm:grid-cols-2"
              >
                {REASSURANCES.map((item) => (
                  <li key={item} className="flex items-center gap-2 text-xs text-content-secondary sm:text-sm">
                    <Check className="h-3.5 w-3.5 shrink-0 text-status-profit" aria-hidden="true" />
                    <span>{item}</span>
                  </li>
                ))}
              </motion.ul>
            </div>

            {/* Living StrategyGraph terminal surface */}
            <motion.div
              initial={{ opacity: 0, y: 18, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 0.62, delay: 0.08, ease: EASE_OUT }}
              className="relative overflow-hidden rounded-2xl border border-line-default bg-surface-panel/90 shadow-overlay backdrop-blur-md"
            >
              {/* Top terminal bar */}
              <div className="flex flex-wrap items-center gap-3 border-b border-line-default bg-surface-raised/85 px-4 py-2.5 sm:px-5">
                <p className="text-xs text-content-secondary sm:text-sm">
                  Every strategy compiles to a typed graph — each stage validated before it runs.
                </p>
                <span className="ml-auto inline-flex items-center gap-1.5 rounded-md border border-dashed border-env-paper/40 bg-env-paper-wash px-2 py-0.5">
                  <span
                    className="landing-paper-dot h-1.5 w-1.5 rounded-full bg-env-paper"
                    aria-hidden="true"
                  />
                  <ShieldCheck className="h-3 w-3 text-env-paper" aria-hidden="true" />
                  <span className="font-mono text-micro font-semibold uppercase tracking-wider text-env-paper">
                    Paper
                  </span>
                </span>
              </div>

              <div className="p-3.5 sm:p-5">
                <StrategyGraph showControls />
                <p className="mt-3.5 border-t border-line-subtle pt-3 text-xs text-content-secondary">
                  Illustrative graph — a diagram of the node stages, not a screenshot and not a
                  backtest result.
                </p>
              </div>
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  )
}
