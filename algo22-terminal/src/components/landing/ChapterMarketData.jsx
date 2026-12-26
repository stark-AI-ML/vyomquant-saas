/**
 * ChapterMarketData — compact hairline-ruled infrastructure ledger (`#market-data`).
 *
 * Replaces the 6-card proof grid with a dense terminal strip on the open canvas,
 * paired with a concise Direct Exchange Routing statement.
 */

import { Activity, Fingerprint, KeyRound, Plug, ScrollText, Sigma, Waypoints } from 'lucide-react'
import { motion } from 'motion/react'

import { Chapter } from './chapterParts'
import { viewRevealProps } from './landingMotion'

const PROOF = [
  { icon: Fingerprint, label: 'Binance', detail: 'Sandbox-verified routing', tone: 'text-brand' },
  { icon: Plug, label: 'CCXT.pro', detail: 'Unified exchange connectivity', tone: 'text-brand' },
  { icon: Activity, label: 'VectorBT', detail: 'Vectorised backtest engine', tone: 'text-status-warning' },
  { icon: Sigma, label: 'Monte Carlo', detail: 'Walk-forward & sensitivity', tone: 'text-status-warning' },
  { icon: KeyRound, label: 'Encrypted vault', detail: 'API keys never in plaintext', tone: 'text-status-profit' },
  { icon: ScrollText, label: 'Audit trail', detail: 'Every order and edit logged', tone: 'text-status-profit' },
]

export default function ChapterMarketData() {
  return (
    <Chapter
      id="market-data"
      lit={['data']}
      title="Built on named, inspectable infrastructure"
      tone="panel"
    >
      {/* Dense hairline-ruled horizontal ledger instead of floating rounded cards */}
      <ul className="mt-10 grid grid-cols-2 border-y border-line-default sm:grid-cols-3 lg:grid-cols-6">
        {PROOF.map(({ icon: Icon, label, detail, tone }, index) => (
          <motion.li
            key={label}
            {...viewRevealProps({ y: 10, duration: 0.36, delay: index * 0.045 })}
            className="landing-row-hover flex flex-col gap-1.5 border-b border-r border-line-subtle px-4 py-5 last:border-b-0 sm:px-5 lg:border-b-0 lg:last:border-r-0"
          >
            <Icon className={`h-4 w-4 ${tone}`} aria-hidden="true" />
            <span className="mt-1 text-sm font-bold text-content-primary sm:text-base">{label}</span>
            <span className="text-xs leading-snug text-content-secondary">{detail}</span>
          </motion.li>
        ))}
      </ul>

      {/* Compact single-row Direct Exchange Routing strip */}
      <div className="mt-8 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div className="flex max-w-2xl items-start gap-3.5">
          <span className="mt-0.5 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-brand/25 bg-brand-wash">
            <Waypoints className="h-4 w-4 text-brand" aria-hidden="true" />
          </span>
          <div>
            <h3 className="text-base font-bold text-content-primary">Direct exchange routing</h3>
            <p className="mt-1 text-sm leading-relaxed text-content-secondary">
              Orders go from your strategy to your exchange over CCXT.pro websockets using your own
              API keys. No third-party trading platform sits in the path.
            </p>
          </div>
        </div>

        {/* Minimal visual path cue */}
        <div
          aria-hidden="true"
          className="hidden shrink-0 items-center gap-2 rounded-lg border border-line-default bg-surface-raised/70 px-3.5 py-2 font-mono text-micro text-content-secondary xl:flex"
        >
          <span className="text-content-primary">Strategy</span>
          <span className="text-brand">→</span>
          <span>CCXT.pro WS</span>
          <span className="text-brand">→</span>
          <span className="text-status-profit">Exchange</span>
        </div>
      </div>
    </Chapter>
  )
}
