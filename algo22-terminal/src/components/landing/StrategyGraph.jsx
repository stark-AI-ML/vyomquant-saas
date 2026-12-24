/**
 * StrategyGraph — frameless, interactive living DAG preview for the Hero.
 *
 * Real strategy built strictly from VyomQuant registry blocks:
 *   ohlcv_feed -> ema(9), ema(21), rsi(14) -> cross_above / lt(70) -> and -> action_buy_market
 *
 * Interactive:
 *   - Hover any node to isolate its connected upstream/downstream signal path
 *     and inspect its typed output port.
 *   - Click "Test invalid wire" to trigger the prevented RSI 14 -> Buy (market)
 *     shortcut animation cleanly on demand (never looks like a broken error on load!).
 *
 * Zero defensive legal captions, zero boxy chrome, zero colour literals.
 */

import { useEffect, useId, useMemo, useRef, useState } from 'react'
import { ShieldCheck, ShieldAlert } from 'lucide-react'
import './strategyGraph.css'

export const REFUSAL_TITLE = 'Connection refused'
export const REFUSAL_BODY = 'A number series can’t place an order. Use a signal.'

const LANES = {
  data: { label: 'Data', hue: 'var(--color-status-neutral)' },
  transform: { label: 'Transform', hue: 'var(--color-brand)' },
  logic: { label: 'Logic', hue: 'var(--color-status-warning)' },
  action: { label: 'Action', hue: 'var(--color-status-live)' },
}

const NODE_W = 154
const NODE_H = 54

const NODES = {
  feed:  { x: 24,  y: 128, title: 'OHLCV feed',   detail: 'BTC/USDT · 1h',  lane: 'data',      portType: 'OHLCV_FRAME → PRICE_SERIES' },
  ema9:  { x: 236, y: 36,  title: 'EMA 9',        detail: 'fast average',   lane: 'transform', portType: 'SCALAR_SERIES' },
  ema21: { x: 236, y: 128, title: 'EMA 21',       detail: 'slow average',   lane: 'transform', portType: 'SCALAR_SERIES' },
  rsi:   { x: 236, y: 222, title: 'RSI 14',       detail: 'momentum',       lane: 'transform', portType: 'SCALAR_SERIES' },
  cross: { x: 448, y: 78,  title: 'Cross above',  detail: 'EMA 9 > EMA 21', lane: 'logic',     portType: 'BOOLEAN_SERIES' },
  lt:    { x: 448, y: 222, title: 'Less than 70', detail: 'filter band',    lane: 'logic',     portType: 'BOOLEAN_SERIES' },
  and:   { x: 648, y: 128, title: 'And',          detail: 'both true',      lane: 'logic',     portType: 'SIGNAL' },
  buy:   { x: 836, y: 128, title: 'Buy (market)', detail: 'paper default',  lane: 'action',    portType: 'TRADE_INTENT' },
}

const EDGES = [
  { from: 'feed',  to: 'ema9',  delay: '0s',    hue: 'var(--color-brand)' },
  { from: 'feed',  to: 'ema21', delay: '-0.3s', hue: 'var(--color-brand)' },
  { from: 'feed',  to: 'rsi',   delay: '-0.6s', hue: 'var(--color-brand)' },
  { from: 'ema9',  to: 'cross', delay: '-1.2s', hue: 'var(--color-status-warning)' },
  { from: 'ema21', to: 'cross', delay: '-1.4s', hue: 'var(--color-status-warning)' },
  { from: 'rsi',   to: 'lt',    delay: '-1.6s', hue: 'var(--color-status-warning)' },
  { from: 'cross', to: 'and',   delay: '-2.4s', hue: 'var(--color-status-warning)' },
  { from: 'lt',    to: 'and',   delay: '-2.6s', hue: 'var(--color-status-warning)' },
  { from: 'and',   to: 'buy',   delay: '-3.4s', hue: 'var(--color-status-live)' },
]

