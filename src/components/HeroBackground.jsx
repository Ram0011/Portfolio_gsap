import { useEffect, useRef } from 'react'
import { useIsMobile } from '../hooks/useMediaQuery.js'
import { useReducedMotion } from '../hooks/useReducedMotion.js'

/**
 * Flowing topographic wave field on 2D canvas — "data moving through a system".
 *
 * Cheap by construction: one path per line, no per-pixel work, DPR capped at 2,
 * rAF paused when the canvas leaves the viewport or the tab is hidden. Under
 * reduced motion it paints a single static frame and stops.
 */
export default function HeroBackground({ className = '' }) {
  const canvasRef = useRef(null)
  const isMobile = useIsMobile()
  const reduced = useReducedMotion()

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d', { alpha: true })
    if (!ctx) return

    const LINES = isMobile ? 20 : 42 // reduced for better performance
    const STEP = isMobile ? 26 : 16 // increased step = fewer calculations per line
    const pointer = { x: -9999, y: -9999, active: false }

    let width = 0
    let height = 0
    let dpr = 1
    let raf = 0
    let time = 0
    let running = !reduced

    const resize = () => {
      const rect = canvas.getBoundingClientRect()
      dpr = Math.min(window.devicePixelRatio || 1, 2)
      width = Math.max(1, rect.width)
      height = Math.max(1, rect.height)
      canvas.width = Math.floor(width * dpr)
      canvas.height = Math.floor(height * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }

    /** Layered sines produce an organic ridge rather than a single clean wave. */
    const surface = (x, y, t) => {
      const nx = x / width
      return (
        Math.sin(nx * 6.1 + t * 0.42 + y * 0.55) * 26 +
        Math.sin(nx * 11.3 - t * 0.31 + y * 0.9) * 13 +
        Math.sin(nx * 2.4 + t * 0.19) * 34
      )
    }

    const draw = () => {
      ctx.clearRect(0, 0, width, height)
      ctx.lineWidth = 1

      const spacing = height / (LINES - 1)
      // Perspective: lines compress toward the horizon at ~38% height.
      const horizon = height * 0.38

      for (let i = 0; i < LINES; i++) {
        const p = i / (LINES - 1)
        const eased = Math.pow(p, 1.7)
        const baseY = horizon + eased * (height - horizon) * 1.08

        // Depth fade: near lines read, far lines dissolve. Ceiling stays low.
        const depth = 0.04 + p * 0.16
        ctx.strokeStyle = `rgba(139, 92, 246, ${depth.toFixed(3)})`

        ctx.beginPath()
        for (let x = -STEP; x <= width + STEP; x += STEP) {
          let y = baseY + surface(x, p * 4, time) * (0.35 + p)

          // Pointer lifts the field locally — felt, not obvious.
          if (pointer.active) {
            const dx = x - pointer.x
            const dy = baseY - pointer.y
            const d2 = dx * dx + dy * dy
            const radius = 260
            if (d2 < radius * radius) {
              const falloff = 1 - Math.sqrt(d2) / radius
              y -= falloff * falloff * 46 * (0.4 + p)
            }
          }

          x === -STEP ? ctx.moveTo(x, y) : ctx.lineTo(x, y)
        }
        ctx.stroke()

        // A few ridges catch light, giving the field depth without noise.
        if (!isMobile && i % 9 === 0 && p > 0.3) {
          ctx.save()
          ctx.strokeStyle = `rgba(167, 139, 250, ${(depth * 1.5).toFixed(3)})`
          ctx.shadowColor = 'rgba(139, 92, 246, 0.5)'
          ctx.shadowBlur = 12
          ctx.stroke()
          ctx.restore()
        }
      }
    }

    const tick = () => {
      time += isMobile ? 0.006 : 0.0085
      draw()
      if (running) {
        // Throttle to ~30fps instead of 60fps for better performance
        setTimeout(() => {
          raf = requestAnimationFrame(tick)
        }, 33)
      }
    }

    const onPointerMove = (e) => {
      const rect = canvas.getBoundingClientRect()
      pointer.x = e.clientX - rect.left
      pointer.y = e.clientY - rect.top
      pointer.active = true
    }
    const onPointerLeave = () => {
      pointer.active = false
    }

    resize()
    draw()

    if (!reduced) {
      raf = requestAnimationFrame(tick)
      if (!isMobile) {
        window.addEventListener('pointermove', onPointerMove, { passive: true })
        window.addEventListener('pointerleave', onPointerLeave)
      }
    }

    const onResize = () => {
      resize()
      draw()
    }
    window.addEventListener('resize', onResize)

    // Stop rendering when scrolled past or backgrounded.
    const io = new IntersectionObserver(
      ([entry]) => {
        const shouldRun = entry.isIntersecting && !reduced && !document.hidden
        if (shouldRun && !running) {
          running = true
          raf = requestAnimationFrame(tick)
        } else if (!shouldRun && running) {
          running = false
          cancelAnimationFrame(raf)
        }
      },
      { threshold: 0 },
    )
    io.observe(canvas)

    const onVisibility = () => {
      if (document.hidden && running) {
        running = false
        cancelAnimationFrame(raf)
      } else if (!document.hidden && !reduced) {
        running = true
        raf = requestAnimationFrame(tick)
      }
    }
    document.addEventListener('visibilitychange', onVisibility)

    return () => {
      running = false
      cancelAnimationFrame(raf)
      io.disconnect()
      window.removeEventListener('resize', onResize)
      window.removeEventListener('pointermove', onPointerMove)
      window.removeEventListener('pointerleave', onPointerLeave)
      document.removeEventListener('visibilitychange', onVisibility)
    }
  }, [isMobile, reduced])

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={`pointer-events-none h-full w-full ${className}`}
    />
  )
}
