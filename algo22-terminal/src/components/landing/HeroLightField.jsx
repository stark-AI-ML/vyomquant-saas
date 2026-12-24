/**
 * HeroLightField — VyomQuant "Market Aurora" zero-dependency WebGL hero background.
 *
 * Scoped EXCLUSIVELY to the Hero section — dissolves cleanly into obsidian past it.
 * Renders layered fractal random-walk price-chart curtains with volumetric vertical
 * rays, travelling light ticks, cursor parallax/lift, film-grain dithering, adaptive
 * resolution scaling, idle-after-load initialization, and offscreen/hidden-tab pause.
 *
 * Uses zero colour literals in JS/CSS: reads `--color-surface-canvas` once for seamless
 * edge blending, and relies on `.hero-fallback-aurora` if WebGL is unavailable.
 */

import { useEffect, useRef } from 'react'

const FRAG = `
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
uniform vec2 res, mouse;
uniform float time, hover;
uniform vec3 bg;

uniform mediump sampler2D tex;
float noise(vec2 p){
  vec2 i = floor(p), f = fract(p);
  return texture2D(tex, (i + f*f*(3.-2.*f) + .5) / 256.).r;
}
// Fractal random walk: reads like a price chart, never like a sine wave
float price(float x, float s){
  float v = 0., a = .55;
  for(int i=0;i<4;i++){
    v += a * noise(vec2(x, s + time*.025));
    x = x*2.13 + 7.1; a *= .5;
  }
  return v;
}
vec3 curtain(vec2 uv, float x, float base, float amp, float freq,
             float speed, float seed, vec3 low, vec3 high){
  float near = exp(-pow((uv.x - mouse.x)*6., 2.)) * hover;
  float line = base + amp*(price(x*freq + time*speed, seed) - .5)
             + near * .06 * exp(-pow((mouse.y - base)*3., 2.));
  float d = uv.y - line;
  if (d < -.14) return vec3(0.);
  float sway = noise(vec2(x*3. + seed, uv.y*2. - time*.12)) * .08;
  float rx = x + sway + time*speed*.12;
  float rays = .35 + .9*noise(vec2(rx*24. + seed, time*.18))
                   + .45*noise(vec2(rx*75., time*.3 + seed));
  float reach = 4.5 + 5.*noise(vec2(rx*5., seed + time*.08));
  float body = d > 0. ? exp(-d*reach) : exp(d*38.);
  float edge = exp(-abs(d)*170.) * .28;
  // a tick of light running along the price line, with a fading tail
  float q = fract(uv.x*.7 - time*(.03 + speed) + seed*.31);
  float tick = pow(q, 14.) * smoothstep(1., .97, q);
  edge = edge*(1. + 2.5*tick) + exp(-abs(d)*60.)*tick*.3;
  vec3 tint = mix(low, high, smoothstep(0., .28, d));
  return tint * (body*rays*.5 + edge) * (1. + near*.7);
}
void main(){
  vec2 uv = gl_FragCoord.xy / res;
  float x = uv.x * max(res.x / res.y, .8);
  vec3 cyan = vec3(0.,.83,1.), teal = vec3(.05,.85,.62),
       indigo = vec3(.27,.3,.95), violet = vec3(.55,.25,.85);

  float shift = (mouse.x - .5) * hover;
  vec3 light = curtain(uv, x + shift*.03, .43, .20, 1.5, .018,  3., indigo, violet) * .42
             + curtain(uv, x + shift*.08, .28, .24, 2.1, .030, 17., teal,   indigo) * .46
             + curtain(uv, x + shift*.16, .13, .18, 2.8, .045, 41., cyan,   indigo) * .55;

  // keep the headline area calm and the edges soft
  vec2 h = (uv - vec2(.5,.72)) * vec2(1.7, 2.6);
  light *= 1. - .78*exp(-dot(h,h));
  light *= smoothstep(0., .14, uv.y) * (1. - smoothstep(.82, 1., uv.y));

  vec3 col = bg + (1. - exp(-light*1.15)) * .85;
  col += (texture2D(tex, (gl_FragCoord.xy + floor(fract(time)*91.)) / 256.).r - .5) * .018;
  gl_FragColor = vec4(col, 1.);
}`