const MOBILE_FLOW = [
  { lane: 'Market data', items: 'OHLCV feed (BTC/USDT, 1h)', hue: 'data' },
  { lane: 'Transform', items: 'EMA 9, EMA 21, RSI 14', hue: 'transform' },
  { lane: 'Logic', items: 'Cross above · RSI less than 70 · And', hue: 'logic' },
  { lane: 'Action', items: 'Buy (market) on signal', hue: 'action' },
]

function port(key, out) {
  const n = NODES[key]
  return [n.x + (out ? NODE_W : 0), n.y + NODE_H / 2]
}

function wire(from, to) {
  const [x1, y1] = port(from, true)
  const [x2, y2] = port(to, false)
  const mid = (x2 - x1) * 0.5
  return `M${x1} ${y1}C${x1 + mid} ${y1} ${x2 - mid} ${y2} ${x2} ${y2}`
}

/** Collect all upstream & downstream connected nodes/edges from a hovered node */
function connectedSet(nodeId) {
  if (!nodeId) return null
  const nodes = new Set([nodeId])
  const edges = new Set()
  // Walk upstream
  const up = [nodeId]
  while (up.length) {
    const cur = up.pop()
    for (const e of EDGES) {
      if (e.to === cur) {
        edges.add(`${e.from}-${e.to}`)
        if (!nodes.has(e.from)) { nodes.add(e.from); up.push(e.from) }
      }
    }
  }
  // Walk downstream
  const down = [nodeId]
  while (down.length) {
    const cur = down.pop()
    for (const e of EDGES) {
      if (e.from === cur) {
        edges.add(`${e.from}-${e.to}`)
        if (!nodes.has(e.to)) { nodes.add(e.to); down.push(e.to) }
      }
    }
  }
  return { nodes, edges }
}

export function startOffset() {
  return '0ms'
}

