/**
 * BuildVisual — sleek dark-terminal interactive DAG builder inside StoryShowcase.
 * Auto-cycles across the 7 block families while active; pauses on hover, focus, or click.
 */

import { useEffect, useRef, useState } from 'react'
import { CheckCircle2, ShieldAlert } from 'lucide-react'
import { AnimatePresence, motion } from 'motion/react'

import { INDICATOR_SPRING, sideSlideVariants } from '../landingMotion'

const CYCLE_MS = 2600

const FAMILIES = [
  { id: 'data',      label: 'Data',         example: 'OHLCV feed · order book',  port: 'OHLCV frame · Price series', lane: 'data',      note: 'Feeds live or historical candle streams into the left side of your graph.' },
  { id: 'indicator', label: 'Indicator',    example: 'RSI · EMA · Supertrend',   port: 'Scalar series',              lane: 'transform', note: 'Computes deterministic series bar by bar without writing Python.' },
  { id: 'math',      label: 'Math',         example: 'Z-score · rolling ops',    port: 'Scalar series',              lane: 'transform', note: 'Spreads, ratios, and rolling normalizations stay strictly numeric.' },
  { id: 'logic',     label: 'Logic',        example: 'Crossover · AND / OR',     port: 'Boolean series · Signal',    lane: 'logic',     note: 'Turns numeric conditions into crisp true/false signals before any order fires.' },
  { id: 'feat',      label: 'Feature eng.', example: 'Lag · normalise',          port: 'Feature matrix',             lane: 'transform', note: 'Builds leak-free lagged matrices typed specifically for ML blocks.' },
  { id: 'ml',        label: 'ML / DL',      example: 'XGBoost predictor',        port: 'Prediction',                 lane: 'model',     note: 'Trains and runs XGBoost as a visual node on managed infrastructure (Pro Quant+).' },
  { id: 'action',    label: 'Action',       example: 'Order intent · sizing',    port: 'Trade intent',               lane: 'action',    note: 'Converts validated signals into sized orders that pass risk limits first.' },
]

const BOARD_NODES = [
  { id: 'feed',  x: 18,  y: 94,  title: 'OHLCV feed',   sub: 'BTC/USDT · 1h',  lane: 'data',      hue: 'var(--color-status-neutral)' },
  { id: 'ema9',  x: 184, y: 34,  title: 'EMA 9',        sub: 'fast',           lane: 'transform', hue: 'var(--color-brand)' },
  { id: 'rsi',   x: 184, y: 152, title: 'RSI 14',       sub: 'momentum',       lane: 'transform', hue: 'var(--color-brand)' },
  { id: 'cross', x: 344, y: 34,  title: 'Cross above',  sub: 'signal gate',    lane: 'logic',     hue: 'var(--color-status-warning)' },
  { id: 'model', x: 344, y: 152, title: 'XGBoost',      sub: 'optional node',  lane: 'model',     hue: 'var(--color-env-paper)' },
  { id: 'buy',   x: 498, y: 94,  title: 'Buy (market)', sub: 'sized order',    lane: 'action',    hue: 'var(--color-status-live)' },
]

const BOARD_EDGES = [
  { d: 'M144 120 C164 120 164 60 184 60',   hue: 'var(--color-brand)',          lanes: ['data', 'transform'] },
  { d: 'M144 120 C164 120 164 178 184 178', hue: 'var(--color-brand)',          lanes: ['data', 'transform'] },
  { d: 'M310 60 L344 60',                   hue: 'var(--color-status-warning)', lanes: ['transform', 'logic'] },
  { d: 'M310 178 L344 178',                 hue: 'var(--color-env-paper)',      lanes: ['transform', 'model'] },
  { d: 'M470 60 C486 60 482 120 498 120',   hue: 'var(--color-status-live)',    lanes: ['logic', 'action'] },
  { d: 'M470 178 C486 178 482 120 498 120', hue: 'var(--color-status-live)',    lanes: ['model', 'action'], dashed: true },
]

