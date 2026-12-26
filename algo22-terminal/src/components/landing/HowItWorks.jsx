/**
 * HowItWorks — chapter "Paper, then live" (`#paper-live`).
 *
 * Replaces the giant stacked card walls with a crisp interactive 4-step horizontal
 * rail (with Prev/Next + direct step selection and directional side transitions),
 * a single-row ruled 7-stage plan-gate rail, and a tight 2-column Paper + Risk ledger.
 * Step 4's real-funds disclosure stays permanently visible (LIVE-DISC-01).
 */

import { useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  GitBranch,
  LineChart,
  Rocket,
  ShieldAlert,
  ShieldCheck,
  SlidersHorizontal,
} from 'lucide-react'
import { AnimatePresence, motion } from 'motion/react'

import { Aside, Chapter, Panel, TONES } from './chapterParts'
import { INDICATOR_SPRING, sideSlideVariants } from './landingMotion'

const STEPS = [
  {
    icon: GitBranch,
    title: 'Build the logic',
    description:
      'Drag market feeds, indicators, conditions and order blocks onto a canvas. Ports are typed, so an invalid connection is refused as you draw it.',
    tone: TONES.brand,
    accent: 'bg-brand',
    note: 'Typed DAG validation runs as you wire blocks.',
  },
  {
    icon: LineChart,
    title: 'Backtest and stress it',
    description:
      'Run the strategy over real historical data with VectorBT, then put it through Monte Carlo, walk-forward and sensitivity passes to see where it breaks.',
    tone: TONES.warning,
    accent: 'bg-status-warning',
    note: 'Fees, slippage and randomised latency included.',
  },
  {
    icon: ShieldCheck,
    title: 'Forward-test on paper',
    description:
      'Deploy against live market data with simulated capital. Real prices, real order flow, no money at risk — and this is the default, not an opt-in.',
    tone: TONES.paper,
    accent: 'bg-env-paper',
    note: 'Default deployment mode — isolated from live balances.',
  },
  {
    icon: Rocket,
    title: 'Go live when ready',
    description:
      'Connect your own exchange keys and promote the strategy. Live orders are real orders, placed with real funds on your exchange account, and every new entry is checked against the limits you set.',
    tone: TONES.profit,
    accent: 'bg-status-profit',
    note: 'Explicit promotion required; risk preflight runs before every entry.',
  },
]

const STAGES = [
  { label: 'Build', detail: 'Visual strategy canvas', availableOn: null },
  { label: 'Backtest', detail: 'VectorBT over real history', availableOn: null },
  { label: 'Paper trade', detail: 'Live prices, simulated capital', availableOn: null },
  { label: 'Automate', detail: 'Deploy to a connected exchange', availableOn: 'Trader' },
  { label: 'Optimize', detail: 'Parameter search (Trader+); ML nodes (Pro Quant+)', availableOn: 'Trader' },
  { label: 'Publish', detail: 'List on the marketplace', availableOn: 'Pro Quant' },
  { label: 'Earn', detail: '90% of subscription revenue', availableOn: 'Pro Quant' },
]

const ORDER_STATES = [
  { state: 'Signal', note: 'Graph evaluated on bar close' },
  { state: 'Risk preflight', note: 'Your limits checked' },
  { state: 'Submitted', note: 'Routed to the venue' },
  { state: 'Partially filled', note: 'Cumulative average tracked' },
  { state: 'Filled', note: 'Position and equity updated' },
]

const RISK_CONTROLS = [
  { control: 'Daily loss limit', effect: 'Stops new entries across all your bots' },
  { control: 'Per-trade position cap', effect: 'Rejects oversized intents' },
  { control: 'Leverage ceiling', effect: 'Caps notional exposure' },
  { control: 'Slippage tolerance', effect: 'Abandons a fill that drifts too far' },
]

