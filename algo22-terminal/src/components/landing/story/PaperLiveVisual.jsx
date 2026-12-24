/**
 * PaperLiveVisual — interactive PAPER ⇄ LIVE pipeline switcher inside StoryShowcase.
 * Clearly shows that paper is the default, how pre-trade risk limits fire before the venue,
 * and that live orders use real funds on the connected exchange account (LIVE-DISC-01).
 */

import { useState } from 'react'
import { CheckCircle2, Lock, ShieldCheck, Zap } from 'lucide-react'
import { AnimatePresence, motion } from 'motion/react'
import { INDICATOR_SPRING, sideSlideVariants } from '../landingMotion'

const ORDER_STATES = [
  { label: 'Signal', note: 'Evaluated on bar close' },
  { label: 'Risk preflight', note: 'Exposure, daily loss & cap checked' },
  { label: 'Submitted', note: 'Routed via CCXT.pro' },
  { label: 'Partially filled', note: 'Cumulative average tracked' },
  { label: 'Filled', note: 'Decimal accounting updated' },
]

const RISK_GATES = [
  { label: 'Daily loss limit', rule: 'Blocks new entries across all bots' },
  { label: 'Per-trade cap', rule: 'Rejects oversized order intents' },
  { label: 'Leverage ceiling', rule: 'Caps notional exposure' },
  { label: 'Slippage tolerance', rule: 'Abandons drifted fills' },
]

export default function PaperLiveVisual() {
  const [mode, setMode] = useState('paper')
  const isLive = mode === 'live'

  return (
    <div className="flex flex-col gap-5">
      {/* Mode switcher */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div
          className="inline-flex rounded-full border border-line-default bg-surface-inset p-1"
          role="group"
          aria-label="Execution mode preview"
        >
          {[
            { id: 'paper', label: 'Paper (default)', icon: ShieldCheck },
            { id: 'live',  label: 'Live promotion',  icon: Zap },
          ].map(({ id, label, icon: Icon }) => {
            const on = mode === id
            return (
              <button
                key={id}
                type="button"
                onClick={() => setMode(id)}
                aria-pressed={on}
                className={`landing-press relative inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                  on
                    ? isLive
                      ? 'text-content-inverse'
                      : 'text-content-inverse'
                    : 'text-content-secondary hover:text-content-primary'
                }`}
              >
                {on ? (
                  <motion.span
                    layoutId="paper-live-pill"
                    transition={INDICATOR_SPRING}
                    aria-hidden="true"
                    className={`absolute inset-0 rounded-full ${
                      id === 'paper' ? 'bg-env-paper' : 'bg-env-live'
                    }`}
                  />
                ) : null}
                <Icon className="relative h-3.5 w-3.5" aria-hidden="true" />
                <span className="relative">{label}</span>
              </button>
            )
          })}
        </div>

        <span className={`font-mono text-micro font-bold uppercase tracking-wider ${
          isLive ? 'text-env-live' : 'text-env-paper'
        }`}>
          {isLive ? 'Real funds' : 'Simulated capital'}
        </span>
      </div>

      {/* Mode banner with horizontal transition */}
      <div className="overflow-hidden">
        <AnimatePresence mode="wait" custom={isLive ? 1 : -1} initial={false}>
          <motion.div
            key={mode}
            custom={isLive ? 1 : -1}
            variants={sideSlideVariants}
            initial="enter"
            animate="center"
            exit="exit"
            className={`rounded-xl border px-4 py-3 text-xs leading-relaxed sm:text-sm ${
              isLive
                ? 'border-env-live/40 bg-env-live-wash text-content-primary'
                : 'border-dashed border-env-paper/45 bg-env-paper-wash text-content-primary'
            }`}
          >
            {isLive ? (
              <p>
                <strong className="text-env-live">Explicit promotion:</strong> Live orders are real
                orders, placed with real funds on your exchange account. Exits still go through if
                a risk limit blocks new entries.
              </p>
            ) : (
              <p>
                <strong className="text-env-paper">Isolated simulation:</strong> Live market prices,
                simulated decimal balances, persisted separately from live state so restarts never
                reset your forward test.
              </p>
            )}
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Order lifecycle pipeline */}
      <ol className="divide-y divide-line-subtle rounded-2xl border border-line-default bg-surface-inset px-4">
        {ORDER_STATES.map(({ label, note }, idx) => (
          <li key={label} className="flex items-center justify-between gap-3 py-2.5">
            <div className="flex items-center gap-3">
              <span className="font-mono text-micro text-content-secondary">
                0{idx + 1}
              </span>
              <span className={`font-mono text-xs font-bold uppercase tracking-wide ${
                idx === 1 ? 'text-status-warning' : isLive ? 'text-env-live' : 'text-env-paper'
              }`}>
                {label}
              </span>
            </div>
            <span className="flex items-center gap-1.5 text-right text-xs text-content-secondary">
              {idx === 1 ? <Lock className="h-3 w-3 text-status-warning" aria-hidden="true" /> : <CheckCircle2 className="h-3 w-3 text-status-profit" aria-hidden="true" />}
              <span className="hidden sm:inline">{note}</span>
            </span>
          </li>
        ))}
      </ol>

      {/* Pre-trade risk limits grid */}
      <div className="grid grid-cols-2 gap-2.5">
        {RISK_GATES.map(({ label, rule }) => (
          <div key={label} className="rounded-xl border border-line-default bg-surface-raised px-3.5 py-2.5">
            <p className="text-xs font-bold text-content-primary">{label}</p>
            <p className="mt-0.5 text-micro leading-snug text-content-secondary">{rule}</p>
          </div>
        ))}
      </div>
    </div>
  )
}
