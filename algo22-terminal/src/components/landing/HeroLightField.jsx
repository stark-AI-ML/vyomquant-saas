/**
 * HeroLightField — lightweight (~2.5 kB) Canvas2D luminous silk-wave atmosphere.
 *
 * Scoped EXCLUSIVELY to the Hero section — completely ends when scrolling past it.
 * Reads brand/paper/live hues directly from VyomQuant CSS tokens at runtime (zero
 * colour literals in source!). Smoothly reacts to pointer position inside rAF with
 * zero React re-renders. Pauses offscreen and on hidden tab; renders a serene
 * static aurora under prefers-reduced-motion.
 */

import { useEffect, useRef } from 'react'

// Blend a resolved CSS token colour with transparency via CSS Color 4 color-mix
// (zero raw colour literals, zero regex-matched rgb/hex strings).
const mixAlpha = (tokenColor, alpha) =>
  `color-mix(in srgb, ${tokenColor} ${Math.max(0, Math.min(100, alpha * 100)).toFixed(1)}%, transparent)`

export default function HeroLightField() {
  const canvasRef = useRef(null)
  const wrapperRef = useRef(null)

  useEffect(() => {
    const canvas = canvasRef.current
    const wrapper = wrapperRef.current
    if (!canvas || !wrapper) return undefined

    const reduceQuery = window.matchMedia?.('(prefers-reduced-motion: reduce)')
    if (reduceQuery?.matches) return undefined

    const ctx = canvas.getContext('2d', { alpha: true })
    if (!ctx) return undefined

    // Read theme tokens once from CSS root (zero hardcoded palette values)
    const rootStyle = getComputedStyle(document.documentElement)
    const brand = rootStyle.getPropertyValue('--color-brand').trim()
    const live = rootStyle.getPropertyValue('--color-status-live').trim()
    const paper = rootStyle.getPropertyValue('--color-env-paper').trim()
    if (!brand || !live || !paper) return undefined

    let width = 0
    let height = 0
    let dpr = 1
    let rafId = 0
    let visible = true
    let pageHidden = document.hidden
    let startTime = performance.now()

    // Pointer target & smoothed state (updated directly in rAF — 0 React re-renders)
    const pointer = { tx: 0.5, ty: 0.42, x: 0.5, y: 0.42, active: 0, tActive: 0 }

    const resize = () => {
      const rect = wrapper.getBoundingClientRect()
      width = Math.max(1, Math.floor(rect.width))
      height = Math.max(1, Math.floor(rect.height))
      dpr = Math.min(window.devicePixelRatio || 1, 2)
      canvas.width = Math.floor(width * dpr)
      canvas.height = Math.floor(height * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }

    const onPointerMove = (event) => {
      const rect = wrapper.getBoundingClientRect()
      if (rect.width === 0 || rect.height === 0) return
      const nx = (event.clientX - rect.left) / rect.width
      const ny = (event.clientY - rect.top) / rect.height
      if (nx >= 0 && nx <= 1 && ny >= 0 && ny <= 1) {
        pointer.tx = nx
        pointer.ty = ny
        pointer.tActive = 1
      } else {
        pointer.tActive = 0
      }
    }

    const onPointerLeave = () => {
      pointer.tActive = 0
    }

    const ribbons = [
      { color: paper, amp: 52, freq: 1.45, speed: 0.24, phase: 0.4, baseY: 0.59, alpha: 0.16, spread: 160, stroke: 0.22 },
      { color: brand, amp: 62, freq: 1.25, speed: 0.30, phase: 1.8, baseY: 0.54, alpha: 0.20, spread: 185, stroke: 0.28 },
      { color: live,  amp: 44, freq: 1.75, speed: 0.21, phase: 3.1, baseY: 0.65, alpha: 0.15, spread: 140, stroke: 0.22 },
      { color: brand, amp: 38, freq: 2.05, speed: 0.36, phase: 4.5, baseY: 0.48, alpha: 0.11, spread: 115, stroke: 0.16 },
      { color: paper, amp: 32, freq: 1.15, speed: 0.18, phase: 5.2, baseY: 0.70, alpha: 0.11, spread: 125, stroke: 0.16 },
    ]

    const drawRibbon = (r, t, steps) => {
      const mx = pointer.x * width
      const my = pointer.y * height
      const influence = pointer.active
      const basePx = r.baseY * height

      ctx.beginPath()
      const pts = []
      for (let i = 0; i <= steps; i += 1) {
        const u = i / steps
        const x = u * width
        const distNorm = Math.abs(x - mx) / Math.max(width * 0.34, 180)
        const warp = Math.exp(-distNorm * distNorm) * influence * (my - basePx) * 0.28
        const y =
          basePx +
          Math.sin(u * Math.PI * 2 * r.freq + t * r.speed + r.phase) * r.amp +
          Math.cos(u * Math.PI * r.freq * 1.6 - t * r.speed * 0.72 + r.phase) * (r.amp * 0.38) +
          warp
        pts.push([x, y])
        if (i === 0) ctx.moveTo(x, y)
        else ctx.lineTo(x, y)
      }

      // Soft luminous curtain beneath the wave crest
      ctx.lineTo(width, basePx + r.spread)
      ctx.lineTo(0, basePx + r.spread)
      ctx.closePath()

      const grad = ctx.createLinearGradient(0, basePx - r.amp, 0, basePx + r.spread)
      grad.addColorStop(0, mixAlpha(r.color, r.alpha))
      grad.addColorStop(0.45, mixAlpha(r.color, r.alpha * 0.35))
      grad.addColorStop(1, mixAlpha(r.color, 0))
      ctx.fillStyle = grad
      ctx.fill()

      // Fine silk filament along the crest
      ctx.beginPath()
      for (let i = 0; i < pts.length; i += 1) {
        const [x, y] = pts[i]
        if (i === 0) ctx.moveTo(x, y)
        else ctx.lineTo(x, y)
      }
      const lineGrad = ctx.createLinearGradient(0, 0, width, 0)
      lineGrad.addColorStop(0, mixAlpha(r.color, 0))
      lineGrad.addColorStop(0.18, mixAlpha(r.color, r.stroke))
      lineGrad.addColorStop(0.52, mixAlpha(r.color, r.stroke * 1.25))
      lineGrad.addColorStop(0.84, mixAlpha(r.color, r.stroke))
      lineGrad.addColorStop(1, mixAlpha(r.color, 0))
      ctx.strokeStyle = lineGrad
      ctx.lineWidth = 1.25
      ctx.stroke()
    }

    const drawFrame = (now) => {
      const t = (now - startTime) * 0.001
      // Smooth pointer lerp
      pointer.x += (pointer.tx - pointer.x) * 0.06
      pointer.y += (pointer.ty - pointer.y) * 0.06
      pointer.active += (pointer.tActive - pointer.active) * 0.05

      ctx.clearRect(0, 0, width, height)

      // Atmospheric soft halo centered behind CTA/horizon, biased toward cursor
      const cx = width * (0.5 + (pointer.x - 0.5) * 0.28)
      const cy = height * (0.48 + (pointer.y - 0.5) * 0.22)
      const halo = ctx.createRadialGradient(cx, cy, 0, cx, cy, Math.max(width * 0.46, 360))
      halo.addColorStop(0, mixAlpha(brand, 0.14 + pointer.active * 0.05))
      halo.addColorStop(0.45, mixAlpha(paper, 0.07))
      halo.addColorStop(1, mixAlpha(brand, 0))
      ctx.fillStyle = halo
      ctx.fillRect(0, 0, width, height)

      // Crisp soft-blend luminous silk waves (lighter composite for Solana-like glow)
      ctx.globalCompositeOperation = 'screen'
      const steps = width < 768 ? 40 : 68
      for (let i = 0; i < ribbons.length; i += 1) {
        drawRibbon(ribbons[i], t, steps)
      }

      // Subtle floating micro-motes along the wave band (zero clutter, calm depth)
      const moteCount = width < 768 ? 14 : 26
      for (let i = 0; i < moteCount; i += 1) {
        const seed = i * 1.6180339
        const x = ((seed * 417 + t * (9 + (i % 5) * 3)) % (width + 40)) - 20
        const y =
          height * (0.28 + ((i * 73) % 48) / 100) +
          Math.sin(t * 0.45 + seed * 6) * 18
        const alpha = 0.18 + Math.sin(t * 1.1 + seed * 4) * 0.14
        const radius = i % 4 === 0 ? 1.8 : 1.1
        const c = i % 3 === 0 ? brand : i % 3 === 1 ? live : paper
        ctx.fillStyle = mixAlpha(c, Math.max(0.04, alpha))
        ctx.beginPath()
        ctx.arc(x, y, radius, 0, Math.PI * 2)
        ctx.fill()
      }
      ctx.globalCompositeOperation = 'source-over'

      if (visible && !pageHidden) {
        rafId = requestAnimationFrame(drawFrame)
      }
    }

    const start = () => {
      if (rafId || !visible || pageHidden) return
      rafId = requestAnimationFrame(drawFrame)
    }

    const stop = () => {
      if (!rafId) return
      cancelAnimationFrame(rafId)
      rafId = 0
    }

    resize()
    start()

    const observer = typeof IntersectionObserver === 'function'
      ? new IntersectionObserver(([entry]) => {
          visible = entry.isIntersecting
          if (visible) start()
          else stop()
        }, { threshold: 0.01 })
      : null
    observer?.observe(wrapper)

    const onVisibility = () => {
      pageHidden = document.hidden
      if (pageHidden) stop()
      else start()
    }

    window.addEventListener('resize', resize, { passive: true })
    window.addEventListener('pointermove', onPointerMove, { passive: true })
    document.addEventListener('pointerleave', onPointerLeave, { passive: true })
    document.addEventListener('visibilitychange', onVisibility)

    return () => {
      stop()
      observer?.disconnect()
      window.removeEventListener('resize', resize)
      window.removeEventListener('pointermove', onPointerMove)
      document.removeEventListener('pointerleave', onPointerLeave)
      document.removeEventListener('visibilitychange', onVisibility)
    }
  }, [])

  return (
    <div
      ref={wrapperRef}
      aria-hidden="true"
      className="hero-field-mask pointer-events-none absolute inset-0 overflow-hidden select-none"
    >
      {/* Static fallback gradient always visible at frame 0 before canvas draws */}
      <div className="hero-fallback-aurora absolute inset-0" />
      <canvas ref={canvasRef} className="relative h-full w-full" />
    </div>
  )
}
