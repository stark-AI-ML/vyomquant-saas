/**
 * `/integrations/exchanges`.
 *
 * The table is `exchangeFacts.js`, held to the backend by a test. No exchange has reached
 * production certification in `core/exchange_certification.py`, so nothing here says "certified",
 * and live trading is described by the checks `deploy_version` makes, not as something we grant.
 *
 * Names only, no logos and no "partner": there is no agreement with any of them.
 */

import React from 'react'
import { AlertTriangle } from 'lucide-react'

import { EXCHANGES } from './exchangeFacts'
import { Band, Closing, FeaturePage, PrimaryLink, SecondaryLink, Statements, TextLink } from './parts'

const STEPS = [
  { claim: 'Build and test first.', detail: 'Backtesting and paper trading work without an exchange account.' },
  { claim: 'Turn on two-factor sign-in.', detail: 'It is required before a key can be saved.' },
  { claim: 'Create a key at your exchange.', detail: 'Allow trading, switch withdrawals off, and restrict it by IP address if you can. OKX and KuCoin also give you a passphrase.' },
  { claim: 'Connect it in the Exchange Manager.', detail: 'You will see whether the exchange accepted the key and how far that exchange has been verified.' },
  { claim: 'Practise on the test environment', detail: 'where the exchange has one.' },
]

const LIMITS = [
  {
    claim: 'No exchange has completed our production certification.',
    detail: 'That takes a full run of real orders on a real account. We show each exchange’s current level in the app.',
  },
  {
    claim: 'Live trading is not automatic.',
    detail: 'Paper is the default. Going live needs a plan that includes it, a key the exchange accepted, and your confirmation.',
  },
  {
    claim: 'Live orders use real funds.',
    detail: 'Once a strategy is live, it places orders without asking you again.',
  },
  {
    claim: 'Your exchange decides what you can trade.',
    detail: 'Availability depends on your country, your account and the exchange’s own rules.',
  },
  {
    claim: 'We are independent.',
    detail: 'VyomQuant is not affiliated with or endorsed by any exchange named here.',
  },
]

const cell = 'px-3 py-3 text-left align-top sm:px-4'

export default function ExchangesPage() {
  return (
    <FeaturePage
      eyebrow="Exchanges"
      title="Crypto exchanges you can connect to VyomQuant"
      lede="VyomQuant can send orders to six exchanges, using an API key from your own account. Your funds stay at the exchange. What we can verify differs between them, so here is the detail."
      actions={(
        <>
          <PrimaryLink to="/signup">Create a free account</PrimaryLink>
          <SecondaryLink to="/security">How keys are protected</SecondaryLink>
        </>
      )}
      note="You do not need to connect an exchange to build, backtest or paper trade."
    >
      <Band title="Supported exchanges">
        <div className="mt-10 rounded-xl border border-line-default">
          <table className="w-full text-body text-content-secondary">
            <thead className="border-b border-line-default bg-surface-raised text-content-primary">
              <tr>
                <th scope="col" className={cell}>Exchange</th>
                <th scope="col" className={cell}>Test environment</th>
                <th scope="col" className={cell}>Withdrawal permission</th>
              </tr>
            </thead>
            <tbody>
              {EXCHANGES.map(({ id, name, practice, withdrawalCheck }) => (
                <tr key={id} className="border-b border-line-subtle last:border-b-0">
                  <th scope="row" className={`${cell} font-semibold text-content-primary`}>{name}</th>
                  <td className={cell}>{practice ? 'Available' : 'Not available'}</td>
                  <td className={cell}>
                    {withdrawalCheck ? 'Checked, refused if on' : 'Not checked. Switch it off yourself'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-5 text-sm leading-relaxed text-content-secondary">
          If an exchange does not answer the permission check, the key may still be saved and we will
          warn you. Switch withdrawals off in every case.
        </p>
        <p className="mt-5 text-sm leading-relaxed text-content-secondary">
          A test environment is the exchange&rsquo;s own practice system, with practice balances.
          It is separate from <TextLink to="/features/paper-trading">paper trading</TextLink>, which
          never contacts an exchange account.
        </p>
      </Band>

      <Band title="How to connect one">
        <Statements items={STEPS} />
      </Band>

      <Band title="Before you trade live" icon={AlertTriangle}>
        <Statements items={LIMITS} />
        <p className="mt-10 leading-relaxed text-content-secondary">
          Read the <TextLink to="/legal/risk">risk disclosure</TextLink> and the{' '}
          <TextLink to="/legal/terms">terms</TextLink> before connecting a key that can trade.
        </p>
      </Band>

      <Closing title="Prove the strategy first" body="The exchange is the last step. Start with a strategy worth connecting.">
        <PrimaryLink to="/features/strategy-builder">See the strategy builder</PrimaryLink>
        <SecondaryLink to="/features/backtesting">See backtesting</SecondaryLink>
      </Closing>
    </FeaturePage>
  )
}
