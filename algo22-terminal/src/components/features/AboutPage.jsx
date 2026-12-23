/**
 * `/about`: who runs VyomQuant. Company facts come from `legal/documents.js`, so they cannot differ
 * from the Terms. No founder, team size, customer count or funding: none is published anywhere.
 */

import React from 'react'

import SocialMediaLinks from '../brand/SocialMediaLinks'
import { ENTITY } from '../../legal/documents'
import { Band, Closing, FeaturePage, PrimaryLink, SecondaryLink, Statements } from './parts'

const PRINCIPLES = [
  { claim: 'Costs belong in the test.', detail: 'A backtest without fees and slippage flatters almost any strategy, so ours includes them.' },
  { claim: 'Paper trading comes first.', detail: 'It is the default, and live trading is a separate step that we enable per account.' },
  { claim: 'Missing is not zero.', detail: 'When a figure has not been measured, the product says so instead of showing a number.' },
  { claim: 'Limits are part of the description.', detail: 'Our product pages say what a feature cannot do, next to what it can.' },
]

const IS_NOT = [
  { claim: 'We are not an investment adviser.', detail: 'Nothing on this site or in the product is financial advice.' },
  { claim: 'We do not hold your funds.', detail: 'They stay on your own exchange account.' },
  { claim: 'We do not promise returns.', detail: 'Trading can lose you all the money you put in.' },
]

const DETAILS = [
  ['Company', ENTITY.legalName],
  ['Registered as', ENTITY.form],
  ['Company number (CIN)', ENTITY.cin],
  ['Address', ENTITY.address],
]

const CONTACTS = [
  ['Support', ENTITY.supportEmail],
  ['Billing', ENTITY.billingEmail],
  ['Privacy', ENTITY.privacyEmail],
  ['Complaints', ENTITY.grievanceEmail],
]

const linkClass = 'underline underline-offset-2 hover:text-content-primary'

function Details({ rows, render = (value) => value }) {
  return (
    <dl className="mt-10 space-y-5">
      {rows.map(([name, value]) => (
        <div key={name} className="grid gap-1 sm:grid-cols-[14rem_1fr] sm:gap-6">
          <dt className="font-semibold text-content-primary">{name}</dt>
          <dd className="break-words leading-relaxed text-content-secondary">{render(value)}</dd>
        </div>
      ))}
    </dl>
  )
}

export default function AboutPage() {
  return (
    <FeaturePage
      eyebrow="About"
      title="VyomQuant helps people test trading ideas before risking money"
      lede={`VyomQuant is software for building, backtesting and automating crypto trading strategies. It is made and run by ${ENTITY.legalName}, a company registered in India.`}
      actions={(
        <>
          <PrimaryLink to="/features/strategy-builder">See the product</PrimaryLink>
          <SecondaryLink to="/security">Read about security</SecondaryLink>
        </>
      )}
    >
      <Band
        title="Why it exists"
        lede="Most trading ideas do not survive contact with fees, slippage and a market they were not tuned on. Finding that out normally takes programming skills or real losses. VyomQuant is meant to make it take neither."
      >
        <Statements items={PRINCIPLES} />
      </Band>

      <Band title="What we are not">
        <Statements items={IS_NOT} />
      </Band>

      <Band title="Company details">
        <Details rows={DETAILS} />
      </Band>

      <Band title="Contact">
        <Details
          rows={CONTACTS}
          render={(email) => <a href={`mailto:${email}`} className={linkClass}>{email}</a>}
        />
        <div className="mt-10">
          <SocialMediaLinks variant="icons" label="VyomQuant on social media" />
        </div>
      </Band>

      <Closing title="Try it on an idea of your own" body="The free plan includes the builder, backtesting and paper trading. No card is required.">
        <PrimaryLink to="/signup">Create a free account</PrimaryLink>
        <SecondaryLink to="/legal/terms">Read the terms</SecondaryLink>
      </Closing>
    </FeaturePage>
  )
}
