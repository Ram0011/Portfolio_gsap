import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import SplitType from 'split-type'

gsap.registerPlugin(ScrollTrigger)

export const EASE = 'expo.out'
export const EASE_SOFT = 'power3.out'

/**
 * Splits an element into lines and wraps each line in an overflow mask, so the
 * line can be translated up from behind it. Returns the inner spans to animate
 * plus a revert() that restores the original markup.
 *
 * Called after `document.fonts.ready` — splitting before the webfont lands
 * measures the fallback and produces wrong line breaks.
 */
export function splitIntoMaskedLines(el) {
  if (!el) return { targets: [], revert: () => {} }

  const split = new SplitType(el, { types: 'lines', tagName: 'span' })
  const inners = []

  split.lines.forEach((line) => {
    line.style.display = 'block'
    line.style.overflow = 'hidden'
    // Descenders get clipped by a tight mask; pad then pull back.
    line.style.paddingBottom = '0.12em'
    line.style.marginBottom = '-0.12em'

    const inner = document.createElement('span')
    // No permanent will-change here: it would promote every heading line on
    // the page to its own compositor layer, even far below the fold.
    inner.style.display = 'block'
    while (line.firstChild) inner.appendChild(line.firstChild)
    line.appendChild(inner)
    inners.push(inner)
  })

  return {
    targets: inners,
    lines: split.lines,
    revert: () => split.revert(),
  }
}

/** Signature text motion: masked lines rise into place, lightly staggered. */
export function revealHeading(el, { trigger, delay = 0, stagger = 0.075, duration = 1.1 } = {}) {
  const { targets, revert } = splitIntoMaskedLines(el)
  if (!targets.length) return { revert }

  const tween = gsap.from(targets, {
    yPercent: 115,
    opacity: 0,
    duration,
    delay,
    stagger,
    ease: EASE,
    scrollTrigger: trigger
      ? { trigger: trigger || el, start: 'top 82%', once: true }
      : undefined,
  })

  return {
    revert: () => {
      tween.kill()
      revert()
    },
  }
}

/** Restrained fade-and-rise for non-heading content. */
export function revealElements(targets, { trigger, y = 28, stagger = 0.08, delay = 0, blur = false } = {}) {
  const list = gsap.utils.toArray(targets)
  if (!list.length) return
  return gsap.from(list, {
    y,
    opacity: 0,
    filter: blur ? 'blur(8px)' : undefined,
    duration: 0.95,
    delay,
    stagger,
    ease: EASE_SOFT,
    scrollTrigger: trigger ? { trigger, start: 'top 80%', once: true } : undefined,
  })
}

/** Rules and timeline spines that draw themselves as they enter view. */
export function drawLine(el, { trigger, axis = 'x', duration = 1.2, scrub = false } = {}) {
  if (!el) return
  return gsap.from(el, {
    [axis === 'x' ? 'scaleX' : 'scaleY']: 0,
    transformOrigin: axis === 'x' ? 'left center' : 'top center',
    duration,
    ease: scrub ? 'none' : EASE,
    scrollTrigger: {
      trigger: trigger || el,
      start: 'top 88%',
      end: scrub ? 'bottom 60%' : undefined,
      scrub: scrub ? true : false,
      once: !scrub,
    },
  })
}

/**
 * Subtle image/visual parallax — the element drifts slower than its container.
 * `speed` below 1 lags, above 1 leads.
 */
export function parallax(el, { speed = 0.86, trigger } = {}) {
  if (!el) return
  const distance = (1 - speed) * 160
  return gsap.fromTo(
    el,
    { y: distance },
    {
      y: -distance,
      ease: 'none',
      scrollTrigger: {
        trigger: trigger || el,
        start: 'top bottom',
        end: 'bottom top',
        scrub: true,
      },
    },
  )
}

/** Waits for webfonts before measuring text, so line splits are correct. */
export function afterFonts(fn) {
  if (typeof document === 'undefined') return () => {}
  let cancelled = false
  const ready = document.fonts?.ready ?? Promise.resolve()
  ready.then(() => {
    if (!cancelled) fn()
  })
  return () => {
    cancelled = true
  }
}
