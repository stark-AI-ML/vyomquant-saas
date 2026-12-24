/**
 * FAQ — 2-column ruled questions with smooth grid-row disclosure transitions (`#faq`).
 * Keeps all 12 questions and answers verbatim with the first item of each group open by default.
 */

import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ChevronDown } from 'lucide-react'

import { DESKTOP_RELEASE } from '../../design/desktopReleases'
import { Reveal } from './landingMotion'

const gettingStarted = [
  {
    question: 'Do I need to know how to code?',
    answer:
      'No. Strategies are built by connecting blocks on a canvas — market feeds, indicators, logic gates, risk rules and order actions. Ports are typed, so the builder refuses an invalid connection as you draw it. No Python environment is involved.',
  },
  {
    question: 'Can I lose money while paper trading?',
    answer:
      'No. Paper trading uses real market prices with simulated capital and never touches an exchange balance. It is the default deployment mode — a strategy has to be explicitly promoted before it can place a real order, and that requires you to have connected your own exchange keys.',
  },
  {
    question: 'Is the desktop app available?',
    answer:
      `Yes, as an early beta (version ${DESKTOP_RELEASE.version}) for Windows, macOS and Linux — the platforms section above has the downloads and their checksums. The builds are not code-signed yet, so your operating system will warn you on first launch; each download says exactly what to click. The desktop terminal signs in to the same account as the web platform, so your strategies and history are in both. The web platform needs no install and is the most complete way to start.`,
  },
  {
    question: 'How much does it cost to start?',
    answer:
      'Nothing. The Free plan includes the visual builder, VectorBT backtesting, paper trading and one active strategy, with no card required. Paid plans start with Trader, which is where a strategy can be automated on a connected exchange; Pro Quant adds machine learning nodes, parameter optimization and the ability to publish to the marketplace. The pricing section on this page lists every plan with its monthly and annual price in your own currency.',
  },
  {
    question: 'Is there a trial of the paid plans?',
    answer:
      'Yes. Trader, Pro Quant and Business each start with a 10-day trial that costs one unit of the currency you pay in \u2014 the smallest amount the payment gateway accepts \u2014 and each plan card above shows that amount and the price charged after it. Starting the trial sets up autopay. Cancel any time within the 10 days from the billing page and you are never charged the plan price. If you keep it, the plan\u2019s full price is charged automatically on day 10 and on each renewal after that, until you cancel. One trial per account.',
  },
  {
    question: 'Can I earn money from strategies I build?',
    answer:
      'Yes, on Pro Quant and Business. You can publish eligible strategies to the Strategy Marketplace — a completed backtest and a real order block are required, and submissions are moderated before they go live — and you keep 90% of the marketplace subscription revenue they generate, with VyomQuant taking 10%. The share is calculated after the marketplace\u2019s payment, refund and chargeback handling, so reversals net out of earnings. Free and Trader can browse the marketplace and Trader can subscribe to strategies, but neither can publish.',
  },
]

const platformAndRisk = [
  {
    question: 'Which exchanges can I connect?',
    answer:
      'Connectivity runs through CCXT.pro, which reaches a large set of venues through one interface. We certify venues individually rather than claiming them all: no venue has completed full production certification yet, since that requires a real account and order run that has not been performed against any of them. Binance, Bybit and OKX have a working sandbox you can practise against today. A strategy promoted to live places real orders with real funds. Any exchange can be connected and tested in the Exchange Manager, where the real certification level is shown before you route anything.',
  },
  {
    question: 'How is a backtest different from what most bots show me?',
    answer:
      'A single backtest is easy to overfit. Alongside the VectorBT simulation, the research engine runs Monte Carlo — 100 to 1,000 re-runs with randomised slippage and latency — plus walk-forward splits and a parameter sensitivity sweep. Results are stored with the graph hash, dataset checksum and engine version so a run can be reproduced.',
  },
  {
    question: 'What happens when a strategy breaches its risk limit?',
    answer:
      'New entries are refused before they reach the exchange. You can limit total exposure, daily loss and the share in one asset across all your running strategies, and exits still go through. A limit does not close positions you already hold, so they can keep losing after it is reached.',
  },
  {
    question: 'Are my exchange API keys safe?',
    answer:
      'Keys are encrypted before storage with an integrity check on every record, are never sent to the browser, and are injected into the execution environment only at runtime. Row-level security in the database scopes them to your account. We hold no third-party security certification yet, and we will say so plainly until we do.',
  },
  {
    question: 'Can I change or cancel my plan?',
    answer:
      'Yes, from the billing panel at any time, with changes taking effect at the next cycle. Cancelling during a 10-day trial stops autopay before the first full charge, so nothing more is taken. Moving down a plan never deletes anything: strategies you built above your new capacity stay intact and readable, and the billing page tells you which allowances you are over. What a lower plan prevents is creating or activating MORE than it allows — not keeping what you already have.',
  },
  {
    question: 'What counts against my monthly limits?',
    answer:
      'Backtests, optimization runs and ML training runs are monthly allowances that reset at the start of each month, and a run counts whether it succeeds or fails — the compute is spent either way. Everything else is a live count of what exists right now: strategies, exchange connections, ML models, marketplace listings and marketplace subscriptions. Delete one and the capacity comes back immediately. Historical data, alerts and marketplace browsing carry no limit on any plan.',
  },
]