export default function BuildVisual({ isActive = false, onCycleComplete }) {
  const [selected, setSelected] = useState(1)
  const [direction, setDirection] = useState(1)
  const [invalidMode, setInvalidMode] = useState(false)
  const [hovered, setHovered] = useState(false)
  const [userPicked, setUserPicked] = useState(false)
  const stepsShownRef = useRef(1)
  const onCompleteRef = useRef(onCycleComplete)
  onCompleteRef.current = onCycleComplete

  const autoRun = isActive && !hovered && !userPicked && !invalidMode

  useEffect(() => {
    if (isActive) stepsShownRef.current = 1
  }, [isActive])

  useEffect(() => {
    if (!autoRun) return undefined
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches) return undefined
    const timer = window.setTimeout(() => {
      if (stepsShownRef.current >= FAMILIES.length) {
        stepsShownRef.current = 1
        onCompleteRef.current?.()
        return
      }
      stepsShownRef.current += 1
      setDirection(1)
      setSelected((prev) => (prev + 1) % FAMILIES.length)
    }, CYCLE_MS)
    return () => window.clearTimeout(timer)
  }, [autoRun, selected])

  const choose = (idx) => {
    setUserPicked(true)
    if (idx === selected) return
    setDirection(idx > selected ? 1 : -1)
    setSelected(idx)
    setInvalidMode(false)
  }

  const active = FAMILIES[selected]

  return (
    <div
      className="flex h-full flex-col justify-between gap-4"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onFocusCapture={() => setHovered(true)}
      onBlurCapture={() => setHovered(false)}
    >
      {/* Header bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <span className="h-2 w-2 rounded-full bg-brand" aria-hidden="true" />
          <span className="font-mono text-xs font-semibold text-content-primary">
            Visual DAG Compiler
          </span>
        </div>

        <button
          type="button"
          onClick={() => { setUserPicked(true); setInvalidMode((v) => !v) }}
          aria-pressed={invalidMode}
          className={`landing-press inline-flex items-center gap-1.5 rounded-full border px-3 py-1 font-mono text-micro font-semibold transition-colors ${
            invalidMode
              ? 'border-status-loss bg-status-loss-wash text-status-loss'
              : 'border-line-strong bg-surface-raised text-content-secondary hover:border-brand/50 hover:text-content-primary'
          }`}
        >
          <ShieldAlert className="h-3 w-3" aria-hidden="true" />
          {invalidMode ? 'Back to valid graph' : 'Try invalid wire'}
        </button>
      </div>

      {/* Dark interactive DAG canvas */}
      <div className="overflow-hidden rounded-2xl border border-line-default bg-surface-canvas/75 p-3">
        <svg viewBox="0 0 640 228" className="h-auto w-full" aria-hidden="true" focusable="false">
          {BOARD_EDGES.map((edge, i) => {
            const isHighlighted = !invalidMode && edge.lanes.includes(active.lane)
            return (
              <path
                key={i}
                d={edge.d}
                fill="none"
                stroke={isHighlighted ? edge.hue : 'var(--color-line-strong)'}
                strokeWidth={isHighlighted ? '2.25' : '1.4'}
                strokeDasharray={edge.dashed ? '4 4' : undefined}
                strokeOpacity={invalidMode ? 0.25 : isHighlighted ? 0.95 : 0.45}
                style={{ transition: 'stroke 180ms ease, stroke-opacity 180ms ease' }}
              />
            )
          })}

          {invalidMode ? (
            <path
              d="M310 178 C390 226 456 226 498 134"
              fill="none"
              stroke="var(--color-status-loss)"
              strokeWidth="2.2"
              strokeDasharray="6 5"
            />
          ) : null}

          {BOARD_NODES.map((n) => {
            const lit = invalidMode ? n.id === 'rsi' || n.id === 'buy' : n.lane === active.lane
            const strokeColor = invalidMode && (n.id === 'rsi' || n.id === 'buy')
              ? 'var(--color-status-loss)'
              : lit
                ? n.hue
                : 'var(--color-line-strong)'
            return (
              <g
                key={n.id}
                style={{
                  opacity: invalidMode && !lit ? 0.3 : 1,
                  transition: 'opacity 180ms ease',
                }}
              >
                <rect
                  x={n.x}
                  y={n.y}
                  width="126"
                  height="52"
                  rx="10"
                  fill="var(--color-surface-panel)"
                  stroke={strokeColor}
                  strokeWidth={lit ? '1.9' : '1'}
                />
                <circle cx={n.x + 14} cy={n.y + 19} r="3.2" fill={n.hue} />
                <text x={n.x + 24} y={n.y + 23} className="text-body font-bold" fill="var(--color-content-primary)">
                  {n.title}
                </text>
                <text x={n.x + 12} y={n.y + 40} className="font-mono text-micro" fill="var(--color-content-secondary)">
                  {n.sub}
                </text>
              </g>
            )
          })}
        </svg>

        <div className={`mt-2.5 flex items-center gap-2 rounded-xl border px-3 py-2 text-xs ${
          invalidMode
            ? 'border-status-loss/40 bg-status-loss-wash text-content-primary'
            : 'border-status-profit/30 bg-status-profit-wash text-content-primary'
        }`}>
          {invalidMode ? (
            <>
              <ShieldAlert className="h-4 w-4 shrink-0 text-status-loss" aria-hidden="true" />
              <span>
                <strong className="text-status-loss">Prevented as you draw:</strong>{' '}
                RSI emits a <code className="font-mono">Scalar series</code>, which cannot drive a <code className="font-mono">Buy</code> signal directly.
              </span>
            </>
          ) : (
            <>
              <CheckCircle2 className="h-4 w-4 shrink-0 text-status-profit" aria-hidden="true" />
              <span>
                Every port is typed — structural mistakes are caught at build time, not mid-trade.
              </span>
            </>
          )}
        </div>
      </div>

      {/* Auto-cycling 7-family pill strip */}
      <div>
        <div className="landing-rail-scroll flex gap-1.5 overflow-x-auto pb-1">
          {FAMILIES.map((f, idx) => {
            const on = idx === selected
            return (
              <button
                key={f.id}
                type="button"
                onClick={() => choose(idx)}
                aria-pressed={on}
                className={`landing-press relative shrink-0 overflow-hidden rounded-full px-3 py-1.5 text-xs font-semibold transition-colors ${
                  on ? 'text-content-inverse' : 'text-content-secondary hover:text-content-primary'
                }`}
              >
                {on ? (
                  <motion.span
                    layoutId="build-family-pill"
                    transition={INDICATOR_SPRING}
                    className="absolute inset-0 overflow-hidden rounded-full bg-brand"
                    aria-hidden="true"
                  >
                    {autoRun ? (
                      <span
                        key={`bp-${f.id}`}
                        style={{ '--story-cycle': `${CYCLE_MS}ms` }}
                        data-paused={hovered ? 'true' : 'false'}
                        className="story-tab-progress block h-full w-full bg-content-primary/20"
                      />
                    ) : null}
                  </motion.span>
                ) : null}
                <span className="relative">{f.label}</span>
              </button>
            )
          })}
        </div>

        <div className="mt-2 min-h-[3.75rem] overflow-hidden rounded-xl border border-line-default bg-surface-raised/80 px-3.5 py-2.5">
          <AnimatePresence mode="wait" custom={direction} initial={false}>
            <motion.div
              key={active.id}
              custom={direction}
              variants={sideSlideVariants}
              initial="enter"
              animate="center"
              exit="exit"
              className="flex flex-col gap-1"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-mono text-micro font-semibold text-content-secondary">
                  {active.example}
                </span>
                <span className="rounded-md bg-brand-wash px-2 py-0.5 font-mono text-micro font-semibold text-brand">
                  {active.port}
                </span>
              </div>
              <p className="text-xs leading-relaxed text-content-secondary sm:text-sm">
                {active.note}
              </p>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </div>
  )
}
