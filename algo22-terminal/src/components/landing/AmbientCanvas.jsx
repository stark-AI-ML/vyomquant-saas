/**
 * AmbientCanvas — animated order-flow lattice behind the landing page.
 *
 * Uses VyomQuant CSS tokens exclusively (zero colour literals), so it adapts
 * cleanly to both dark (#080A0E) and light (#F4F6F8) themes. All motion runs on
 * compositor-friendly properties (transform, opacity, stroke-dashoffset), with
 * zero animated blur filters. Pauses automatically when the tab is hidden and
 * renders calmly static under prefers-reduced-motion.
 */

import { useEffect, useRef, useState } from 'react'
import { motion, useScroll, useTransform } from 'motion/react'

/** Orthogonal circuit/order-flow paths across a 1440x900 viewBox. */
const TRACES = [
  { d: 'M-40 160 H260 V280 H580 V190 H940 V310 H1480', dur: '19s', delay: '-2s', hue: 'var(--color-brand)', mobile: true },
  { d: 'M-40 380 H190 V220 H440 V440 H860 V380 H1480', dur: '24s', delay: '-8s', hue: 'var(--color-brand)', mobile: false },
  { d: 'M1480 120 H1180 V260 H880 V140 H520 V260 H-40', dur: '22s', delay: '-14s', hue: 'var(--color-env-paper)', mobile: true },
  { d: 'M-40 620 H320 V500 H640 V660 H1060 V540 H1480', dur: '26s', delay: '-5s', hue: 'var(--color-status-profit)', mobile: true },
  { d: 'M1480 720 H1120 V580 H760 V760 H380 V660 H-40', dur: '21s', delay: '-11s', hue: 'var(--color-brand)', mobile: false },
  { d: 'M220 -40 V240 H380 V520 H260 V940', dur: '25s', delay: '-4s', hue: 'var(--color-env-paper)', mobile: false },
  { d: 'M720 -40 V180 H860 V420 H720 V680 H860 V940', dur: '23s', delay: '-16s', hue: 'var(--color-brand)', mobile: true },
  { d: 'M1160 -40 V320 H1020 V620 H1220 V940', dur: '28s', delay: '-9s', hue: 'var(--color-status-profit)', mobile: false },
  { d: 'M-40 820 H480 V740 H960 V820 H1480', dur: '27s', delay: '-19s', hue: 'var(--color-status-warning)', mobile: false },
  { d: 'M480 -40 V140 H640 V340 H480 V540 H640 V940', dur: '18s', delay: '-7s', hue: 'var(--color-brand)', mobile: false },
  { d: 'M1320 -40 V460 H1160 V700 H1360 V940', dur: '29s', delay: '-3s', hue: 'var(--color-env-paper)', mobile: false },
  { d: 'M-40 90 H420 V200 H760 V90 H1480', dur: '20s', delay: '-12s', hue: 'var(--color-brand)', mobile: false },
]

/** Coordinate intersections that gently blink as traces cross them. */
const NODES = [
  { x: 260, y: 160, dur: '6.4s', delay: '-1s', hue: 'var(--color-brand)' },
  { x: 580, y: 280, dur: '8.2s', delay: '-3.4s', hue: 'var(--color-brand)' },
  { x: 940, y: 190, dur: '7.1s', delay: '-2.2s', hue: 'var(--color-env-paper)' },
  { x: 440, y: 440, dur: '9.0s', delay: '-5.0s', hue: 'var(--color-brand)' },
  { x: 860, y: 380, dur: '6.8s', delay: '-0.6s', hue: 'var(--color-status-profit)' },
  { x: 1180, y: 260, dur: '7.6s', delay: '-4.2s', hue: 'var(--color-brand)' },
  { x: 320, y: 620, dur: '8.5s', delay: '-2.8s', hue: 'var(--color-status-profit)' },
  { x: 760, y: 580, dur: '6.1s', delay: '-1.8s', hue: 'var(--color-env-paper)' },
  { x: 1060, y: 660, dur: '7.9s', delay: '-6.0s', hue: 'var(--color-status-warning)' },
  { x: 1220, y: 620, dur: '8.8s', delay: '-3.1s', hue: 'var(--color-brand)' },
  { x: 640, y: 500, dur: '7.4s', delay: '-4.8s', hue: 'var(--color-brand)' },
  { x: 480, y: 740, dur: '9.4s', delay: '-0.9s', hue: 'var(--color-status-profit)' },
]

