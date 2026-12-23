/**
 * `/security`.
 *
 * Read from the code: encryption from `backend/api_key_vault.py`, two-factor on key changes from
 * `routers/exchange.py` (`require_aal2`), and the withdrawal check from
 * `backend/exchange_key_permissions.py`.
 *
 * THE WITHDRAWAL CHECK COVERS THREE EXCHANGES, and this page says which. The other three, and any key
 * whose check fails, are stored without it unless `EXCHANGE_KEY_PERMISSIONS_STRICT` is on, and production has it unset (read on
 * 2026-12-23). `EXCHANGES` holds the list; do not widen it without a parser behind it.
 *
 * No certification, audit or "bank-grade" claim: there is none to point at.
 */

import React from 'react'
import { AlertTriangle, Database, KeyRound, ScrollText, Smartphone } from 'lucide-react'

import { ENTITY } from '../../legal/documents'
import { EXCHANGES } from './exchangeFacts'
import { Band, Closing, FeaturePage, Points, PrimaryLink, SecondaryLink, Statements, TextLink } from './parts'

const names = (list) => new Intl.ListFormat('en', { type: 'conjunction' }).format(list.map((e) => e.name))
const CHECKED = names(EXCHANGES.filter((exchange) => exchange.withdrawalCheck))
const UNCHECKED = names(EXCHANGES.filter((exchange) => !exchange.withdrawalCheck))

const CONTROLS = [
  {
    icon: KeyRound,
    name: 'Exchange keys are encrypted',
    body:
      'Your API key and secret are encrypted before they are stored, in a way that also reveals '
      + 'tampering. The encryption key is kept in a separate secrets service, not in the database.',
  },
  {
    icon: Smartphone,
    name: 'Two-factor for key changes',
    body:
      'Saving or deleting an exchange key needs a two-factor sign-in with an authenticator app. A '
      + 'stolen password is not enough.',
  },
  {
    icon: Database,
    name: 'Accounts separated in the database',
    body:
      'Row-level security ties strategies, orders and keys to the account that owns them, in the '
      + 'database itself as well as in the application.',
  },
  {
    icon: ScrollText,
    name: 'A record of what happened',
    body:
      'Order events are written to an audit log, so a trade can be traced afterwards.',
  },
]

const YOUR_PART = [
  { claim: 'Switch withdrawals off.', detail: 'Create a new key for VyomQuant with trading allowed and withdrawals disabled.' },
  { claim: 'Restrict the key by IP address', detail: 'if your exchange offers it. We recommend this but do not require it.' },
  { claim: 'Use a separate sub-account', detail: 'with only the funds you intend to trade, where the exchange supports it.' },
  { claim: 'Delete the key in both places when you stop.', detail: 'Removing it here does not cancel it at the exchange.' },
]

const LIMITS = [
  { claim: 'We hold no third-party security certification.', detail: 'If that changes, this page will name it.' },
  { claim: 'A key that can trade can lose money.', detail: 'Blocking withdrawals stops theft by transfer. It does not stop a bad trade.' },
  { claim: 'We depend on other companies.', detail: 'Hosting, payments and error reporting are run by providers named in the privacy policy.' },
]

export default function SecurityPage() {
  return (
    <FeaturePage
      eyebrow="Security"
      title="How VyomQuant protects your exchange keys"
      lede="We never hold your funds. They stay on your exchange, and VyomQuant connects with an API key you create and can cancel at any time. This page explains what we do with that key, and what we cannot do."
      actions={(
        <>
          <PrimaryLink to="/integrations/exchanges">See supported exchanges</PrimaryLink>
          <SecondaryLink to="/legal/privacy">Read the privacy policy</SecondaryLink>
        </>
      )}
      note="You do not need an exchange key to build, backtest or paper trade."
    >
      <Band title="What is in place today">
        <Points items={CONTROLS} />
      </Band>

      <Band
        title="Keys that can withdraw are refused where we can check"
        lede="A trading platform has no reason to move your money, so we do not want a key that could."
      >
        <p className="mt-8 leading-relaxed text-content-secondary">
          For {CHECKED}, we ask the exchange what the key is allowed to do before storing it. If it can
          withdraw, we refuse it. If the exchange does not answer that check, the key may still be
          saved and we will warn you, so switch withdrawals off yourself in every case.
        </p>
        <p className="mt-5 rounded-lg border border-line-default bg-surface-raised p-5 leading-relaxed text-content-secondary">
          <span className="font-semibold text-content-primary">Check this yourself for {UNCHECKED}.</span>{' '}
          We cannot read a key&rsquo;s permissions on these exchanges, so make sure withdrawals are off
          before you connect it.
        </p>
      </Band>

      <Band title="Your part">
        <Statements items={YOUR_PART} />
      </Band>

      <Band title="What we do not claim" icon={AlertTriangle}>
        <Statements items={LIMITS} />
        <p className="mt-10 leading-relaxed text-content-secondary">
          Found a security problem? Write to{' '}
          <a href={`mailto:${ENTITY.supportEmail}`} className="underline underline-offset-2 hover:text-content-primary">
            {ENTITY.supportEmail}
          </a>
          . The <TextLink to="/legal/privacy">privacy policy</TextLink> covers what we collect and why.
        </p>
      </Band>

      <Closing title="Start without connecting anything" body="Build, backtest and paper trade first. Connect an exchange only when you have a reason to.">
        <PrimaryLink to="/signup">Create a free account</PrimaryLink>
        <SecondaryLink to="/features/paper-trading">How paper trading works</SecondaryLink>
      </Closing>
    </FeaturePage>
  )
}
