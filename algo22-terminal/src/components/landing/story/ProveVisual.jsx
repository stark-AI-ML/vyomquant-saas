/**
 * ProveVisual — meaningful, dark-terminal quantitative research instrumentation.
 *
 * Strictly conceptual geometry — ZERO fabricated prices, returns, Sharpe ratios, or win rates.
 * Auto-cycles smoothly through all 5 research passes while the Prove chapter is active so idle
 * visitors see every check; pauses immediately on hover, focus, click, or reduced motion.
 */

import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { INDICATOR_SPRING, sideSlideVariants } from '../landingMotion'

const CYCLE_MS = 3200

const PASSES = [
  {
    id: 'vectorbt',
    label: 'VectorBT',
    summary: 'Simulates fills bar-by-bar on historical candles, deducting trading fees and slippage so friction shows up immediately.',
    caption: 'Historical simulation with friction',
    legend: [
      { label: 'Net path', hue: 'var(--color-brand)' },
      { label: 'Fee / slippage drag', hue: 'var(--color-status-warning)' },
      { label: 'Drawdown', hue: 'var(--color-status-loss)' },
    ],
  },
  {
    id: 'montecarlo',
    label: 'Monte Carlo',
    summary: '100–1,000 resampled re-runs with randomised slippage and trade order reveal the spread of outcomes — not one lucky backtest.',
    caption: 'Resampled path distribution',
    legend: [
      { label: 'Median path', hue: 'var(--color-status-warning)' },
      { label: '5th–95th band', hue: 'var(--color-brand)' },
      { label: 'Outcome density', hue: 'var(--color-env-paper)' },
    ],
  },
  {
    id: 'walkforward',
    label: 'Walk-forward',
    summary: 'Parameters fit on a train slice, pause through an embargo gap, and are graded strictly on the unseen test fold that follows.',
    caption: 'Out-of-sample rolling folds',
    legend: [
      { label: 'Train (in-sample)', hue: 'var(--color-brand)' },
      { label: 'Embargo', hue: 'var(--color-content-muted)' },
      { label: 'Test (unseen)', hue: 'var(--color-status-warning)' },
    ],
  },
  {
    id: 'sensitivity',
    label: 'Sensitivity',
    summary: 'Sweeps neighbouring parameter pairs to separate a wide, robust plateau from a brittle knife-edge spike that collapses live.',
    caption: 'Parameter stability surface',
    legend: [
      { label: 'Robust plateau', hue: 'var(--color-status-profit)' },
      { label: 'Transitional', hue: 'var(--color-brand)' },
      { label: 'Fragile peak', hue: 'var(--color-status-warning)' },
    ],
  },
  {
    id: 'benchmark',
    label: 'Benchmark',
    summary: 'Plots strategy equity against simple buy-and-hold over the identical window, shading both outperformance and lag honestly.',
    caption: 'Relative to buy-and-hold',
    legend: [
      { label: 'Strategy', hue: 'var(--color-brand)' },
      { label: 'Buy & hold', hue: 'var(--color-content-secondary)' },
      { label: 'Lead / lag delta', hue: 'var(--color-status-profit)' },
    ],
  },
]

// Deterministic seeded PRNG so Monte Carlo fan is realistic yet reproducible (zero Math.random flicker)
function seededNoise(seed) {
  let s = seed >>> 0
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0
    return (s / 4294967296) - 0.5
  }
}

