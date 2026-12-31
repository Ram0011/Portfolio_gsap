import { useEffect, useRef } from 'react'
import { gsap } from 'gsap'
import { MapPin } from 'lucide-react'
import { EXPERIENCE, SPOTLIGHT } from '../data/experience.js'
import { Reveal, RevealGroup, RevealHeading, SectionLabel } from './Primitives.jsx'
import { useReducedMotion } from '../hooks/useReducedMotion.js'

/**
 * Experience as a vertical timeline whose spine draws itself with scroll.
 * Responsibilities are the resume's, unembellished.
 */
export default function Experience() {
  const root = useRef(null)
  const spine = useRef(null)
  const reduced = useReducedMotion()

  useEffect(() => {
    if (reduced || !spine.current) return
    const ctx = gsap.context(() => {
      gsap.fromTo(
        spine.current,
        { scaleY: 0 },
        {
          scaleY: 1,
          transformOrigin: 'top center',
          ease: 'none',
          scrollTrigger: {
            trigger: root.current,
            start: 'top 72%',
            end: 'bottom 85%',
            scrub: true,
          },
        },
      )

      gsap.utils.toArray('[data-timeline-dot]').forEach((dot) => {
        gsap.from(dot, {
          scale: 0,
          opacity: 0,
          duration: 0.6,
          ease: 'expo.out',
          scrollTrigger: { trigger: dot, start: 'top 82%', once: true },
        })
      })
    }, root)
    return () => ctx.revert()
  }, [reduced])

  return (
    <section id="experience" ref={root} className="relative py-section" aria-labelledby="experience-heading">
      <div className="container-page">
        <SectionLabel index="04" label="Experience" />
        <RevealHeading
          as="h2"
          id="experience-heading"
          className="mt-8 text-display-md font-bold uppercase leading-[0.95]"
        >
          Where the work
          <br />
          actually ships.
        </RevealHeading>

        {/* ── Timeline ─────────────────────────────────────── */}
        <div className="relative mt-16 lg:mt-24">
          {/* Spine */}
          <span
            aria-hidden="true"
            className="absolute left-[7px] top-2 h-full w-px bg-line sm:left-[9px]"
          />
          <span
            ref={spine}
            aria-hidden="true"
            className="absolute left-[7px] top-2 h-full w-px origin-top bg-gradient-to-b from-accent via-accent/60 to-transparent sm:left-[9px]"
          />

          <ol className="flex flex-col gap-20">
            {EXPERIENCE.map((job) => (
              <li key={job.id} className="relative pl-10 sm:pl-16">
                {/* Node */}
                <span
                  data-timeline-dot
                  aria-hidden="true"
                  className="absolute left-0 top-1.5 flex h-4 w-4 items-center justify-center rounded-full border border-accent/40 bg-bg-primary sm:h-5 sm:w-5"
                >
                  <span className="h-1.5 w-1.5 rounded-full bg-accent" />
                  {job.current && (
                    <span className="absolute inset-0 animate-ping rounded-full border border-accent/40" />
                  )}
                </span>

                <Reveal>
                  <div className="flex flex-wrap items-baseline gap-x-4 gap-y-2">
                    <span className="mono-label text-accent">{job.period}</span>
                    {job.current && (
                      <span className="mono-label rounded-full border border-accent/30 px-2.5 py-0.5 text-accent">
                        Current
                      </span>
                    )}
                  </div>

                  <h3 className="mt-4 font-display text-[clamp(1.5rem,3.6vw,2.75rem)] font-bold uppercase leading-[0.95] tracking-[-0.03em]">
                    {job.role}
                  </h3>

                  <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2">
                    <p className="font-display text-lg font-medium tracking-tight text-accent">
                      {job.company}
                    </p>
                    <p className="mono-label flex items-center gap-1.5 text-text-tertiary">
                      <MapPin size={12} strokeWidth={1.5} />
                      {job.location}
                    </p>
                  </div>

                  <p className="mt-5 max-w-[58ch] text-base leading-relaxed text-text-secondary">
                    {job.summary}
                  </p>
                </Reveal>

                <RevealGroup className="mt-9 grid gap-x-10 gap-y-px border-t border-line sm:grid-cols-2">
                  {job.responsibilities.map((r) => (
                    <p
                      key={r}
                      data-reveal-item
                      className="flex gap-3 border-b border-line py-4 text-sm leading-relaxed text-text-secondary"
                    >
                      <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-accent/60" aria-hidden="true" />
                      {r}
                    </p>
                  ))}
                </RevealGroup>

                <Reveal className="mt-8">
                  <ul className="flex flex-wrap gap-2">
                    {job.stack.map((t) => (
                      <li
                        key={t}
                        className="rounded-full border border-line px-3 py-1.5 font-mono text-[0.625rem] tracking-wide text-text-secondary"
                      >
                        {t}
                      </li>
                    ))}
                  </ul>
                </Reveal>
              </li>
            ))}
          </ol>
        </div>

        <Spotlight />
      </div>
    </section>
  )
}

