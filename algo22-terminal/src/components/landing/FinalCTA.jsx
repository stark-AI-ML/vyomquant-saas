/**
 * FinalCTA — calm typographic closing statement on the animated canvas.
 * Includes a crisp geometric graph-echo SVG backdrop (zero blur blobs).
 */

import { Link } from 'react-router-dom'
import { ArrowRight, Check } from 'lucide-react'

import { Reveal } from './landingMotion'

const REASSURANCES = [
  'No card required',
  'Paper trading by default',
  'Your keys stay encrypted',
]

export default function FinalCTA() {
  return (
    <section
      className="relative isolate overflow-hidden border-t border-line-default/80 py-20 lg:py-28"
      aria-label="Get started"
    >
      {/* Crisp orthogonal DAG echo behind the closing headline — zero heavy blur */}
      <svg
        aria-hidden="true"
        focusable="false"
        viewBox="0 0 1200 320"
        preserveAspectRatio="xMidYMid slice"
        className="pointer-events-none absolute inset-0 -z-10 h-full w-full opacity-40"
      >
        <path
          d="M-20 220 C220 220 240 120 460 120 S720 200 940 140 S1120 90 1220 90"
          fill="none"
          stroke="var(--color-brand)"
          strokeOpacity="0.28"
          strokeWidth="1.5"
        />
        <path
          d="M-20 260 C200 260 280 180 500 180 S760 240 980 180 S1140 140 1220 140"
          fill="none"
          stroke="var(--color-env-paper)"
          strokeOpacity="0.22"
          strokeWidth="1.25"
          strokeDasharray="6 6"
        />
        <circle cx="460" cy="120" r="3.5" fill="var(--color-brand)" fillOpacity="0.6" />
        <circle cx="940" cy="140" r="3.5" fill="var(--color-status-live)" fillOpacity="0.6" />
      </svg>

      <div className="section-container">
        <div className="section-inner">
          <Reveal className="mx-auto max-w-2xl text-center">
            <span className="mb-6 inline-flex items-center gap-2 rounded-full border border-brand/30 bg-brand-wash px-4 py-1.5">
              <span className="h-1.5 w-1.5 rounded-full bg-brand" aria-hidden="true" />
              <span className="font-mono text-micro font-semibold uppercase tracking-[0.16em] text-brand">
                Early access is open
              </span>
            </span>

            <h2 className="text-3xl font-black leading-[1.05] tracking-[-0.03em] text-content-primary sm:text-4xl lg:text-5xl">
              Build your first strategy today
            </h2>
            <p className="mt-5 text-base leading-relaxed text-content-secondary sm:text-lg">
              Start on the free tier, build a strategy on the canvas, backtest it, and run it on
              paper against live market data. Connect an exchange whenever you are ready — or
              never.
            </p>

            <div className="mt-9">
              <Link
                to="/signup"
                className="landing-press landing-arrow-link inline-flex w-full items-center justify-center gap-2 rounded-xl bg-brand px-8 py-4 text-base font-bold text-content-inverse shadow-raised hover:bg-brand-hover sm:w-auto"
              >
                Build your first strategy free
                <ArrowRight className="landing-arrow-glyph h-4 w-4" aria-hidden="true" />
              </Link>
            </div>

            <ul className="mt-7 flex flex-wrap items-center justify-center gap-x-6 gap-y-2.5">
              {REASSURANCES.map((item) => (
                <li key={item} className="flex items-center gap-2 text-body text-content-secondary">
                  <Check className="h-4 w-4 shrink-0 text-status-profit" aria-hidden="true" />
                  {item}
                </li>
              ))}
            </ul>

            <p className="mt-7 font-mono text-micro leading-relaxed text-content-secondary">
              Already have an account?{' '}
              <Link
                to="/signin"
                className="font-semibold text-brand underline underline-offset-4 hover:text-brand-hover"
              >
                Sign in
              </Link>
            </p>
          </Reveal>
        </div>
      </div>
    </section>
  )
}