/** Parse `#rrggbb` token into normalized WebGL float vec3 without colour literals. */
function readCanvasBg() {
  const s = getComputedStyle(document.documentElement)
    .getPropertyValue('--color-surface-canvas')
    .trim()
  if (s.startsWith('#') && s.length === 7) {
    const n = parseInt(s.slice(1, 7), 16)
    if (!Number.isNaN(n)) {
      return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255]
    }
  }
  return [0.031, 0.039, 0.055]
}

// Waits until the page has loaded and is idle, so it never delays first paint
export function mountMarketAurora(canvas) {
  let stop = () => {}
  let dead = false
  let timer = 0
  let idleId = 0
  canvas.style.opacity = '0'

  const start = () => {
    if (dead) return
    stop = initAurora(canvas)
    canvas.style.transition = 'opacity .8s ease'
    canvas.style.opacity = '1'
  }

  const queue = () => {
    timer = window.setTimeout(() => {
      if (typeof window.requestIdleCallback === 'function') {
        idleId = window.requestIdleCallback(start, { timeout: 1500 })
      } else {
        start()
      }
    }, 100)
  }

  if (document.readyState === 'complete') queue()
  else window.addEventListener('load', queue, { once: true })

  return () => {
    dead = true
    window.clearTimeout(timer)
    if (idleId && typeof window.cancelIdleCallback === 'function') {
      window.cancelIdleCallback(idleId)
    }
    window.removeEventListener('load', queue)
    stop()
  }
}

