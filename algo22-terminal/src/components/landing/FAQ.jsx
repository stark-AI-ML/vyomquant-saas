/**
 * FAQ — compact 2-tab horizontal switcher with smooth grid-row disclosures (`#faq`).
 * Preserves all 12 Q&As verbatim while cutting vertical height in half.
 */

import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ChevronDown } from 'lucide-react'
import { AnimatePresence, MotionConfig, motion } from 'motion/react'

import { DESKTOP_RELEASE } from '../../design/desktopReleases'
import { INDICATOR_SPRING, sideSlideVariants } from './landingMotion'

const GROUPS = [
  {
    id: 'start',
    label: 'Getting started',
    items: [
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
          `Yes, as an early beta (version ${DESKTOP_RELEASE.version}) for Windows, macOS and Linux — visit the download page for installers and checksums. The builds are not code-signed yet, so your operating system will warn you on first launch; each download says exactly what to click. The desktop terminal signs in to the same account as the web platform, so your strategies and history are in both.`,
      },
      {
        question: 'How much does it cost to start?',
        answer:
          'Nothing. The Free plan includes the visual builder, VectorBT backtesting, paper trading and one active strategy, with no card required. Paid plans start with Trader, which is where a strategy can be automated on a connected exchange; Pro Quant adds machine learning nodes, parameter optimization and the ability to publish to the marketplace.',
      },
      {
        question: 'Is there a trial of the paid plans?',
        answer:
          'Yes. Trader, Pro Quant and Business each start with a 10-day trial that costs one unit of the currency you pay in — the smallest amount the payment gateway accepts — and each plan card above shows that amount and the price charged after it. Starting the trial sets up autopay. Cancel any time within the 10 days from the billing page and you are never charged the plan price. One trial per account.',
      },
      {
        question: 'Can I earn money from strategies I build?',
        answer:
          'Yes, on Pro Quant and Business. You can publish eligible strategies to the Strategy Marketplace — a completed backtest and a real order block are required, and submissions are moderated before they go live — and you keep 90% of the marketplace subscription revenue they generate, with VyomQuant taking 10%. The share is calculated after payment, refund and chargeback handling, so reversals net out of earnings.',
      },
    ],
  },
  {
    id: 'risk',
    label: 'Platform, risk & billing',
    items: [
      {
        question: 'Which exchanges can I connect?',
        answer:
          'Connectivity runs through CCXT.pro. We certify venues individually rather than claiming them all: no venue has completed full production certification yet. Binance, Bybit and OKX have a working sandbox you can practise against today. A strategy promoted to live places real orders with real funds. Any exchange can be connected and tested in the Exchange Manager, where the real certification level is shown before you route anything.',
      },
      {
        question: 'How is a backtest different from what most bots show me?',
        answer:
          'Alongside the VectorBT simulation, the research engine runs Monte Carlo — 100 to 1,000 re-runs with randomised slippage and latency — plus walk-forward splits and a parameter sensitivity sweep. Results are stored with the graph hash, dataset checksum and engine version so a run can be reproduced.',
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
          'Yes, from the billing panel at any time, with changes taking effect at the next cycle. Cancelling during a 10-day trial stops autopay before the first full charge. Moving down a plan never deletes anything: strategies above your new capacity stay intact and readable.',
      },
      {
        question: 'What counts against my monthly limits?',
        answer:
          'Backtests, optimization runs and ML training runs are monthly allowances that reset each month, and a run counts whether it succeeds or fails. Everything else is a live count of what exists right now: strategies, exchange connections, ML models, marketplace listings and subscriptions. Historical data, alerts and marketplace browsing carry no limit on any plan.',
      },
    ],
  },
]

