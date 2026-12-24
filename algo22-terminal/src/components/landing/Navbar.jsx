/**
 * Navbar — fixed public header with GPU scroll-progress hairline and
 * smooth slide-in mobile drawer. Shared across /, /download, /marketplace, /legal, etc.
 */

import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, Menu, X } from 'lucide-react'
import { AnimatePresence, motion, useScroll, useSpring } from 'motion/react'

import SocialMediaLinks from '../brand/SocialMediaLinks'
import VyomQuantLogo from '../brand/VyomQuantLogo'
import { sectionPath } from './sectionLinks'
import { EASE_DRAWER } from './landingMotion'
import SkipLink from './SkipLink'

const SECTIONS = [
  { label: 'Market data', href: '#market-data' },
  { label: 'Logic', href: '#logic' },
  { label: 'Checks', href: '#checks' },
  { label: 'Paper then live', href: '#paper-live' },
  { label: 'Marketplace', href: '#marketplace' },
  { label: 'Pricing', href: '#pricing' },
  { label: 'FAQ', href: '#faq' },
]

const DOWNLOAD = { label: 'Download', to: '/download' }
const BACKTESTING = { label: 'Backtesting', to: '/features/backtesting' }

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const menuButton = useRef(null)
  const { scrollYProgress } = useScroll()
  const scaleX = useSpring(scrollYProgress, { stiffness: 320, damping: 38, restDelta: 0.001 })

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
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
        className={`fixed inset-x-0 top-0 z-50 transition-colors duration-200 ${
          scrolled
            ? 'border-b border-line-default bg-surface-overlay backdrop-blur-xl'
            : 'border-b border-transparent bg-surface-canvas/60 backdrop-blur-md'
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
              <VyomQuantLogo height={36} alt="" />
            </Link>

            <div className="hidden items-center gap-4 lg:flex xl:gap-6">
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
              <Link
                to={DOWNLOAD.to}
                className="text-sm font-medium text-content-secondary transition-colors duration-150 hover:text-content-primary"
              >
                {DOWNLOAD.label}
              </Link>
            </div>

            <div className="hidden shrink-0 items-center gap-3 md:flex">
              <Link
                to="/signin"
                className="px-2 py-1.5 text-sm font-semibold text-content-secondary transition-colors duration-150 hover:text-content-primary"
              >
                Sign In
              </Link>
              <Link
                to="/signup"
                className="landing-press landing-arrow-link inline-flex items-center gap-1.5 rounded-xl bg-brand px-4 py-2.5 text-sm font-bold text-content-inverse hover:bg-brand-hover"
              >
                Start free
                <ArrowRight className="landing-arrow-glyph h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </div>

            <button
              ref={menuButton}
              type="button"
              className="landing-press rounded-lg p-2 text-content-primary lg:hidden"
              onClick={() => setMenuOpen((open) => !open)}
              aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={menuOpen}
            >
              {menuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </button>
          </div>
        </div>

        {/* Crisp GPU scroll-progress hairline */}
        <motion.div
          aria-hidden="true"
          style={{ scaleX, transformOrigin: 'left center' }}
          className="pointer-events-none absolute inset-x-0 bottom-0 h-[1.5px] bg-brand/85"
        />
      </nav>

      <AnimatePresence>
        {menuOpen ? (
          <motion.div
            key="mobile-nav-sheet"
            initial={{ x: '100%', opacity: 0.92 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: '100%', opacity: 0.92 }}
            transition={{ duration: 0.28, ease: EASE_DRAWER }}
            className="fixed inset-0 z-40 overflow-y-auto bg-surface-canvas px-6 pb-10 pt-24 lg:hidden"
          >
            <div className="flex flex-col gap-1">
              {SECTIONS.map(({ label, href }) => (
                <Link
                  key={label}
                  to={sectionPath(href)}
                  onClick={() => setMenuOpen(false)}
                  className="border-b border-line-subtle py-4 text-left text-xl font-bold text-content-primary transition-colors hover:text-brand"
                >
                  {label}
                </Link>
              ))}
              <Link
                to={BACKTESTING.to}
                onClick={() => setMenuOpen(false)}
                className="border-b border-line-subtle py-4 text-left text-xl font-bold text-content-primary transition-colors hover:text-brand"
              >
                {BACKTESTING.label}
              </Link>
              <Link
                to={DOWNLOAD.to}
                onClick={() => setMenuOpen(false)}
                className="border-b border-line-subtle py-4 text-left text-xl font-bold text-content-primary transition-colors hover:text-brand"
              >
                {DOWNLOAD.label}
              </Link>
            </div>

            <div className="mt-8 flex flex-col gap-3">
              <Link
                to="/signup"
                onClick={() => setMenuOpen(false)}
                className="landing-press inline-flex items-center justify-center gap-2 rounded-xl bg-brand py-4 text-sm font-bold text-content-inverse"
              >
                Start free — no card required
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link
                to="/signin"
                onClick={() => setMenuOpen(false)}
                className="landing-press inline-flex items-center justify-center rounded-xl border border-line-strong py-4 text-sm font-semibold text-content-primary"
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
          </motion.div>
        ) : null}
      </AnimatePresence>
    </>
  )
}