function buildMonteCarlo() {
  const rand = seededNoise(20261225)
  const paths = []
  const steps = 28
  const startY = 120
  const x0 = 18
  const spanX = 398
  const terminals = []

  for (let p = 0; p < 22; p += 1) {
    let y = startY
    // Drift distributed around realistic outcomes — some rising, some flat, some dropping
    const drift = ((p / 21) - 0.36) * -3.6
    let d = `M${x0} ${y.toFixed(1)}`
    for (let i = 1; i <= steps; i += 1) {
      const vol = 6.2 + Math.sin(i * 0.45 + p) * 2.8
      y = Math.max(24, Math.min(182, y + drift + rand() * vol * 2.1))
      const x = x0 + (i / steps) * spanX
      d += ` L${x.toFixed(1)} ${y.toFixed(1)}`
    }
    terminals.push(y)
    paths.push({ d, endY: y, isMedian: p === 11, isEdge: p === 2 || p === 19 })
  }

  // Bin terminal endings into 9 horizontal density bars on the right side
  const bins = Array(9).fill(0)
  terminals.forEach((y) => {
    const idx = Math.max(0, Math.min(8, Math.floor(((y - 24) / 158) * 9)))
    bins[idx] += 1
  })
  const maxBin = Math.max(...bins, 1)
  return { paths, bins, maxBin }
}

const MONTE_CARLO = buildMonteCarlo()

// Pre-computed VectorBT equity path (gross vs net-after-fees + underwater drawdown bars)
const VBT_GROSS = [
  [22, 118], [52, 108], [84, 114], [116, 94], [148, 100], [180, 78],
  [212, 88], [244, 62], [276, 70], [308, 48], [340, 58], [372, 38],
  [404, 46], [436, 30], [468, 36], [496, 22],
]
const VBT_NET = VBT_GROSS.map(([x, y], i) => [x, Math.min(130, y + i * 1.45)])
const VBT_MARKERS = [
  { idx: 1, type: 'buy' }, { idx: 3, type: 'sell' },
  { idx: 6, type: 'buy' }, { idx: 9, type: 'sell' },
  { idx: 12, type: 'buy' }, { idx: 14, type: 'sell' },
]
const VBT_DD = [0, 3, 14, 0, 8, 0, 11, 0, 9, 0, 13, 0, 10, 0, 7, 0]

const polylinePath = (pts) => pts.map(([x, y], i) => `${i === 0 ? 'M' : 'L'}${x} ${y.toFixed(1)}`).join(' ')
const VBT_BAND_D = `${polylinePath(VBT_GROSS)} ${[...VBT_NET].reverse().map(([x, y]) => `L${x} ${y.toFixed(1)}`).join(' ')} Z`

// Dual benchmark comparison (conceptually shows both leading AND lagging intervals)
const BM_STRAT = [
  [24, 126], [68, 112], [112, 122], [156, 96], [200, 108], [244, 72],
  [288, 86], [332, 62], [376, 70], [420, 44], [464, 52], [496, 36],
]
const BM_HOLD = [
  [24, 126], [68, 118], [112, 104], [156, 112], [200, 92], [244, 98],
  [288, 82], [332, 88], [376, 76], [420, 78], [464, 68], [496, 62],
]
const BM_EXPOSURE = [1, 1, 0, 1, 1, 1, 0, 0, 1, 1, 1, 0, 1, 1, 0, 1, 1, 1]

