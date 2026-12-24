/**
 * DownloadSection — sleek single-row platform availability bar (`#download`).
 * Points directly to `/download`, which carries all four installers, unsigned-build
 * first-run OS instructions, and SHA-256 checksums.
 */

import { Link } from 'react-router-dom'
import { ArrowRight, Globe, MonitorDown } from 'lucide-react'
import { DESKTOP_RELEASE } from '../../design/desktopReleases'

export default function DownloadSection() {
  return (
    <section
      id="download"
      className="border-t border-line-default/80 bg-surface-canvas py-10 lg:py-12"
      aria-label="Platform availability"
    >
      <div className="section-container">
        <div className="section-inner">
          <div className="flex flex-col gap-5 rounded-2xl border border-line-default bg-surface-panel/75 px-6 py-5 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex items-start gap-3.5 sm:items-center">
              <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-wash">
                <Globe className="h-5 w-5 text-brand" aria-hidden="true" />
              </span>
              <div>
                <h2 className="text-base font-bold text-content-primary sm:text-lg">
                  Trade in the browser, or grab the desktop beta
                </h2>
                <p className="mt-0.5 text-xs text-content-secondary sm:text-sm">
                  Web terminal works immediately with no install. Native Windows, macOS &amp; Linux
                  builds (v{DESKTOP_RELEASE.version} beta · unsigned) connect to the same account.
                </p>
              </div>
            </div>

            <div className="flex shrink-0 flex-wrap items-center gap-3">
              <Link
                to="/app"
                className="landing-press landing-arrow-link inline-flex items-center gap-2 whitespace-nowrap rounded-full bg-brand px-5 py-2.5 text-sm font-bold text-content-inverse hover:bg-brand-hover"
              >
                Launch in browser
                <ArrowRight className="landing-arrow-glyph h-4 w-4" aria-hidden="true" />
              </Link>
              <Link
                to="/download"
                className="landing-press inline-flex items-center gap-2 whitespace-nowrap rounded-full border border-line-strong bg-surface-raised px-4 py-2.5 text-sm font-semibold text-content-primary hover:border-brand/50"
              >
                <MonitorDown className="h-4 w-4 text-content-secondary" aria-hidden="true" />
                Desktop installers &amp; checksums
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