/** ZPBDMS gets its own composition — the largest system in the résumé. */
function Spotlight() {
  return (
    <div className="relative mt-24 lg:mt-32">
      <div className="panel relative overflow-hidden">
        <div
          aria-hidden="true"
          className="absolute inset-0"
          style={{
            background:
              'radial-gradient(ellipse at 12% 0%, rgba(139,92,246,0.16), transparent 60%)',
          }}
        />
        <div className="grid-veil pointer-events-none absolute inset-0 opacity-40" aria-hidden="true" />

        <div className="relative grid gap-10 p-6 sm:p-10 lg:grid-cols-12 lg:gap-12 lg:p-14">
          <div className="lg:col-span-5">
            <span className="mono-label text-accent">{SPOTLIGHT.scale}</span>
            <RevealHeading
              as="h3"
              className="mt-5 font-display text-[clamp(2.75rem,9vw,6rem)] font-bold leading-[0.86] tracking-[-0.05em]"
            >
              {SPOTLIGHT.acronym}
            </RevealHeading>
            <p className="mt-5 max-w-[34ch] font-display text-base font-medium tracking-tight text-text-primary">
              {SPOTLIGHT.fullName}
            </p>
            <p className="mt-4 max-w-[38ch] text-sm leading-relaxed text-text-secondary">
              {SPOTLIGHT.note}
            </p>
            <p className="mono-label mt-6 text-text-tertiary">
              Implementation detail beyond the resume is deliberately not published.
            </p>
          </div>

          <RevealGroup className="grid gap-px self-start overflow-hidden rounded-panel border border-line bg-line lg:col-span-7">
            {SPOTLIGHT.pillars.map((p) => (
              <div key={p.n} data-reveal-item className="bg-bg-elevated/60 p-6">
                <div className="flex items-baseline gap-4">
                  <span className="mono-label text-accent">{p.n}</span>
                  <h4 className="font-display text-xl font-semibold uppercase tracking-[-0.02em]">
                    {p.title}
                  </h4>
                </div>
                <p className="mt-3 max-w-[52ch] text-sm leading-relaxed text-text-secondary">
                  {p.body}
                </p>
              </div>
            ))}
            <DataFlowStrip />
          </RevealGroup>
        </div>
      </div>
    </div>
  )
}

/** Abstract government-scale data visualisation — allocation across units. */
function DataFlowStrip() {
  const bars = [38, 62, 24, 81, 47, 69, 33, 55, 72, 41, 58, 29, 66, 44, 77, 35, 51, 63]
  return (
    <div data-reveal-item className="bg-bg-elevated/60 p-6">
      <p className="mono-label text-text-tertiary">Distribution surface — abstract</p>
      <div className="mt-5 flex h-24 items-end gap-1.5" aria-hidden="true">
        {bars.map((h, i) => (
          <span
            key={i}
            className="flex-1 rounded-t-sm"
            style={{
              height: `${h}%`,
              background:
                i % 5 === 0
                  ? 'linear-gradient(180deg, rgba(139,92,246,0.9), rgba(139,92,246,0.1))'
                  : 'linear-gradient(180deg, rgba(245,245,247,0.14), rgba(245,245,247,0.02))',
            }}
          />
        ))}
      </div>
      <p className="mono-label mt-4 text-text-tertiary">
        Illustrative shape only — no figures from the system are shown.
      </p>
    </div>
  )
}
