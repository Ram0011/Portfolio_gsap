import { useEffect, useRef } from 'react'
import { gsap } from 'gsap'
import { createCursorFollowers } from '../animations/cursorAnimations.js'
import { useCursor } from '../context/CursorContext.jsx'
import { useIsDesktop } from '../hooks/useMediaQuery.js'
import { useReducedMotion } from '../hooks/useReducedMotion.js'

/**
 * Two-part cursor: an immediate dot and a trailing ring that expands into a
 * labelled state ("View", "Code", "Visit", "Let's talk").
 * Desktop + fine-pointer only; never rendered on touch.
 */
export default function CustomCursor() {
  const isDesktop = useIsDesktop()
  const reduced = useReducedMotion()
  const enabled = isDesktop && !reduced

  const dotRef = useRef(null)
  const ringRef = useRef(null)
  const labelRef = useRef(null)
  const { state } = useCursor()

  useEffect(() => {
    if (!enabled) return

    document.documentElement.classList.add('has-custom-cursor')
    const dot = dotRef.current
    const ring = ringRef.current

    gsap.set([dot, ring], { xPercent: -50, yPercent: -50, opacity: 0 })

    const follow = createCursorFollowers(dot, ring)
    let shown = false

    const onMove = (e) => {
      if (!shown) {
        shown = true
        gsap.to([dot, ring], { opacity: 1, duration: 0.3 })
        gsap.set([dot, ring], { x: e.clientX, y: e.clientY })
      }
      follow(e.clientX, e.clientY)
    }

    const onLeaveWindow = () => gsap.to([dot, ring], { opacity: 0, duration: 0.2 })
    const onEnterWindow = () => gsap.to([dot, ring], { opacity: 1, duration: 0.2 })
    const onDown = () => gsap.to(ring, { scale: 0.82, duration: 0.2, ease: 'power3.out' })
    const onUp = () => gsap.to(ring, { scale: 1, duration: 0.3, ease: 'power3.out' })

    window.addEventListener('mousemove', onMove, { passive: true })
    document.addEventListener('mouseleave', onLeaveWindow)
    document.addEventListener('mouseenter', onEnterWindow)
    window.addEventListener('mousedown', onDown)
    window.addEventListener('mouseup', onUp)

    return () => {
      document.documentElement.classList.remove('has-custom-cursor')
      window.removeEventListener('mousemove', onMove)
      document.removeEventListener('mouseleave', onLeaveWindow)
      document.removeEventListener('mouseenter', onEnterWindow)
      window.removeEventListener('mousedown', onDown)
      window.removeEventListener('mouseup', onUp)
      gsap.killTweensOf([dot, ring])
    }
  }, [enabled])

  // Variant changes drive size, fill and label opacity.
  useEffect(() => {
    if (!enabled) return
    const { variant, label } = state
    const expanded = variant === 'expand'
    const soft = variant === 'hover'

    gsap.to(ringRef.current, {
      width: expanded ? 92 : soft ? 46 : 34,
      height: expanded ? 92 : soft ? 46 : 34,
      backgroundColor: expanded ? 'rgba(139,92,246,0.92)' : 'rgba(139,92,246,0)',
      borderColor: expanded ? 'rgba(139,92,246,0)' : 'rgba(245,245,247,0.35)',
      duration: 0.45,
      ease: 'expo.out',
    })

    gsap.to(dotRef.current, {
      opacity: expanded ? 0 : 1,
      scale: soft ? 0.6 : 1,
      duration: 0.3,
      ease: 'power3.out',
    })

    gsap.to(labelRef.current, {
      opacity: expanded && label ? 1 : 0,
      duration: 0.3,
      ease: 'power2.out',
    })
  }, [state, enabled])

  if (!enabled) return null

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-95">
      <div
        ref={ringRef}
        className="absolute left-0 top-0 flex items-center justify-center rounded-full border will-change-transform"
        style={{ width: 34, height: 34, borderColor: 'rgba(245,245,247,0.35)' }}
      >
        <span
          ref={labelRef}
          className="mono-label whitespace-nowrap text-[9px] text-white opacity-0"
        >
          {state.label}
        </span>
      </div>
      <div
        ref={dotRef}
        className="absolute left-0 top-0 h-1.5 w-1.5 rounded-full bg-text-primary will-change-transform"
      />
    </div>
  )
}
