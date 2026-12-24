/**
 * `/integrations/tradingview`.
 *
 * Read from the code: the message format, sizes and time limits from `backend/tradingview.py`, the
 * alert URL and the log from `routers/tradingview.py`, and the set-up steps from
 * `pages/TradingView.jsx`. `productPages.test.jsx` holds the numbers to those files.
 */

import React from 'react'
import { AlertTriangle, Clock, Copy, KeyRound, ListChecks } from 'lucide-react'

import { Band, Closing, FeaturePage, Points, PrimaryLink, SecondaryLink, Statements, TextLink } from './parts'

const STEPS = [
  {
    claim: '1. Create a TradingView strategy here.',
    detail:
      'Choose the market, the timeframe and how much of your equity each entry may use (10% unless '
      + 'you change it). You get a private alert URL.',
  },
  {
    claim: '2. Deploy it.',
    detail:
      'Start it in paper trading. Alerts reach running strategies only, so one that arrives while the '
      + 'strategy is stopped or paused is refused, not saved for later.',
  },
  {
    claim: '3. Paste the URL into your TradingView alert.',
    detail:
      'It goes in the Webhook URL field, and the message says what to do. TradingView decides which '
      + 'of its plans include webhook alerts, so check yours first.',
  },
]

const MESSAGES = [
  { claim: 'buy', detail: 'opens a position, sized by the share of equity you chose.' },
  { claim: 'sell or exit', detail: 'closes the whole position. Both mean the same: these strategies never go short.' },
]

const EXAMPLE = '{"action": "buy", "id": "{{timenow}}", "symbol": "{{ticker}}"}'

const SAFEGUARDS = [
  {
    icon: Clock,
    name: 'Late alerts are dropped',
    body:
      'If your strategy reaches an alert more than 120 seconds after we received it, it is not '
      + 'traded. A signal from minutes ago is a different trade.',
  },
  {
    icon: Copy,
    name: 'Repeats are ignored',
    body:
      'Give each alert an id, and a second one with the same id within 24 hours is not acted on. '
      + 'Without an id, we cannot tell a repeat from a new signal.',
  },
  {
    icon: KeyRound,
    name: 'The URL is a secret',
    body:
      'Anyone who has it can send signals to that strategy. We show it once and store only a hash of '
      + 'the secret in it. If it leaks, replace it and the old one stops working.',
  },
  {
    icon: ListChecks,
    name: 'You can see what happened',
    body:
      'The alert log shows which were queued, repeated or refused, and the reason for a refusal. Queued means '
      + 'passed to your strategy, not that an order was filled.',
  },
]

const LIMITS = [
  {
    claim: 'An alert is not an order.',
    detail:
      'It goes to your running strategy, which applies the same checks as any other signal. Your '
      + 'risk limits or the emergency stop can still refuse it.',
  },
  {
    claim: 'The price will differ from your chart.',
    detail: 'The strategy places a market order after the alert arrives. In a fast market the gap can be large.',
  },
  {
    claim: 'We do not backtest your Pine Script.',
    detail: 'We see only the alert. Test the script in TradingView, then run it here on paper to see real timing.',
  },
  {
    claim: 'An alert can go missing.',
    detail:
      'TradingView, the network or our service can fail. If an exit alert never arrives, the position '
      + 'stays open, so do not rely on one alert as your only way out.',
  },
]

export default function TradingViewPage() {
  return (
    <FeaturePage
      eyebrow="TradingView alerts"
      title="Trade a crypto strategy from your TradingView alerts"
      lede="Keep your charts and scripts in TradingView. When an alert fires, VyomQuant passes it to your running strategy, checks it against your limits and places the order, on paper or on your own exchange account."
      actions={(
        <>
          <PrimaryLink to="/signup">Create a free account</PrimaryLink>
          <SecondaryLink to="/features/paper-trading">See how paper trading works</SecondaryLink>
        </>
      )}
      note="VyomQuant is not affiliated with or endorsed by TradingView."
    >
      <Band title="Connect an alert in three steps">
        <Statements items={STEPS} />
      </Band>

      <Band
        title="What the alert message says"
        lede="One word is enough. Each strategy trades one market, so the word is all it needs."
      >
        <Statements items={MESSAGES} />
        <p className="mt-10 leading-relaxed text-content-secondary">
          The JSON form adds two checks: an id, so a repeat is ignored, and a symbol, so an alert from
          the wrong chart is refused.
        </p>
        <pre
          // A scrollable code block must be reachable by keyboard (axe scrollable-region-focusable),
          // so it keeps tabIndex, as the Pricing comparison table and the blog's code blocks do.
          // eslint-disable-next-line jsx-a11y-x/no-noninteractive-tabindex
          tabIndex={0}
          aria-label="Example alert message"
          className="mt-5 overflow-x-auto rounded-xl border border-line-default bg-surface-inset p-4 font-mono text-sm text-content-primary"
        >
          <code>{EXAMPLE}</code>
        </pre>
        <p className="mt-5 text-sm leading-relaxed text-content-secondary">
          TradingView fills in the parts between double braces when the alert fires. If two alerts for
          one strategy could fire in the same second, add something different to each id.
        </p>
      </Band>

      <Band title="What happens to an alert we receive">
        <Points items={SAFEGUARDS} />
      </Band>

      <Band title="Before you rely on it" icon={AlertTriangle}>
        <Statements items={LIMITS} />
        <p className="mt-10 leading-relaxed text-content-secondary">
          See the{' '}
          <TextLink to="/features/risk-management">limits that can refuse an alert</TextLink>, the{' '}
          <TextLink to="/integrations/exchanges">exchanges orders can go to</TextLink> and the{' '}
          <TextLink to="/legal/risk">risk disclosure</TextLink>. No TradingView script? Build the rules
          in the <TextLink to="/features/strategy-builder">strategy builder</TextLink> instead.
        </p>
      </Band>

      <Closing
        title="Send your first alert to a paper strategy"
        body="You will see what arrives, what is refused and what fills, with no real money involved."
      >
        <PrimaryLink to="/signup">Create a free account</PrimaryLink>
        <SecondaryLink to="/legal/risk">Read the risk disclosure</SecondaryLink>
      </Closing>
    </FeaturePage>
  )
}
