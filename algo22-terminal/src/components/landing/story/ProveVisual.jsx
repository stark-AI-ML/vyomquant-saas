/**
 * ProveVisual — interactive 5-pass research stage inside the light StoryShowcase.
 * Strictly conceptual geometry (zero fabricated prices, Sharpe ratios, or returns).
 */

import { useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { INDICATOR_SPRING, sideSlideVariants } from '../landingMotion'

const PASSES = [
  {
    id: 'vectorbt',
    label: 'VectorBT',
    summary: 'Vectorised fills across historical bars, with fees and slippage deducted.',
    caption: 'Historical simulation pass',
  },
  {
    id: 'montecarlo',
    label: 'Monte Carlo',
    summary: '100–1,000 re-runs with randomised slippage and latency to expose fragile edges.',
    caption: 'Confidence spread across re-runs',
  },
  {
    id: 'walkforward',
    label: 'Walk-forward',
    summary: 'Sequential train and test folds so parameters are never scored on the era that picked them.',
    caption: 'Out-of-sample rolling folds',
  },
  {
    id: 'sensitivity',
    label: 'Sensitivity',
    summary: 'Sweeps each parameter independently to reveal whether performance rests on a knife-edge.',
    caption: 'Neighbouring parameter stability',
  },
  {
    id: 'benchmark',
    label: 'Benchmark',
    summary: 'Measures your strategy against simply holding the underlying over the identical window.',
    caption: 'Strategy vs buy-and-hold baseline',
  },
]

function PassArt({ id }) {
  return (
    <svg viewBox="0 0 520 190" className="h-auto w-full" aria-hidden="true" focusable="false">
      <line x1="20" y1="162" x2="500" y2="162" stroke="var(--color-line-strong)" strokeWidth="1" />
      <line x1="20" y1="54" x2="500" y2="54" stroke="var(--color-line-default)" strokeWidth="1" strokeDasharray="4 6" />
      <line x1="20" y1="108" x2="500" y2="108" stroke="var(--color-line-default)" strokeWidth="1" strokeDasharray="4 6" />

      {id === 'vectorbt' && (
        <g>
          {[42, 68, 52, 86, 74, 108, 62, 118, 92, 130, 84, 112, 98, 126].map((h, i) => (
            <motion.rect
              key={i}
              x={28 + i * 33}
              y={162 - h}
              width="20"
              height={h}
              rx="4"
              fill={i % 3 === 0 ? 'var(--color-brand)' : 'var(--color-line-strong)'}
              fillOpacity={i % 3 === 0 ? '0.9' : '0.45'}
              initial={{ scaleY: 0 }}
              animate={{ scaleY: 1 }}
              style={{ transformBox: 'fill-box', transformOrigin: 'bottom' }}
              transition={{ duration: 0.36, delay: i * 0.025 }}
            />
          ))}
        </g>
      )}

      {id === 'montecarlo' && (
        <g fill="none" strokeLinecap="round">
          {[
            'M24 134 C140 124 280 86 492 28',
            'M24 134 C150 126 290 96 492 50',
            'M24 134 C160 128 300 108 492 74',
            'M24 134 C150 132 290 118 492 98',
            'M24 134 C140 136 280 128 492 124',
            'M24 134 C160 142 300 146 492 148',
          ].map((d, i) => (
            <motion.path
              key={i}
              d={d}
              stroke={i === 2 ? 'var(--color-status-warning)' : 'var(--color-brand)'}
              strokeWidth={i === 2 ? '3' : '1.6'}
              strokeOpacity={i === 2 ? '0.95' : '0.36'}
              pathLength="1"
              initial={{ strokeDashoffset: 1 }}
              animate={{ strokeDashoffset: 0 }}
              transition={{ duration: 0.58, delay: i * 0.05 }}
            />
          ))}
        </g>
      )}

      {id === 'walkforward' && (
        <g>
          {[0, 1, 2].map((fold) => (
            <g key={fold} transform={`translate(0 ${30 + fold * 44})`}>
              <motion.rect
                x={28 + fold * 70}
                y="0"
                width="206"
                height="28"
                rx="6"
                fill="var(--color-brand-wash)"
                stroke="var(--color-brand)"
                initial={{ scaleX: 0 }}
                animate={{ scaleX: 1 }}
                style={{ transformBox: 'fill-box', transformOrigin: 'left' }}
                transition={{ duration: 0.4, delay: fold * 0.1 }}
              />
              <motion.rect
                x={242 + fold * 70}
                y="0"
                width="92"
                height="28"
                rx="6"
                fill="var(--color-status-warning-wash)"
                stroke="var(--color-status-warning)"
                initial={{ scaleX: 0 }}
                animate={{ scaleX: 1 }}
                style={{ transformBox: 'fill-box', transformOrigin: 'left' }}
                transition={{ duration: 0.34, delay: 0.18 + fold * 0.1 }}
              />
              <text x={42 + fold * 70} y="18" className="font-mono text-small font-semibold" fill="var(--color-content-primary)">
                train
              </text>
              <text x={256 + fold * 70} y="18" className="font-mono text-small font-semibold" fill="var(--color-content-primary)">
                test
              </text>
            </g>
          ))}
        </g>
      )}

      {id === 'sensitivity' && (
        <g>
          {Array.from({ length: 32 }).map((_, i) => {
            const c = i % 8
            const r = Math.floor(i / 8)
            const hot = (c >= 3 && c <= 5) && (r >= 1 && r <= 2)
            const mid = (c >= 2 && c <= 6) && !hot
            const fill = hot
              ? 'var(--color-status-profit)'
              : mid
                ? 'var(--color-brand)'
                : 'var(--color-line-strong)'
            return (
              <motion.rect
                key={i}
                x={32 + c * 58}
                y={22 + r * 33}
                width="48"
                height="25"
                rx="5"
                fill={fill}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: hot ? 0.85 : mid ? 0.38 : 0.2, scale: 1 }}
                style={{ transformBox: 'fill-box', transformOrigin: 'center' }}
                transition={{ duration: 0.26, delay: i * 0.012 }}
              />
            )
          })}
        </g>
      )}

      {id === 'benchmark' && (
        <g fill="none" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round">
          <motion.path
            d="M28 134 L106 112 L188 122 L268 78 L348 86 L426 48 L492 38"
            stroke="var(--color-brand)"
            pathLength="1"
            initial={{ strokeDashoffset: 1 }}
            animate={{ strokeDashoffset: 0 }}
            transition={{ duration: 0.65 }}
          />
          <motion.path
            d="M28 134 L106 122 L188 104 L268 118 L348 92 L426 98 L492 80"
            stroke="var(--color-content-secondary)"
            strokeDasharray="7 6"
            pathLength="1"
            initial={{ strokeDashoffset: 1 }}
            animate={{ strokeDashoffset: 0 }}
            transition={{ duration: 0.65, delay: 0.12 }}
          />
        </g>
      )}
    </svg>
  )
}

