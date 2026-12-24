/**
 * StrategyGraph — the living typed-DAG diagram at the heart of the hero.
 *
 * Shows ONE real strategy built strictly from registry blocks:
 *   ohlcv_feed -> ema(9), ema(21), rsi(14)
 *   ema x 2 -> cross_above; rsi -> lt (70)
 *   cross_above, lt -> and -> action_buy_market
 * Plus the real refused wire: rsi(14) [SCALAR_SERIES] -> buy [SIGNAL].
 *
 * Runs a calm, continuous 9.6s CSS compositor loop (compile -> evaluate -> refuse -> reset)
 * ONLY while visible in viewport (IntersectionObserver pauses offscreen) and respects
 * `prefers-reduced-motion: reduce` by showing the complete static diagram.
 * Colours use VyomQuant CSS tokens exclusively (zero colour literals).
 */

import { useEffect, useId, useRef, useState } from 'react'
import { Pause, Play } from 'lucide-react'
import './strategyGraph.css'

export const REFUSAL_TITLE = 'Connection refused'
export const REFUSAL_BODY = 'A number series can’t place an order. Use a signal.'

const LANES = [
  { id: 'data', label: 'Market data', x: 0, w: 170, hue: 'var(--color-status-neutral)', sweep: 'sg-sweep-0' },
  { id: 'transform', label: 'Transform', x: 170, w: 190, hue: 'var(--color-brand)', sweep: 'sg-sweep-1' },
  { id: 'logic', label: 'Logic', x: 360, w: 330, hue: 'var(--color-status-warning)', sweep: 'sg-sweep-2' },
  { id: 'model', label: 'Model', x: 690, w: 140, hue: 'var(--color-status-neutral)', sweep: null },
  { id: 'action', label: 'Action', x: 830, w: 170, hue: 'var(--color-status-live)', sweep: 'sg-sweep-4' },
]

const NODE_W = 142
const NODE_H = 52

/** [x, y, title, detail, lane, depth] */
const NODES = {
  feed: [16, 224, 'OHLCV feed', 'BTC/USDT, 1h', 'data', 0],
  ema9: [190, 102, 'EMA', 'period 9', 'transform', 1],
  ema21: [190, 224, 'EMA', 'period 21', 'transform', 1],
  rsi: [190, 346, 'RSI', 'period 14', 'transform', 1],
  cross: [380, 146, 'Cross above', 'fast over slow', 'logic', 2],
  lt: [380, 346, 'Less than', 'right: constant 70', 'logic', 2],
  and: [534, 246, 'And', 'both true', 'logic', 3],
  buy: [844, 246, 'Buy (market)', 'on signal', 'action', 4],
}

const NODE_ANIM_CLASS = ['sg-node-d0', 'sg-node-d1', 'sg-node-d2', 'sg-node-d3', 'sg-node-d4']
const RING_ANIM_CLASS = ['sg-ring-feed', 'sg-ring-ind', 'sg-ring-cmp', 'sg-ring-and', 'sg-ring-buy']
const PASS_ANIM_CLASS = [null, 'sg-pass-d1', 'sg-pass-d2', 'sg-pass-d3', 'sg-pass-d4']

const EDGES = [
  { from: 'feed', to: 'ema9', depth: 1, hue: 'var(--color-brand)' },
  { from: 'feed', to: 'ema21', depth: 1, hue: 'var(--color-brand)' },
  { from: 'feed', to: 'rsi', depth: 1, hue: 'var(--color-brand)' },
  { from: 'ema9', to: 'cross', depth: 2, hue: 'var(--color-status-warning)' },
  { from: 'ema21', to: 'cross', depth: 2, hue: 'var(--color-status-warning)' },
  { from: 'rsi', to: 'lt', depth: 2, hue: 'var(--color-status-warning)' },
  { from: 'cross', to: 'and', depth: 3, hue: 'var(--color-status-warning)' },
  { from: 'lt', to: 'and', depth: 3, hue: 'var(--color-status-warning)' },
  { from: 'and', to: 'buy', depth: 4, hue: 'var(--color-status-live)' },
]

