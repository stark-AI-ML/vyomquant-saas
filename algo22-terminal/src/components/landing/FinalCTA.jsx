/**
 * FinalCTA — calm obsidian wave-echo closing statement.
 * Zero giant blur blobs, zero bloated copy — one clear action.
 */

import { Link } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'

export default function FinalCTA() {
  return (
    <section
      className="relative isolate overflow-hidden border-t border-line-default/80 bg-surface-canvas py-24 lg:py-32"
      aria-label="Get started"
    >
      {/* Calm horizon glow echoing the hero silk field */}
      <div className="final-cta-glow pointer-events-none absolute inset-0 -z-10" aria-hidden="true" />
      <svg
        viewBox="0 0 1200 180"
        preserveAspectRatio="none"
        aria-hidden="true"
        focusable="false"
        className="pointer-events-none absolute inset-x-0 bottom-0 -z-10 h-32 w-full opacity-50"
      >
        <path
          d="M0 120 Q300 40 600 100 T1200 60 L1200 180 L0 180 Z"
          fill="var(--color-brand-wash)"
        />
        <path
          d="M0 120 Q300 40 600 100 T1200 60"
          fill="none"
          stroke="var(--color-brand)"
          strokeOpacity="0.32"
          strokeWidth="1.25"
        />
      </svg>

      <div className="section-container">
        <div className="section-inner flex flex-col items-center text-center">
          <h2 className="max-w-3xl text-3xl font-black leading-[1.02] tracking-[-0.035em] text-content-primary sm:text-5xl lg:text-[3.5rem]">
            Build your first strategy today.
          </h2>
          <p className="mt-5 max-w-[48ch] text-base leading-relaxed text-content-secondary sm:text-lg">
            Free to start. Paper trading by default. Connect an exchange only when you decide to.
          </p>

          <div className="mt-9 flex flex-col items-center gap-3 sm:flex-row">
            <Link
              to="/signup"
              className="landing-press landing-arrow-link inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-full bg-brand px-8 py-4 text-sm font-bold text-content-inverse shadow-raised hover:bg-brand-hover sm:text-base"
            >
              Build your first strategy free
              <ArrowRight className="landing-arrow-glyph h-4 w-4 shrink-0" aria-hidden="true" />
            </Link>
            <Link
              to="/signin"
              className="landing-press inline-flex items-center justify-center whitespace-nowrap rounded-full border border-line-strong bg-surface-panel/70 px-6 py-4 text-sm font-semibold text-content-primary hover:border-brand/45 sm:text-base"
            >
              Sign in
            </Link>
          </div>
        </div>
      </div>
    </section>
  )
}