export default function ProveVisual() {
  const [active, setActive] = useState(1) // Monte Carlo first
  const [direction, setDirection] = useState(1)

  const pick = (idx) => {
    if (idx === active) return
    setDirection(idx > active ? 1 : -1)
    setActive(idx)
  }

  const current = PASSES[active]

  return (
    <div className="flex flex-col gap-5">
      {/* Tab underline rail */}
      <div className="landing-rail-scroll flex gap-1 overflow-x-auto border-b border-line-default pb-0">
        {PASSES.map((p, idx) => {
          const on = idx === active
          return (
            <button
              key={p.id}
              type="button"
              onClick={() => pick(idx)}
              aria-pressed={on}
              className={`landing-press relative shrink-0 px-3.5 py-2.5 text-xs font-semibold transition-colors ${
                on ? 'text-brand' : 'text-content-secondary hover:text-content-primary'
              }`}
            >
              {p.label}
              {on ? (
                <motion.span
                  layoutId="prove-tab-line"
                  transition={INDICATOR_SPRING}
                  aria-hidden="true"
                  className="absolute inset-x-2 bottom-0 h-[2px] rounded-full bg-brand"
                />
              ) : null}
            </button>
          )
        })}
      </div>

      {/* Animated conceptual chart stage */}
      <div className="overflow-hidden rounded-2xl border border-line-default bg-surface-inset p-4 sm:p-5">
        <AnimatePresence mode="wait" custom={direction} initial={false}>
          <motion.div
            key={current.id}
            custom={direction}
            variants={sideSlideVariants}
            initial="enter"
            animate="center"
            exit="exit"
          >
            <PassArt id={current.id} />
            <div className="mt-4 flex flex-wrap items-baseline justify-between gap-2 border-t border-line-default pt-3">
              <span className="font-mono text-micro font-semibold text-brand">
                {current.caption}
              </span>
              <span className="font-mono text-micro text-content-secondary">
                graph hash · dataset checksum
              </span>
            </div>
            <p className="mt-1.5 text-xs leading-relaxed text-content-secondary sm:text-sm">
              {current.summary}
            </p>
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  )
}
