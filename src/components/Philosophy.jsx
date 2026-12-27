import { useEffect, useRef } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { PHILOSOPHY } from '../data/constants.js'
import { SectionLabel } from './Primitives.jsx'
import { useReducedMotion } from '../hooks/useReducedMotion.js'

/**
 * One statement at a time. The section is taller than the viewport and the
 * inner panel sticks, so scroll advances through the statements rather than
 * past them.
 *
 * Under reduced motion the whole set renders as a plain list — no sticky, no
 * crossfade, nothing hidden.
 */
export default function Philosophy() {
  const root = useRef(null)
  const reduced = useReducedMotion()

  useEffect(() => {
    if (reduced || !root.current) return

    const section = root.current
    const ctx = gsap.context(() => {
      const items = gsap.utils.toArray(section.querySelectorAll('[data-statement]'))
      const counters = gsap.utils.toArray(section.querySelectorAll('[data-statement-index]'))
      if (!items.length) return

      gsap.set(items, { opacity: 0, y: 44 })
      gsap.set(items[0], { opacity: 1, y: 0 })
      gsap.set(counters, { opacity: 0.25 })
      gsap.set(counters[0], { opacity: 1 })

      const tl = gsap.timeline({
        defaults: { ease: 'power2.inOut' },
        scrollTrigger: {
          trigger: section,
          start: 'top top',
          end: 'bottom bottom',
          scrub: 0.6,
          invalidateOnRefresh: true,
        },
      })

      items.forEach((item, i) => {
        if (i === 0) return
        const start = tl.duration()
        // The outgoing statement clears before the next one enters, so two
        // lines of display type never ghost over each other mid-scroll.
        tl.to(items[i - 1], { opacity: 0, y: -34, duration: 0.3 }, start)
          .to(counters[i - 1], { opacity: 0.25, duration: 0.16 }, start)
          .to(
            item,
            { opacity: 1, y: 0, duration: 0.56, ease: 'power2.out' },
            start + 0.32,
          )
          .to(counters[i], { opacity: 1, duration: 0.18 }, start + 0.32)
      })

      // Progress rule across the sticky panel
      gsap.fromTo(
        section.querySelector('[data-philosophy-progress]'),
        { scaleX: 0 },
        {
          scaleX: 1,
          transformOrigin: 'left center',
          ease: 'none',
          scrollTrigger: {
            trigger: section,
            start: 'top top',
            end: 'bottom bottom',
            scrub: true,
            invalidateOnRefresh: true,
          },
        },
      )
    }, section)

    // Lazy sections above mount after the first measurement pass, so the
    // trigger positions need one remeasure once this one is in the DOM.
    const raf = requestAnimationFrame(() => ScrollTrigger.refresh())
    return () => {
      cancelAnimationFrame(raf)
      ctx.revert()
    }
  }, [reduced])

  if (reduced) {
    return (
      <section id="philosophy" className="py-section" aria-labelledby="philosophy-heading">
        <div className="container-page">
          <SectionLabel index={PHILOSOPHY.index} label={PHILOSOPHY.label} />
          <h2 id="philosophy-heading" className="mt-8 text-display-md font-bold uppercase">
            How I think.
          </h2>
          <ol className="mt-12 flex flex-col gap-10">
            {PHILOSOPHY.statements.map((s) => (
              <li key={s.n}>
                <span className="mono-label text-accent">{s.n}</span>
                <p className="mt-3 font-display text-display-sm font-bold tracking-[-0.03em]">
                  {s.text}
                </p>
                <p className="mt-2 max-w-[46ch] text-sm text-text-secondary">{s.note}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>
    )
  }

  return (
    <section
      id="philosophy"
      ref={root}
      className="relative"
      style={{ height: `${PHILOSOPHY.statements.length * 62}vh` }}
      aria-labelledby="philosophy-heading"
    >
      <div className="sticky top-0 flex h-screen items-center overflow-hidden">
        <div
          aria-hidden="true"
          className="absolute inset-0 -z-10"
          style={{
            background: 'radial-gradient(ellipse at 20% 50%, rgba(139,92,246,0.10), transparent 60%)',
          }}
        />

        <div className="container-page w-full">
          <div className="flex items-start justify-between gap-8">
            <div className="min-w-0 flex-1">
              <SectionLabel index={PHILOSOPHY.index} label={PHILOSOPHY.label} />
              <h2 id="philosophy-heading" className="sr-only">
                How I think
              </h2>

              {/* Stacked statements — one visible at a time */}
              <div className="relative mt-12 min-h-[42vh] sm:min-h-[38vh]">
                {PHILOSOPHY.statements.map((s) => (
                  <div key={s.n} data-statement className="absolute inset-x-0 top-0">
                    <span className="mono-label text-accent">{s.n}</span>
                    <p className="mt-5 max-w-[22ch] font-display text-[clamp(2.25rem,7vw,6rem)] font-bold leading-[0.92] tracking-[-0.045em]">
                      {s.text}
                    </p>
                    <p className="mt-6 max-w-[44ch] text-base leading-relaxed text-text-secondary">
                      {s.note}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {/* Index rail */}
            <ol className="hidden shrink-0 flex-col items-end gap-3 pt-2 sm:flex">
              {PHILOSOPHY.statements.map((s) => (
                <li key={s.n} data-statement-index className="mono-label text-text-secondary">
                  {s.n}
                </li>
              ))}
            </ol>
          </div>

          <div className="mt-12 h-px w-full bg-line">
            <span data-philosophy-progress className="block h-px w-full origin-left bg-accent" />
          </div>
        </div>
      </div>
    </section>
  )
}
