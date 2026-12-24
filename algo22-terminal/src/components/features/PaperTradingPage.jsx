/**
 * `/features/paper-trading`.
 *
 * Read from the code: fee, slippage and participation defaults and the fill rules from
 * `backend/paper/paper_simulator.py`, the price venue from `routers/paper_trading._paper_venue`
 * (production's `DEFAULT_EXCHANGE`, read on 2026-12-23), and the reported figures from
 * `pages/PaperTrading.jsx`. If one of those defaults changes, change it here.
 */

import React from 'react'
import { Activity, AlertTriangle, Coins, Lock, PieChart } from 'lucide-react'

import { Band, Closing, FeaturePage, Points, PrimaryLink, SecondaryLink, Statements, TextLink } from './parts'

const FILLS = [
  {
    icon: Activity,
    name: 'Prices come from a live market',
    body:
      'Sessions follow a real price feed, currently Binance, whichever exchange you plan to use '
      + 'later. If there is no valid price, the order is rejected. Nothing is made up to fill the gap.',
  },
  {
    icon: Coins,
    name: 'Every fill pays costs',
    body:
      'By default, a 0.1% fee on the value traded and 0.05% slippage, always against you: a buy '
      + 'fills slightly higher and a sell slightly lower.',
  },
  {
    icon: PieChart,
    name: 'Large orders fill in parts',
    body:
      'When the feed reports volume, a session order can take at most 10% of it by default. The rest '
      + 'waits, so a big order in a quiet market does not fill instantly.',
  },
  {
    icon: Lock,
    name: 'The rules are fixed at the start',
    body:
      'A session keeps the fee, slippage and precision it began with, and there is no random '
      + 'element. The same prices produce the same fills.',
  },
]

const LEFT_OUT = [
  {
    claim: 'Your order does not move the market.',
    detail: 'A real order uses up liquidity and can push the price. A simulated one leaves no trace.',
  },
  {
    claim: 'There is no queue.',
    detail:
      'A limit order fills once the price reaches it. On an exchange, others may be ahead of you and '
      + 'the price can touch your level without filling you.',
  },
  {
    claim: 'Slippage is a fixed rate.',
    detail: 'In a fast market it can be many times larger, usually at the worst moment.',
  },
  {
    claim: 'Exchanges fail in ways a simulator does not.',
    detail: 'Outages, rate limits, rejected orders and maintenance windows are missing here.',
  },
  {
    claim: 'Your costs may differ.',
    detail: 'Fees depend on your exchange, your volume and the order type. Compare them with the defaults above.',
  },
  {
    claim: 'It does not feel the same.',
    detail: 'Watching simulated money fall is easy. Leaving a strategy alone during a real loss is not.',
  },
]

const READ = [
  { claim: 'Run it through more than one kind of market.', detail: 'A good week in a rising market mostly measures the market.' },
  { claim: 'Compare it with the backtest.', detail: 'If the paper results are much worse, find out why before anything else.' },
  { claim: 'Look at drawdown before return.', detail: 'Ask whether you would have kept going at the lowest point.' },
  { claim: 'Count the trades.', detail: 'A win rate from eight trades tells you almost nothing.' },
]

export default function PaperTradingPage() {
  return (
    <FeaturePage
      eyebrow="Paper trading"
      title="Run a crypto strategy on live prices without real money"
      lede="Paper trading runs your strategy against the market as it happens, with a simulated balance. No order is sent to an exchange, and no exchange account is needed."
      actions={(
        <>
          <PrimaryLink to="/signup">Start paper trading free</PrimaryLink>
          <SecondaryLink to="/features/strategy-builder">Build a strategy first</SecondaryLink>
        </>
      )}
      note="Paper trading is the default mode and is included in the free plan. No card is required."
    >
      <Band
        title="How a simulated order is filled"
        lede="A simulator is only as useful as its assumptions, so these are ours."
      >
        <Points items={FILLS} />
      </Band>

      <Band
        title="What a session shows you"
        lede="Equity over time, total return, realised and unrealised profit, maximum drawdown, win rate and the number of closed trades, with every order and fill behind them. A figure that has not been measured is shown as missing, not as zero."
      />

      <Band
        title="What paper trading leaves out"
        lede="A strategy that works on paper can still lose money live. These are the usual reasons."
        icon={AlertTriangle}
      >
        <Statements items={LEFT_OUT} />
      </Band>

      <Band title="How to read the result">
        <Statements items={READ} />
        <p className="mt-10 leading-relaxed text-content-secondary">
          Paper trading comes after a{' '}
          <TextLink to="/features/backtesting">backtest with costs included</TextLink> and before any
          decision about real money. Going live is a separate step with its own checks. See{' '}
          <TextLink to="/features/automated-trading">how automated trading works</TextLink>,{' '}
          <TextLink to="/integrations/exchanges">supported exchanges</TextLink> and the{' '}
          <TextLink to="/legal/risk">risk disclosure</TextLink>.
        </p>
      </Band>

      <Closing
        title="Find out cheaply"
        body="The best outcome of a paper session is often learning that a strategy is not ready."
      >
        <PrimaryLink to="/signup">Create a free account</PrimaryLink>
        <SecondaryLink to="/legal/risk">Read the risk disclosure</SecondaryLink>
      </Closing>
    </FeaturePage>
  )
}