const STACK = [
  { lane: 'Market data', items: 'OHLCV feed (BTC/USDT, 1h)', hue: 'data' },
  { lane: 'Transform', items: 'EMA 9, EMA 21, RSI 14', hue: 'transform' },
  { lane: 'Logic', items: 'Cross above, and RSI less than 70', hue: 'logic' },
  { lane: 'Model', items: 'Not used in this strategy', hue: 'model' },
  { lane: 'Action', items: 'Buy (market) on signal', hue: 'action' },
]

const DESCRIPTION =
  'Strategy graph. An OHLCV feed goes into EMA 9, EMA 21 and RSI 14. EMA 9 crossing above EMA 21, ' +
  'and RSI 14 less than 70, both go into And, which goes into Buy (market). The Model lane is not ' +
  'used. A wire from RSI 14 straight to Buy (market) is refused: a number series can’t place an ' +
  'order.'

const hueOf = (laneId) => LANES.find((lane) => lane.id === laneId).hue

function port(key, out) {
  const [x, y] = NODES[key]
  return [x + (out ? NODE_W : 0), y + NODE_H / 2]
}

function wire(from, to) {
  const [x1, y1] = port(from, true)
  const [x2, y2] = port(to, false)
  const mid = (x2 - x1) / 2
  return `M${x1} ${y1}C${x1 + mid} ${y1} ${x2 - mid} ${y2} ${x2} ${y2}`
}

/** Optional exported helper kept simple for backwards test safety. */
export function startOffset() {
  return '0ms'
}

