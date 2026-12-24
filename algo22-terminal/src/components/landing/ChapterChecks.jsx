/**
 * ChapterChecks — typed wire refusal toggle + interactive 5-pass research explorer (`#checks`).
 *
 * Uses directional side transitions between conceptual pass diagrams (zero fabricated returns or
 * financial performance figures — strictly abstract geometry explaining each validation pass).
 */

import { useState } from 'react'
import { CheckCircle2, Radar, ShieldBan } from 'lucide-react'
import { AnimatePresence, motion } from 'motion/react'

import { Aside, Chapter, Pillar, TONES } from './chapterParts'
import { REFUSAL_BODY, REFUSAL_TITLE } from './StrategyGraph'
import { INDICATOR_SPRING, sideSlideVariants } from './landingMotion'

const RESEARCH_PASSES = [
  {
    id: 'vectorbt',
    name: 'VectorBT simulation',
    detail: 'Vectorised fills over historical bars, with fees and slippage applied.',
    kind: 'bars',
    caption: 'Bar-by-bar simulation pass with fee & slippage deduction',
  },
  {
    id: 'montecarlo',
    name: 'Monte Carlo',
    detail: '100–1,000 re-runs with randomised slippage and latency. Returns confidence intervals per metric, not a single flattering number.',
    kind: 'fan',
    caption: 'Randomised execution spread across repeated paths',
  },
  {
    id: 'walkforward',
    name: 'Walk-forward',
    detail: 'Splits history into sequential train and test folds, so a parameter tuned on one era is scored on the next.',
    kind: 'folds',
    caption: 'Sequential non-overlapping train and test folds',
  },
  {
    id: 'sensitivity',
    name: 'Sensitivity sweep',
    detail: 'Varies each parameter independently to show which ones your result actually depends on.',
    kind: 'grid',
    caption: 'Parameter stability map across neighbouring values',
  },
  {
    id: 'benchmark',
    name: 'Benchmark comparison',
    detail: 'Scores the strategy against holding the underlying over the same window.',
    kind: 'compare',
    caption: 'Strategy curve compared against holding the underlying',
  },
]

/** Abstract, data-free conceptual visuals — zero fake prices, tickers, or returns. */
function PassDiagram({ kind }) {
  return (
    <svg
      viewBox="0 0 360 110"
      className="h-auto w-full"
      aria-hidden="true"
      focusable="false"
    >
      <line x1="16" y1="92" x2="344" y2="92" stroke="var(--color-line-default)" strokeWidth="1" />
      {kind === 'bars' && (
        <g>
          {[32, 48, 36, 62, 54, 70, 44, 68, 58, 76, 52, 64].map((h, i) => (
            <motion.rect
              key={i}
              x={22 + i * 26}
              y={92 - h}
              width="14"
              height={h}
              rx="2"
              fill={i % 3 === 0 ? 'var(--color-brand)' : 'var(--color-line-strong)'}
              fillOpacity={i % 3 === 0 ? '0.85' : '0.65'}
              initial={{ scaleY: 0 }}
              animate={{ scaleY: 1 }}
              style={{ transformBox: 'fill-box', transformOrigin: 'bottom' }}
              transition={{ duration: 0.34, delay: i * 0.025 }}
            />
          ))}
        </g>
      )}
      {kind === 'fan' && (
        <g fill="none" strokeLinecap="round">
          {[
            'M20 72 Q120 68 340 20',
            'M20 72 Q120 66 340 34',
            'M20 72 Q120 70 340 48',
            'M20 72 Q120 74 340 62',
            'M20 72 Q120 76 340 76',
            'M20 72 Q120 82 340 86',
          ].map((d, i) => (
            <motion.path
              key={i}
              d={d}
              stroke={i === 2 ? 'var(--color-status-warning)' : 'var(--color-brand)'}
              strokeOpacity={i === 2 ? '0.95' : '0.32'}
              strokeWidth={i === 2 ? '2.2' : '1.4'}
              pathLength="1"
              initial={{ strokeDashoffset: 1 }}
              animate={{ strokeDashoffset: 0 }}
              transition={{ duration: 0.52, delay: i * 0.04 }}
            />
          ))}
        </g>
      )}
      {kind === 'folds' && (
        <g>
          {[0, 1, 2].map((fold) => (
            <g key={fold} transform={`translate(0 ${18 + fold * 24})`}>
              <rect
                x={24 + fold * 52}
                y="0"
                width="126"
                height="16"
                rx="3"
                fill="var(--color-brand-wash)"
                stroke="var(--color-brand)"
                strokeOpacity="0.65"
              />
              <rect
                x={156 + fold * 52}
                y="0"
                width="52"
                height="16"
                rx="3"
                fill="var(--color-status-warning-wash)"
                stroke="var(--color-status-warning)"
                strokeOpacity="0.85"
              />
              <text x={32 + fold * 52} y="11" className="font-mono text-micro" fill="var(--color-content-primary)">
                train
              </text>
              <text x={165 + fold * 52} y="11" className="font-mono text-micro" fill="var(--color-content-primary)">
                test
              </text>
            </g>
          ))}
        </g>
      )}
      {kind === 'grid' && (
        <g>
          {Array.from({ length: 24 }).map((_, i) => {
            const col = i % 8
            const row = Math.floor(i / 8)
            const tone = (col + row) % 5 === 0 ? 'var(--color-status-warning)' : (col * 2 + row) % 4 === 0 ? 'var(--color-brand)' : 'var(--color-line-strong)'
            const opacity = (col + row) % 3 === 0 ? 0.78 : 0.34
            return (
              <motion.rect
                key={i}
                x={26 + col * 39}
                y={16 + row * 23}
                width="33"
                height="18"
                rx="3"
                fill={tone}
                initial={{ opacity: 0 }}
                animate={{ opacity }}
                transition={{ duration: 0.25, delay: i * 0.012 }}
              />
            )
          })}
        </g>
      )}
      {kind === 'compare' && (
        <g fill="none" strokeWidth="2" strokeLinecap="round">
          <motion.path
            d="M20 74 L76 62 L134 68 L190 48 L246 54 L300 32 L340 28"
            stroke="var(--color-brand)"
            pathLength="1"
            initial={{ strokeDashoffset: 1 }}
            animate={{ strokeDashoffset: 0 }}
            transition={{ duration: 0.45 }}
          />
          <motion.path
            d="M20 74 L76 68 L134 56 L190 64 L246 46 L300 50 L340 42"
            stroke="var(--color-content-secondary)"
            strokeDasharray="5 5"
            pathLength="1"
            initial={{ strokeDashoffset: 1 }}
            animate={{ strokeDashoffset: 0 }}
            transition={{ duration: 0.5, delay: 0.08 }}
          />
        </g>
      )}
    </svg>
  )
}

