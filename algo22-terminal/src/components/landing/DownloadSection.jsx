/**
 * DownloadSection — compact platform availability strip (`#download`).
 *
 * Keeps the Web platform lead action, all four declared PlatformArtifact panels
 * (with unsigned first-run warnings and SHA-256 disclosures), and the exact
 * same-account sentence linked to `DESKTOP_RELEASE.notesUrl`.
 */

import { Link } from 'react-router-dom'
import { ArrowRight, Globe, MonitorDown } from 'lucide-react'

import { DESKTOP_RELEASE } from '../../design/desktopReleases'
import { PlatformArtifact } from '../download/PlatformArtifact'
import { Reveal } from './landingMotion'

function WindowsIcon({ className }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M0 3.449L9.75 2.1v9.451H0m10.949-9.602L24 0v11.4H10.949M0 12.6h9.75v9.451L0 20.699M10.949 12.6H24V24l-12.9-1.801" />
    </svg>
  )
}

function AppleIcon({ className }) {
  return (
    <svg className={className} viewBox="0 0 814 1000" fill="currentColor" aria-hidden="true">
      <path d="M788.1 340.9c-5.8 4.5-108.2 62.2-108.2 190.5 0 148.4 130.3 200.9 134.2 202.2-.6 3.2-20.7 71.9-68.7 141.9-42.8 61.6-87.5 123.1-155.5 123.1s-85.5-39.5-164-39.5c-76 0-103.7 40.8-165.9 40.8s-105-36.8-162.8-108.8L274 737.7c-55.9-37.8-116.1-85.2-116.1-170.9 0-10.3.7-21.2 2-32.2 14.1-97.3 76.2-148.6 149-148.6 52.8 0 84.7 35.9 135.2 35.9 48.4 0 88.4-38.5 143.2-38.5 36 0 92.3 14.9 134.4 55.4zM535.2 10.1c25.1 27.6 44.4 67.6 44.4 107.9 0 7.1-.6 14.3-1.7 21.4-30.6 4.5-68.7 27.2-93.2 55.4-23.2 26.1-41.9 63.5-41.9 99.3 0 6.4.7 12.7 1.7 18.9 37.9 6.3 77.2-15.3 103.7-43.9 26.5-28.7 47.8-72.4 47.8-116.2z" />
    </svg>
  )
}

function LinuxIcon({ className }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M12 2C10.5 2 9.2 3.1 9 4.6C8.2 4.1 7.2 4 6.3 4.4C5.1 4.9 4.2 6 4 7.3C3.5 8.1 3.5 9.1 3.9 10C3.3 11 3.2 12.2 3.7 13.3C4.2 14.4 5.2 15.1 6.4 15.3C6.7 16.6 7.6 17.6 8.8 18.2C10 18.8 11.4 18.8 12.6 18.2C13.8 17.6 14.7 16.6 15 15.3C16.2 15.1 17.2 14.4 17.7 13.3C18.2 12.2 18.1 11 17.5 10C17.9 9.1 17.9 8.1 17.4 7.3C17.2 6 16.3 4.9 15.1 4.4C14.2 4 13.2 4.1 12.4 4.6C12.2 3.1 10.9 2 9.4 2H12Z" />
    </svg>
  )
}

export default function DownloadSection() {
  return (
    <section
      id="download"
      className="border-t border-line-default/80 bg-surface-panel/55 py-16 backdrop-blur-[2px] lg:py-22"
      aria-label="Platform availability"
    >
      <div className="section-container">
        <div className="section-inner">
          {/* Web lead bar — horizontal instead of tall stacked card */}
          <div className="flex flex-col gap-6 border-b border-line-default pb-8 lg:flex-row lg:items-end lg:justify-between">
            <Reveal className="max-w-2xl">
              <h2 className="text-3xl font-black leading-[1.08] tracking-[-0.03em] text-content-primary sm:text-4xl">
                Trade in the browser, or on your desktop
              </h2>
              <p className="mt-3 text-base leading-relaxed text-content-secondary">
                The web platform is live and complete — nothing to install, nothing to configure.
                Native desktop terminals for Windows, macOS and Linux are available as a{' '}
                {DESKTOP_RELEASE.version} beta. They are not code-signed yet, so each download
                below tells you exactly what your operating system will ask of you on first
                launch.
              </p>
            </Reveal>

            <div className="flex shrink-0 flex-wrap items-center gap-4 rounded-xl border border-brand/30 bg-brand-wash/75 px-5 py-4">
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-lg bg-brand">
                <Globe className="h-5 w-5 text-content-inverse" aria-hidden="true" />
              </span>
              <div>
                <h3 className="text-base font-bold text-content-primary">Web platform</h3>
                <p className="font-mono text-micro uppercase tracking-wider text-status-profit">
                  Available now · free tier included
                </p>
              </div>
              <Link
                to="/app"
                className="landing-press landing-arrow-link inline-flex items-center justify-center gap-2 rounded-lg bg-brand px-4 py-2.5 text-sm font-bold text-content-inverse hover:bg-brand-hover"
              >
                Launch in browser
                <ArrowRight className="landing-arrow-glyph h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </div>

          <div className="mt-7 mb-4 flex flex-wrap items-center gap-2.5">
            <MonitorDown className="h-4 w-4 text-content-secondary" aria-hidden="true" />
            <h3 className="text-title font-bold text-content-primary">
              Native desktop terminals
            </h3>
            <span className="rounded-md border border-status-warning/30 bg-status-warning-wash px-2 py-0.5 font-mono text-micro font-semibold uppercase tracking-wider text-content-primary">
              v{DESKTOP_RELEASE.version} beta · unsigned
            </span>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <PlatformArtifact
              platform="windows"
              level={4}
              actions={<WindowsIcon className="h-4 w-4 text-content-secondary" />}
            />
            <PlatformArtifact
              platform="macos"
              level={4}
              actions={<AppleIcon className="h-4 w-4 text-content-secondary" />}
            />
            <PlatformArtifact
              platform="linuxAppImage"
              level={4}
              actions={<LinuxIcon className="h-4 w-4 text-content-secondary" />}
            />
            <PlatformArtifact
              platform="linuxDeb"
              level={4}
              actions={<LinuxIcon className="h-4 w-4 text-content-secondary" />}
            />
          </div>

          <p className="mt-5 font-mono text-micro leading-relaxed text-content-secondary">
            The desktop terminals connect to the same account, strategies and history —
            nothing you build in the browser needs rebuilding. Verify any download against
            its SHA-256 above, or read the{' '}
            <a
              href={DESKTOP_RELEASE.notesUrl}
              className="underline decoration-dotted hover:text-content-primary"
            >
              full release notes and checksums
            </a>
            .
          </p>
        </div>
      </div>
    </section>
  )
}