function PassArt({ id }) {
  return (
    <svg viewBox="0 0 520 214" className="h-auto w-full" aria-hidden="true" focusable="false">
      {/* Crisp subtle horizon guides */}
      <line x1="18" y1="48" x2="502" y2="48" stroke="var(--color-line-default)" strokeWidth="1" strokeDasharray="3 6" />
      <line x1="18" y1="100" x2="502" y2="100" stroke="var(--color-line-default)" strokeWidth="1" strokeDasharray="3 6" />
      <line x1="18" y1="150" x2="502" y2="150" stroke="var(--color-line-strong)" strokeWidth="1" />

      {id === 'vectorbt' && (
        <g>
          {/* Fee / slippage drag band between gross and net equity */}
          <motion.path
            d={VBT_BAND_D}
            fill="var(--color-status-warning)"
            fillOpacity="0.16"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.34, delay: 0.16 }}
          />
          {/* Gross path */}
          <motion.path
            d={polylinePath(VBT_GROSS)}
            fill="none"
            stroke="var(--color-content-secondary)"
            strokeWidth="1.25"
            strokeDasharray="4 4"
            pathLength="1"
            initial={{ strokeDashoffset: 1 }}
            animate={{ strokeDashoffset: 0 }}
            transition={{ duration: 0.5 }}
          />
          {/* Net after-friction equity path */}
          <motion.path
            d={polylinePath(VBT_NET)}
            fill="none"
            stroke="var(--color-brand)"
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
            pathLength="1"
            initial={{ strokeDashoffset: 1 }}
            animate={{ strokeDashoffset: 0 }}
            transition={{ duration: 0.56 }}
          />
          {/* Entry / exit trade markers */}
          {VBT_MARKERS.map(({ idx, type }, k) => {
            const [x, y] = VBT_NET[idx]
            const isBuy = type === 'buy'
            return (
              <motion.polygon
                key={idx}
                points={isBuy ? `${x},${y - 10} ${x - 5},${y - 2} ${x + 5},${y - 2}` : `${x},${y + 10} ${x - 5},${y + 2} ${x + 5},${y + 2}`}
                fill={isBuy ? 'var(--color-status-profit)' : 'var(--color-status-loss)'}
                initial={{ opacity: 0, scale: 0.6 }}
                animate={{ opacity: 1, scale: 1 }}
                style={{ transformBox: 'fill-box', transformOrigin: 'center' }}
                transition={{ delay: 0.24 + k * 0.055, duration: 0.18 }}
              />
            )
          })}
          {/* Underwater drawdown pane */}
          <text x="20" y="166" className="font-mono text-micro" fill="var(--color-content-secondary)">
            DRAWDOWN
          </text>
          {VBT_DD.map((dd, i) => (
            <motion.rect
              key={i}
              x={22 + i * 30}
              y="174"
              width="20"
              height={dd * 1.9}
              rx="2"
              fill="var(--color-status-loss)"
              fillOpacity={dd > 0 ? '0.6' : '0.12'}
              initial={{ scaleY: 0 }}
              animate={{ scaleY: 1 }}
              style={{ transformBox: 'fill-box', transformOrigin: 'top' }}
              transition={{ duration: 0.24, delay: i * 0.02 }}
            />
          ))}
          <text x="500" y="20" textAnchor="end" className="font-mono text-micro" fill="var(--color-status-warning)">
            gross vs net curve
          </text>
        </g>
      )}

      {id === 'montecarlo' && (
        <g>
          {/* Origin anchor */}
          <circle cx="18" cy="120" r="4" fill="var(--color-content-primary)" />
          <line x1="416" y1="22" x2="416" y2="188" stroke="var(--color-line-strong)" strokeWidth="1" />

          {/* 22 stochastic seeded paths */}
          {MONTE_CARLO.paths.map((p, i) => (
            <motion.path
              key={i}
              d={p.d}
              fill="none"
              stroke={
                p.isMedian
                  ? 'var(--color-status-warning)'
                  : p.isEdge
                    ? 'var(--color-brand)'
                    : 'var(--color-brand)'
              }
              strokeWidth={p.isMedian ? '2.4' : p.isEdge ? '1.35' : '1'}
              strokeOpacity={p.isMedian ? '0.98' : p.isEdge ? '0.62' : '0.24'}
              strokeDasharray={p.isEdge ? '4 4' : undefined}
              pathLength="1"
              initial={{ strokeDashoffset: 1 }}
              animate={{ strokeDashoffset: 0 }}
              transition={{ duration: 0.56, delay: i * 0.013 }}
            />
          ))}

          {/* Right-side rotated terminal density histogram */}
          <text x="424" y="16" className="font-mono text-micro" fill="var(--color-content-secondary)">
            DENSITY
          </text>
          {MONTE_CARLO.bins.map((count, i) => {
            const w = (count / MONTE_CARLO.maxBin) * 76
            return (
              <motion.rect
                key={i}
                x="420"
                y={26 + i * 17.5}
                width={Math.max(4, w)}
                height="12"
                rx="3"
                fill={i === 4 ? 'var(--color-status-warning)' : 'var(--color-env-paper)'}
                fillOpacity={i === 4 ? '0.88' : '0.58'}
                initial={{ scaleX: 0 }}
                animate={{ scaleX: 1 }}
                style={{ transformBox: 'fill-box', transformOrigin: 'left' }}
                transition={{ duration: 0.3, delay: 0.22 + i * 0.022 }}
              />
            )
          })}

          <text x="20" y="204" className="font-mono text-micro" fill="var(--color-content-secondary)">
            t₀ common entry
          </text>
          <text x="412" y="204" textAnchor="end" className="font-mono text-micro" fill="var(--color-status-warning)">
            100–1,000 shuffled sequences
          </text>
        </g>
      )}

      {id === 'walkforward' && (
        <g>
          {/* Timeline ruler */}
          <line x1="28" y1="24" x2="492" y2="24" stroke="var(--color-line-strong)" strokeWidth="1" />
          <text x="28" y="16" className="font-mono text-micro" fill="var(--color-content-secondary)">
            HISTORY t₀
          </text>
          <text x="492" y="16" textAnchor="end" className="font-mono text-micro" fill="var(--color-content-secondary)">
            RECENT tₙ
          </text>

          {[0, 1, 2, 3].map((fold) => {
            const xBase = 28 + fold * 48
            const y = 38 + fold * 38
            return (
              <g key={fold}>
                <text x={xBase - 2} y={y + 18} textAnchor="end" className="font-mono text-micro" fill="var(--color-content-secondary)">
                  {`F${fold + 1}`}
                </text>
                {/* Train slice */}
                <motion.rect
                  x={xBase + 4}
                  y={y}
                  width="184"
                  height="26"
                  rx="6"
                  fill="var(--color-brand-wash)"
                  stroke="var(--color-brand)"
                  strokeWidth="1.25"
                  initial={{ scaleX: 0 }}
                  animate={{ scaleX: 1 }}
                  style={{ transformBox: 'fill-box', transformOrigin: 'left' }}
                  transition={{ duration: 0.28, delay: fold * 0.055 }}
                />
                <text x={xBase + 16} y={y + 17} className="font-mono text-micro font-semibold" fill="var(--color-brand)">
                  TRAIN (fit params)
                </text>
                {/* Embargo gap */}
                <rect
                  x={xBase + 193}
                  y={y + 4}
                  width="12"
                  height="18"
                  rx="2"
                  fill="var(--color-content-muted)"
                  fillOpacity="0.28"
                />
                {/* Unseen out-of-sample test fold */}
                <motion.rect
                  x={xBase + 210}
                  y={y}
                  width="92"
                  height="26"
                  rx="6"
                  fill="var(--color-status-warning-wash)"
                  stroke="var(--color-status-warning)"
                  strokeWidth="1.25"
                  initial={{ scaleX: 0 }}
                  animate={{ scaleX: 1 }}
                  style={{ transformBox: 'fill-box', transformOrigin: 'left' }}
                  transition={{ duration: 0.26, delay: 0.12 + fold * 0.055 }}
                />
                <text x={xBase + 256} y={y + 17} textAnchor="middle" className="font-mono text-micro font-semibold" fill="var(--color-status-warning)">
                  TEST
                </text>
              </g>
            )
          })}

          <text x="260" y="202" textAnchor="middle" className="font-mono text-micro" fill="var(--color-content-secondary)">
            Each test fold stays unseen during parameter selection
          </text>
        </g>
      )}

      {id === 'sensitivity' && (
        <g>
          <text x="24" y="16" className="font-mono text-micro" fill="var(--color-content-secondary)">
            FAST × SLOW LOOKBACK GRID
          </text>
          {/* 10x6 parameter stability grid */}
          {Array.from({ length: 60 }).map((_, i) => {
            const c = i % 10
            const r = Math.floor(i / 10)
            const inPlateau = c >= 4 && c <= 7 && r >= 1 && r <= 3
            const isSpike = c === 1 && r === 4
            const nearPlateau = c >= 3 && c <= 8 && r >= 0 && r <= 4 && !inPlateau
            const fill = inPlateau
              ? 'var(--color-status-profit)'
              : isSpike
                ? 'var(--color-status-warning)'
                : nearPlateau
                  ? 'var(--color-brand)'
                  : 'var(--color-line-strong)'
            const op = inPlateau ? 0.72 : isSpike ? 0.92 : nearPlateau ? 0.34 : 0.22
            return (
              <motion.rect
                key={i}
                x={24 + c * 47}
                y={28 + r * 25}
                width="42"
                height="20"
                rx="4"
                fill={fill}
                initial={{ opacity: 0, scale: 0.92 }}
                animate={{ opacity: op, scale: 1 }}
                style={{ transformBox: 'fill-box', transformOrigin: 'center' }}
                transition={{ duration: 0.18, delay: (c + r) * 0.013 }}
              />
            )
          })}
          {/* Plateau frame callout */}
          <rect
            x="210"
            y="50"
            width="188"
            height="76"
            rx="8"
            fill="none"
            stroke="var(--color-status-profit)"
            strokeWidth="1.5"
            strokeDasharray="5 4"
          />
          <text x="304" y="196" textAnchor="middle" className="font-mono text-micro font-semibold" fill="var(--color-status-profit)">
            Wide plateau survives live drift
          </text>
          {/* Fragile spike annotation */}
          <rect
            x="70"
            y="127"
            width="44"
            height="22"
            rx="5"
            fill="none"
            stroke="var(--color-status-warning)"
            strokeWidth="1.75"
          />
          <text x="92" y="196" textAnchor="middle" className="font-mono text-micro font-semibold" fill="var(--color-status-warning)">
            Isolated spike = fragile
          </text>
        </g>
      )}

      {id === 'benchmark' && (
        <g>
          {/* Strategy solid cyan */}
          <motion.path
            d={polylinePath(BM_STRAT)}
            fill="none"
            stroke="var(--color-brand)"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            pathLength="1"
            initial={{ strokeDashoffset: 1 }}
            animate={{ strokeDashoffset: 0 }}
            transition={{ duration: 0.52 }}
          />
          {/* Buy & hold dashed */}
          <motion.path
            d={polylinePath(BM_HOLD)}
            fill="none"
            stroke="var(--color-content-secondary)"
            strokeWidth="1.8"
            strokeDasharray="6 6"
            strokeLinecap="round"
            pathLength="1"
            initial={{ strokeDashoffset: 1 }}
            animate={{ strokeDashoffset: 0 }}
            transition={{ duration: 0.52, delay: 0.08 }}
          />
          {/* Subtle delta dots marking both lead & lag honesty */}
          {[
            { x: 112, y1: 122, y2: 104, lead: false },
            { x: 244, y1: 72, y2: 98, lead: true },
            { x: 420, y1: 44, y2: 78, lead: true },
          ].map((pt, i) => (
            <motion.line
              key={i}
              x1={pt.x}
              y1={pt.y1}
              x2={pt.x}
              y2={pt.y2}
              stroke={pt.lead ? 'var(--color-status-profit)' : 'var(--color-status-loss)'}
              strokeWidth="2"
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.9 }}
              transition={{ delay: 0.34 + i * 0.07 }}
            />
          ))}
          <text x="498" y="26" textAnchor="end" className="font-mono text-micro font-semibold" fill="var(--color-brand)">
            strategy
          </text>
          <text x="498" y="84" textAnchor="end" className="font-mono text-micro" fill="var(--color-content-secondary)">
            buy &amp; hold
          </text>
          {/* In-market exposure timeline bar */}
          <text x="24" y="170" className="font-mono text-micro" fill="var(--color-content-secondary)">
            TIME IN MARKET VS CASH
          </text>
          {BM_EXPOSURE.map((active, i) => (
            <motion.rect
              key={i}
              x={24 + i * 26.5}
              y="178"
              width="21"
              height="12"
              rx="3"
              fill={active ? 'var(--color-brand)' : 'var(--color-line-strong)'}
              fillOpacity={active ? '0.68' : '0.32'}
              initial={{ scaleX: 0 }}
              animate={{ scaleX: 1 }}
              style={{ transformBox: 'fill-box', transformOrigin: 'left' }}
              transition={{ delay: i * 0.018, duration: 0.2 }}
            />
          ))}
        </g>
      )}
    </svg>
  )
}

