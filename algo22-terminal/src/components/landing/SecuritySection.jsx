/**
 * SecuritySection — dense hairline-ruled controls ledger (`#security`).
 *
 * Replaces the 2x2 rounded card grid with a crisp editorial ledger and keeps
 * every security control and the no-certification disclosure verbatim.
 */

import { Link } from 'react-router-dom'
import { FileSearch, KeyRound, Layers, Users } from 'lucide-react'

import { Reveal } from './landingMotion'

const CONTROLS = [
  {
    icon: KeyRound,
    title: 'Exchange keys are encrypted, never plaintext',
    body:
      'Credentials are encrypted before storage with an integrity check on every record, so tampering is detectable. They are injected into the execution environment at runtime and never travel to the browser.',
  },
  {
    icon: Layers,
    title: 'Per-tenant isolation at the database',
    body:
      'Row-level security policies scope your strategies, orders and credentials to your account in the database itself, rather than relying on application code to remember to filter.',
  },
  {
    icon: Users,
    title: 'Role-based access control',
    body:
      'Roles determine what a caller can reach. Administrative review and moderation actions require an explicitly granted role, checked server-side on every request.',
  },
  {
    icon: FileSearch,
    title: 'Audit trail on orders and strategy edits',
    body:
      'Order lifecycle events and strategy modifications are written to an audit log, so a fill or a configuration change can be reconstructed after the fact.',
  },
]

export default function SecuritySection() {
  return (
    <section
      id="security"
      className="border-t border-line-default/80 bg-surface-panel/55 py-16 backdrop-blur-[2px] lg:py-22"
      aria-label="Security controls"
    >
      <div className="section-container">
        <div className="section-inner">
          <div className="grid gap-10 lg:grid-cols-[minmax(0,0.4fr)_minmax(0,0.6fr)] lg:gap-14">
            <Reveal>
              <h2 className="text-3xl font-black leading-[1.08] tracking-[-0.03em] text-content-primary sm:text-4xl">
                Controls that are implemented, described plainly
              </h2>
              <p className="mt-4 text-base leading-relaxed text-content-secondary">
                Four mechanisms, named so you can ask us about them. We hold no third-party security
                certification yet, and we would rather say that than imply one.
              </p>
              <p className="mt-5 text-sm leading-relaxed text-content-secondary">
                Read the{' '}
                <Link
                  to="/legal/risk"
                  className="font-semibold text-brand underline underline-offset-4 hover:text-brand-hover"
                >
                  risk disclosure
                </Link>{' '}
                and{' '}
                <Link
                  to="/security"
                  className="font-semibold text-brand underline underline-offset-4 hover:text-brand-hover"
                >
                  how keys are protected
                </Link>{' '}
                before connecting an exchange.
              </p>
            </Reveal>

            <div className="divide-y divide-line-default border-y border-line-default">
              {CONTROLS.map(({ icon: Icon, title, body }) => (
                <article
                  key={title}
                  className="landing-row-hover flex items-start gap-4 py-5 sm:px-3"
                >
                  <span className="mt-0.5 inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-line-strong bg-surface-raised">
                    <Icon className="h-4 w-4 text-brand" aria-hidden="true" />
                  </span>
                  <div>
                    <h3 className="text-base font-bold text-content-primary">{title}</h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-content-secondary">{body}</p>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
