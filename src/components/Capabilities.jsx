import { useState } from 'react'
import { CAPABILITIES } from '../data/technologies.js'
import { RevealGroup, RevealHeading, SectionLabel } from './Primitives.jsx'
import { useIsDesktop } from '../hooks/useMediaQuery.js'

/**
 * Capabilities as large editorial rows rather than a card grid. A row expands
 * on hover or keyboard focus; on touch it is expanded by default, because a
 * hover-only affordance would hide content.
 */
export default function Capabilities() {
  const [active, setActive] = useState(0)
  const isDesktop = useIsDesktop()

  return (
    <section
      id="capabilities"
      className="relative py-section"
      aria-labelledby="capabilities-heading"
    >
      <div className="grid-veil pointer-events-none absolute inset-0 -z-10 opacity-50" aria-hidden="true" />

      <div className="container-page">
        <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <SectionLabel index="02" label="Capabilities" />
            <RevealHeading
              as="h2"
              id="capabilities-heading"
              className="mt-8 text-display-md font-bold uppercase leading-[0.95]"
            >
              What I actually
              <br />
              work with.
            </RevealHeading>
          </div>
          <p className="max-w-[34ch] text-sm leading-relaxed text-text-secondary">
            Grouped by where it sits in the stack — from the rendered interface down to
            the schema and the tooling around both.
          </p>
        </div>

        <RevealGroup className="mt-16 border-t border-line lg:mt-20" stagger={0.07}>
          {CAPABILITIES.map((cap, i) => {
            const open = !isDesktop || active === i
            return (
              <div
                key={cap.n}
                data-reveal-item
                className="group border-b border-line"
                onMouseEnter={() => isDesktop && setActive(i)}
                onFocus={() => isDesktop && setActive(i)}
              >
                <div
                  tabIndex={0}
                  role="group"
                  aria-label={`${cap.title} — ${cap.items.join(', ')}`}
                  className="relative cursor-default py-7 transition-colors duration-500 sm:py-8"
                >
                  {/* Accent wash on the active row */}
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-y-0 -left-4 -right-4 -z-10 rounded-lg bg-gradient-to-r from-accent/[0.07] to-transparent opacity-0 transition-opacity duration-500 group-hover:opacity-100 group-focus-within:opacity-100"
                  />

                  <div className="flex items-baseline gap-5 sm:gap-10">
                    <span
                      className={[
                        'mono-label shrink-0 transition-colors duration-500',
                        open ? 'text-accent' : 'text-text-tertiary',
                      ].join(' ')}
                    >
                      {cap.n}
                    </span>

                    <h3 className="min-w-0 flex-1 font-display text-[clamp(1.5rem,4.5vw,3.25rem)] font-semibold uppercase leading-none tracking-[-0.03em] transition-transform duration-600 ease-out-expo group-hover:translate-x-2">
                      {cap.title}
                    </h3>

                    <span className="mono-label hidden shrink-0 text-text-tertiary md:block">
                      {cap.summary}
                    </span>
                  </div>

                  {/* Expanding technology list */}
                  <div
                    className={[
                      'grid transition-all duration-600 ease-out-expo',
                      open ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0',
                    ].join(' ')}
                  >
                    <ul className="flex flex-wrap gap-x-3 gap-y-2 overflow-hidden pt-5 sm:pl-[calc(2rem+2.5rem)]">
                      {cap.items.map((item) => (
                        <li
                          key={item}
                          className="rounded-full border border-line px-3.5 py-1.5 font-mono text-[0.6875rem] tracking-wide text-text-secondary transition-colors duration-300 hover:border-line-accent hover:text-text-primary"
                        >
                          {item}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            )
          })}
        </RevealGroup>
      </div>
    </section>
  )
}
