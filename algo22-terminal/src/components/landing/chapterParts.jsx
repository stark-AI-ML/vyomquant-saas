/**
 * Shared pieces for the landing page's chapters.
 * Clean hairline-ruled editorial structure — no card soup, no decorative eyebrows.
 */

import { Link } from 'react-router-dom'
import { ChevronRight } from 'lucide-react'
import { Reveal } from './landingMotion'

/** The builder's five lanes, in order, using the stage-band hues from semantic.js. */
export const LANES = [
  { id: 'data', label: 'Market data', lit: 'border-status-neutral', dot: 'bg-status-neutral' },
  { id: 'transform', label: 'Transform', lit: 'border-brand', dot: 'bg-brand' },
  { id: 'logic', label: 'Logic', lit: 'border-status-warning', dot: 'bg-status-warning' },
  { id: 'model', label: 'Model', lit: 'border-status-neutral', dot: 'bg-status-neutral' },
  { id: 'action', label: 'Action', lit: 'border-status-live', dot: 'bg-status-live' },
]

/** Compact stage indicator bar showing which builder lanes a chapter covers. */
export function LaneCrop({ lit = [] }) {
  return (
    <ol className="mb-5 flex flex-wrap items-center gap-x-4 gap-y-2" aria-hidden="true">
      {LANES.map((lane) => {
        const on = lit.includes(lane.id)
        return (
          <li
            key={lane.id}
            className={`inline-flex items-center gap-1.5 border-b-2 pb-1 font-mono text-micro transition-colors ${
              on
                ? `${lane.lit} font-semibold text-content-primary`
                : 'border-transparent text-content-secondary opacity-70'
            }`}
          >
            <span className={`h-1.5 w-1.5 rounded-full ${on ? lane.dot : 'bg-line-strong'}`} />
            {lane.label}
          </li>
        )
      })}
    </ol>
  )
}

/** One chapter band on the continuous animated canvas. */
export function Chapter({ id, lit, title, intro, tone = 'canvas', children }) {
  const surface =
    tone === 'panel'
      ? 'bg-surface-panel/55 backdrop-blur-[2px]'
      : 'bg-transparent'
  return (
    <section
      id={id}
      aria-labelledby={`${id}-heading`}
      className={`scroll-mt-20 border-t border-line-default/80 py-16 lg:py-22 ${surface}`}
    >
      <div className="section-container">
        <div className="section-inner">
          <Reveal className="max-w-3xl">
            <LaneCrop lit={lit} />
            <h2
              id={`${id}-heading`}
              className="text-3xl font-black leading-[1.08] tracking-[-0.03em] text-content-primary sm:text-4xl lg:text-[2.625rem]"
            >
              {title}
            </h2>
            {intro ? (
              <p className="mt-4 max-w-[62ch] text-base leading-relaxed text-content-secondary sm:text-lg">
                {intro}
              </p>
            ) : null}
          </Reveal>
          {children}
        </div>
      </div>
    </section>
  )
}

/** Clean ruled capability block — replaces heavy nested SaaS cards. */
export function Pillar({ icon: Icon, title, body, points, tone }) {
  return (
    <article className={`rounded-2xl border border-line-default/90 bg-surface-panel/80 p-6 backdrop-blur-sm sm:p-7 ${tone.hover}`}>
      <div className="flex items-center gap-3">
        <span className={`inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border ${tone.ring} ${tone.wash}`}>
          <Icon className={`h-4.5 w-4.5 ${tone.icon}`} aria-hidden="true" />
        </span>
        <h3 className="text-lg font-bold tracking-tight text-content-primary sm:text-xl">{title}</h3>
      </div>
      <p className="mt-3.5 text-sm leading-relaxed text-content-secondary sm:text-base">{body}</p>
      <ul className="mt-5 flex flex-wrap gap-x-4 gap-y-1.5 border-t border-line-subtle pt-4">
        {points.map((point) => (
          <li
            key={point}
            className="inline-flex items-center gap-1.5 font-mono text-micro text-content-secondary"
          >
            <span className="h-1 w-1 rounded-full bg-brand" aria-hidden="true" />
            {point}
          </li>
        ))}
      </ul>
    </article>
  )
}

/** Dense ruled fact row (no card chrome clutter). */
export function Fact({ icon: Icon, title, body }) {
  return (
    <article className="border-t border-line-default/80 pt-5">
      <div className="mb-2 flex items-center gap-2.5">
        <Icon className="h-4 w-4 shrink-0 text-brand" aria-hidden="true" />
        <h3 className="text-base font-bold text-content-primary">{title}</h3>
      </div>
      <p className="text-sm leading-relaxed text-content-secondary">{body}</p>
    </article>
  )
}

/** Titled product panel. */
export function Panel({ title, children }) {
  return (
    <div className="rounded-2xl border border-line-default/90 bg-surface-panel/85 p-5 backdrop-blur-sm sm:p-6">
      <p className="mb-4 text-xs font-semibold text-content-secondary">
        {title}
      </p>
      {children}
    </div>
  )
}

/** Editorial aside beside a panel, linking cleanly to signup and feature docs. */
export function Aside({ title, body, cta, more }) {
  return (
    <div className="max-w-md">
      <h3 className="text-xl font-bold tracking-tight text-content-primary sm:text-2xl">{title}</h3>
      <p className="mt-3 text-sm leading-relaxed text-content-secondary sm:text-base">{body}</p>
      <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2.5">
        <Link
          to="/signup"
          className="landing-press landing-arrow-link inline-flex items-center gap-1 text-sm font-bold text-brand hover:underline"
        >
          {cta}
          <ChevronRight className="landing-arrow-glyph h-3.5 w-3.5" aria-hidden="true" />
        </Link>
        {more ? (
          <Link
            to={more.to}
            className="text-sm font-medium text-content-secondary underline decoration-line-strong underline-offset-4 transition-colors hover:text-content-primary hover:decoration-content-primary"
          >
            {more.label}
          </Link>
        ) : null}
      </div>
    </div>
  )
}

/** Hue sets written out in full for Tailwind v4 static class scanning. */
export const TONES = {
  brand: { icon: 'text-brand', wash: 'bg-brand-wash', ring: 'border-brand/30', hover: 'landing-row-hover hover:border-brand/40' },
  warning: {
    icon: 'text-status-warning',
    wash: 'bg-status-warning-wash',
    ring: 'border-status-warning/30',
    hover: 'landing-row-hover hover:border-status-warning/40',
  },
  paper: { icon: 'text-env-paper', wash: 'bg-env-paper-wash', ring: 'border-env-paper/30', hover: 'landing-row-hover hover:border-env-paper/40' },
  profit: {
    icon: 'text-status-profit',
    wash: 'bg-status-profit-wash',
    ring: 'border-status-profit/30',
    hover: 'landing-row-hover hover:border-status-profit/40',
  },
}
