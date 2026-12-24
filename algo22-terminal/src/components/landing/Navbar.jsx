/**
 * Navbar — minimal, blazing-fast public header shared across /, /marketplace, /download, /legal.
 *
 * ZERO `motion` dependency so every public route renders instantaneously.
 * Uses pure CSS drawer transitions and a zero-re-render DOM-ref scroll progress hairline.
 * Automatically flips to light surface when scrolled over the landing page's Groww-style
 * light showcase band (`[data-nav-tone="light"]`).
 */

import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, Menu, X } from 'lucide-react'

import SocialMediaLinks from '../brand/SocialMediaLinks'
import VyomQuantLogo from '../brand/VyomQuantLogo'
import { sectionPath } from './sectionLinks'
import SkipLink from './SkipLink'

const SECTIONS = [
  { label: 'How it works', href: '#story' },
  { label: 'Marketplace', href: '#marketplace' },
  { label: 'Pricing', href: '#pricing' },
  { label: 'FAQ', href: '#faq' },
]

const DOWNLOAD = { label: 'Download', to: '/download' }

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false)
  const [overLight, setOverLight] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const menuButton = useRef(null)
  const progressRef = useRef(null)

  useEffect(() => {
    const update = () => {
      const y = window.scrollY
      setScrolled(y > 24)
      const doc = document.documentElement
      const max = Math.max(1, doc.scrollHeight - window.innerHeight)
      if (progressRef.current) {
        const ratio = Math.min(1, Math.max(0, y / max))
        progressRef.current.style.transform = `scaleX(${ratio.toFixed(4)})`
      }
      // Flip header tone smoothly when the Groww-style light band sits behind the header
      const lightBand = document.querySelector('[data-nav-tone="light"]')
      if (lightBand) {
        const rect = lightBand.getBoundingClientRect()
        setOverLight(rect.top <= 32 && rect.bottom >= 64)
      } else {
        setOverLight(false)
      }
    }
    update()
    window.addEventListener('scroll', update, { passive: true })
    window.addEventListener('resize', update, { passive: true })
    return () => {
      window.removeEventListener('scroll', update)
      window.removeEventListener('resize', update)
    }
  }, [])

  useEffect(() => {
    if (!menuOpen) return undefined
    const onKeyDown = (event) => {
      if (event.key !== 'Escape') return
      setMenuOpen(false)
      menuButton.current?.focus()
    }
    const covered = [...document.querySelectorAll('#main-content, footer')]
    covered.forEach((element) => element.setAttribute('inert', ''))
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    document.addEventListener('keydown', onKeyDown)
    return () => {
      covered.forEach((element) => element.removeAttribute('inert'))
      document.body.style.overflow = previousOverflow
      document.removeEventListener('keydown', onKeyDown)
    }
  }, [menuOpen])

  return (
    <>
      <nav
        data-theme={overLight ? 'light' : undefined}
        data-nav-surface={overLight ? 'light' : 'dark'}
        className={`landing-nav fixed inset-x-0 top-0 z-50 border-b transition-colors duration-200 ${
          scrolled
            ? overLight
              ? 'border-line-default bg-surface-canvas/90 backdrop-blur-xl'
              : 'border-line-default bg-surface-overlay backdrop-blur-xl'
            : 'border-transparent bg-transparent'
        }`}
        role="navigation"
        aria-label="Main Navigation"
      >
        <SkipLink />
        <div className="section-container">
          <div className="section-inner flex h-16 items-center justify-between gap-6">
            <Link
              to="/"
              className="flex shrink-0 items-center"
              aria-label="VyomQuant home"
            >
              <VyomQuantLogo height={34} alt="" />
            </Link>

            <div className="hidden items-center gap-7 md:flex">
              {SECTIONS.map(({ label, href }) => (
                <Link
                  key={label}
                  to={sectionPath(href)}
                  className="whitespace-nowrap text-sm font-medium text-content-secondary transition-colors duration-150 hover:text-content-primary"
                >
                  {label}
                </Link>
              ))}
              <Link
                to={DOWNLOAD.to}
                className="whitespace-nowrap text-sm font-medium text-content-secondary transition-colors duration-150 hover:text-content-primary"
              >
                {DOWNLOAD.label}
              </Link>
            </div>

            <div className="hidden shrink-0 items-center gap-3 md:flex">
              <Link
                to="/signin"
                className="whitespace-nowrap px-2.5 py-1.5 text-sm font-semibold text-content-secondary transition-colors duration-150 hover:text-content-primary"
              >
                Sign In
              </Link>
              <Link
                to="/signup"
                className="landing-press landing-arrow-link inline-flex items-center gap-1.5 whitespace-nowrap rounded-full bg-brand px-4 py-2 text-sm font-bold text-content-inverse hover:bg-brand-hover"
              >
                Start free
                <ArrowRight className="landing-arrow-glyph h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              </Link>
            </div>

            <button
              ref={menuButton}
              type="button"
              className="landing-press rounded-lg p-2 text-content-primary md:hidden"
              onClick={() => setMenuOpen((open) => !open)}
              aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={menuOpen}
            >
              {menuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </button>
          </div>
        </div>

        {/* GPU compositor scroll-progress hairline (zero React re-renders) */}
        <div
          ref={progressRef}
          aria-hidden="true"
          style={{ transform: 'scaleX(0)', transformOrigin: 'left center' }}
          className="pointer-events-none absolute inset-x-0 bottom-0 h-[1.5px] bg-brand"
        />
      </nav>

      {/* Pure CSS slide-in mobile sheet */}
      <div
        data-open={menuOpen ? 'true' : 'false'}
        aria-hidden={menuOpen ? undefined : 'true'}
        className="landing-nav-drawer fixed inset-0 z-40 overflow-y-auto bg-surface-canvas px-6 pb-10 pt-24 md:hidden"
      >
        <div className="flex flex-col gap-1">
          {SECTIONS.map(({ label, href }) => (
            <Link
              key={label}
              to={sectionPath(href)}
              tabIndex={menuOpen ? 0 : -1}
              onClick={() => setMenuOpen(false)}
              className="border-b border-line-subtle py-4 text-left text-xl font-bold text-content-primary transition-colors hover:text-brand"
            >
              {label}
            </Link>
          ))}
          <Link
            to={DOWNLOAD.to}
            tabIndex={menuOpen ? 0 : -1}
            onClick={() => setMenuOpen(false)}
            className="border-b border-line-subtle py-4 text-left text-xl font-bold text-content-primary transition-colors hover:text-brand"
          >
            {DOWNLOAD.label}
          </Link>
        </div>

        <div className="mt-8 flex flex-col gap-3">
          <Link
            to="/signup"
            tabIndex={menuOpen ? 0 : -1}
            onClick={() => setMenuOpen(false)}
            className="landing-press inline-flex items-center justify-center gap-2 rounded-full bg-brand py-4 text-sm font-bold text-content-inverse"
          >
            Start free — no card required
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
          <Link
            to="/signin"
            tabIndex={menuOpen ? 0 : -1}
            onClick={() => setMenuOpen(false)}
            className="landing-press inline-flex items-center justify-center rounded-full border border-line-strong py-4 text-sm font-semibold text-content-primary"
          >
            Sign In
          </Link>
        </div>

        <div className="mt-8 border-t border-line-subtle pt-6">
          <p className="mb-3 text-micro font-semibold uppercase tracking-widest text-content-secondary">
            Community
          </p>
          <SocialMediaLinks variant="icons" label="VyomQuant on social media" />
        </div>
      </div>
    </>
  )
}
