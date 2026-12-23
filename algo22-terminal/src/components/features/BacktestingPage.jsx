/**
 * src/components/features/BacktestingPage.jsx — the public page for backtesting.
 *
 * EVERY CLAIM HERE WAS READ OUT OF THE CODE THAT IMPLEMENTS IT, not from a feature list.
 * The audit behind it is docs/seo/PRODUCT-PAGE-AUDIT.md; the specific sources are
 * `backend/backtesting_engine.py` (vectorbt `from_signals`, `fees=`, `slippage=`),
 * `backend/backtest_runtime.py`, `routers/strategy_operations.py` (the commission and
 * slippage a caller supplies) and `pages/Backtester.jsx` (the labels a user actually sees:
 * "Candles read", "Coverage found", "Equity curve", "Drawdown curve", "Net P&L per trade",
 * "One stored version, one historical window").
 *
 * WHAT IS DELIBERATELY NOT ON THIS PAGE
 * =====================================
 * No performance figure, no example return, no win rate, no equity screenshot. Every number
 * a reader could mistake for a result would have to come from a backtest somebody ran, and
 * presenting one on a marketing page is how "here is what the tool reports" becomes "here is
 * what you will earn". The page describes the MEASUREMENTS and leaves the figures to the
 * reader's own run.
 *
 * No invented UI. `ScreenshotComingSoon` already exists for the case where a visual is
 * wanted and none can honestly be shown, and a product screenshot needs a populated account
 * to capture — which is an open question in the audit, not something to fake.
 *
 * The limitations section is not a disclaimer bolted on the end. Look-ahead bias,
 * survivorship and cost sensitivity are the three things that make a backtest misleading,
 * and a page about backtesting that omits them is selling the wrong idea of the tool.
 */

import React from 'react'
import { Link } from 'react-router-dom'
import {
  Activity,
  AlertTriangle,
  BarChart3,
  Clock,
  Coins,
  GitBranch,
  LineChart,
  Repeat,
  ShieldAlert,
} from 'lucide-react'

import Navbar from '../landing/Navbar'
import Footer from '../landing/Footer'

/** What the engine reports. Named from the metric keys the backend actually computes. */
const MEASUREMENTS = [
  {
    icon: LineChart,
    name: 'Equity and drawdown curves',
    body:
      'The equity curve and a separate drawdown curve, so a run that ended up is still '
      + 'legible as one that spent months underwater on the way.',
  },
  {
    icon: BarChart3,
    name: 'Risk-adjusted return',
    body:
      'Sharpe, Sortino and Calmar. Sortino penalises only downside deviation and Calmar '
      + 'divides return by maximum drawdown, so a strategy that looks acceptable on one '
      + 'can look poor on another — which is the point of reporting all three.',
  },
  {
    icon: Activity,
    name: 'Trade-level distribution',
    body:
      'Net P&L per trade, win rate, profit factor and expectancy, alongside the trade '
      + 'count. A high win rate with negative expectancy is a common and expensive shape, '
      + 'and it is only visible when both are shown.',
  },
  {
    icon: ShieldAlert,
    name: 'Maximum drawdown',
    body:
      'The worst peak-to-trough fall over the window. This is the figure that decides '
      + 'whether a strategy is survivable at your position size, rather than merely '
      + 'profitable on paper.',
  },
]

