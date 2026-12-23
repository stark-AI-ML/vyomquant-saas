/**
 * `/marketplace` for the public: the marketplace itself, inside the site's header and footer,
 * with an introduction that does not depend on a request.
 *
 * `StrategyMarketplace` is also `/app/marketplace`, where the app shell supplies the navigation,
 * so the public frame lives here rather than in a branch inside that page. Before this, a visitor
 * arriving from a search result had no way to the rest of the site, and the static copy crawlers
 * read held a heading and a failed request.
 *
 * Every sentence below describes behaviour that exists: listings are open without an account,
 * a free listing is copied and a paid one is subscribed to, a subscription runs a strategy without
 * exposing its logic, and the deploy form opens on paper trading. Plan limits are left to the pricing table,
 * which is their one source.
 */

import { Link } from 'react-router-dom';

import Footer from '../components/landing/Footer';
import Navbar from '../components/landing/Navbar';
import StrategyMarketplace from './StrategyMarketplace';

const POINTS = [
  {
    title: 'Read a listing first',
    body:
      'You can browse without an account. A listing shows the results recorded for that strategy '
      + 'and the conditions it was measured in. A figure that was not measured is left blank.',
  },
  {
    title: 'Subscribe or copy',
    body:
      'The creator sets the price. A subscription lets you run the strategy without seeing its '
      + 'logic. A free listing can be copied into your own account where its creator allows it.',
  },
  {
    title: 'Start on paper',
    body:
      'The deploy form opens on paper trading, and going live is a choice you make. Your own '
      + 'risk limits apply, and the creator never has access to your exchange keys.',
  },
];

const linkClass = 'underline underline-offset-4 hover:text-content-primary';

export default function PublicMarketplace() {
  return (
    <div className="min-h-screen bg-surface-canvas">
      <Navbar />
      <main id="main-content" tabIndex={-1} className="pt-16">
        {/* A full screen is reserved, so listings arriving do not push the section below
            through the visitor's view. */}
        <div className="flex min-h-screen flex-col">
          <StrategyMarketplace />
        </div>

        <section
          className="border-t border-line-default py-16 lg:py-20"
          aria-labelledby="marketplace-how"
        >
          <div className="mx-auto max-w-7xl px-6">
            <h2 id="marketplace-how" className="text-page font-semibold text-content-primary">
              How the strategy marketplace works
            </h2>
            <dl className="mt-8 grid gap-8 md:grid-cols-3">
              {POINTS.map(({ title, body }) => (
                <div key={title}>
                  <dt className="text-title font-semibold text-content-primary">{title}</dt>
                  <dd className="mt-2 text-body leading-relaxed text-content-secondary">{body}</dd>
                </div>
              ))}
            </dl>
            <p className="mt-8 max-w-2xl text-body leading-relaxed text-content-secondary">
              Past results do not predict future ones. Read{' '}
              <Link to="/features/backtesting" className={linkClass}>
                what a backtest can and cannot tell you
              </Link>{' '}
              and the{' '}
              <Link to="/legal/risk" className={linkClass}>
                risk disclosure
              </Link>{' '}
              before you subscribe.
            </p>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