export default function ProveVisual({ isActive = false, onCycleComplete }) {
  const [active, setActive] = useState(1) // Monte Carlo default
  const [direction, setDirection] = useState(1)
  const [hovered, setHovered] = useState(false)
  const [userPicked, setUserPicked] = useState(false)
  const stepsShownRef = useRef(1)
  const onCompleteRef = useRef(onCycleComplete)
  onCompleteRef.current = onCycleComplete

  const autoRun = isActive && !hovered && !userPicked

  useEffect(() => {
    if (isActive) stepsShownRef.current = 1
  }, [isActive])

  useEffect(() => {
    if (!autoRun) return undefined
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches) return undefined
    const timer = window.setTimeout(() => {
      if (stepsShownRef.current >= PASSES.length) {
        stepsShownRef.current = 1
        onCompleteRef.current?.()
        return
      }
      stepsShownRef.current += 1
      setDirection(1)
      setActive((prev) => (prev + 1) % PASSES.length)
    }, CYCLE_MS)
    return () => window.clearTimeout(timer)
  }, [autoRun, active])

  const pick = (idx) => {
    setUserPicked(true)
    if (idx === active) return
    setDirection(idx > active ? 1 : -1)
    setActive(idx)
  }

  const current = PASSES[active]

  return (
    <div
      className="flex h-full flex-col justify-between gap-4"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onFocusCapture={() => setHovered(true)}
      onBlurCapture={() => setHovered(false)}
    >
      {/* Tab underline rail with smooth auto-cycle progress hairline */}
      <div className="landing-rail-scroll flex gap-1 overflow-x-auto border-b border-line-default/80 pb-0">
        {PASSES.map((p, idx) => {
          const on = idx === active
          return (
            <button
              key={p.id}
              type="button"
              onClick={() => pick(idx)}
              aria-pressed={on}
              className={`landing-press relative shrink-0 px-3 py-2.5 text-xs font-semibold transition-colors ${
                on ? 'text-brand' : 'text-content-secondary hover:text-content-primary'
              }`}
            >
              {p.label}
              {on ? (
                <motion.span
                  layoutId="prove-tab-line"
                  transition={INDICATOR_SPRING}
                  aria-hidden="true"
                  className="absolute inset-x-2 bottom-0 h-[2px] overflow-hidden rounded-full bg-brand/30"
                >
                  {autoRun ? (
                    <span
                      key={`bar-${p.id}`}
                      style={{ '--story-cycle': `${CYCLE_MS}ms` }}
                      data-paused={hovered ? 'true' : 'false'}
                      className="story-tab-progress block h-full w-full bg-brand"
                    />
                  ) : (
                    <span className="block h-full w-full bg-brand" />
                  )}
                </motion.span>
              ) : null}
            </button>
          )
        })}
      </div>

      {/* Quant instrument chart pane */}
      <div className="flex flex-1 flex-col justify-between overflow-hidden rounded-2xl border border-line-default bg-surface-canvas/75 p-4">
        <AnimatePresence mode="wait" custom={direction} initial={false}>
          <motion.div
            key={current.id}
            custom={direction}
            variants={sideSlideVariants}
            initial="enter"
            animate="center"
            exit="exit"
            className="flex flex-1 flex-col justify-between"
          >
            <PassArt id={current.id} />

            <div className="mt-3 border-t border-line-default/80 pt-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-mono text-micro font-semibold text-brand">
                  {current.caption}
                </span>
                <div className="flex flex-wrap items-center gap-3">
                  {current.legend.map((l) => (
                    <span key={l.label} className="inline-flex items-center gap-1.5 font-mono text-micro text-content-secondary">
                      <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: l.hue }} aria-hidden="true" />
                      {l.label}
                    </span>
                  ))}
                </div>
              </div>
              <p className="mt-1.5 text-xs leading-relaxed text-content-secondary sm:text-sm">
                {current.summary}
              </p>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  )
}