function RuledAccordion({ idPrefix, items }) {
  const [openSet, setOpenSet] = useState(() => new Set([0]))

  const toggle = (index) => {
    setOpenSet((prev) => {
      const next = new Set(prev)
      if (next.has(index)) next.delete(index)
      else next.add(index)
      return next
    })
  }

  return (
    <div className="divide-y divide-line-default border-y border-line-default">
      {items.map((item, index) => {
        const isOpen = openSet.has(index)
        const buttonId = `${idPrefix}-btn-${index}`
        const panelId = `${idPrefix}-panel-${index}`
        return (
          <div key={item.question}>
            <button
              id={buttonId}
              type="button"
              aria-expanded={isOpen}
              aria-controls={panelId}
              onClick={() => toggle(index)}
              className="landing-row-hover flex w-full items-center justify-between gap-4 py-4 text-left sm:px-2"
            >
              <span className={`text-sm font-semibold transition-colors sm:text-base ${isOpen ? 'text-brand' : 'text-content-primary'}`}>
                {item.question}
              </span>
              <ChevronDown
                aria-hidden="true"
                className={`h-4 w-4 shrink-0 text-content-secondary transition-transform duration-200 ${
                  isOpen ? 'rotate-180 text-brand' : ''
                }`}
              />
            </button>
            <div
              id={panelId}
              role="region"
              aria-labelledby={buttonId}
              data-open={isOpen ? 'true' : 'false'}
              className="landing-faq-body"
            >
              <div className="landing-faq-inner">
                <p className="pb-4 text-sm leading-relaxed text-content-secondary sm:px-2">
                  {item.answer}
                </p>
              </div>
            </div>
          </div>
        )
      })}
    </div>
  )
}

export default function FAQ() {
  return (
    <section
      id="faq"
      className="border-t border-line-default/80 py-16 lg:py-22"
      aria-label="Frequently asked questions"
    >
      <div className="section-container">
        <div className="section-inner">
          <div className="grid gap-10 lg:grid-cols-[minmax(0,0.34fr)_minmax(0,0.66fr)] lg:gap-14">
            <Reveal className="lg:sticky lg:top-24 lg:self-start">
              <h2 className="text-3xl font-black leading-[1.08] tracking-[-0.03em] text-content-primary sm:text-4xl">
                Questions worth asking first
              </h2>
              <p className="mt-4 text-base leading-relaxed text-content-secondary">
                Including the ones where the answer is no.
              </p>
              <p className="mt-6 text-sm leading-relaxed text-content-secondary">
                Still deciding? The{' '}
                <Link
                  to="/legal/risk"
                  className="font-semibold text-brand underline underline-offset-4 hover:text-brand-hover"
                >
                  risk disclosure
                </Link>{' '}
                is worth five minutes before you automate anything.
              </p>
            </Reveal>

            <div className="space-y-10">
              <div>
                <h3 className="mb-3 font-mono text-xs font-bold uppercase tracking-[0.14em] text-content-secondary">
                  Getting started
                </h3>
                <RuledAccordion idPrefix="faq-start" items={gettingStarted} />
              </div>
              <div>
                <h3 className="mb-3 font-mono text-xs font-bold uppercase tracking-[0.14em] text-content-secondary">
                  Platform, risk and billing
                </h3>
                <RuledAccordion idPrefix="faq-risk" items={platformAndRisk} />
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
