/**
 * TrustStrip — compact dark obsidian infrastructure & security ledger.
 * Merges the named-infrastructure proof facts (#market-data) and security controls (#security)
 * into one calm, scannable ruled strip — zero card soup, zero certification overstatement.
 */

import { Link } from 'react-router-dom'
import { Activity, Fingerprint, KeyRound, Layers, Plug, ScrollText } from 'lucide-react'

const ITEMS = [
  { icon: Fingerprint, label: 'Binance',         detail: 'Sandbox-verified routing',    tone: 'text-brand' },
  { icon: Plug,        label: 'CCXT.pro',        detail: 'Direct websocket routing',    tone: 'text-brand' },
  { icon: Activity,    label: 'VectorBT',        detail: 'Vectorised backtest engine',  tone: 'text-status-warning' },
  { icon: KeyRound,    label: 'Encrypted vault', detail: 'Keys never reach the browser', tone: 'text-status-profit' },
  { icon: Layers,      label: 'Per-tenant RLS',  detail: 'Database-enforced isolation', tone: 'text-status-profit' },
  { icon: ScrollText,  label: 'Audit trail',     detail: 'Orders and edits logged',     tone: 'text-status-profit' },
]

export default function TrustStrip() {
  return (
    <section
      id="market-data"
      aria-label="Infrastructure and security controls"
      className="relative bg-surface-canvas py-16 text-content-primary lg:py-20"
    >
      <span id="security" className="sr-only" aria-hidden="true" />
      <div className="section-container">
        <div className="section-inner">
          <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
            <div>
              <h2 className="text-2xl font-black tracking-[-0.025em] text-content-primary sm:text-3xl">
                Built on inspectable infrastructure.
              </h2>
              <p className="mt-2 max-w-[60ch] text-sm text-content-secondary sm:text-base">
                We hold no third-party security certification yet, and we would rather say that
                plainly than imply one.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-5 text-sm font-semibold">
              <Link
                to="/security"
                className="text-brand underline decoration-brand/40 underline-offset-4 transition-colors hover:text-brand-hover"
              >
                How keys are protected
              </Link>
              <Link
                to="/legal/risk"
                className="text-content-secondary underline decoration-line-strong underline-offset-4 transition-colors hover:text-content-primary"
              >
                Risk disclosure
              </Link>
            </div>
          </div>

          <ul className="mt-8 grid grid-cols-2 border-y border-line-default sm:grid-cols-3 lg:grid-cols-6">
            {ITEMS.map(({ icon: Icon, label, detail, tone }) => (
              <li
                key={label}
                className="landing-row-hover flex flex-col gap-1.5 border-b border-r border-line-subtle px-4 py-5 last:border-b-0 sm:px-5 lg:border-b-0 lg:last:border-r-0"
              >
                <Icon className={`h-4 w-4 ${tone}`} aria-hidden="true" />
                <span className="mt-1 text-sm font-bold text-content-primary">{label}</span>
                <span className="text-xs leading-snug text-content-secondary">{detail}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  )
}
