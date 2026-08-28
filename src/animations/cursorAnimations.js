import { gsap } from 'gsap'

/**
 * Cursor interpolation. Two independently-eased followers give the dot a
 * near-instant read and the ring a trailing weight.
 */
export function createCursorFollowers(dot, ring) {
  const dotX = gsap.quickTo(dot, 'x', { duration: 0.18, ease: 'power3.out' })
  const dotY = gsap.quickTo(dot, 'y', { duration: 0.18, ease: 'power3.out' })
  const ringX = gsap.quickTo(ring, 'x', { duration: 0.55, ease: 'power3.out' })
  const ringY = gsap.quickTo(ring, 'y', { duration: 0.55, ease: 'power3.out' })

  return (x, y) => {
    dotX(x)
    dotY(y)
    ringX(x)
    ringY(y)
  }
}

/**
 * Magnetic pull toward an element's centre. Strength is deliberately low —
 * the effect should be felt, not fought.
 */
export function magnetize(el, { strength = 0.28, scale = 1.02 } = {}) {
  if (!el) return () => {}

  const xTo = gsap.quickTo(el, 'x', { duration: 0.5, ease: 'power3.out' })
  const yTo = gsap.quickTo(el, 'y', { duration: 0.5, ease: 'power3.out' })

  const onMove = (e) => {
    const r = el.getBoundingClientRect()
    xTo((e.clientX - (r.left + r.width / 2)) * strength)
    yTo((e.clientY - (r.top + r.height / 2)) * strength)
  }

  const onEnter = () => gsap.to(el, { scale, duration: 0.4, ease: 'power3.out' })
  const onLeave = () => {
    xTo(0)
    yTo(0)
    gsap.to(el, { scale: 1, duration: 0.5, ease: 'elastic.out(1, 0.6)' })
  }

  el.addEventListener('mousemove', onMove)
  el.addEventListener('mouseenter', onEnter)
  el.addEventListener('mouseleave', onLeave)

  return () => {
    el.removeEventListener('mousemove', onMove)
    el.removeEventListener('mouseenter', onEnter)
    el.removeEventListener('mouseleave', onLeave)
    gsap.killTweensOf(el)
  }
}
