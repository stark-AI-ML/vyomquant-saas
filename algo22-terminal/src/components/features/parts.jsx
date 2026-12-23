/**
 * The layout the product pages share: a hero, titled bands, and a closing call to action.
 *
 * Only layout lives here. Every page writes its own copy, because a page that differs from its
 * neighbour by a keyword is the thin content this programme set out to avoid.
 */

import React from 'react'
import { Link } from 'react-router-dom'

import Navbar from '../landing/Navbar'
import Footer from '../landing/Footer'

const BUTTON =
  'inline-flex w-full items-center justify-center gap-2 rounded-xl py-4 text-base transition-colors duration-150 sm:w-auto'

export function PrimaryLink({ to, children }) {
  return (
    <Link
      to={to}
      className={`${BUTTON} bg-brand px-8 font-bold text-content-inverse shadow-raised hover:bg-brand-hover`}
    >
      {children}
    </Link>
  )
}

export function SecondaryLink({ to, children }) {
  return (
    <Link
      to={to}
      className={`${BUTTON} border border-line-strong bg-surface-raised px-6 font-semibold text-content-primary hover:border-brand/40 hover:bg-surface-inset`}
    >
      {children}
    </Link>
  )
}

export function TextLink({ to, children }) {
  return (
    <Link to={to} className="underline underline-offset-2 hover:text-content-primary">
      {children}
    </Link>
  )
}

export function FeaturePage({ eyebrow, title, lede, actions, note, children }) {
  return (
    <div className="min-h-screen bg-surface-canvas">
      <Navbar />
      <main id="main-content" tabIndex={-1}>
        <section className="border-b border-line-default py-20 lg:py-28" aria-label={eyebrow}>
          <div className="section-container">
            <div className="section-inner">
              <div className="mx-auto max-w-3xl">
                <p className="text-sm font-semibold uppercase tracking-widest text-content-secondary">
                  {eyebrow}
                </p>
                <h1 className="mt-4 text-4xl font-black tracking-tight text-content-primary sm:text-5xl">
                  {title}
                </h1>
                <p className="mt-6 text-lg leading-relaxed text-content-secondary">{lede}</p>
                {actions && <div className="mt-10 flex flex-wrap items-center gap-4">{actions}</div>}
                {note && <p className="mt-5 text-sm text-content-secondary">{note}</p>}
              </div>
            </div>
          </div>
        </section>
        {children}
      </main>
      <Footer />
    </div>
  )
}

export function Band({ title, lede, icon: Icon, children }) {
  return (
    <section className="border-b border-line-default py-20 lg:py-24" aria-label={title}>
      <div className="section-container">
        <div className="section-inner">
          <div className="mx-auto max-w-3xl">
            <h2 className="flex items-center gap-3 text-3xl font-black tracking-tight text-content-primary sm:text-4xl">
              {Icon && <Icon className="h-7 w-7 shrink-0 text-status-warning" aria-hidden="true" />}
              {title}
            </h2>
            {lede && <p className="mt-5 text-lg leading-relaxed text-content-secondary">{lede}</p>}
            {children}
          </div>
        </div>
      </div>
    </section>
  )
}

/** Two columns of titled facts. */
export function Points({ items }) {
  return (
    <div className="mt-10 grid gap-10 sm:grid-cols-2">
      {items.map(({ icon: Icon, name, body }) => (
        <div key={name}>
          <h3 className="flex items-center gap-2 font-semibold text-content-primary">
            <Icon className="h-5 w-5 shrink-0 text-brand" aria-hidden="true" />
            {name}
          </h3>
          <p className="mt-3 leading-relaxed text-content-secondary">{body}</p>
        </div>
      ))}
    </div>
  )
}

/** A list whose entries open with the claim in bold. */
export function Statements({ items }) {
  return (
    <ul className="mt-10 space-y-6 text-content-secondary">
      {items.map(({ claim, detail }) => (
        <li key={claim} className="leading-relaxed">
          <span className="font-semibold text-content-primary">{claim}</span> {detail}
        </li>
      ))}
    </ul>
  )
}

export function Closing({ title, body, children }) {
  return (
    <section className="py-20 lg:py-24" aria-label={title}>
      <div className="section-container">
        <div className="section-inner">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-3xl font-black tracking-tight text-content-primary sm:text-4xl">{title}</h2>
            <p className="mt-5 text-lg leading-relaxed text-content-secondary">{body}</p>
            <div className="mt-10 flex flex-wrap justify-center gap-4">{children}</div>
          </div>
        </div>
      </div>
    </section>
  )
}
