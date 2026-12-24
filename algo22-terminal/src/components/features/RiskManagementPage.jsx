/**
 * `/features/risk-management`.
 *
 * Read from the code: portfolio limits from `backend/portfolio_risk.py`, the paper-only guards from
 * `backend/paper_trading_service.py` and `core/risk_manager.py`, the order cap from
 * `backend/master_executor.py`, and the emergency stop from `core/execution_engine.py`, which refuses
 * every order while it is on, exits included.
 *
 * The drawdown, losing-run and capital-use guards read paper tables only (`master_executor.py`,
 * RISK-04 and RISK-02). Do not describe them as live protection until a live equity history exists.
 */

import React from 'react'
import { AlertTriangle, CalendarX, Layers, PieChart, Ruler } from 'lucide-react'

import { Band, Closing, FeaturePage, Points, PrimaryLink, SecondaryLink, Statements, TextLink } from './parts'

const LIMITS = [
  {
    icon: Layers,
    name: 'Total exposure',
    body:
      'The most your running strategies may have invested at once, added together. An entry that '
      + 'would go over it is refused.',
  },
  {
    icon: CalendarX,
    name: 'Daily loss',
    body:
      'Today\'s realised loss plus the current loss on open positions. Once it reaches your figure, '
      + 'new entries stop. The day resets at 00:00 UTC, but a position that is still losing counts again.',
  },
  {
    icon: PieChart,
    name: 'Share in one asset',
    body:
      'The most of your total exposure limit that one coin may take, across every strategy trading '
      + 'it. Three strategies buying BTC count as one bet.',
  },
  {
    icon: Ruler,
    name: 'Order size per strategy',
    body:
      'The capital and trade size you choose when deploying set the largest entry that strategy may '
      + 'place.',
  },
]

const RULES = [
  { claim: 'The check comes before the order.', detail: 'A refused entry never reaches the exchange.' },
  { claim: 'Exits are not blocked by these limits.', detail: 'A limit that stopped you getting out would add risk.' },
  {
    claim: 'If we cannot read your positions, new entries wait.',
    detail: 'With a portfolio limit set, a failed check refuses the entry instead of letting it through.',
  },
  { claim: 'Paper and live are counted separately.', detail: 'A simulated loss does not use up your live limit.' },
  { claim: 'They are off until you set them.', detail: 'Portfolio limits have no default, so choose yours before you deploy.' },
]

const PAPER_ONLY = [
  { claim: 'Drawdown lock.', detail: 'New entries stop when the paper account is more than 15% below its peak.' },
  { claim: 'Losing run.', detail: 'New entries stop after 3 losing trades in a row.' },
  { claim: 'Capital in use.', detail: 'New entries stop when more than 80% of the paper account is invested.' },
]

const NOT_COVERED = [
  {
    claim: 'They cannot cap a loss exactly.',
    detail:
      'A limit stops the next entry. It does not close what you hold, and a position can keep losing '
      + 'after the limit is reached.',
  },
  {
    claim: 'They see only what your strategies bought.',
    detail: 'Coins you hold yourself, or trade elsewhere on the same account, are not counted.',
  },
  {
    claim: 'They depend on the exchange.',
    detail: 'During an outage or a price gap, an exit may fill late, at a worse price or not at all.',
  },
]

export default function RiskManagementPage() {
  return (
    <FeaturePage
      eyebrow="Risk management"
      title="Set risk limits across all your crypto trading bots"
      lede="Three bots can each stay inside their own limits and together risk three times what you meant to. VyomQuant checks every new entry against all your running strategies before the order is sent."
      actions={(
        <>
          <PrimaryLink to="/signup">Create a free account</PrimaryLink>
          <SecondaryLink to="/features/paper-trading">Try it on paper first</SecondaryLink>
        </>
      )}
      note="Limits reduce some risks. They do not make trading safe, and you can still lose money."
    >
      <Band title="Limits you set">
        <Points items={LIMITS} />
      </Band>

      <Band title="How the limits behave">
        <Statements items={RULES} />
      </Band>

      <Band
        title="The emergency stop"
        lede="One control blocks every new order from all your strategies until you turn it off."
        icon={AlertTriangle}
      >
        <p className="mt-10 leading-relaxed text-content-secondary">
          <span className="font-semibold text-content-primary">
            It does not close your positions, and it blocks exits too.
          </span>{' '}
          While it is on, your strategies cannot sell. To get out of a live position, close it on your
          exchange. If we cannot read whether the stop is on, orders are refused.
        </p>
      </Band>

      <Band
        title="Extra guards on paper accounts only"
        lede="These run in paper trading. They do not protect a live account, because we do not yet keep the live account history they need."
      >
        <Statements items={PAPER_ONLY} />
        <p className="mt-10 leading-relaxed text-content-secondary">
          For live trading, set the portfolio limits above yourself, and see{' '}
          <TextLink to="/features/automated-trading">what a live strategy does when something fails</TextLink>.
        </p>
      </Band>

      <Band title="What limits cannot do">
        <Statements items={NOT_COVERED} />
        <p className="mt-10 leading-relaxed text-content-secondary">
          Limits work best on a strategy you have already tested. Start with a{' '}
          <TextLink to="/features/backtesting">backtest with costs included</TextLink>, and read the{' '}
          <TextLink to="/legal/risk">risk disclosure</TextLink> before using real money. The same
          limits apply to <TextLink to="/integrations/tradingview">TradingView alerts</TextLink>.
        </p>
      </Band>

      <Closing
        title="Choose your limits before your strategy"
        body="It is easier to decide what you can afford to lose before a trade is open."
      >
        <PrimaryLink to="/signup">Create a free account</PrimaryLink>
        <SecondaryLink to="/legal/risk">Read the risk disclosure</SecondaryLink>
      </Closing>
    </FeaturePage>
  )
}