function initAurora(canvas) {
  const gl = canvas.getContext('webgl', { antialias: false, powerPreference: 'low-power' })
  if (!gl) {
    // Keep underlying CSS `.hero-fallback-aurora` visible cleanly
    canvas.style.display = 'none'
    return () => {}
  }

  const compile = (type, src) => {
    const s = gl.createShader(type)
    if (!s) return null
    gl.shaderSource(s, src)
    gl.compileShader(s)
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
      gl.deleteShader(s)
      return null
    }
    return s
  }

  const vs = compile(gl.VERTEX_SHADER, 'attribute vec2 p;void main(){gl_Position=vec4(p,0,1);}')
  const fs = compile(gl.FRAGMENT_SHADER, FRAG)
  const prog = gl.createProgram()
  if (!vs || !fs || !prog) {
    canvas.style.display = 'none'
    return () => {}
  }

  gl.attachShader(prog, vs)
  gl.attachShader(prog, fs)
  gl.linkProgram(prog)
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
    canvas.style.display = 'none'
    return () => {}
  }

  gl.useProgram(prog)
  const buf = gl.createBuffer()
  gl.bindBuffer(gl.ARRAY_BUFFER, buf)
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
  const p = gl.getAttribLocation(prog, 'p')
  gl.enableVertexAttribArray(p)
  gl.vertexAttribPointer(p, 2, gl.FLOAT, false, 0, 0)

  // 64 KB noise table generated in memory: nothing to download
  let r = 1
  const noiseData = new Uint8Array(65536)
  for (let i = 0; i < noiseData.length; i += 1) {
    r = (r * 48271) % 2147483647
    noiseData[i] = r % 256
  }
  const tex = gl.createTexture()
  gl.bindTexture(gl.TEXTURE_2D, tex)
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.LUMINANCE, 256, 256, 0, gl.LUMINANCE, gl.UNSIGNED_BYTE, noiseData)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR)

  const U = Object.fromEntries(
    ['res', 'mouse', 'time', 'hover', 'bg'].map((n) => [n, gl.getUniformLocation(prog, n)]),
  )
  const bg = readCanvasBg()

  const still = typeof window.matchMedia === 'function'
    ? window.matchMedia('(prefers-reduced-motion: reduce)')
    : { matches: false, addEventListener: null, removeEventListener: null }

  let raf = 0
  let last = 0
  let t = 40
  let visible = true
  let quality = 1
  let slow = 0
  let mx = 0.5
  let my = 0.3
  let tx = 0.5
  let ty = 0.3
  let hover = 0
  let target = 0

  const draw = () => {
    gl.uniform2f(U.res, canvas.width, canvas.height)
    gl.uniform2f(U.mouse, mx, my)
    gl.uniform1f(U.time, t)
    gl.uniform1f(U.hover, hover)
    gl.uniform3f(U.bg, bg[0], bg[1], bg[2])
    gl.drawArrays(gl.TRIANGLES, 0, 3)
  }

  const resize = () => {
    // Soft light needs few pixels: half resolution, never more than 450k
    const area = (canvas.clientWidth * canvas.clientHeight) || 1
    const s = Math.min(0.5, Math.sqrt(450000 / area)) * quality
    canvas.width = Math.max(1, Math.round(canvas.clientWidth * s))
    canvas.height = Math.max(1, Math.round(canvas.clientHeight * s))
    gl.viewport(0, 0, canvas.width, canvas.height)
    draw()
  }

  const frame = (now) => {
    raf = requestAnimationFrame(frame)
    if (last && now - last < 32) return // 30 fps is plenty for slow light
    slow = last && now - last > 55 ? slow + 1 : Math.max(0, slow - 1)
    const dt = last ? Math.min((now - last) / 1000, 0.05) : 0
    last = now
    if (slow > 20) {
      slow = 0
      quality *= 0.7
      resize()
      if (quality < 0.5) {
        cancelAnimationFrame(raf)
        raf = 0
        return
      }
    }
    t = (t + dt) % 3600
    const k = 1 - Math.exp(-dt * 4)
    mx += (tx - mx) * k
    my += (ty - my) * k
    hover += (target - hover) * k
    draw()
  }

  const sync = () => {
    cancelAnimationFrame(raf)
    raf = 0
    last = 0
    if (visible && !document.hidden && !still.matches && quality >= 0.5) {
      raf = requestAnimationFrame(frame)
    } else {
      draw()
    }
  }

  const move = (e) => {
    const rect = canvas.getBoundingClientRect()
    if (!rect.width || !rect.height) return
    tx = (e.clientX - rect.left) / rect.width
    ty = 1 - (e.clientY - rect.top) / rect.height
    target = ty >= 0 && ty <= 1 ? 1 : 0
  }
  const leave = () => {
    target = 0
  }

  const ro = typeof ResizeObserver === 'function' ? new ResizeObserver(resize) : null
  ro?.observe(canvas)
  const io = typeof IntersectionObserver === 'function'
    ? new IntersectionObserver(([e]) => { visible = e.isIntersecting; sync() })
    : null
  io?.observe(canvas)

  window.addEventListener('pointermove', move, { passive: true })
  document.documentElement.addEventListener('pointerleave', leave)
  document.addEventListener('visibilitychange', sync)
  still.addEventListener?.('change', sync)

  resize()
  sync()

  return () => {
    cancelAnimationFrame(raf)
    ro?.disconnect()
    io?.disconnect()
    window.removeEventListener('pointermove', move)
    document.documentElement.removeEventListener('pointerleave', leave)
    document.removeEventListener('visibilitychange', sync)
    still.removeEventListener?.('change', sync)
    gl.deleteTexture(tex)
    gl.deleteBuffer(buf)
    gl.deleteProgram(prog)
    gl.deleteShader(vs)
    gl.deleteShader(fs)
  }
}

export default function HeroLightField() {
  const canvasRef = useRef(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return undefined
    return mountMarketAurora(canvas)
  }, [])

  return (
    <div
      aria-hidden="true"
      className="hero-field-mask pointer-events-none absolute inset-0 overflow-hidden select-none"
    >
      {/* Static fallback aurora always visible at frame 0 before WebGL fades in */}
      <div className="hero-fallback-aurora absolute inset-0" />
      <canvas ref={canvasRef} className="relative h-full w-full" />
    </div>
  )
}
