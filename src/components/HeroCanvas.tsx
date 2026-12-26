import { useEffect, useRef } from 'react'
import type { Theme } from '../types'

interface Star {
  x: number
  y: number
  r: number
  a: number
  tw: number
  ph: number
}
interface Vec3 {
  x: number
  y: number
  z: number
}

const TAU = Math.PI * 2

function mulberry32(seed: number) {
  let a = seed >>> 0
  return () => {
    a |= 0
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

function fibonacciSphere(n: number): Vec3[] {
  const pts: Vec3[] = []
  const ga = Math.PI * (3 - Math.sqrt(5))
  for (let i = 0; i < n; i++) {
    const y = 1 - (i / (n - 1)) * 2
    const rad = Math.sqrt(Math.max(0, 1 - y * y))
    const th = ga * i
    pts.push({ x: Math.cos(th) * rad, y, z: Math.sin(th) * rad })
  }
  return pts
}

const SPHERE = fibonacciSphere(1400)

interface ArcDef {
  p0: [number, number]
  p1: [number, number]
  p2: [number, number]
  col: string
  speed: number
  ph: number
}

const ARCS: ArcDef[] = [
  { p0: [0.055, 0.35], p1: [0.095, 0.19], p2: [0.225, 0.27], col: '124,155,255', speed: 0.055, ph: 0.1 },
  { p0: [0.775, 0.24], p1: [0.88, 0.2], p2: [0.95, 0.38], col: '103,216,255', speed: 0.045, ph: 0.55 },
  { p0: [0.06, 0.58], p1: [0.1, 0.67], p2: [0.2, 0.62], col: '167,139,250', speed: 0.04, ph: 0.8 },
]

function qPoint(p0: number[], p1: number[], p2: number[], u: number): [number, number] {
  const v = 1 - u
  return [
    v * v * p0[0] + 2 * v * u * p1[0] + u * u * p2[0],
    v * v * p0[1] + 2 * v * u * p1[1] + u * u * p2[1],
  ]
}

export function HeroCanvas({ theme }: { theme: Theme }) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d', { alpha: true })
    if (!ctx) return

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const dark = theme === 'dark'

    const palette = {
      starRGB: dark ? '226,236,255' : '52,76,196',
      starMax: dark ? 0.86 : 0.34,
      dotCols: dark
        ? ['124,155,255', '139,165,255', '103,216,255', '167,139,250', '224,234,255']
        : ['35,56,201', '35,56,201', '48,96,214', '86,78,208', '35,56,201'],
      dotAlphas: dark ? [0.2, 0.46, 0.78] : [0.12, 0.26, 0.44],
      glowRGB: dark ? '74,116,255' : '92,122,255',
      glowA: dark ? 0.3 : 0.17,
      rimRGB: dark ? '172,194,255' : '52,80,208',
      rimA: dark ? 0.6 : 0.32,
      wireRGB: dark ? '139,165,255' : '35,56,201',
      wireA: dark ? 0.17 : 0.12,
      violet: dark ? '167,139,250' : '96,86,208',
    }

    let width = 0
    let height = 0
    let dpr = 1
    let stars: Star[] = []
    let raf = 0
    let visible = true
    let start = performance.now()
    const pointer = { tx: 0, ty: 0, x: 0, y: 0 }

    const initStars = () => {
      const rnd = mulberry32(20261226)
      const count = Math.round(Math.min(250, Math.max(80, (width * height) / 7600)))
      stars = []
      for (let i = 0; i < count; i++) {
        const big = rnd() > 0.93
        stars.push({
          x: rnd() * width,
          y: rnd() * height * 0.94,
          r: big ? 1.35 + rnd() * 0.7 : 0.4 + rnd() * 0.85,
          a: big ? 0.75 + rnd() * 0.25 : 0.25 + rnd() * 0.55,
          tw: 0.35 + rnd() * 1.5,
          ph: rnd() * TAU,
        })
      }
    }

    const resize = () => {
      const rect = canvas.getBoundingClientRect()
      width = Math.max(1, rect.width)
      height = Math.max(1, rect.height)
      dpr = Math.min(window.devicePixelRatio || 1, 1.6)
      const bw = Math.round(width * dpr)
      const bh = Math.round(height * dpr)
      if (canvas.width !== bw || canvas.height !== bh) {
        canvas.width = bw
        canvas.height = bh
      }
      initStars()
    }

    const draw = (now: number) => {
      const t = reduced ? 2.4 : (now - start) / 1000
      pointer.x += (pointer.tx - pointer.x) * 0.045
      pointer.y += (pointer.ty - pointer.y) * 0.045
      const px = pointer.x
      const py = pointer.y

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      ctx.clearRect(0, 0, width, height)

      /* ---------- stars ---------- */
      for (const s of stars) {
        const tw = 0.55 + 0.45 * Math.sin(t * s.tw + s.ph)
        const depth = s.r / 2
        const x = s.x + Math.sin(t * 0.07 + s.ph) * 1.8 + px * 9 * depth
        const y = s.y + Math.cos(t * 0.05 + s.ph * 1.3) * 1.2 + py * 6 * depth
        const alpha = s.a * tw * palette.starMax
        if (s.r > 1.4) {
          ctx.fillStyle = `rgba(${palette.starRGB},${alpha * 0.16})`
          ctx.beginPath()
          ctx.arc(x, y, s.r * 3.4, 0, TAU)
          ctx.fill()
        }
        ctx.fillStyle = `rgba(${palette.starRGB},${alpha})`
        ctx.beginPath()
        ctx.arc(x, y, s.r, 0, TAU)
        ctx.fill()
      }

      /* ---------- globe geometry ---------- */
      const R = Math.min(Math.max(width * 0.44, 430), 720)
      const cx = width / 2 - px * 16
      const cy = height + R * 0.62 - py * 8

      // atmospheric glow around the horizon
      const glow = ctx.createRadialGradient(cx, cy, R * 0.58, cx, cy, R * 1.1)
      glow.addColorStop(0, `rgba(${palette.glowRGB},0)`)
      glow.addColorStop(0.72, `rgba(${palette.glowRGB},${palette.glowA * 0.3})`)
      glow.addColorStop(0.93, `rgba(${palette.glowRGB},${palette.glowA})`)
      glow.addColorStop(1, `rgba(${palette.glowRGB},0)`)
      ctx.fillStyle = glow
      ctx.fillRect(0, Math.max(0, cy - R * 1.15), width, height - Math.max(0, cy - R * 1.15))

      // bottom mist
      const mist = ctx.createLinearGradient(0, height * 0.58, 0, height)
      mist.addColorStop(0, `rgba(${palette.glowRGB},0)`)
      mist.addColorStop(1, `rgba(${palette.glowRGB},${dark ? 0.17 : 0.08})`)
      ctx.fillStyle = mist
      ctx.fillRect(0, height * 0.58, width, height * 0.42)

      // sphere rotation
      const ry = t * 0.06 - px * 0.34
      const tilt = 0.36 + py * 0.08
      const cosR = Math.cos(ry)
      const sinR = Math.sin(ry)
      const cosT = Math.cos(tilt)
      const sinT = Math.sin(tilt)
      const project = (x: number, y: number, z: number): [number, number, number] => {
        const y1 = y * cosT - z * sinT
        const z1 = y * sinT + z * cosT
        const x2 = x * cosR + z1 * sinR
        const z2 = -x * sinR + z1 * cosR
        return [cx + x2 * R, cy - y1 * R, z2]
      }

      /* ---------- wireframe latitude / longitude ---------- */
      ctx.lineWidth = 1
      const drawRing = (pts: Array<[number, number, number]>) => {
        ctx.beginPath()
        let pen = false
        for (const [x, y, z] of pts) {
          const [sx, sy, depth] = project(x, y, z)
          const ok = depth > 0.02 && sy < height + 20
          if (ok) {
            if (pen) ctx.lineTo(sx, sy)
            else {
              ctx.moveTo(sx, sy)
              pen = true
            }
          } else {
            pen = false
          }
        }
        ctx.strokeStyle = `rgba(${palette.wireRGB},${palette.wireA})`
        ctx.stroke()
      }
      for (const lat of [-0.62, -0.28, 0.08, 0.44]) {
        const y = Math.sin(lat)
        const rr = Math.cos(lat)
        const pts: Array<[number, number, number]> = []
        for (let i = 0; i <= 96; i++) {
          const a = (i / 96) * TAU
          pts.push([Math.cos(a) * rr, y, Math.sin(a) * rr])
        }
        drawRing(pts)
      }
      for (let k = 0; k < 6; k++) {
        const lon = (k / 6) * Math.PI
        const pts: Array<[number, number, number]> = []
        for (let i = 0; i <= 64; i++) {
          const a = (i / 64) * TAU
          pts.push([Math.cos(lon) * Math.cos(a), Math.sin(a), Math.sin(lon) * Math.cos(a)])
        }
        drawRing(pts)
      }

      /* ---------- dotted sphere ---------- */
      const buckets: number[][][] = palette.dotCols.map(() => [[], [], []])
      for (let i = 0; i < SPHERE.length; i++) {
        const v = SPHERE[i]
        const [sx, sy, depth] = project(v.x, v.y, v.z)
        if (depth <= 0.02 || sy > height + 6 || sx < -30 || sx > width + 30) continue
        const ci = i % palette.dotCols.length
        const b = depth > 0.66 ? 2 : depth > 0.33 ? 1 : 0
        const rad = 0.55 + depth * 1.25
        buckets[ci][b].push(sx, sy, rad)
      }
      for (let ci = 0; ci < buckets.length; ci++) {
        for (let b = 0; b < 3; b++) {
          const arr = buckets[ci][b]
          if (!arr.length) continue
          ctx.fillStyle = `rgba(${palette.dotCols[ci]},${palette.dotAlphas[b]})`
          ctx.beginPath()
          for (let i = 0; i < arr.length; i += 3) {
            ctx.moveTo(arr[i] + arr[i + 2], arr[i + 1])
            ctx.arc(arr[i], arr[i + 1], arr[i + 2], 0, TAU)
          }
          ctx.fill()
        }
      }

      /* ---------- rim arc ---------- */
      const cut = (height - cy) / R
      if (cut < 0.999) {
        let startA = -Math.PI
        let endA = 0
        if (cut > -0.999) {
          const phi = Math.asin(-cut)
          startA = -Math.PI + phi
          endA = -phi
        }
        const rimGrad = ctx.createLinearGradient(cx - R, 0, cx + R, 0)
        rimGrad.addColorStop(0, `rgba(${palette.rimRGB},0)`)
        rimGrad.addColorStop(0.5, `rgba(${palette.rimRGB},${palette.rimA})`)
        rimGrad.addColorStop(1, `rgba(${palette.rimRGB},0)`)
        ctx.strokeStyle = rimGrad
        ctx.lineWidth = 1.5
        ctx.beginPath()
        ctx.arc(cx, cy, R, startA, endA)
        ctx.stroke()
      }

      /* ---------- orbit rings + satellites ---------- */
      const orbitRot = -0.16 + Math.sin(t * 0.08) * 0.02
      const drawOrbit = (rx: number, ry2: number, alpha: number, speed: number, ph: number, col: string) => {
        ctx.save()
        ctx.translate(cx, cy)
        ctx.rotate(orbitRot)
        ctx.strokeStyle = `rgba(${palette.wireRGB},${alpha})`
        ctx.lineWidth = 1
        ctx.beginPath()
        ctx.ellipse(0, 0, rx, ry2, 0, 0, TAU)
        ctx.stroke()
        // satellite
        const a = t * speed + ph
        const sx = cx + Math.cos(a) * rx * Math.cos(orbitRot) - Math.sin(a) * ry2 * Math.sin(orbitRot)
        const sy = cy + Math.cos(a) * rx * Math.sin(orbitRot) + Math.sin(a) * ry2 * Math.cos(orbitRot)
        ctx.restore()
        if (sy < height + 10 && sy > -10 && sx > -10 && sx < width + 10) {
          const halo = ctx.createRadialGradient(sx, sy, 0, sx, sy, 14)
          halo.addColorStop(0, `rgba(${col},${dark ? 0.75 : 0.5})`)
          halo.addColorStop(1, `rgba(${col},0)`)
          ctx.fillStyle = halo
          ctx.beginPath()
          ctx.arc(sx, sy, 14, 0, TAU)
          ctx.fill()
          ctx.fillStyle = `rgba(255,255,255,${dark ? 0.95 : 0.9})`
          ctx.beginPath()
          ctx.arc(sx, sy, 2, 0, TAU)
          ctx.fill()
        }
      }
      drawOrbit(R * 1.18, R * 0.4, palette.wireA + 0.05, 0.22, 0.4, '139,165,255')
      drawOrbit(R * 1.32, R * 0.5, palette.wireA, -0.16, 1.9, '103,216,255')

      /* ---------- sky arcs + nodes ---------- */
      if (width >= 900) {
        for (const arc of ARCS) {
          const p0: [number, number] = [arc.p0[0] * width, arc.p0[1] * height]
          const p1: [number, number] = [arc.p1[0] * width, arc.p1[1] * height]
          const p2: [number, number] = [arc.p2[0] * width, arc.p2[1] * height]
          if (reduced) {
            /* still draw the line */
          }
          const grad = ctx.createLinearGradient(p0[0], p0[1], p2[0], p2[1])
          grad.addColorStop(0, `rgba(${arc.col},0.05)`)
          grad.addColorStop(0.5, `rgba(${arc.col},${dark ? 0.42 : 0.3})`)
          grad.addColorStop(1, `rgba(${arc.col},0.1)`)
          ctx.strokeStyle = grad
          ctx.lineWidth = 1
          ctx.beginPath()
          ctx.moveTo(p0[0], p0[1])
          ctx.quadraticCurveTo(p1[0], p1[1], p2[0], p2[1])
          ctx.stroke()

          // endpoints
          for (const [nx, ny, nr] of [
            [p0[0], p0[1], 2.4],
            [p2[0], p2[1], 3.4],
          ] as Array<[number, number, number]>) {
            const pulse = (t * 0.32 + arc.ph + nr) % 1
            ctx.strokeStyle = `rgba(${arc.col},${(1 - pulse) * (dark ? 0.46 : 0.32)})`
            ctx.lineWidth = 1
            ctx.beginPath()
            ctx.arc(nx, ny, nr + pulse * 20, 0, TAU)
            ctx.stroke()
            const halo = ctx.createRadialGradient(nx, ny, 0, nx, ny, 22)
            halo.addColorStop(0, `rgba(${arc.col},${dark ? 0.34 : 0.22})`)
            halo.addColorStop(1, `rgba(${arc.col},0)`)
            ctx.fillStyle = halo
            ctx.beginPath()
            ctx.arc(nx, ny, 22, 0, TAU)
            ctx.fill()
            ctx.fillStyle = `rgba(${dark ? '235,242,255' : '35,56,201'},0.95)`
            ctx.beginPath()
            ctx.arc(nx, ny, nr, 0, TAU)
            ctx.fill()
          }

          // travelling pulse
          const u = (t * arc.speed + arc.ph) % 1
          const [mx, my] = qPoint(p0, p1, p2, u)
          const ph = ctx.createRadialGradient(mx, my, 0, mx, my, 16)
          ph.addColorStop(0, `rgba(${arc.col},${dark ? 0.85 : 0.6})`)
          ph.addColorStop(1, `rgba(${arc.col},0)`)
          ctx.fillStyle = ph
          ctx.beginPath()
          ctx.arc(mx, my, 16, 0, TAU)
          ctx.fill()
          ctx.fillStyle = 'rgba(255,255,255,0.92)'
          ctx.beginPath()
          ctx.arc(mx, my, 2, 0, TAU)
          ctx.fill()
        }

        // tiny violet cross sparkle for depth
        const spark = (x: number, y: number, s: number, col: string, a: number) => {
          ctx.strokeStyle = `rgba(${col},${a})`
          ctx.lineWidth = 1
          ctx.beginPath()
          ctx.moveTo(x - s, y)
          ctx.lineTo(x + s, y)
          ctx.moveTo(x, y - s)
          ctx.lineTo(x, y + s)
          ctx.stroke()
        }
        spark(width * 0.15 + px * 4, height * 0.16 + py * 3, 7, palette.violet, dark ? 0.55 : 0.35)
        spark(width * 0.86 + px * 4, height * 0.12 + py * 3, 5, palette.violet, dark ? 0.45 : 0.3)
      }
    }

    const loop = (now: number) => {
      raf = requestAnimationFrame(loop)
      if (!visible || document.hidden) return
      draw(now)
    }

    resize()
    const ro = new ResizeObserver(resize)
    ro.observe(canvas)
    const io = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting
      },
      { rootMargin: '80px 0px 0px 0px' },
    )
    io.observe(canvas)

    const onPointer = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return
      pointer.tx = (e.clientX / window.innerWidth - 0.5) * 2
      pointer.ty = (e.clientY / window.innerHeight - 0.5) * 2
    }
    const onLeave = () => {
      pointer.tx = 0
      pointer.ty = 0
    }
    window.addEventListener('pointermove', onPointer, { passive: true })
    document.documentElement.addEventListener('pointerleave', onLeave)

    if (reduced) {
      draw(performance.now())
    } else {
      start = performance.now()
      raf = requestAnimationFrame(loop)
    }

    return () => {
      cancelAnimationFrame(raf)
      ro.disconnect()
      io.disconnect()
      window.removeEventListener('pointermove', onPointer)
      document.documentElement.removeEventListener('pointerleave', onLeave)
    }
  }, [theme])

  return <canvas ref={canvasRef} className="hero__canvas" aria-hidden="true" />
}