export default function BacktestingPage() {
  return (
    <div className="min-h-screen bg-surface-canvas">
      <Navbar />

      <main id="main-content" tabIndex={-1}>
        {/* ── Problem and promise ─────────────────────────────────────────── */}
        <section
          className="border-b border-line-default py-20 lg:py-28"
          aria-label="Crypto strategy backtesting"
        >
          <div className="section-container">
            <div className="section-inner">
              <div className="mx-auto max-w-3xl">
                <p className="text-sm font-semibold uppercase tracking-widest text-content-secondary">
                  Backtesting
                </p>
                <h1 className="mt-4 text-4xl font-black tracking-tight text-content-primary sm:text-5xl">
                  Test a crypto strategy against history, with the costs included
                </h1>
                <p className="mt-6 text-lg leading-relaxed text-content-secondary">
                  A backtest that ignores fees and slippage will tell you almost any strategy
                  works. VyomQuant runs your strategy over historical candles on{' '}
                  <span className="font-semibold text-content-primary">vectorbt</span>, applies
                  the trading costs you specify, and reports what is left — including how far
                  it fell at its worst.
                </p>
                <div className="mt-10 flex flex-wrap items-center gap-4">
                  <Link
                    to="/signup"
                    className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-brand px-8 py-4 text-base font-bold text-content-inverse shadow-raised transition-colors duration-150 hover:bg-brand-hover sm:w-auto"
                  >
                    Run a backtest free
                  </Link>
                  <Link
                    to="/marketplace"
                    className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-line-strong bg-surface-raised px-6 py-4 text-base font-semibold text-content-primary transition-colors duration-150 hover:border-brand/40 hover:bg-surface-inset sm:w-auto"
                  >
                    Browse published strategies
                  </Link>
                </div>
                <p className="mt-5 text-sm text-content-secondary">
                  Paper trading is the default. No card is required for the free tier.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* ── Costs, the thing most backtests get wrong ───────────────────── */}
        <section
          className="border-b border-line-default py-20 lg:py-24"
          aria-label="Transaction costs"
        >
          <div className="section-container">
            <div className="section-inner">
              <div className="mx-auto max-w-3xl">
                <h2 className="text-3xl font-black tracking-tight text-content-primary sm:text-4xl">
                  Fees and slippage are inputs, not an afterthought
                </h2>
                <p className="mt-5 text-lg leading-relaxed text-content-secondary">
                  Both are parameters of the run, passed to the engine rather than applied
                  afterwards, so every trade in the result has already paid them.
                </p>

                <dl className="mt-10 grid gap-8 sm:grid-cols-2">
                  <div>
                    <dt className="flex items-center gap-2 font-semibold text-content-primary">
                      <Coins className="h-5 w-5 text-brand" aria-hidden="true" />
                      Commission
                    </dt>
                    <dd className="mt-3 leading-relaxed text-content-secondary">
                      Charged per trade as a fraction of trade value. The default models a
                      0.1% taker fee, which is a common spot rate — set it to your venue&apos;s
                      actual schedule rather than trusting the default.
                    </dd>
                  </div>
                  <div>
                    <dt className="flex items-center gap-2 font-semibold text-content-primary">
                      <Activity className="h-5 w-5 text-brand" aria-hidden="true" />
                      Slippage and spread
                    </dt>
                    <dd className="mt-3 leading-relaxed text-content-secondary">
                      Applied together as one effective figure, so a strategy that trades
                      often is charged for the gap between the price it wanted and the price
                      it would realistically get.
                    </dd>
                  </div>
                </dl>

                <p className="mt-8 rounded-lg border border-line-default bg-surface-raised p-5 text-sm leading-relaxed text-content-secondary">
                  <span className="font-semibold text-content-primary">Why this matters:</span>{' '}
                  a high-frequency strategy that is profitable at zero cost is often
                  unprofitable at 0.1% per trade. Testing without costs does not make a
                  strategy look slightly better — it can invert the conclusion entirely.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* ── What gets measured ──────────────────────────────────────────── */}
        <section className="border-b border-line-default py-20 lg:py-24" aria-label="What is measured">
          <div className="section-container">
            <div className="section-inner">
              <div className="mx-auto max-w-3xl">
                <h2 className="text-3xl font-black tracking-tight text-content-primary sm:text-4xl">
                  What a run reports
                </h2>
                <p className="mt-5 text-lg leading-relaxed text-content-secondary">
                  One number cannot describe a strategy, so the result is a set that
                  disagrees with itself usefully.
                </p>

                <div className="mt-10 grid gap-10 sm:grid-cols-2">
                  {MEASUREMENTS.map(({ icon: Icon, name, body }) => (
                    <div key={name}>
                      <h3 className="flex items-center gap-2 font-semibold text-content-primary">
                        <Icon className="h-5 w-5 text-brand" aria-hidden="true" />
                        {name}
                      </h3>
                      <p className="mt-3 leading-relaxed text-content-secondary">{body}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ── Walk-forward ───────────────────────────────────────────────── */}
        <section
          className="border-b border-line-default py-20 lg:py-24"
          aria-label="Walk-forward validation"
        >
          <div className="section-container">
            <div className="section-inner">
              <div className="mx-auto max-w-3xl">
                <h2 className="text-3xl font-black tracking-tight text-content-primary sm:text-4xl">
                  In-sample and out-of-sample, reported separately
                </h2>
                <p className="mt-5 text-lg leading-relaxed text-content-secondary">
                  A strategy tuned until it fits a history will fit that history. The way to
                  see it is to measure the period the tuning never touched.
                </p>

                <div className="mt-10 space-y-6">
                  <div className="flex gap-4">
                    <Repeat className="mt-1 h-5 w-5 shrink-0 text-brand" aria-hidden="true" />
                    <div>
                      <h3 className="font-semibold text-content-primary">Walk-forward windows</h3>
                      <p className="mt-2 leading-relaxed text-content-secondary">
                        The engine reports average return and average Sharpe for in-sample and
                        out-of-sample periods as distinct figures.
                      </p>
                    </div>
                  </div>
                  <div className="flex gap-4">
                    <GitBranch className="mt-1 h-5 w-5 shrink-0 text-brand" aria-hidden="true" />
                    <div>
                      <h3 className="font-semibold text-content-primary">
                        One stored version, one historical window
                      </h3>
                      <p className="mt-2 leading-relaxed text-content-secondary">
                        A run is pinned to the exact saved version of the strategy it executed,
                        so a result cannot drift away from the logic that produced it after the
                        strategy is edited.
                      </p>
                    </div>
                  </div>
                  <div className="flex gap-4">
                    <Clock className="mt-1 h-5 w-5 shrink-0 text-brand" aria-hidden="true" />
                    <div>
                      <h3 className="font-semibold text-content-primary">
                        Candles read and coverage found
                      </h3>
                      <p className="mt-2 leading-relaxed text-content-secondary">
                        Every run states how many candles it actually read and what coverage
                        it found for the window, so a result produced from a thin or gappy
                        history is visible as one rather than silently averaged away.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ── Limitations. Not a footnote. ───────────────────────────────── */}
        <section className="border-b border-line-default py-20 lg:py-24" aria-label="Limitations">
          <div className="section-container">
            <div className="section-inner">
              <div className="mx-auto max-w-3xl">
                <h2 className="flex items-center gap-3 text-3xl font-black tracking-tight text-content-primary sm:text-4xl">
                  <AlertTriangle className="h-7 w-7 shrink-0 text-status-warning" aria-hidden="true" />
                  What a backtest cannot tell you
                </h2>
                <p className="mt-5 text-lg leading-relaxed text-content-secondary">
                  These are the reasons a good backtest and a losing strategy coexist
                  regularly. None of them is solved by this or any other tool.
                </p>

                <ul className="mt-10 space-y-6 text-content-secondary">
                  <li className="leading-relaxed">
                    <span className="font-semibold text-content-primary">
                      A backtest is not a prediction.
                    </span>{' '}
                    It measures how a rule would have behaved on one history. Markets change
                    regime, and the next period is not drawn from the same distribution.
                  </li>
                  <li className="leading-relaxed">
                    <span className="font-semibold text-content-primary">Overfitting is easy.</span>{' '}
                    Enough parameter adjustment will fit any history. The out-of-sample figures
                    exist to expose that, and they are only useful if you look at them before
                    tuning further.
                  </li>
                  <li className="leading-relaxed">
                    <span className="font-semibold text-content-primary">
                      Costs are an assumption you supply.
                    </span>{' '}
                    Real fees vary by venue, volume tier and order type, and real slippage
                    worsens with size and thin liquidity. A result is only as honest as the
                    figures you entered.
                  </li>
                  <li className="leading-relaxed">
                    <span className="font-semibold text-content-primary">
                      Execution is not modelled perfectly.
                    </span>{' '}
                    Partial fills, exchange downtime, API failures and liquidation mechanics
                    are live-trading realities a historical run does not reproduce.
                  </li>
                  <li className="leading-relaxed">
                    <span className="font-semibold text-content-primary">
                      Historical data has gaps.
                    </span>{' '}
                    Coverage is reported per run precisely because it is not always complete,
                    and a sparse window produces a confident-looking number from thin evidence.
                  </li>
                </ul>

                <p className="mt-10 leading-relaxed text-content-secondary">
                  This is why{' '}
                  <Link to="/features/paper-trading" className="underline hover:text-content-primary">
                    paper trading
                  </Link>{' '}
                  sits between a backtest and live capital, and why
                  it is the default. See the{' '}
                  <Link to="/legal/risk" className="underline hover:text-content-primary">
                    risk disclosure
                  </Link>{' '}
                  for what VyomQuant does and does not guarantee about strategy performance.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* ── Next step ──────────────────────────────────────────────────── */}
        <section className="py-20 lg:py-24" aria-label="Get started">
          <div className="section-container">
            <div className="section-inner">
              <div className="mx-auto max-w-2xl text-center">
                <h2 className="text-3xl font-black tracking-tight text-content-primary sm:text-4xl">
                  Backtest, then rehearse, then decide
                </h2>
                <p className="mt-5 text-lg leading-relaxed text-content-secondary">
                  Build a strategy on the canvas, run it over history with your own cost
                  assumptions, and move it to paper trading before any real capital is
                  involved.
                </p>
                <div className="mt-10 flex flex-wrap justify-center gap-4">
                  <Link
                    to="/signup"
                    className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-brand px-8 py-4 text-base font-bold text-content-inverse shadow-raised transition-colors duration-150 hover:bg-brand-hover sm:w-auto"
                  >
                    Create a free account
                  </Link>
                  <Link
                    to="/legal/risk"
                    className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-line-strong bg-surface-raised px-6 py-4 text-base font-semibold text-content-primary transition-colors duration-150 hover:border-brand/40 hover:bg-surface-inset sm:w-auto"
                  >
                    Read the risk disclosure
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  )
}