export default function ChapterChecks() {
  const [wireMode, setWireMode] = useState('refused')
  const [activePass, setActivePass] = useState(1) // Monte Carlo open by default
  const [direction, setDirection] = useState(1)

  const choosePass = (nextIndex) => {
    if (nextIndex === activePass) return
    setDirection(nextIndex > activePass ? 1 : -1)
    setActivePass(nextIndex)
  }

  const currentPass = RESEARCH_PASSES[activePass]

  return (
    <Chapter
      id="checks"
      lit={['logic']}
      title="Four things that decide whether a bot survives"
      intro="Anyone can generate a strategy. Keeping it alive through a regime change takes honest research, a forward test, and risk limits that actually fire."
      tone="panel"
    >
      <div className="mt-10 grid items-start gap-6 lg:grid-cols-2">
        {/* Interactive wire-type check card with clean side slide */}
        <div className="rounded-2xl border border-line-default bg-surface-raised/85 p-6 sm:p-7">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <span className="font-mono text-micro font-semibold text-content-secondary">
              Typed port check
            </span>
            <div className="inline-flex rounded-lg border border-line-default bg-surface-inset p-0.5" role="group" aria-label="Wire check mode">
              {[
                { id: 'refused', label: 'Direct shortcut' },
                { id: 'valid', label: 'Via signal gate' },
              ].map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setWireMode(opt.id)}
                  aria-pressed={wireMode === opt.id}
                  className={`landing-press relative rounded-md px-3 py-1 text-xs font-semibold transition-colors ${
                    wireMode === opt.id ? 'text-content-primary' : 'text-content-secondary hover:text-content-primary'
                  }`}
                >
                  {wireMode === opt.id ? (
                    <motion.span
                      layoutId="checks-wire-toggle"
                      transition={INDICATOR_SPRING}
                      className="absolute inset-0 rounded-md border border-line-strong bg-surface-panel shadow-panel"
                      aria-hidden="true"
                    />
                  ) : null}
                  <span className="relative">{opt.label}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="overflow-hidden">
            <AnimatePresence mode="wait" custom={wireMode === 'valid' ? 1 : -1} initial={false}>
              {wireMode === 'refused' ? (
                <motion.div
                  key="refused"
                  custom={-1}
                  variants={sideSlideVariants}
                  initial="enter"
                  animate="center"
                  exit="exit"
                  className="rounded-xl border border-dashed border-status-loss bg-status-loss-wash/45 p-5"
                >
                  <p className="font-mono text-small text-content-secondary">
                    RSI 14 <span aria-hidden="true">→</span>
                    <span className="sr-only">to</span> Buy (market)
                  </p>
                  <p className="mt-1 font-mono text-micro text-content-secondary">
                    Scalar series <span aria-hidden="true">→</span>
                    <span className="sr-only">to</span> Signal
                  </p>
                  <div className="mt-4 flex items-center gap-2">
                    <ShieldBan className="h-5 w-5 text-status-loss" aria-hidden="true" />
                    <p className="text-lg font-bold text-status-loss">{REFUSAL_TITLE}</p>
                  </div>
                  <p className="mt-1.5 text-sm leading-relaxed text-content-primary">{REFUSAL_BODY}</p>
                </motion.div>
              ) : (
                <motion.div
                  key="valid"
                  custom={1}
                  variants={sideSlideVariants}
                  initial="enter"
                  animate="center"
                  exit="exit"
                  className="rounded-xl border border-status-profit/60 bg-status-profit-wash/40 p-5"
                >
                  <p className="font-mono text-small text-content-secondary">
                    RSI 14 → Less than 70 → And → Buy (market)
                  </p>
                  <p className="mt-1 font-mono text-micro text-content-secondary">
                    Scalar series → Boolean series → Signal
                  </p>
                  <div className="mt-4 flex items-center gap-2">
                    <CheckCircle2 className="h-5 w-5 text-status-profit" aria-hidden="true" />
                    <p className="text-lg font-bold text-status-profit">Connection accepted</p>
                  </div>
                  <p className="mt-1.5 text-sm leading-relaxed text-content-primary">
                    A comparison block turns the numeric series into a boolean signal that the
                    action node can legally evaluate.
                  </p>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>

        <Pillar
          icon={Radar}
          title="Research that argues back"
          body="VectorBT runs the simulation; then Monte Carlo re-runs it 100 to 1,000 times with randomised slippage and latency, walk-forward splits it across time, and sensitivity analysis sweeps your parameters. The point is to find the regime where your edge disappears."
          points={['VectorBT engine', 'Monte Carlo confidence bands', 'Walk-forward & sensitivity']}
          tone={TONES.warning}
        />
      </div>

      {/* Ruled 5-pass research list paired with side-transitioning conceptual visual */}
      <div className="mt-10 grid items-start gap-8 lg:grid-cols-5">
        <div className="lg:col-span-3">
          <div className="rounded-2xl border border-line-default bg-surface-canvas/90 p-5 sm:p-6">
            <div className="mb-4 flex items-center justify-between gap-3">
              <p className="text-xs font-semibold text-content-secondary">Five passes</p>
              <span className="font-mono text-micro text-content-secondary">
                conceptual schematic
              </span>
            </div>

            {/* Active schematic diagram with side slide */}
            <div className="mb-5 overflow-hidden rounded-xl border border-line-subtle bg-surface-panel/80 p-3.5">
              <AnimatePresence mode="wait" custom={direction} initial={false}>
                <motion.div
                  key={currentPass.id}
                  custom={direction}
                  variants={sideSlideVariants}
                  initial="enter"
                  animate="center"
                  exit="exit"
                >
                  <PassDiagram kind={currentPass.kind} />
                  <p className="mt-2 font-mono text-micro text-brand">
                    {currentPass.caption}
                  </p>
                </motion.div>
              </AnimatePresence>
            </div>

            {/* Clean ruled list — every pass readable and selectable */}
            <ol className="divide-y divide-line-subtle border-y border-line-default">
              {RESEARCH_PASSES.map(({ id, name, detail }, index) => {
                const selected = index === activePass
                return (
                  <li key={id}>
                    <button
                      type="button"
                      onClick={() => choosePass(index)}
                      aria-pressed={selected}
                      className={`landing-press w-full px-3 py-3 text-left transition-colors ${
                        selected ? 'bg-surface-raised/85' : 'hover:bg-surface-raised/45'
                      }`}
                    >
                      <div className="flex items-center gap-2.5">
                        <span className={`font-mono text-micro ${selected ? 'font-bold text-brand' : 'text-content-secondary'}`}>
                          0{index + 1}
                        </span>
                        <span className="text-body font-bold text-content-primary">{name}</span>
                      </div>
                      <p className="mt-1 pl-7 text-xs leading-relaxed text-content-secondary sm:text-sm">
                        {detail}
                      </p>
                    </button>
                  </li>
                )
              })}
            </ol>

            <p className="mt-4 text-xs leading-relaxed text-content-secondary sm:text-sm">
              Results are recorded with the graph hash, dataset checksum and engine version, so a
              backtest can be reproduced rather than taken on trust.
            </p>
          </div>
        </div>

        <div className="lg:col-span-2 lg:pt-2">
          <Aside
            title="Designed to break your strategy, not flatter it"
            body="A single backtest is the easiest number in finance to fool yourself with. Monte Carlo re-runs it under randomised execution conditions and walk-forward refuses to score a parameter on the data that chose it."
            cta="Run a backtest"
            more={{ label: 'What a backtest measures, and what it cannot', to: '/features/backtesting' }}
          />
        </div>
      </div>
    </Chapter>
  )
}
