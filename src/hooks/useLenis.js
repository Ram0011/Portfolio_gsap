import { useEffect, useRef } from 'react'
import Lenis from 'lenis'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useReducedMotion } from './useReducedMotion'

gsap.registerPlugin(ScrollTrigger)

// Mobile address-bar show/hide is a small viewport change; re-measuring every
// trigger on each toggle is a classic mobile scroll hitch.
ScrollTrigger.config({ ignoreMobileResize: true })

let lenisInstance = null
export const getLenis = () => lenisInstance

/**
 * Smooth scroll, driven off GSAP's ticker so Lenis and ScrollTrigger share one
 * rAF loop instead of competing for frames. Skipped entirely under reduced
 * motion, where native scroll is the correct behaviour.
 */
export function useLenis(introStarted = true) {
  const reduced = useReducedMotion()
  const ref = useRef(null)

  useEffect(() => {
    if (reduced) return

    const lenis = new Lenis({
      duration: 0.8, // faster, more responsive scroll
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      syncTouch: false, // native momentum on touch feels better than emulated
      touchMultiplier: 1.6,
      wheelMultiplier: 1.0, // reduce wheel sensitivity for smoother feel
    })

    ref.current = lenis
    lenisInstance = lenis

    lenis.on('scroll', ScrollTrigger.update)

    const raf = (time) => lenis.raf(time * 1000)
    gsap.ticker.add(raf)
    gsap.ticker.lagSmoothing(0)

    // No ScrollTrigger.refresh() here: measuring every trigger on init is a
    // long main-thread task, and on a first visit it landed right in the
    // middle of the preloader count. The effect below refreshes once the
    // intro starts exiting (immediately on repeat visits).

    return () => {
      gsap.ticker.remove(raf)
      gsap.ticker.lagSmoothing(500, 33)
      lenis.destroy()
      ref.current = null
      lenisInstance = null
    }
  }, [reduced])

  // One measuring pass once the preloader is exiting (or right away when
  // there is no intro to protect). Scroll is locked until then, so nothing
  // can be mis-measured by waiting.
  useEffect(() => {
    if (introStarted) ScrollTrigger.refresh()
  }, [introStarted])

  return ref
}

/** Anchor navigation that works with or without Lenis. */
export function scrollToId(id, offset = 0) {
  const el = document.getElementById(id)
  if (!el) return
  const lenis = getLenis()
  if (lenis) {
    lenis.scrollTo(el, { offset, duration: 1.2 })
  } else {
    const top = el.getBoundingClientRect().top + window.scrollY + offset
    window.scrollTo({ top, behavior: 'auto' })
  }
}

export function lockScroll(locked) {
  const lenis = getLenis()
  if (lenis) {
    locked ? lenis.stop() : lenis.start()
  }
  document.documentElement.style.overflow = locked ? 'hidden' : ''
}
