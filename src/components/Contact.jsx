import { useEffect, useRef } from 'react'
import { ArrowUpRight } from 'lucide-react'
import { PERSON, SOCIALS } from '../data/constants.js'
import { RevealGroup, RevealHeading, SectionLabel } from './Primitives.jsx'
import { magnetize } from '../animations/cursorAnimations.js'
import { useCursorAttrs } from '../context/CursorContext.jsx'
import { useIsDesktop } from '../hooks/useMediaQuery.js'
import { useReducedMotion } from '../hooks/useReducedMotion.js'

/** The dramatic close. Oversized invitation, one primary action, nothing else. */
export default function Contact() {
  const buttonRef = useRef(null)
  const isDesktop = useIsDesktop()
  const reduced = useReducedMotion()
  const talkCursor = useCursorAttrs('expand', "Let's talk")

  useEffect(() => {
    if (!isDesktop || reduced) return
    return magnetize(buttonRef.current, { strength: 0.22, scale: 1.03 })
  }, [isDesktop, reduced])

  return (
    <section id="contact" className="relative overflow-hidden pt-section pb-24" aria-labelledby="contact-heading">
      <div
        aria-hidden="true"
        className="absolute inset-x-0 top-0 -z-10 h-[70vh]"
        style={{
          background: 'radial-gradient(ellipse at 50% 0%, rgba(124,58,237,0.20), transparent 65%)',
        }}
      />

      <div className="container-page">
        <SectionLabel index="07" label="Contact" />

        <RevealHeading
          as="h2"
          id="contact-heading"
          className="mt-10 text-display-lg font-bold uppercase leading-[0.88] tracking-[-0.045em]"
        >
          Have a system
          <br />
          worth <span className="text-accent">building?</span>
        </RevealHeading>

        <div className="mt-12 grid gap-12 lg:mt-16 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <p className="max-w-[42ch] text-lg leading-relaxed text-text-secondary">
              I’m open to engineering roles and collaborations. Email is the fastest way
              to reach me — tell me what you’re building and where it hurts.
            </p>

            <a
              ref={buttonRef}
              href={`mailto:${PERSON.email}`}
              {...talkCursor}
              className="btn-primary mt-10 inline-flex"
            >
              {PERSON.email}
              <ArrowUpRight size={15} strokeWidth={1.6} />
            </a>
          </div>

          {/* Channels */}
          <RevealGroup className="lg:col-span-6 lg:pl-8" stagger={0.08}>
            <div className="hairline" aria-hidden="true" />
            {SOCIALS.map((s) => (
              <a
                key={s.label}
                data-reveal-item
                href={s.href}
                target={s.href.startsWith('http') ? '_blank' : undefined}
                rel={s.href.startsWith('http') ? 'noreferrer noopener' : undefined}
                className="group flex items-center justify-between gap-6 border-b border-line py-6"
              >
                <span className="flex items-baseline gap-5">
                  <span className="mono-label text-text-tertiary">{s.short}</span>
                  <span className="font-display text-2xl font-semibold tracking-[-0.02em] transition-transform duration-500 ease-out-expo group-hover:translate-x-2 sm:text-3xl">
                    {s.label}
                  </span>
                </span>
                <ArrowUpRight
                  size={20}
                  strokeWidth={1.3}
                  className="shrink-0 text-text-tertiary transition-all duration-500 ease-out-expo group-hover:-translate-y-1 group-hover:translate-x-1 group-hover:text-accent"
                />
              </a>
            ))}

            <p className="mono-label mt-8 text-text-tertiary">
              Based in {PERSON.location} · Open to remote
            </p>
          </RevealGroup>
        </div>
      </div>
    </section>
  )
}
