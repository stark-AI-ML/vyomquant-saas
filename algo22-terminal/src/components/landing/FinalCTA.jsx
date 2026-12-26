/**
 * FinalCTA — calm obsidian closing statement bookending the Hero's Market Aurora shader.
 * Reuses HeroLightField (0 extra bundle bytes, pauses offscreen so only one aurora renders at once).
 * Zero leftover sine-wave shapes, zero download links — one clear action.
 */

import { Link } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import HeroLightField from './HeroLightField'

export default function FinalCTA() {
  return (
    <section
      className="relative isolate overflow-hidden border-t border-line-default/80 bg-surface-canvas py-24 lg:py-32"
      aria-label="Get started"
    >
      {/* Matching Market Aurora shader bookending the hero (pauses offscreen) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 opacity-70"
      >
        <HeroLightField />
        {/* Keep top copy crisp and let the aurora glow smoothly from the lower horizon */}
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(to bottom, var(--color-surface-canvas) 0%, color-mix(in srgb, var(--color-surface-canvas) 55%, transparent) 46%, transparent 100%)',
          }}
        />
      </div>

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
              className="landing-press landing-btn-primary landing-arrow-link inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-full px-8 py-3.5 text-sm font-bold sm:text-base"
            >
              <span>Build your first strategy free</span>
              <ArrowRight className="landing-arrow-glyph h-4 w-4 shrink-0" aria-hidden="true" />
            </Link>
            <Link
              to="/signin"
              className="landing-press landing-btn-ghost inline-flex items-center justify-center whitespace-nowrap rounded-full px-6 py-3.5 text-sm font-semibold backdrop-blur-md sm:text-base"
            >
              Sign in
            </Link>
          </div>
        </div>
      </div>
    </section>
  )
}
