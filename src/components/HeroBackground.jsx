import { useEffect, useRef } from 'react'
import { useIsMobile } from '../hooks/useMediaQuery.js'
import { useReducedMotion } from '../hooks/useReducedMotion.js'

/**
 * Flowing topographic wave field on 2D canvas — "data moving through a system".
 *
 * Cheap by construction: one path per line, no per-pixel work, no shadow blur,
 * DPR capped at 1.25, a single rAF loop paused when the canvas leaves the
 * viewport or the tab is hidden. Under reduced motion it paints a single
 * static frame and stops.
 */
export default function HeroBackground({ className = '', active = true }) {
  const canvasRef = useRef(null)
  const isMobile = useIsMobile()
  const reduced = useReducedMotion()

  useEffect(() => {
    // While the preloader is counting the canvas is hidden behind an opaque
    // overlay — painting it just burns frames the counter needs. The loop
    // starts when the preloader exits (Hero passes `active`).
    if (!active) return

    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d', { alpha: true })
    if (!ctx) return

    // Fewer vertices per frame — the field reads the same, costs a lot less.
    const LINES = isMobile ? 16 : 32
    const STEP = isMobile ? 36 : 26
    const TIME_SCALE = isMobile ? 0.18 : 0.255
    const POINTER_RADIUS = 260

    const rows = []
    for (let i = 0; i < LINES; i++) {
      const p = i / (LINES - 1)
      rows.push({
        p,
        eased: Math.pow(p, 1.7),
        yMul: 0.35 + p,
        alpha: 0.04 + p * 0.16,
        lift: 46 * (0.35 + p),
        ridge: !isMobile && i % 9 === 0 && p > 0.3,
      })
    }

    const pointer = {
      clientX: -9999,
      clientY: -9999,
      x: -9999,
      y: -9999,
      active: false,
    }

    let width = 0
    let height = 0
    let invWidth = 1
    let horizon = 0
    let dpr = 1
    let time = 0
    let raf = 0
    let running = false
    let visible = true
    let lastDraw = 0
    let layoutDirty = true
    let canvasLeft = 0
    let canvasTop = 0
    // Mobile touch scroll is native and already smooth; the backdrop can
    // repaint at ~40fps without competing for every frame.
    const frameInterval = isMobile ? 1000 / 40 : 0

    const resize = () => {
      const rect = canvas.getBoundingClientRect()
      dpr = Math.min(window.devicePixelRatio || 1, 1.25)
      width = Math.max(1, rect.width)
      height = Math.max(1, rect.height)
      invWidth = 1 / width
      horizon = height * 0.38
      canvas.width = Math.floor(width * dpr)
      canvas.height = Math.floor(height * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      layoutDirty = true
    }

    const draw = () => {
      ctx.clearRect(0, 0, width, height)
      ctx.lineWidth = 1

      if (pointer.active) {
        if (layoutDirty) {
          const rect = canvas.getBoundingClientRect()
          canvasLeft = rect.left
          canvasTop = rect.top
          layoutDirty = false
        }
        pointer.x = pointer.clientX - canvasLeft
        pointer.y = pointer.clientY - canvasTop
        const inside =
          pointer.x > -POINTER_RADIUS &&
          pointer.x < width + POINTER_RADIUS &&
          pointer.y > -POINTER_RADIUS &&
          pointer.y < height + POINTER_RADIUS
        if (!inside) pointer.active = false
      }

      const t1 = time * 0.42
      const t2 = -time * 0.31
      const t3 = time * 0.19
      const span = (height - horizon) * 1.08
      const px = pointer.x
      const py = pointer.y
      const active = pointer.active
      const pxRadius2 = POINTER_RADIUS * POINTER_RADIUS

      for (let i = 0; i < LINES; i++) {
        const row = rows[i]
        const p = row.p
        const baseY = horizon + row.eased * span
        const yOff = p * 4
        const ph1 = t1 + yOff * 0.55
        const ph2 = t2 + yOff * 0.9

        ctx.beginPath()
        for (let x = -STEP; x <= width + STEP; x += STEP) {
          const nx = x * invWidth
          let y =
            baseY +
            (Math.sin(nx * 6.1 + ph1) * 26 +
              Math.sin(nx * 11.3 + ph2) * 13 +
              Math.sin(nx * 2.4 + t3) * 34) *
              row.yMul

          // Pointer lifts the field locally — felt, not obvious.
          if (active) {
            const dx = x - px
            const dy = baseY - py
            const d2 = dx * dx + dy * dy
            if (d2 < pxRadius2) {
              const falloff = 1 - Math.sqrt(d2) / POINTER_RADIUS
              y -= falloff * falloff * row.lift
            }
          }

          if (x === -STEP) ctx.moveTo(x, y)
          else ctx.lineTo(x, y)
        }

        if (row.ridge) {
          // Soft halo from two cheap strokes instead of a per-frame shadowBlur.
          ctx.strokeStyle = '#a78bfa'
          ctx.globalAlpha = Math.min(0.3, row.alpha * 1.9)
          ctx.lineWidth = 2.6
          ctx.stroke()
          ctx.lineWidth = 1
        }
        ctx.strokeStyle = '#8b5cf6'
        ctx.globalAlpha = row.alpha
        ctx.stroke()
      }
      ctx.globalAlpha = 1
    }

    const canRun = () => visible && !document.hidden && !reduced

    const frame = (now) => {
      raf = 0
      if (!canRun()) {
        running = false
        return
      }
      if (frameInterval && lastDraw && now - lastDraw < frameInterval - 1) {
        raf = requestAnimationFrame(frame)
        return
      }
      const dt = lastDraw ? Math.min(0.05, (now - lastDraw) / 1000) : 0.016
      lastDraw = now
      time += dt * TIME_SCALE
      draw()
      raf = requestAnimationFrame(frame)
    }

    const sync = () => {
      if (canRun()) {
        if (!raf) {
          running = true
          lastDraw = 0
          raf = requestAnimationFrame(frame)
        }
      } else {
        if (raf) cancelAnimationFrame(raf)
        raf = 0
        running = false
      }
    }

    const onPointerMove = (e) => {
      // Skip pointer work entirely once the hero has scrolled away.
      if (!visible) return
      pointer.clientX = e.clientX
      pointer.clientY = e.clientY
      pointer.active = true
    }
    const onPointerLeave = () => {
      pointer.active = false
    }
    const onScroll = () => {
      if (pointer.active) layoutDirty = true
    }

    resize()
    draw()

    if (!reduced) {
      if (!isMobile) {
        window.addEventListener('pointermove', onPointerMove, { passive: true })
        window.addEventListener('pointerleave', onPointerLeave)
        window.addEventListener('scroll', onScroll, { passive: true })
      }
      sync()
    }

    const onResize = () => {
      resize()
      if (reduced || !running) draw()
    }
    window.addEventListener('resize', onResize)

    const io = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting
        sync()
      },
      { threshold: 0 },
    )
    io.observe(canvas)

    const onVisibility = () => sync()
    document.addEventListener('visibilitychange', onVisibility)

    return () => {
      if (raf) cancelAnimationFrame(raf)
      raf = 0
      running = false
      io.disconnect()
      window.removeEventListener('resize', onResize)
      window.removeEventListener('pointermove', onPointerMove)
      window.removeEventListener('pointerleave', onPointerLeave)
      window.removeEventListener('scroll', onScroll)
      document.removeEventListener('visibilitychange', onVisibility)
    }
  }, [isMobile, reduced, active])

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={`pointer-events-none h-full w-full ${className}`}
    />
  )
}
