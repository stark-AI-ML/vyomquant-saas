/**
 * PaperLiveVisual — auto-cycling PAPER ⇄ LIVE pipeline switcher inside StoryShowcase.
 * Clearly shows paper is default, how pre-trade risk limits gate entries, and LIVE-DISC-01
 * real-funds disclosure on live promotion. Pauses on hover, focus, or click.
 */

import { useEffect, useRef, useState } from 'react'
import { CheckCircle2, Lock, ShieldCheck, Zap } from 'lucide-react'
import { AnimatePresence, motion } from 'motion/react'
import { INDICATOR_SPRING, sideSlideVariants } from '../landingMotion'

const CYCLE_MS = 3800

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

export default function PaperLiveVisual({ isActive = false, onCycleComplete }) {
  const [mode, setMode] = useState('paper')
  const [hovered, setHovered] = useState(false)
  const [userPicked, setUserPicked] = useState(false)
  const [stepIdx, setStepIdx] = useState(0)
  const stepsShownRef = useRef(1)
  const onCompleteRef = useRef(onCycleComplete)
  onCompleteRef.current = onCycleComplete
  const isLive = mode === 'live'

  const autoRun = isActive && !hovered && !userPicked

  useEffect(() => {
    if (isActive) stepsShownRef.current = 1
  }, [isActive])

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
      setMode((m) => (m === 'paper' ? 'live' : 'paper'))
    }, CYCLE_MS)
    return () => window.clearTimeout(timer)
  }, [autoRun, mode])

  // Gentle sequential pipeline highlight while chapter is active
  useEffect(() => {
    if (!isActive || hovered) return undefined
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches) return undefined
    const id = window.setInterval(() => {
      setStepIdx((s) => (s + 1) % ORDER_STATES.length)
    }, 860)
    return () => window.clearInterval(id)
  }, [isActive, hovered])

  return (
    <div
      className="flex h-full flex-col justify-between gap-4"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onFocusCapture={() => setHovered(true)}
      onBlurCapture={() => setHovered(false)}
    >
      {/* Mode switcher */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div
          className="inline-flex rounded-full border border-line-default bg-surface-canvas/80 p-1"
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
                onClick={() => { setUserPicked(true); setMode(id) }}
                aria-pressed={on}
                className={`landing-press relative inline-flex items-center gap-1.5 overflow-hidden rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                  on ? 'text-content-inverse' : 'text-content-secondary hover:text-content-primary'
                }`}
              >
                {on ? (
                  <motion.span
                    layoutId="paper-live-pill"
                    transition={INDICATOR_SPRING}
                    aria-hidden="true"
                    className={`absolute inset-0 overflow-hidden rounded-full ${
                      id === 'paper' ? 'bg-env-paper' : 'bg-env-live'
                    }`}
                  >
                    {autoRun ? (
                      <span
                        key={`pl-${id}`}
                        style={{ '--story-cycle': `${CYCLE_MS}ms` }}
                        data-paused={hovered ? 'true' : 'false'}
                        className="story-tab-progress block h-full w-full bg-content-primary/20"
                      />
                    ) : null}
                  </motion.span>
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

      {/* Mode banner */}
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
                ? 'border-env-live/45 bg-env-live-wash text-content-primary'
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

      {/* Order lifecycle pipeline with live sequential pulse */}
      <ol className="divide-y divide-line-subtle rounded-2xl border border-line-default bg-surface-canvas/75 px-4">
        {ORDER_STATES.map(({ label, note }, idx) => {
          const lit = isActive && idx === stepIdx
          return (
            <li
              key={label}
              className={`flex items-center justify-between gap-3 py-2.5 transition-opacity duration-200 ${
                lit ? 'opacity-100' : 'opacity-75'
              }`}
            >
              <div className="flex items-center gap-3">
                <span className={`font-mono text-micro ${lit ? 'font-bold text-content-primary' : 'text-content-secondary'}`}>
                  0{idx + 1}
                </span>
                <span className={`font-mono text-xs font-bold uppercase tracking-wide ${
                  idx === 1 ? 'text-status-warning' : isLive ? 'text-env-live' : 'text-env-paper'
                }`}>
                  {label}
                </span>
              </div>
              <span className="flex items-center gap-1.5 text-right text-xs text-content-secondary">
                {idx === 1 ? <Lock className="h-3 w-3 text-status-warning" aria-hidden="true" /> : <CheckCircle2 className={`h-3 w-3 ${lit ? 'text-brand' : 'text-status-profit'}`} aria-hidden="true" />}
                <span className="hidden sm:inline">{note}</span>
              </span>
            </li>
          )
        })}
      </ol>

      {/* Pre-trade risk limits grid */}
      <div className="grid grid-cols-2 gap-2.5">
        {RISK_GATES.map(({ label, rule }) => (
          <div key={label} className="rounded-xl border border-line-default bg-surface-raised/80 px-3.5 py-2.5">
            <p className="text-xs font-bold text-content-primary">{label}</p>
            <p className="mt-0.5 text-micro leading-snug text-content-secondary">{rule}</p>
          </div>
        ))}
      </div>
    </div>
  )
}
