import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { EASE, EASE_SOFT, splitIntoMaskedLines } from './scrollAnimations'

gsap.registerPlugin(ScrollTrigger)

/**
 * Hero entrance. Ordered exactly as the composition should assemble:
 * nav → "HI, I'M" → name → role → accent rule → mesh → workstation → indicator.
 *
 * Returns a cleanup that reverts the text splits; the surrounding
 * gsap.context() handles killing the tweens.
 */
export function buildHeroTimeline(refs) {
  const { nav, greeting, name, role, statement, stackLine, accentLine, mesh, workstation, indicator } = refs

  const splits = []
  const splitOf = (el) => {
    const s = splitIntoMaskedLines(el)
    splits.push(s)
    return s.targets
  }

  const tl = gsap.timeline({ defaults: { ease: EASE } })

  if (nav) {
    tl.from(nav, { y: -24, opacity: 0, duration: 0.9 }, 0.05)
  }

  if (greeting) {
    tl.from(splitOf(greeting), { yPercent: 120, opacity: 0, duration: 0.9 }, 0.2)
  }

  if (name) {
    tl.from(
      splitOf(name),
      { yPercent: 118, opacity: 0, filter: 'blur(10px)', duration: 1.35, stagger: 0.08 },
      0.3,
    )
  }

  if (role) {
    tl.from(splitOf(role), { yPercent: 118, opacity: 0, duration: 1.1, stagger: 0.06 }, 0.52)
  }

  if (accentLine) {
    tl.from(
      accentLine,
      { scaleY: 0, transformOrigin: 'top center', duration: 1.1, ease: EASE_SOFT },
      0.6,
    )
  }

  if (statement) {
    tl.from(splitOf(statement), { yPercent: 105, opacity: 0, duration: 0.95, stagger: 0.05 }, 0.72)
  }

  if (mesh) {
    tl.from(mesh, { opacity: 0, duration: 1.8, ease: 'power2.out' }, 0.4)
  }

  if (workstation) {
    tl.from(
      workstation,
      { y: 90, opacity: 0, filter: 'blur(14px)', duration: 1.6, ease: EASE },
      0.66,
    )
  }

  if (stackLine) {
    tl.from(stackLine, { y: 18, opacity: 0, duration: 0.9, ease: EASE_SOFT }, 0.95)
  }

  if (indicator) {
    tl.from(indicator, { y: 20, opacity: 0, duration: 0.8, ease: EASE_SOFT }, 1.05)
  }

  return {
    timeline: tl,
    revert: () => splits.forEach((s) => s.revert()),
  }
}

/**
 * As the hero leaves, its content sinks and dims rather than simply scrolling
 * away — the handoff into the manifesto.
 */
export function heroScrollOut({ section, content, workstation }) {
  if (!section) return

  const tl = gsap.timeline({
    scrollTrigger: {
      trigger: section,
      start: 'top top',
      end: 'bottom top',
      scrub: 0.5, // reduced from 0.8 for snappier response
    },
  })

  if (content) tl.to(content, { y: -70, opacity: 0.15, ease: 'none' }, 0)
  if (workstation) tl.to(workstation, { y: 60, opacity: 0.2, scale: 0.97, ease: 'none' }, 0)

  return tl
}

/** The scroll-indicator rule travels continuously inside its track. */
export function scrollIndicatorLoop(el) {
  if (!el) return
  return gsap.fromTo(
    el,
    { yPercent: -100 },
    {
      yPercent: 100,
      duration: 2.1,
      ease: 'power1.inOut',
      repeat: -1,
      repeatDelay: 0.35,
    },
  )
}
