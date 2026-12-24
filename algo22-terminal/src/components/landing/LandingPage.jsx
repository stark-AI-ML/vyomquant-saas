/**
 * LandingPage — the public surface at `/`.
 *
 * Wraps the entire page in `<MotionConfig reducedMotion="user">`, renders the
 * fixed token-driven `<AmbientCanvas />` order-flow field behind `<main>`, and
 * keeps every route, section anchor, safety disclosure, and pricing contract intact.
 */

import { useEffect } from 'react'
import { MotionConfig } from 'motion/react'

import { useTheme } from '../../design/theme'
import { useHashScroll } from './sectionLinks'

import AmbientCanvas from './AmbientCanvas'
import Navbar from './Navbar'
import Hero from './Hero'
import ChapterMarketData from './ChapterMarketData'
import ChapterLogic from './ChapterLogic'
import ChapterChecks from './ChapterChecks'
import HowItWorks from './HowItWorks'
import MarketplaceSection from './MarketplaceSection'
import CreatorSection from './CreatorSection'
import SecuritySection from './SecuritySection'
import DownloadSection from './DownloadSection'
import Pricing from './Pricing'
import FAQ from './FAQ'
import FinalCTA from './FinalCTA'
import Footer from './Footer'
import './landing.css'

export default function LandingPage() {
  const { syncToRoute } = useTheme()
  useEffect(() => {
    syncToRoute()
    return () => syncToRoute()
  }, [syncToRoute])
  useHashScroll()

  return (
    <MotionConfig reducedMotion="user">
      <div className="landing-root min-h-screen bg-surface-canvas">
        <AmbientCanvas />
        <Navbar />
        <main id="main-content" tabIndex={-1} className="relative z-10 landing-bands">
          <Hero />
          <ChapterMarketData />
          <ChapterLogic />
          <ChapterChecks />
          <HowItWorks />
          <MarketplaceSection />
          <CreatorSection />
          <SecuritySection />
          <DownloadSection />
          <Pricing />
          <FAQ />
          <FinalCTA />
        </main>
        <div className="relative z-10">
          <Footer />
        </div>
      </div>
    </MotionConfig>
  )
}