export default function StrategyGraph({ showControls = false }) {
  const wrapperRef = useRef(null)
  const [inView, setInView] = useState(true)
  const [userPaused, setUserPaused] = useState(false)
  const [rx1, ry1] = port('rsi', true)
  const [rx2, ry2] = port('buy', false)
  const refused = `M${rx1} ${ry1 + 10}C${rx1 + 260} ${ry1 + 88} ${rx2 - 260} ${ry2 + 124} ${rx2} ${ry2 + 12}`
  const maskId = `sg-refused-${useId().replace(/[^a-zA-Z0-9_-]/g, '')}`

  useEffect(() => {
    const el = wrapperRef.current
    if (!el || typeof IntersectionObserver === 'undefined') return undefined
    const observer = new IntersectionObserver(
      ([entry]) => setInView(entry.isIntersecting),
      { threshold: 0.05 },
    )
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  const isPaused = userPaused || !inView

  return (
    <div ref={wrapperRef} className="relative">
      <svg
        className="sg-live-svg hidden h-auto w-full lg:block"
        data-sg-paused={isPaused ? 'true' : 'false'}
        viewBox="0 0 1000 500"
        role="img"
        aria-label={DESCRIPTION}
        focusable="false"
      >
        {/* Lane bands with subtle header rule and live sweep highlight */}
        {LANES.map((lane, index) => (
          <g key={lane.id}>
            <rect
              x={lane.x}
              y="0"
              width={lane.w}
              height="500"
              fill={index % 2 ? 'var(--color-surface-raised)' : 'var(--color-surface-panel)'}
              fillOpacity={index % 2 ? '0.68' : '0.88'}
            />
            {lane.sweep ? (
              <rect
                x={lane.x}
                y="0"
                width={lane.w}
                height="500"
                fill={lane.hue}
                fillOpacity="0.045"
                data-sg-anim="true"
                className={`sg-lane-sweep ${lane.sweep}`}
              />
            ) : null}
            <line
              x1={lane.x}
              y1="0"
              x2={lane.x}
              y2="500"
              stroke="var(--color-line-subtle)"
              strokeWidth="1"
            />
            <rect x={lane.x} y="0" width={lane.w} height="2.5" fill={lane.hue} fillOpacity="0.9" />
            <text
              x={lane.x + 12}
              y="28"
              className="font-mono text-small font-semibold"
              fill="var(--color-content-secondary)"
            >
              {lane.label}
            </text>
          </g>
        ))}

        {/* Empty Model lane dashed indicator */}
        <rect
          x="706"
          y="168"
          width="108"
          height="64"
          rx="8"
          fill="none"
          stroke="var(--color-line-default)"
          strokeDasharray="4 4"
        />
        <text
          x="760"
          y="204"
          textAnchor="middle"
          className="font-mono text-small"
          fill="var(--color-content-secondary)"
        >
          not used
        </text>

        {/* Faint base wire tracks so the topology always reads cleanly */}
        {EDGES.map(({ from, to }) => (
          <path
            key={`track-${from}-${to}`}
            d={wire(from, to)}
            fill="none"
            stroke="var(--color-line-default)"
            strokeWidth="1.5"
            strokeOpacity="0.55"
          />
        ))}

        {/* Compiled wires drawing in sequentially */}
        {EDGES.map(({ from, to, depth }) => (
          <path
            key={`wire-${from}-${to}`}
            d={wire(from, to)}
            pathLength="1"
            data-sg-anim="true"
            data-sg-kind="wire"
            className={`sg-edge-draw sg-edge-d${depth}`}
            fill="none"
            stroke="var(--color-line-strong)"
            strokeWidth="2"
          />
        ))}

        {/* Travelling signal packets during evaluation */}
        {EDGES.map(({ from, to, depth, hue }) => (
          <path
            key={`pkt-${from}-${to}`}
            d={wire(from, to)}
            pathLength="1"
            data-sg-anim="true"
            className={`sg-packet sg-packet-d${depth}`}
            fill="none"
            stroke={hue}
            strokeWidth="3"
            strokeLinecap="round"
          />
        ))}

        {/* Refused illegal wire: RSI 14 [SCALAR_SERIES] -> Buy [SIGNAL] */}
        <mask id={maskId} maskUnits="userSpaceOnUse" style={{ maskType: 'alpha' }}>
          <path
            d={refused}
            pathLength="1"
            data-sg-anim="true"
            data-sg-kind="wire"
            className="sg-refused-mask"
            fill="none"
            stroke="var(--color-brand)"
            strokeWidth="10"
          />
        </mask>
        <path
          d={refused}
          mask={`url(#${maskId})`}
          fill="none"
          stroke="var(--color-status-loss)"
          strokeWidth="2"
          strokeDasharray="6 6"
        />

        {/* Refusal callout */}
        <g data-sg-anim="true" data-sg-kind="node" className="sg-refusal-callout">
          <g transform="translate(534 422)">
            <rect
              width="344"
              height="48"
              rx="8"
              fill="var(--color-status-loss-wash)"
              stroke="var(--color-status-loss)"
              strokeWidth="1.25"
            />
            <circle cx="16" cy="18" r="3.5" fill="var(--color-status-loss)" />
            <text x="26" y="21" className="text-small font-bold" fill="var(--color-status-loss)">
              {REFUSAL_TITLE}
            </text>
            <text x="14" y="38" className="text-small" fill="var(--color-content-primary)">
              {REFUSAL_BODY}
            </text>
          </g>
        </g>

        {/* Nodes */}
        {Object.entries(NODES).map(([key, [x, y, title, detail, lane, depth]]) => {
          const hue = hueOf(lane)
          const passClass = PASS_ANIM_CLASS[depth]
          return (
            <g
              key={key}
              data-sg-anim="true"
              data-sg-kind="node"
              className={`sg-node-group ${NODE_ANIM_CLASS[depth]}`}
            >
              {/* Crisp activation border when packet hits */}
              <rect
                x={x - 1}
                y={y - 1}
                width={NODE_W + 2}
                height={NODE_H + 2}
                rx="9"
                fill="none"
                stroke={hue}
                strokeWidth="1.5"
                data-sg-anim="true"
                className={`sg-node-ring ${RING_ANIM_CLASS[depth]}`}
              />
              {/* Node body */}
              <rect
                x={x}
                y={y}
                width={NODE_W}
                height={NODE_H}
                rx="8"
                fill="var(--color-surface-inset)"
                stroke="var(--color-line-strong)"
                strokeWidth="1"
              />
              {/* Lane hue top stripe (matches builder stage coding) */}
              <rect x={x + 1} y={y + 1} width={NODE_W - 2} height="2.5" rx="1.25" fill={hue} />
              <text
                x={x + 12}
                y={y + 23}
                className="text-title font-semibold"
                fill="var(--color-content-primary)"
              >
                {title}
              </text>
              <text
                x={x + 12}
                y={y + 40}
                className="font-mono text-small"
                fill="var(--color-content-secondary)"
              >
                {detail}
              </text>
              {/* Tiny eval-passed light */}
              {passClass ? (
                <circle
                  cx={x + NODE_W - 12}
                  cy={y + 18}
                  r="3"
                  fill={depth === 4 ? 'var(--color-status-live)' : 'var(--color-status-profit)'}
                  data-sg-anim="true"
                  className={`sg-pass-dot ${passClass}`}
                />
              ) : null}
              {/* Typed ports */}
              <circle
                cx={x + NODE_W}
                cy={y + NODE_H / 2}
                r="4"
                fill="var(--color-brand)"
              />
              <circle
                cx={x}
                cy={y + NODE_H / 2}
                r="4"
                fill="var(--color-surface-panel)"
                stroke="var(--color-brand)"
                strokeWidth="2"
              />
            </g>
          )
        })}
      </svg>

      {/* Subtle cycle hairline progress bar */}
      <div className="sg-cycle-track hidden h-px w-full overflow-hidden bg-line-subtle lg:block" aria-hidden="true">
        <div
          className="sg-cycle-bar h-full w-full"
          style={{ background: 'linear-gradient(to right, var(--color-brand), var(--color-status-warning), var(--color-status-live))' }}
        />
      </div>

      {/* Optional compact play/pause control */}
      {showControls ? (
        <div className="mt-2.5 hidden items-center justify-end lg:flex">
          <button
            type="button"
            onClick={() => setUserPaused((p) => !p)}
            aria-label={userPaused ? 'Play strategy graph animation' : 'Pause strategy graph animation'}
            className="landing-press inline-flex items-center gap-1.5 rounded-md border border-line-default bg-surface-raised/80 px-2.5 py-1 font-mono text-micro text-content-secondary hover:border-line-strong hover:text-content-primary"
          >
            {userPaused ? (
              <>
                <Play className="h-3 w-3" aria-hidden="true" />
                Play loop
              </>
            ) : (
              <>
                <Pause className="h-3 w-3" aria-hidden="true" />
                Pause loop
              </>
            )}
          </button>
        </div>
      ) : null}

      {/* Below lg: legible stacked lane view */}
      <ol className="grid gap-2 lg:hidden">
        {STACK.map(({ lane, items, hue }) => (
          <li
            key={lane}
            className="rounded-lg border border-line-default bg-surface-raised/90 px-3.5 py-2.5"
          >
            <div className="mb-1 flex items-center gap-2">
              <span
                className="h-2 w-2 rounded-full"
                style={{ backgroundColor: hueOf(hue) }}
                aria-hidden="true"
              />
              <span className="font-mono text-micro font-semibold text-content-secondary">
                {lane}
              </span>
            </div>
            <span className="block text-body text-content-primary">{items}</span>
          </li>
        ))}
        <li className="rounded-lg border border-dashed border-status-loss bg-status-loss-wash/40 px-3.5 py-2.5 text-body text-content-primary">
          <span className="font-semibold text-status-loss">{REFUSAL_TITLE}:</span>{' '}
          RSI 14 → Buy (market). {REFUSAL_BODY}
        </li>
      </ol>
    </div>
  )
}