export default function HowItWorks() {
  const [activeStep, setActiveStep] = useState(2) // Start highlighted on Paper (the default!)
  const [direction, setDirection] = useState(1)

  const goTo = (next) => {
    const bounded = (next + STEPS.length) % STEPS.length
    if (bounded === activeStep) return
    setDirection(next > activeStep ? 1 : -1)
    setActiveStep(bounded)
  }

  const current = STEPS[activeStep]
  const CurrentIcon = current.icon

  return (
    <Chapter
      id="paper-live"
      lit={['action']}
      title="Four steps, and you cannot skip the third"
      intro="Most losses in automated trading come from deploying an untested idea. The platform is ordered so that paper trading sits between your backtest and your capital."
    >
      {/* Interactive 4-step pipeline rail — every step readable, active step expands cleanly */}
      <ol className="mt-10 grid gap-px overflow-hidden rounded-2xl border border-line-default bg-line-default sm:grid-cols-2 lg:grid-cols-4">
        {STEPS.map(({ icon: Icon, title, description, tone, accent }, index) => {
          const isActive = index === activeStep
          return (
            <li
              key={title}
              className={`relative flex flex-col bg-surface-panel/90 transition-colors ${
                isActive ? 'bg-surface-raised' : 'hover:bg-surface-raised/65'
              }`}
            >
              {isActive ? (
                <motion.span
                  layoutId="pipeline-active-bar"
                  transition={INDICATOR_SPRING}
                  aria-hidden="true"
                  className={`absolute inset-x-0 top-0 h-[3px] ${accent}`}
                />
              ) : null}
              <button
                type="button"
                onClick={() => goTo(index)}
                aria-pressed={isActive}
                className="landing-press flex h-full w-full flex-col p-5 text-left sm:p-6"
              >
                <div className="mb-4 flex items-center justify-between gap-2">
                  <span className={`inline-flex h-10 w-10 items-center justify-center rounded-lg border ${tone.ring} ${tone.wash}`}>
                    <Icon className={`h-4.5 w-4.5 ${tone.icon}`} aria-hidden="true" />
                  </span>
                  <span className="font-mono text-small font-bold tracking-wider text-content-secondary">
                    0{index + 1}
                  </span>
                </div>
                <h3 className="text-base font-bold leading-snug text-content-primary sm:text-lg">
                  {title}
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-content-secondary sm:text-sm">
                  {description}
                </p>
              </button>
            </li>
          )
        })}
      </ol>

      {/* Directional side-transition focus bar + Prev/Next stepping */}
      <div className="mt-4 flex flex-col gap-4 rounded-xl border border-line-default bg-surface-raised/70 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0 flex-1 overflow-hidden">
          <AnimatePresence mode="wait" custom={direction} initial={false}>
            <motion.div
              key={activeStep}
              custom={direction}
              variants={sideSlideVariants}
              initial="enter"
              animate="center"
              exit="exit"
              className="flex flex-wrap items-center gap-3"
            >
              <CurrentIcon className={`h-4 w-4 shrink-0 ${current.tone.icon}`} aria-hidden="true" />
              <span className="font-mono text-micro font-bold text-content-secondary">
                Stage {String(activeStep + 1).padStart(2, '0')} / 04
              </span>
              <span className="text-xs text-content-primary sm:text-sm">{current.note}</span>
            </motion.div>
          </AnimatePresence>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            onClick={() => goTo(activeStep - 1)}
            aria-label="Previous step"
            className="landing-press inline-flex h-8 w-8 items-center justify-center rounded-lg border border-line-default bg-surface-panel text-content-secondary hover:border-line-strong hover:text-content-primary"
          >
            <ChevronLeft className="h-4 w-4" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => goTo(activeStep + 1)}
            aria-label="Next step"
            className="landing-press inline-flex h-8 w-8 items-center justify-center rounded-lg border border-line-default bg-surface-panel text-content-secondary hover:border-line-strong hover:text-content-primary"
          >
            <ChevronRight className="h-4 w-4" aria-hidden="true" />
          </button>
          <Link
            to="/signup"
            className="landing-press landing-arrow-link ml-1 inline-flex items-center justify-center gap-2 rounded-lg bg-brand px-4 py-2 text-xs font-bold text-content-inverse hover:bg-brand-hover sm:text-sm"
          >
            Start at step one
            <ArrowRight className="landing-arrow-glyph h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>
      </div>

      {/* Compact single-row ruled 7-stage arc (replaces bloated 7-card section) */}
      <div className="mt-14 border-t border-line-default/80 pt-10">
        <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
          <div className="max-w-2xl">
            <h2 className="text-2xl font-black tracking-tight text-content-primary sm:text-3xl">
              From Idea to Trading System
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-content-secondary sm:text-base">
              VyomQuant combines strategy building, backtesting, automated trading and a strategy
              marketplace into one quantitative trading platform.
            </p>
          </div>
          <p className="text-xs text-content-secondary md:max-w-xs md:text-right">
            Publishing to the marketplace and earning from subscribers is available to Pro Quant and
            Business.
          </p>
        </div>

        <ol className="mt-6 grid grid-cols-2 border-y border-line-default sm:grid-cols-4 lg:grid-cols-7">
          {STAGES.map((stage, index) => (
            <li
              key={stage.label}
              className="landing-row-hover min-w-0 border-b border-r border-line-subtle px-3.5 py-4 last:border-b-0 sm:px-4 lg:border-b-0 lg:last:border-r-0"
            >
              <div className="flex items-center gap-1.5">
                <span className="font-mono text-micro text-content-secondary" aria-hidden="true">
                  {index + 1}
                </span>
                <p className="text-xs font-bold uppercase tracking-wide text-content-primary">
                  {stage.label}
                </p>
              </div>
              <p className="mt-1.5 text-xs leading-snug text-content-secondary">{stage.detail}</p>
              <p className="mt-2 font-mono text-micro uppercase tracking-wide text-brand">
                {stage.availableOn === null ? 'All plans' : `${stage.availableOn}+`}
              </p>
            </li>
          ))}
        </ol>
      </div>

      {/* Compact 2-column Paper + Risk ledger */}
      <div className="mt-14 grid items-start gap-8 lg:grid-cols-2">
        {/* Paper column */}
        <div className="space-y-5">
          <div className="flex items-start gap-3.5">
            <span className={`mt-0.5 inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border ${TONES.paper.ring} ${TONES.paper.wash}`}>
              <ShieldAlert className={`h-4.5 w-4.5 ${TONES.paper.icon}`} aria-hidden="true" />
            </span>
            <div>
              <h3 className="text-lg font-bold text-content-primary sm:text-xl">
                Paper trading is the default
              </h3>
              <p className="mt-1.5 text-sm leading-relaxed text-content-secondary">
                Strategies deploy against live market data with simulated capital before they can
                touch real funds. Accounting is decimal, not floating point, and positions are
                persisted — so a restart does not quietly reset your forward test.
              </p>
            </div>
          </div>

          <Panel title="Order lifecycle">
            <ol className="divide-y divide-line-subtle">
              {ORDER_STATES.map(({ state, note }, index) => (
                <li key={state} className="flex flex-wrap items-center gap-x-3 gap-y-0.5 py-2.5 first:pt-0 last:pb-0">
                  <span className="font-mono text-micro text-content-secondary" aria-hidden="true">
                    {index + 1}
                  </span>
                  <span className="font-mono text-micro font-bold uppercase tracking-wider text-brand">
                    {state}
                  </span>
                  <span className="text-xs text-content-secondary sm:text-sm">{note}</span>
                </li>
              ))}
            </ol>
            <p className="mt-4 rounded-lg border border-dashed border-env-paper/35 bg-env-paper-wash px-3 py-2.5 text-xs leading-relaxed text-env-paper sm:text-sm">
              Paper balances, positions and trades are held separately from live state and
              persisted, so a restart does not reset your forward test.
            </p>
          </Panel>

          <Aside
            title="Real market data, simulated capital"
            body="The strategy sees the same prices and the same order flow it would see live, and its accounting is kept in decimals so a long forward test does not accumulate float drift. Nothing about promotion to live is automatic."
            cta="Start a paper run"
            more={{ label: 'How simulated orders are filled', to: '/features/paper-trading' }}
          />
        </div>

        {/* Risk column */}
        <div className="space-y-5">
          <div className="flex items-start gap-3.5">
            <span className={`mt-0.5 inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border ${TONES.profit.ring} ${TONES.profit.wash}`}>
              <SlidersHorizontal className={`h-4.5 w-4.5 ${TONES.profit.icon}`} aria-hidden="true" />
            </span>
            <div>
              <h3 className="text-lg font-bold text-content-primary sm:text-xl">
                Risk gates run before the order
              </h3>
              <p className="mt-1.5 text-sm leading-relaxed text-content-secondary">
                Your limits on total exposure, daily loss and single-asset share are checked against
                every running strategy before an entry is sent. An entry that would break one is
                refused, and exits still go through.
              </p>
            </div>
          </div>

          <Panel title="Pre-trade">
            <ul className="grid gap-3 sm:grid-cols-2">
              {RISK_CONTROLS.map(({ control, effect }) => (
                <li key={control} className="border-t border-line-default pt-2.5">
                  <p className="text-body font-bold text-content-primary">{control}</p>
                  <p className="mt-0.5 text-xs leading-relaxed text-content-secondary">{effect}</p>
                </li>
              ))}
            </ul>
            <p className="mt-4 rounded-lg border border-status-warning/30 bg-status-warning-wash px-3 py-2.5 text-xs leading-relaxed text-content-primary sm:text-sm">
              A limit refuses new entries. It does not close positions you already hold, and those can
              keep losing.
            </p>
          </Panel>

          <Aside
            title="Limits that act, not limits that log"
            body="Set your portfolio limits once, and they apply to every strategy you deploy. The check happens before the order is sent, which is the last point at which it can still prevent something."
            cta="Configure limits"
            more={{ label: 'What each limit does', to: '/features/risk-management' }}
          />
        </div>
      </div>
    </Chapter>
  )
}
