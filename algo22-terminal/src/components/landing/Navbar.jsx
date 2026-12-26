/**
 * Navbar — Solana-inspired minimal, full-width dark top bar.
 *
 * ZERO `motion` dependency so every public route renders instantaneously.
 * Exact layout from reference:
 *   - Full-width seamless dark bar (NO rounded floating box!), bottom hairline only on scroll
 *   - Left group: exact vector `vyomquant-logo.svg` + `VyomQuant` wordmark, followed by nav links
 *   - Right group: restrained `Sign In` + subtle crisp `Start free` outline/pill (never loud cyan)
 *   - Thin GPU `scaleX` scroll progress hairline along the bottom edge
 */

import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, Menu, X } from 'lucide-react'
import { HAS_PUBLISHED_ARTICLES } from 'virtual:blog-status'

import SocialMediaLinks from '../brand/SocialMediaLinks'
import { sectionPath } from './sectionLinks'
import SkipLink from './SkipLink'

const SECTIONS = [
  { label: 'How it works', href: '#story' },
  { label: 'Marketplace', href: '#marketplace' },
  { label: 'Pricing', href: '#pricing' },
  { label: 'FAQ', href: '#faq' },
]

const DOWNLOAD = { label: 'Download', to: '/download' }
const LOGO_SVG = '/assets/branding/vyomquant-logo.svg'

/** Shown once an article is published: until then the page behind it is empty. */
const BLOG = { label: 'Blog', to: '/blog' }

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false)
  const [overLight, setOverLight] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const menuButton = useRef(null)

  useEffect(() => {
    const update = () => {
      setScrolled(window.scrollY > 24)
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
        className={`landing-nav fixed inset-x-0 top-0 z-50 border-b transition-[background-color,border-color] duration-200 ${
          scrolled
            ? overLight
              ? 'border-line-default bg-surface-canvas/92 backdrop-blur-xl'
              : 'border-line-default/80 bg-surface-canvas/88 backdrop-blur-xl'
            : 'border-transparent bg-surface-canvas/45 backdrop-blur-sm'
        }`}
        role="navigation"
        aria-label="Main Navigation"
      >
        <SkipLink />
        <div className="mx-auto flex h-[4.25rem] max-w-[90rem] items-center justify-between gap-6 px-5 sm:px-8 lg:px-12">
          {/* Left cluster: Logo + Wordmark directly followed by links (Solana layout) */}
          <div className="flex items-center gap-8 lg:gap-10">
            <Link
              to="/"
              className="flex shrink-0 items-center gap-2.5 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
              aria-label="VyomQuant home"
            >
              <img
                src={LOGO_SVG}
                alt=""
                width={38}
                height={27}
                loading="eager"
                decoding="async"
                style={{ width: '38px', height: '27px' }}
                className="block shrink-0 select-none"
                aria-hidden="true"
                data-brand="vyomquant-logo"
              />
              <span className="text-[1rem] font-bold tracking-[-0.025em] text-content-primary">
                VyomQuant
              </span>
            </Link>

            <div className="hidden items-center gap-6 lg:gap-7 md:flex">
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
                to={BACKTESTING.to}
                className="hidden text-sm font-medium text-content-secondary transition-colors duration-150 hover:text-content-primary xl:inline"
              >
                {BACKTESTING.label}
              </Link>
              {HAS_PUBLISHED_ARTICLES && (
                <Link
                  to={BLOG.to}
                  className="text-sm font-medium text-content-secondary transition-colors duration-150 hover:text-content-primary"
                >
                  {BLOG.label}
                </Link>
              )}
              <Link
                to={DOWNLOAD.to}
                className="whitespace-nowrap text-sm font-medium text-content-secondary transition-colors duration-150 hover:text-content-primary"
              >
                {DOWNLOAD.label}
              </Link>
            </div>
          </div>

          {/* Right cluster: calm minimal actions matching Solana's restraint */}
          <div className="hidden shrink-0 items-center gap-3 md:flex">
            <Link
              to="/signin"
              className="whitespace-nowrap px-3 py-1.5 text-sm font-medium text-content-secondary transition-colors duration-150 hover:text-content-primary"
            >
              Sign In
            </Link>
            {HAS_PUBLISHED_ARTICLES && (
              <Link
                to={BLOG.to}
                onClick={() => setMenuOpen(false)}
                className="border-b border-line-subtle py-4 text-left text-xl font-bold text-content-primary"
              >
                {BLOG.label}
              </Link>
            )}
            <Link
              to="/signup"
              className="landing-press landing-btn-ghost inline-flex items-center whitespace-nowrap rounded-lg px-4 py-1.5 text-sm font-semibold"
            >
              Start free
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
            {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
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
            className="landing-press landing-btn-primary inline-flex items-center justify-center gap-2 rounded-full py-3.5 text-sm font-bold"
          >
            Start free — no card required
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
          <Link
            to="/signin"
            tabIndex={menuOpen ? 0 : -1}
            onClick={() => setMenuOpen(false)}
            className="landing-press landing-btn-ghost inline-flex items-center justify-center rounded-full py-3.5 text-sm font-semibold"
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
