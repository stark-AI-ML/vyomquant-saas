/**
 * `/features/automated-trading`.
 *
 * Read from the code: the live checks from `backend/strategy_service.py`, `backend/api_key_vault.py`
 * and `backend/deployment_binding.py`; evaluation and the order types a running strategy can place
 * from `backend/deployment_runtime.py`; the price limit from `core/execution_engine.py`; pause, stop
 * and restart from `backend/fleet_manager.py`; reconnection from `backend/master_executor.py`.
 *
 * Stop, take-profit and limit blocks are refused at live deployment (LIVE-STOP-01) and, on
 * paper, when they fire (`EXECUTABLE_ORDER_TYPES`). Keep that statement until they can place
 * an order.
 */

import React from 'react'
import { AlertTriangle, Bell, CandlestickChart, Target, Wallet } from 'lucide-react'

import { Band, Closing, FeaturePage, Points, PrimaryLink, SecondaryLink, Statements, TextLink } from './parts'

const LIVE_CHECKS = [
  { claim: 'A plan that includes live strategies.', detail: 'The free plan runs on paper only.' },
  {
    claim: 'A key your exchange has accepted.',
    detail: 'A strategy will not start on a key the exchange reports as read-only or able to withdraw.',
  },
  {
    claim: 'A way out.',
    detail: 'A strategy that can buy but has no rule for selling is refused.',
  },
  {
    claim: 'Your confirmation.',
    detail: 'You see the exchange, account, market and size, then confirm that real funds will be used.',
  },
]

const RUNNING = [
  {
    icon: CandlestickChart,
    name: 'It decides when a candle closes',
    body:
      'On a one-hour strategy, that is once an hour. A sharp move in between is not acted on until '
      + 'the candle ends. TradingView alerts are the exception and are handled at the next price update.',
  },
  {
    icon: Target,
    name: 'Live orders carry a price limit',
    body:
      'The limit is the price the strategy saw, plus any slippage you allowed. If the market moves '
      + 'away first, the order may fill in part or not at all.',
  },
  {
    icon: Wallet,
    name: 'It sells only what it bought',
    body:
      'Coins already in your account are not treated as part of its position. Its own position is '
      + 'worked out from its recorded fills.',
  },
  {
    icon: Bell,
    name: 'You hear about orders',
    body:
      'You get a notification when an order fills or fails. You can also trace each signal to the '
      + 'check that allowed or refused it.',
  },
]

const FAILURES = [
  {
    claim: 'Our servers restart.',
    detail:
      'Running strategies start again without asking you, live ones included. Signals missed in '
      + 'between are not traded late.',
  },
  {
    claim: 'The strategy keeps hitting errors.',
    detail:
      'It reconnects and tries again. After 5 errors in one run it stops and is marked as failed. Any '
      + 'position stays open, and we do not yet notify you, so check on live strategies yourself.',
  },
  {
    claim: 'We cannot tell whether an order reached the exchange.',
    detail:
      'It is not sent again, because that could double your position. New orders in that market wait '
      + 'until the first one is settled, exits included.',
  },
]

const CONTROLS = [
  { claim: 'Pause', detail: 'keeps the strategy but places no orders, exits included, until you resume.' },
  { claim: 'Stop', detail: 'ends it. This can take a few seconds to reach a running strategy.' },
  { claim: 'The emergency stop', detail: 'blocks every order from all your strategies at once.' },
]

const LIMITS = [
  {
    claim: 'Stop, take-profit and limit blocks do not place orders yet.',
    detail:
      'You can add them in the builder, but a strategy that uses one cannot go live, and one '
      + 'deployed to paper refuses their orders. Write your exit as a condition that leads to a '
      + 'market sell or a close position block.',
  },
  {
    claim: 'One strategy per market at a time.',
    detail: 'Two of your strategies cannot run on the same trading pair together.',
  },
  {
    claim: 'No live strategy is stopped by its drawdown.',
    detail: 'That guard works on paper accounts only. Portfolio limits do cover live trading, once you set them.',
  },
  {
    claim: 'Automation repeats your rules, good or bad.',
    detail: 'It removes hesitation. It does not make a losing idea profitable.',
  },
]

export default function AutomatedTradingPage() {
  return (
    <FeaturePage
      eyebrow="Automated trading"
      title="Automate a crypto trading strategy, from paper to live"
      lede="VyomQuant runs your rules around the clock on our servers, first with simulated money and then, if you choose, on your own exchange account. This page also covers what happens when something goes wrong."
      actions={(
        <>
          <PrimaryLink to="/signup">Create a free account</PrimaryLink>
          <SecondaryLink to="/features/paper-trading">Start on paper</SecondaryLink>
        </>
      )}
      note="Live strategies trade real funds. You can lose money, including all of it."
    >
      <Band
        title="What a live strategy needs"
        lede="Paper is the default. Going live is a separate step, and each of these is checked first."
      >
        <Statements items={LIVE_CHECKS} />
        <p className="mt-10 leading-relaxed text-content-secondary">
          Once it is live, it places orders without asking you again. We can suspend live trading for any
          account. See <TextLink to="/integrations/exchanges">supported exchanges</TextLink> and how far
          each one has been verified.
        </p>
      </Band>

      <Band title="While it runs">
        <Points items={RUNNING} />
      </Band>

      <Band title="When something goes wrong" icon={AlertTriangle}>
        <Statements items={FAILURES} />
      </Band>

      <Band
        title="Pausing and stopping"
        lede="None of these closes your position. To get out, stop the strategy and close the position on your exchange."
      >
        <Statements items={CONTROLS} />
      </Band>

      <Band title="What it does not do">
        <Statements items={LIMITS} />
        <p className="mt-10 leading-relaxed text-content-secondary">
          Set your <TextLink to="/features/risk-management">portfolio limits</TextLink> before you go
          live, and read the <TextLink to="/legal/risk">risk disclosure</TextLink>.
        </p>
      </Band>

      <Closing
        title="Let it prove itself first"
        body="Backtest the idea, run it on paper, and go live only if both still look right."
      >
        <PrimaryLink to="/features/strategy-builder">See the strategy builder</PrimaryLink>
        <SecondaryLink to="/features/backtesting">See backtesting</SecondaryLink>
      </Closing>
    </FeaturePage>
  )
}