export default function AmbientCanvas() {
  const [hidden, setHidden] = useState(false)
  const containerRef = useRef(null)
  const { scrollYProgress } = useScroll()
  const latticeY = useTransform(scrollYProgress, [0, 1], ['0%', '-10%'])
  const traceY = useTransform(scrollYProgress, [0, 1], ['0%', '-18%'])

  useEffect(() => {
    const onVisibility = () => setHidden(document.hidden)
    document.addEventListener('visibilitychange', onVisibility)
    return () => document.removeEventListener('visibilitychange', onVisibility)
  }, [])

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className={`pointer-events-none fixed inset-0 z-0 overflow-hidden select-none ${
        hidden ? 'ambient-paused' : ''
      }`}
    >
      {/* Layer 1: Architectural terminal grid with gentle scroll depth */}
      <motion.div
        style={{ y: latticeY }}
        className="absolute inset-x-0 -top-[10%] h-[125%] will-change-transform"
      >
        <div className="ambient-grid absolute inset-0" />
        <div className="ambient-subgrid absolute inset-0" />
      </motion.div>

      {/* Layer 2: Restrained, token-driven atmospheric washes drifting on GPU transform */}
      <div className="ambient-wash-cyan ambient-wash-drift-a absolute -inset-[12%] will-change-transform" />
      <div className="ambient-wash-paper ambient-wash-drift-b absolute -inset-[12%] will-change-transform" />
      <div className="ambient-wash-live absolute inset-0 opacity-80" />

      {/* Layer 3: Orthogonal order-flow traces + signal packets drifting gently on scroll */}
      <motion.div
        style={{ y: traceY }}
        className="absolute inset-x-0 -top-[8%] h-[124%] will-change-transform"
      >
        <svg
          className="h-full w-full opacity-35"
          viewBox="0 0 1440 900"
          preserveAspectRatio="xMidYMid slice"
          focusable="false"
        >
          {/* Base faint circuit rails */}
          {TRACES.map((trace, i) => (
            <path
              key={`rail-${i}`}
              d={trace.d}
              fill="none"
              stroke="var(--color-line-strong)"
              strokeWidth="1"
              strokeOpacity="0.34"
              className={trace.mobile ? '' : 'hidden md:block'}
            />
          ))}

          {/* Animated traveling light packets along the exact rails */}
          {TRACES.map((trace, i) => (
            <path
              key={`pulse-${i}`}
              d={trace.d}
              pathLength="1"
              fill="none"
              stroke={trace.hue}
              strokeWidth="1.2"
              strokeLinecap="round"
              className={`ambient-trace-pulse ${trace.mobile ? '' : 'hidden md:block'}`}
              style={{
                '--trace-dur': trace.dur,
                '--trace-delay': trace.delay,
              }}
            />
          ))}

          {/* Faint coordinate node intersections */}
          {NODES.map((node, i) => (
            <g key={`node-${i}`} className={i % 2 === 0 ? '' : 'hidden sm:block'}>
              <circle
                cx={node.x}
                cy={node.y}
                r="2.2"
                fill={node.hue}
                className="ambient-node-ping"
                style={{
                  '--ping-dur': node.dur,
                  '--ping-delay': node.delay,
                }}
              />
              <path
                d={`M${node.x - 7} ${node.y} H${node.x + 7} M${node.x} ${node.y - 7} V${node.y + 7}`}
                stroke="var(--color-line-strong)"
                strokeWidth="0.75"
                strokeOpacity="0.45"
              />
            </g>
          ))}
        </svg>
      </motion.div>

        {/* Subtle edge vignette + top header quiet zone so prose and nav links stay crisp */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'linear-gradient(to bottom, color-mix(in srgb, var(--color-surface-canvas) 82%, transparent) 0%, transparent 11%, transparent 92%, color-mix(in srgb, var(--color-surface-canvas) 65%, transparent) 100%), radial-gradient(ellipse 95% 88% at 50% 45%, transparent 32%, color-mix(in srgb, var(--color-surface-canvas) 62%, transparent) 100%)',
        }}
      />
    </div>
  )
}
