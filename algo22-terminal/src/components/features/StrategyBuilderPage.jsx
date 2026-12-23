/**
 * `/features/strategy-builder`.
 *
 * Read from the code: block families from `strategy_dag/registry.CATEGORY_ORDER`, typed ports from
 * its `COMPATIBILITY_MATRIX`, templates from `strategy_templates.py`, and undo, autosave, server
 * validation, versions and the minimum width from `pages/StrategyBuilder.jsx`.
 *
 * The picture is `BuilderShowcase`: the builder's own cards and connection check, not a mock-up.
 */

import React from 'react'
import { AlertTriangle, Blocks, History, LayoutTemplate, ShieldCheck } from 'lucide-react'

import BuilderShowcase from '../landing/BuilderShowcase'
import { Band, Closing, FeaturePage, Points, PrimaryLink, SecondaryLink, Statements, TextLink } from './parts'

const FAMILIES = [
  ['Data', 'Price candles and order book readings. Every strategy starts here, with a market and a timeframe.'],
  ['Indicator', 'RSI, moving averages, Supertrend and others, calculated from the data you feed them.'],
  ['Math', 'Arithmetic and rolling calculations between series.'],
  ['Logic', 'Comparisons, crossovers, and AND / OR conditions that turn numbers into a yes or no.'],
  ['Feature engineering', 'Lags and normalisation that prepare inputs for a model.'],
  ['ML / DL', 'Model predictions as a block. These need a plan that includes machine learning.'],
  ['Action', 'The order the strategy wants to place, and how large it is.'],
]

const WORKING = [
  {
    icon: ShieldCheck,
    name: 'Checked twice',
    body:
      'The canvas checks each connection as you draw it. The server then validates the whole '
      + 'strategy, and its problems are listed against the block that caused them.',
  },
  {
    icon: History,
    name: 'Saved as versions',
    body:
      'A backtest runs on one saved version, so editing the strategy later does not change what '
      + 'an earlier result was measuring. Undo, redo and autosave cover the work in between.',
  },
  {
    icon: LayoutTemplate,
    name: 'Three starting points',
    body:
      'Templates for an EMA crossover, RSI mean reversion and a Donchian breakout. They are '
      + 'examples to take apart, not recommendations to trade.',
  },
  {
    icon: Blocks,
    name: 'Your own indicators',
    body:
      'Save a group of blocks as a custom indicator and use it again in another strategy.',
  },
]

const LIMITS = [
  {
    claim: 'A valid strategy is not a good one.',
    detail:
      'The checks confirm that the blocks fit together and can run. They say nothing about whether '
      + 'the idea makes money.',
  },
  {
    claim: 'Blocks are the vocabulary.',
    detail:
      'You can combine what the palette offers. If an idea needs arbitrary code, this is not the '
      + 'right tool for it.',
  },
  {
    claim: 'Editing needs a laptop-sized screen.',
    detail: 'On a phone you can open a strategy and read it, but not change it.',
  },
  {
    claim: 'More blocks fit history more easily.',
    detail:
      'Every extra condition is another way to match the past by accident. Simple strategies are '
      + 'easier to test honestly.',
  },
]

export default function StrategyBuilderPage() {
  return (
    <FeaturePage
      eyebrow="Strategy builder"
      title="Build a crypto trading strategy without writing code"
      lede="Connect blocks on a canvas: market data into indicators, indicators into conditions, conditions into an order. The builder knows what each block accepts and refuses a connection that makes no sense."
      actions={(
        <>
          <PrimaryLink to="/signup">Start building free</PrimaryLink>
          <SecondaryLink to="/features/backtesting">See how backtesting works</SecondaryLink>
        </>
      )}
      note="The free plan includes the builder, backtesting and paper trading. No card is required."
    >
      <section className="border-b border-line-default bg-surface-panel py-20 lg:py-24" aria-label="An example strategy">
        <div className="section-container">
          <div className="section-inner">
            <BuilderShowcase />
          </div>
        </div>
      </section>

      <Band
        title="Seven kinds of block"
        lede="A strategy reads from left to right. These are the families on the palette, in the order data usually flows through them."
      >
        <dl className="mt-10 space-y-6">
          {FAMILIES.map(([name, body]) => (
            <div key={name} className="grid gap-1 sm:grid-cols-[12rem_1fr] sm:gap-6">
              <dt className="font-semibold text-content-primary">{name}</dt>
              <dd className="leading-relaxed text-content-secondary">{body}</dd>
            </div>
          ))}
        </dl>
      </Band>

      <Band title="From sketch to something you can test">
        <Points items={WORKING} />
      </Band>

      <Band title="What the builder cannot do for you" icon={AlertTriangle}>
        <Statements items={LIMITS} />
        <p className="mt-10 leading-relaxed text-content-secondary">
          The next step after a valid strategy is a{' '}
          <TextLink to="/features/backtesting">backtest with costs included</TextLink>, then{' '}
          <TextLink to="/features/paper-trading">paper trading</TextLink>. Read the{' '}
          <TextLink to="/legal/risk">risk disclosure</TextLink> before you consider real money.
        </p>
      </Band>

      <Closing
        title="Start from a template or a blank canvas"
        body="Build one strategy on the free plan, run it over history and see where it breaks."
      >
        <PrimaryLink to="/signup">Create a free account</PrimaryLink>
        <SecondaryLink to="/marketplace">Browse published strategies</SecondaryLink>
      </Closing>
    </FeaturePage>
  )
}