export default function StrategyGraph({ showControls = true }) {
  const wrapperRef = useRef(null)
  const [inView, setInView] = useState(true)
  const [hovered, setHovered] = useState(null)
  const [showInvalid, setShowInvalid] = useState(false)
  const maskId = `sg-refused-${useId().replace(/[^a-zA-Z0-9_-]/g, '')}`

  const active = useMemo(() => connectedSet(hovered), [hovered])
  const [rx1, ry1] = port('rsi', true)
  const [rx2, ry2] = port('buy', false)
  const refusedPath = `M${rx1} ${ry1 + 8}C${rx1 + 115} ${ry1 + 66} ${rx2 - 125} ${ry2 + 148} ${rx2 - 10} ${ry2 + 16}`

  useEffect(() => {
    const el = wrapperRef.current
    if (!el || typeof IntersectionObserver === 'undefined') return undefined
    const observer = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), { threshold: 0.05 })
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  const hoveredNode = hovered ? NODES[hovered] : null

  return (
    <div ref={wrapperRef} className="relative w-full">
      {/* Desktop frameless interactive DAG */}
      <svg
        className="sg-live-svg hidden h-auto w-full lg:block"
        data-sg-paused={inView ? 'false' : 'true'}
        viewBox="0 0 1014 362"
        role="img"
        aria-label="Interactive strategy graph: OHLCV feed flows into EMA 9, EMA 21, and RSI 14, then Cross above and Less than 70 into And, then Buy (market)."
        focusable="false"
      >
        <defs>
          <mask id={maskId} maskUnits="userSpaceOnUse" style={{ maskType: 'alpha' }}>
            <path
              d={refusedPath}
              pathLength="1"
              className="sg-invalid-stroke"
              fill="none"
              stroke="var(--color-brand)"
              strokeWidth="10"
            />
          </mask>
        </defs>

        {/* Stage bracket header rails tied directly to each stage's actual node span */}
        {[
          { label: 'MARKET DATA', x1: 24,  x2: 178, lane: 'data',      hue: 'var(--color-status-neutral)' },
          { label: 'TRANSFORM',   x1: 236, x2: 390, lane: 'transform', hue: 'var(--color-brand)' },
          { label: 'LOGIC',       x1: 448, x2: 802, lane: 'logic',     hue: 'var(--color-status-warning)' },
          { label: 'ACTION',      x1: 836, x2: 990, lane: 'action',    hue: 'var(--color-status-live)' },
        ].map((g) => {
          const cx = (g.x1 + g.x2) / 2
          const pillHalf = g.label.length * 4.1 + 14
          const stageActive = hoveredNode?.lane === g.lane
          return (
            <g
              key={g.label}
              style={{
                opacity: hoveredNode ? (stageActive ? 1 : 0.35) : 0.85,
                transition: 'opacity 180ms ease',
              }}
            >
              {/* Left bracket tick + rail stopping cleanly beside label */}
              <path
                d={`M${g.x1} 26 V16 H${Math.max(g.x1 + 4, cx - pillHalf)}`}
                fill="none"
                stroke={g.hue}
                strokeOpacity={stageActive ? 0.65 : 0.28}
                strokeWidth="1"
              />
              {/* Right rail + bracket tick */}
              <path
                d={`M${Math.min(g.x2 - 4, cx + pillHalf)} 16 H${g.x2} V26`}
                fill="none"
                stroke={g.hue}
                strokeOpacity={stageActive ? 0.65 : 0.28}
                strokeWidth="1"
              />
              <circle cx={cx - pillHalf + 11} cy="16" r="2.5" fill={g.hue} />
              <text
                x={cx + 5}
                y="19.5"
                textAnchor="middle"
                className="font-mono text-micro font-semibold tracking-[0.14em]"
                fill={stageActive ? 'var(--color-content-primary)' : 'var(--color-content-secondary)'}
              >
                {g.label}
              </text>
            </g>
          )
        })}

        {/* Base smooth Bezier wires */}
        {EDGES.map(({ from, to, hue }) => {
          const id = `${from}-${to}`
          const lit = !active || active.edges.has(id)
          return (
            <path
              key={`base-${id}`}
              d={wire(from, to)}
              className="sg-edge-base"
              fill="none"
              stroke={active && active.edges.has(id) ? hue : 'var(--color-line-strong)'}
              strokeWidth={active && active.edges.has(id) ? '2.25' : '1.5'}
              strokeOpacity={lit ? (showInvalid ? 0.45 : 0.9) : 0.16}
            />
          )
        })}

        {/* Flowing signal packets */}
        {!showInvalid && EDGES.map(({ from, to, delay, hue }) => {
          const id = `${from}-${to}`
          if (active && !active.edges.has(id)) return null
          return (
            <path
              key={`pulse-${id}`}
              d={wire(from, to)}
              pathLength="1"
              data-sg-anim="true"
              className="sg-flow-pulse"
              style={{ '--sg-delay': delay }}
              fill="none"
              stroke={hue}
              strokeWidth="2.5"
              strokeLinecap="round"
            />
          )
        })}

        {/* Optional user-triggered illegal wire path (drawn under nodes; badge renders on top below) */}
        {showInvalid ? (
          <path
            d={refusedPath}
            mask={`url(#${maskId})`}
            fill="none"
            stroke="var(--color-status-loss)"
            strokeWidth="2.2"
            strokeDasharray="6 6"
          />
        ) : null}

        {/* Nodes — translucent floating terminal pills */}
        {Object.entries(NODES).map(([key, node]) => {
          const hue = LANES[node.lane].hue
          const lit = !active || active.nodes.has(key)
          const isHot = hovered === key
          const isInvalidEndpoint = showInvalid && (key === 'rsi' || key === 'buy')
          return (
            <g
              key={key}
              className="sg-node-interactive"
              style={{
                opacity: lit ? 1 : 0.28,
                transform: isHot ? 'translateY(-2px)' : 'translateY(0)',
              }}
              onMouseEnter={() => setHovered(key)}
              onMouseLeave={() => setHovered(null)}
              onFocus={() => setHovered(key)}
              onBlur={() => setHovered(null)}
            >
              <rect
                x={node.x}
                y={node.y}
                width={NODE_W}
                height={NODE_H}
                rx="12"
                fill="var(--color-surface-canvas)"
                fillOpacity="0.94"
                stroke={
                  isInvalidEndpoint
                    ? 'var(--color-status-loss)'
                    : isHot
                      ? hue
                      : 'var(--color-line-strong)'
                }
                strokeWidth={isHot || isInvalidEndpoint ? '1.75' : '1'}
              />
              <circle cx={node.x + 15} cy={node.y + 20} r="3.5" fill={hue} />
              <text
                x={node.x + 26}
                y={node.y + 24}
                className="text-title font-semibold"
                fill="var(--color-content-primary)"
              >
                {node.title}
              </text>
              <text
                x={node.x + 14}
                y={node.y + 42}
                className="font-mono text-small"
                fill="var(--color-content-secondary)"
              >
                {node.detail}
              </text>
              {/* Input port */}
              {key !== 'feed' ? (
                <circle
                  cx={node.x}
                  cy={node.y + NODE_H / 2}
                  r="4"
                  fill="var(--color-surface-canvas)"
                  stroke={hue}
                  strokeWidth="1.75"
                />
              ) : null}
              {/* Output port */}
              {key !== 'buy' ? (
                <circle
                  cx={node.x + NODE_W}
                  cy={node.y + NODE_H / 2}
                  r="4"
                  fill={hue}
                />
              ) : null}
            </g>
          )
        })}

        {/* Refusal badge positioned in open space below the arc — outer <g> owns SVG translate
            so CSS keyframe transform on inner <g> never overrides it, painted last on top. */}
        {showInvalid ? (
          <g transform="translate(468 304)">
            <g className="sg-invalid-badge">
              <rect
                width="332"
                height="48"
                rx="10"
                fill="var(--color-surface-panel)"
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
        ) : null}
      </svg>

      {/* Subtle interactive bottom bar: shows hovered port type OR Test invalid wire toggle */}
      {showControls ? (
        <div className="mt-3 hidden min-h-[2rem] items-center justify-between gap-4 px-2 lg:flex">
          <div className="flex items-center gap-2 font-mono text-micro text-content-secondary">
            {hoveredNode ? (
              <>
                <span className="h-1.5 w-1.5 rounded-full bg-brand" aria-hidden="true" />
                <span className="text-content-primary font-semibold">{hoveredNode.title}</span>
                <span>emits</span>
                <span className="rounded border border-brand/30 bg-brand-wash px-1.5 py-0.5 text-brand">
                  {hoveredNode.portType}
                </span>
              </>
            ) : (
              <>
                <ShieldCheck className="h-3.5 w-3.5 text-env-paper" aria-hidden="true" />
                <span>Hover any block to trace its signal path</span>
              </>
            )}
          </div>

          <button
            type="button"
            onClick={() => setShowInvalid((v) => !v)}
            aria-pressed={showInvalid}
            className={`landing-press inline-flex items-center gap-1.5 rounded-full border px-3 py-1 font-mono text-micro font-semibold transition-colors ${
              showInvalid
                ? 'border-status-loss/60 bg-status-loss-wash text-status-loss'
                : 'border-line-strong bg-surface-panel/75 text-content-secondary hover:border-brand/50 hover:text-content-primary'
            }`}
          >
            <ShieldAlert className="h-3 w-3" aria-hidden="true" />
            {showInvalid ? 'Reset valid graph' : 'Test invalid wire'}
          </button>
        </div>
      ) : null}

      {/* Mobile clean stacked flow */}
      <ol className="grid gap-2 lg:hidden">
        {MOBILE_FLOW.map(({ lane, items, hue }) => (
          <li
            key={lane}
            className="flex items-center justify-between gap-3 rounded-xl border border-line-default/80 bg-surface-panel/85 px-4 py-3 backdrop-blur-sm"
          >
            <div className="flex items-center gap-2.5">
              <span
                className="h-2 w-2 shrink-0 rounded-full"
                style={{ backgroundColor: LANES[hue].hue }}
                aria-hidden="true"
              />
              <span className="font-mono text-micro font-semibold text-content-secondary">
                {lane}
              </span>
            </div>
            <span className="text-right text-xs font-medium text-content-primary">{items}</span>
          </li>
        ))}
      </ol>
    </div>
  )
}
