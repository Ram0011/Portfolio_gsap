import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { EASE } from './scrollAnimations'

gsap.registerPlugin(ScrollTrigger)

/**
 * Desktop-only horizontal gallery: the section pins and the track translates
 * sideways as the user scrolls down, then releases back to vertical scroll.
 *
 * Pin distance is capped so the user is never held for long — the spec's
 * "do not trap the user" constraint, enforced numerically.
 */
export function horizontalProjectScroll({ section, track }) {
  if (!section || !track) return

  const getDistance = () => Math.max(0, track.scrollWidth - window.innerWidth)

  const tween = gsap.to(track, {
    x: () => -getDistance(),
    ease: 'none',
    scrollTrigger: {
      trigger: section,
      start: 'top top',
      // The section carries one viewport plus 1.15× the travel distance of
      // runway; its inner panel sticks with CSS instead of ScrollTrigger
      // toggling position:fixed, so there is no layout swap at either end.
      end: 'bottom bottom',
      scrub: true,
      invalidateOnRefresh: true,
    },
  })

  return tween
}

/** Cards drift in as they cross the viewport, each on its own trigger. */
export function revealProjectPanels(panels, { horizontal = false, scroller } = {}) {
  const list = gsap.utils.toArray(panels)
  list.forEach((panel) => {
    gsap.from(panel, {
      opacity: 0,
      y: horizontal ? 0 : 60,
      x: horizontal ? 80 : 0,
      duration: 1.1,
      ease: EASE,
      scrollTrigger: {
        trigger: panel,
        containerAnimation: horizontal ? scroller : undefined,
        start: horizontal ? 'left 92%' : 'top 86%',
        once: true,
      },
    })
  })
}

/** Media inside a project panel scales down toward rest as it settles. */
export function projectMediaParallax(media, { trigger, containerAnimation } = {}) {
  if (!media) return
  return gsap.fromTo(
    media,
    { scale: 1.14, yPercent: containerAnimation ? 0 : -4 },
    {
      scale: 1,
      yPercent: containerAnimation ? 0 : 4,
      ease: 'none',
      scrollTrigger: {
        trigger: trigger || media,
        containerAnimation,
        start: containerAnimation ? 'left right' : 'top bottom',
        end: containerAnimation ? 'right left' : 'bottom top',
        scrub: true,
      },
    },
  )
}