export default function FAQ() {
  const [groupIdx, setGroupIdx] = useState(0)
  const [direction, setDirection] = useState(1)
  const [openMap, setOpenMap] = useState({ start: 0, risk: 0 })

  const group = GROUPS[groupIdx]

  const switchGroup = (next) => {
    if (next === groupIdx) return
    setDirection(next > groupIdx ? 1 : -1)
    setGroupIdx(next)
  }

  const toggleItem = (idx) => {
    setOpenMap((prev) => ({ ...prev, [group.id]: prev[group.id] === idx ? -1 : idx }))
  }

  return (
    <MotionConfig reducedMotion="user">
    <section
      id="faq"
      className="border-t border-line-default/80 bg-surface-canvas py-16 lg:py-20"
      aria-label="Frequently asked questions"
    >
      <div className="section-container">
        <div className="section-inner">
          <div className="grid gap-10 lg:grid-cols-[minmax(0,0.35fr)_minmax(0,0.65fr)] lg:gap-14">
            <div>
              <h2 className="text-3xl font-black leading-[1.08] tracking-[-0.03em] text-content-primary sm:text-4xl">
                Questions worth asking first.
              </h2>
              <p className="mt-3 text-base text-content-secondary">
                Including the ones where the answer is no.
              </p>

              {/* Group pill switcher */}
              <div className="mt-6 inline-flex rounded-full border border-line-default bg-surface-panel p-1" role="tablist" aria-label="FAQ categories">
                {GROUPS.map((g, idx) => {
                  const on = idx === groupIdx
                  return (
                    <button
                      key={g.id}
                      type="button"
                      role="tab"
                      aria-selected={on}
                      onClick={() => switchGroup(idx)}
                      className={`landing-press relative rounded-full px-4 py-1.5 text-xs font-semibold transition-colors ${
                        on ? 'text-content-inverse' : 'text-content-secondary hover:text-content-primary'
                      }`}
                    >
                      {on ? (
                        <motion.span
                          layoutId="faq-tab-pill"
                          transition={INDICATOR_SPRING}
                          aria-hidden="true"
                          className="absolute inset-0 rounded-full bg-brand"
                        />
                      ) : null}
                      <span className="relative whitespace-nowrap">{g.label}</span>
                    </button>
                  )
                })}
              </div>

              <p className="mt-6 text-sm text-content-secondary">
                Read the{' '}
                <Link
                  to="/legal/risk"
                  className="font-semibold text-brand underline underline-offset-4 hover:text-brand-hover"
                >
                  risk disclosure
                </Link>{' '}
                before automating live orders.
              </p>
            </div>

            <div className="overflow-hidden">
              <AnimatePresence mode="wait" custom={direction} initial={false}>
                <motion.div
                  key={group.id}
                  custom={direction}
                  variants={sideSlideVariants}
                  initial="enter"
                  animate="center"
                  exit="exit"
                  className="divide-y divide-line-default border-y border-line-default"
                >
                  {group.items.map((item, idx) => {
                    const isOpen = openMap[group.id] === idx
                    const btnId = `faq-${group.id}-btn-${idx}`
                    const panelId = `faq-${group.id}-panel-${idx}`
                    return (
                      <div key={item.question}>
                        <button
                          id={btnId}
                          type="button"
                          aria-expanded={isOpen}
                          aria-controls={panelId}
                          onClick={() => toggleItem(idx)}
                          className="landing-row-hover flex w-full items-center justify-between gap-4 py-4 text-left sm:px-2"
                        >
                          <span className={`text-sm font-semibold transition-colors sm:text-base ${
                            isOpen ? 'text-brand' : 'text-content-primary'
                          }`}>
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
                          aria-labelledby={btnId}
                          data-open={isOpen ? 'true' : 'false'}
                          className="landing-disclosure"
                        >
                          <div className="landing-disclosure-inner">
                            <p className="pb-4 text-sm leading-relaxed text-content-secondary sm:px-2">
                              {item.answer}
                            </p>
                          </div>
                        </div>
                      </div>
                    )
                  })}
                </motion.div>
              </AnimatePresence>
            </div>
          </div>
        </div>
      </div>
    </section>
    </MotionConfig>
  )
}
