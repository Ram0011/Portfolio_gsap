import { useEffect, useRef } from 'react'
import { gsap } from 'gsap'
import { afterFonts, revealHeading } from '../animations/scrollAnimations.js'
import { useReducedMotion } from '../hooks/useReducedMotion.js'
import { useIntroStarted } from '../context/IntroContext.jsx'

/**
 * Section index marker — "01 — ABOUT" with a rule that draws itself.
 */
export function SectionLabel({ index, label, className = '' }) {
  const ref = useRef(null)
  const reduced = useReducedMotion()
  const started = useIntroStarted()

  useEffect(() => {
    if (!started || reduced || !ref.current) return
    const ctx = gsap.context(() => {
      // One trigger for the whole label instead of two competing ones.
      gsap
        .timeline({
          scrollTrigger: { trigger: ref.current, start: 'top 88%', once: true },
        })
        .from(
          '[data-label-part]',
          {
            opacity: 0,
            y: 14,
            duration: 0.8,
            stagger: 0.08,
            ease: 'power3.out',
          },
          0,
        )
        .from(
          '[data-label-rule]',
          {
            scaleX: 0,
            transformOrigin: 'left center',
            duration: 1,
            ease: 'expo.out',
          },
          0,
        )
    }, ref)
    return () => ctx.revert()
  }, [started, reduced])

  return (
    <div ref={ref} className={`flex items-center gap-4 ${className}`}>
      <span data-label-part className="mono-label text-accent">
        {index}
      </span>
      <span data-label-rule className="h-px w-10 bg-line-strong" aria-hidden="true" />
      <span data-label-part className="eyebrow">
        {label}
      </span>
    </div>
  )
}

/**
 * Heading with the site's masked line reveal. `as` keeps the heading level
 * semantically correct wherever it is used.
 */
export function RevealHeading({ children, as: Tag = 'h2', className = '', stagger, delay }) {
  const ref = useRef(null)
  const reduced = useReducedMotion()
  const started = useIntroStarted()

  useEffect(() => {
    if (!started || reduced || !ref.current) return
    let handle = null
    const cancel = afterFonts(() => {
      handle = revealHeading(ref.current, { trigger: ref.current, stagger, delay })
    })
    return () => {
      cancel()
      handle?.revert()
    }
  }, [started, reduced, stagger, delay])

  return (
    <Tag ref={ref} className={className}>
      {children}
    </Tag>
  )
}

/** Fade-and-rise wrapper for body copy, lists and media. */
export function Reveal({ children, className = '', y = 26, delay = 0, as: Tag = 'div' }) {
  const ref = useRef(null)
  const reduced = useReducedMotion()
  const started = useIntroStarted()

  useEffect(() => {
    if (!started || reduced || !ref.current) return
    const ctx = gsap.context(() => {
      gsap.from(ref.current, {
        y,
        opacity: 0,
        duration: 0.95,
        delay,
        ease: 'power3.out',
        scrollTrigger: { trigger: ref.current, start: 'top 88%', once: true },
      })
    }, ref)
    return () => ctx.revert()
  }, [started, reduced, y, delay])

  return (
    <Tag ref={ref} className={className}>
      {children}
    </Tag>
  )
}

/** Staggered reveal across a set of children matched by selector. */
export function RevealGroup({ children, selector = '[data-reveal-item]', className = '', y = 30, stagger = 0.09, as: Tag = 'div' }) {
  const ref = useRef(null)
  const reduced = useReducedMotion()
  const started = useIntroStarted()

  useEffect(() => {
    if (!started || reduced || !ref.current) return
    const ctx = gsap.context(() => {
      const items = gsap.utils.toArray(selector, ref.current)
      if (!items.length) return
      gsap.from(items, {
        y,
        opacity: 0,
        duration: 1,
        stagger,
        ease: 'power3.out',
        scrollTrigger: { trigger: ref.current, start: 'top 85%', once: true },
      })
    }, ref)
    return () => ctx.revert()
  }, [started, reduced, selector, y, stagger])

  return (
    <Tag ref={ref} className={className}>
      {children}
    </Tag>
  )
}
