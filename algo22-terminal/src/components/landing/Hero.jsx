/**
 * Hero — Solana-inspired dark obsidian brand-first hero.
 *
 * Pure CSS frame-0 entrance + zero `motion` dependency in this critical path so
 * first paint is instant. Houses the exclusive HeroLightField (dissolves cleanly
 * when scrolled past) and a frameless, subtly pointer-tilted interactive StrategyGraph.
 * No legal disclaimer caption, no boxy wrapper chrome, no background grid noise.
 */

import { useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import { ArrowDown, ArrowRight } from 'lucide-react'

import HeroLightField from './HeroLightField'
import StrategyGraph from './StrategyGraph'

export default function Hero() {
  const stageRef = useRef(null)
  const cueRef = useRef(null)

  useEffect(() => {
    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches
    const fine = window.matchMedia?.('(hover: hover) and (pointer: fine)')?.matches
    const stage = stageRef.current
    const cue = cueRef.current

    // Fade scroll cue smoothly once the visitor begins scrolling
    const onScroll = () => {
      if (!cue) return
      const fade = Math.max(0, 1 - window.scrollY / 140)
      cue.style.opacity = String(fade)
    }
    window.addEventListener('scroll', onScroll, { passive: true })

    if (reduce || !fine || !stage) {
      return () => window.removeEventListener('scroll', onScroll)
    }

    // Subtle spring-damped 3D tilt following cursor directly via DOM ref (0 React re-renders)
    let rx = 0
    let ry = 0
    let tx = 0
    let ty = 0
    let raf = 0

    const tick = () => {
      rx += (tx - rx) * 0.08
      ry += (ty - ry) * 0.08
      stage.style.transform = `perspective(1200px) rotateX(${rx.toFixed(3)}deg) rotateY(${ry.toFixed(3)}deg)`
      if (Math.abs(tx - rx) > 0.01 || Math.abs(ty - ry) > 0.01) {
        raf = requestAnimationFrame(tick)
      } else {
        raf = 0
      }
    }

    const onMove = (e) => {
      const rect = stage.getBoundingClientRect()
      if (!rect.width || !rect.height) return
      const nx = (e.clientX - rect.left) / rect.width - 0.5
      const ny = (e.clientY - rect.top) / rect.height - 0.5
      tx = -ny * 3.2
      ty = nx * 3.8
      if (!raf) raf = requestAnimationFrame(tick)
    }

    const onLeave = () => {
      tx = 0
      ty = 0
      if (!raf) raf = requestAnimationFrame(tick)
    }

    stage.addEventListener('pointermove', onMove, { passive: true })
    stage.addEventListener('pointerleave', onLeave, { passive: true })

    return () => {
      if (raf) cancelAnimationFrame(raf)
      stage.removeEventListener('pointermove', onMove)
      stage.removeEventListener('pointerleave', onLeave)
      window.removeEventListener('scroll', onScroll)
    }
  }, [])

  return (
    <section
      className="relative isolate flex min-h-[100svh] flex-col justify-center overflow-hidden bg-surface-canvas pt-20 pb-6 sm:pt-24 sm:pb-8"
      aria-label="VyomQuant overview"
    >
      {/* Hero-only silk light-wave canvas — completely gone once you scroll past */}
      <HeroLightField />

      <div className="section-container relative z-10 w-full">
        <div className="section-inner flex flex-col items-center text-center">
          {/* Calm brand-state pill */}
          <span
            className="hero-fade mb-5 inline-flex items-center gap-2 rounded-full border border-brand/25 bg-surface-panel/75 px-3.5 py-1.5 backdrop-blur-md"
          >
            <span className="landing-dot-pulse h-1.5 w-1.5 rounded-full bg-brand" aria-hidden="true" />
            <span className="text-xs font-medium text-content-primary">
              Early access · Paper trading by default
            </span>
          </span>

          {/* Monumental crisp display headline */}
          <h1
            style={{ '--hero-delay': '20ms' }}
            className="hero-enter max-w-4xl text-4xl font-black leading-[0.98] tracking-[-0.04em] text-content-primary sm:text-5xl lg:text-[4.15rem]"
          >
            Build crypto strategies you can see.
          </h1>

          {/* One tight, confident line */}
          <p
            style={{ '--hero-delay': '50ms' }}
            className="hero-enter mt-4 max-w-[54ch] text-base leading-relaxed text-content-primary/85 sm:text-lg"
          >
            Design visually, stress-test on real history, and run on paper before risking capital.
          </p>

          {/* Clean pill CTAs */}
          <div
            style={{ '--hero-delay': '80ms' }}
            className="hero-enter mt-6 flex w-full flex-col items-center justify-center gap-3 sm:w-auto sm:flex-row"
          >
            <Link
              to="/signup"
              className="landing-press landing-arrow-link inline-flex w-full items-center justify-center gap-2 whitespace-nowrap rounded-full bg-brand px-7 py-3 text-sm font-bold text-content-inverse shadow-raised hover:bg-brand-hover sm:w-auto sm:text-base"
            >
              Build your first strategy free
              <ArrowRight className="landing-arrow-glyph h-4 w-4 shrink-0" aria-hidden="true" />
            </Link>
            <Link
              to="/marketplace"
              className="landing-press inline-flex w-full items-center justify-center gap-2 whitespace-nowrap rounded-full border border-line-strong bg-surface-panel/70 px-7 py-3 text-sm font-semibold text-content-primary backdrop-blur-md hover:border-brand/45 hover:bg-surface-raised sm:w-auto sm:text-base"
            >
              Browse strategies
            </Link>
          </div>

          {/* Frameless interactive strategy graph — floating over the silk light wave */}
          <div
            style={{ '--hero-delay': '110ms' }}
            className="hero-enter mt-7 w-full max-w-[58rem] lg:mt-8"
          >
            <div ref={stageRef} className="will-change-transform">
              <StrategyGraph />
            </div>
          </div>

          {/* Quiet scroll cue fading automatically on scroll */}
          <a
            ref={cueRef}
            href="#story"
            aria-label="Scroll to see how VyomQuant works"
            className="landing-scroll-cue mt-4 hidden items-center gap-1.5 font-mono text-micro text-content-secondary transition-colors hover:text-content-primary lg:inline-flex"
          >
            <span>See how it works</span>
            <ArrowDown className="h-3 w-3" aria-hidden="true" />
          </a>
        </div>
      </div>
    </section>
  )
}
