import { useEffect, useRef, useState } from 'react'
import { gsap } from 'gsap'
import { TECH_GROUPS } from '../data/technologies.js'
import { RevealGroup, RevealHeading, SectionLabel } from './Primitives.jsx'
import { useIsDesktop } from '../hooks/useMediaQuery.js'
import { useReducedMotion } from '../hooks/useReducedMotion.js'

/**
 * Tech stack as an editorial index, not an icon grid. Hovering a technology
 * brings up an oversized background mark behind the list — the only decorative
 * flourish in the section, and it costs one text node.
 */
export default function TechStack() {
  const [glyph, setGlyph] = useState(null)
  const glyphRef = useRef(null)
  const isDesktop = useIsDesktop()
  const reduced = useReducedMotion()

  useEffect(() => {
    if (!isDesktop || reduced || !glyphRef.current) return
    gsap.killTweensOf(glyphRef.current)
    if (glyph) {
      gsap.fromTo(
        glyphRef.current,
        { opacity: 0, scale: 0.94, filter: 'blur(14px)' },
        { opacity: 1, scale: 1, filter: 'blur(0px)', duration: 0.7, ease: 'expo.out' },
      )
    } else {
      gsap.to(glyphRef.current, { opacity: 0, duration: 0.35, ease: 'power2.out' })
    }
  }, [glyph, isDesktop, reduced])

  return (
    <section id="stack" className="relative overflow-hidden py-section" aria-labelledby="stack-heading">
      {/* Oversized hover mark */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 hidden items-center justify-center lg:flex"
      >
        <span
          ref={glyphRef}
          className="select-none font-display text-[clamp(8rem,22vw,20rem)] font-bold tracking-[-0.05em] text-white/[0.035] opacity-0"
        >
          {glyph}
        </span>
      </div>

      <div className="container-page relative">
        <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <SectionLabel index="—" label="Tech stack" />
            <RevealHeading
              as="h2"
              id="stack-heading"
              className="mt-8 text-display-md font-bold uppercase leading-[0.95]"
            >
              The toolset.
            </RevealHeading>
          </div>
          <p className="mono-label max-w-[30ch] text-text-tertiary">
            Everything listed here is something I have shipped or studied with, per my resume.
          </p>
        </div>

        <RevealGroup
          className="mt-16 grid gap-x-10 gap-y-14 sm:grid-cols-2 lg:mt-24 lg:grid-cols-4"
          stagger={0.1}
        >
          {TECH_GROUPS.map((group) => (
            <div key={group.title} data-reveal-item>
              <div className="flex items-center gap-3 border-b border-line pb-3">
                <span className="h-1 w-1 rounded-full bg-accent" aria-hidden="true" />
                <h3 className="mono-label text-text-primary">{group.title}</h3>
              </div>

              <ul className="mt-5 flex flex-col">
                {group.items.map((item) => (
                  <li key={item.name}>
                    <span
                      tabIndex={0}
                      onMouseEnter={() => setGlyph(item.glyph)}
                      onMouseLeave={() => setGlyph(null)}
                      onFocus={() => setGlyph(item.glyph)}
                      onBlur={() => setGlyph(null)}
                      className="group flex items-baseline justify-between gap-3 py-2 font-display text-lg font-medium tracking-tight text-text-secondary transition-colors duration-400 hover:text-text-primary focus-visible:text-text-primary sm:text-xl"
                    >
                      <span className="transition-transform duration-500 ease-out-expo group-hover:translate-x-1.5">
                        {item.name}
                      </span>
                      <span
                        aria-hidden="true"
                        className="h-px flex-1 origin-right scale-x-0 bg-line-accent transition-transform duration-500 ease-out-expo group-hover:scale-x-100"
                      />
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </RevealGroup>
      </div>
    </section>
  )
}
