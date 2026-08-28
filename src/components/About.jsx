import { ABOUT, PERSON } from '../data/constants.js'
import { Reveal, RevealGroup, RevealHeading, SectionLabel } from './Primitives.jsx'

export default function About() {
  return (
    <section id="about" className="relative py-section" aria-labelledby="about-heading">
      <div className="container-page">
        <SectionLabel index={ABOUT.index} label={ABOUT.label} />

        <div className="mt-12 grid gap-14 lg:mt-16 lg:grid-cols-12 lg:gap-12">
          {/* ── Statement + copy ─────────────────────────────── */}
          <div className="lg:col-span-7">
            <RevealHeading
              as="h2"
              id="about-heading"
              className="text-display-md font-bold uppercase leading-[0.95] tracking-[-0.035em]"
            >
              Engineered for the intersection of{' '}
              <span className="text-accent">design</span> and{' '}
              <span className="text-accent">systems</span>.
            </RevealHeading>

            <RevealGroup className="mt-10 grid gap-6 sm:mt-14 sm:grid-cols-2 sm:gap-8">
              {ABOUT.paragraphs.map((p, i) => (
                <p
                  key={i}
                  data-reveal-item
                  className={[
                    'text-[0.95rem] leading-relaxed text-text-secondary',
                    i === 0 ? 'sm:col-span-2 sm:text-lg sm:text-text-primary' : '',
                  ].join(' ')}
                >
                  {p}
                </p>
              ))}
            </RevealGroup>

            <RevealGroup className="mt-12 grid grid-cols-2 gap-px overflow-hidden rounded-panel border border-line bg-line sm:grid-cols-4">
              {ABOUT.facts.map((f) => (
                <div key={f.k} data-reveal-item className="bg-bg-card p-5">
                  <p className="mono-label text-text-tertiary">{f.k}</p>
                  <p className="mt-2 font-display text-sm font-semibold tracking-tight text-text-primary">
                    {f.v}
                  </p>
                </div>
              ))}
            </RevealGroup>
          </div>

          {/* ── Abstract identity visual ─────────────────────── */}
          <Reveal className="lg:col-span-5" y={40}>
            <IdentityVisual />
          </Reveal>
        </div>
      </div>
    </section>
  )
}

/**
 * No suitable portrait was supplied, so this stands in its place: an original
 * abstract composition built from the same primitives as the rest of the site —
 * a signal field, concentric range rings and a monospace readout.
 */
function IdentityVisual() {
  return (
    <figure className="relative">
      <div className="panel relative aspect-4/5 overflow-hidden">
        {/* Depth wash */}
        <div
          className="absolute inset-0"
          style={{
            background:
              'radial-gradient(ellipse at 60% 25%, rgba(139,92,246,0.22), transparent 60%), linear-gradient(180deg, #0d0d13, #07070b)',
          }}
        />

        {/* Dot field */}
        <svg
          className="absolute inset-0 h-full w-full"
          viewBox="0 0 400 500"
          preserveAspectRatio="xMidYMid slice"
          aria-hidden="true"
        >
          <defs>
            <radialGradient id="about-fade" cx="0.55" cy="0.35" r="0.7">
              <stop offset="0" stopColor="#fff" stopOpacity="0.9" />
              <stop offset="1" stopColor="#fff" stopOpacity="0" />
            </radialGradient>
            <mask id="about-mask">
              <rect width="400" height="500" fill="url(#about-fade)" />
            </mask>
          </defs>

          <g mask="url(#about-mask)">
            {Array.from({ length: 18 }).map((_, r) =>
              Array.from({ length: 14 }).map((__, c) => (
                <circle
                  key={`${r}-${c}`}
                  cx={20 + c * 28}
                  cy={24 + r * 27}
                  r={((r + c) % 5 === 0 ? 1.9 : 1)}
                  fill={(r + c) % 7 === 0 ? '#8b5cf6' : '#f5f5f7'}
                  opacity={(r + c) % 7 === 0 ? 0.75 : 0.18}
                />
              )),
            )}

            {/* Range rings — the "system under observation" */}
            {[70, 118, 166, 214].map((rad, i) => (
              <circle
                key={rad}
                cx="222"
                cy="180"
                r={rad}
                fill="none"
                stroke="#8b5cf6"
                strokeOpacity={0.3 - i * 0.06}
                strokeWidth="1"
                strokeDasharray={i % 2 ? '2 6' : undefined}
              />
            ))}

            {/* Signal trace */}
            <path
              d="M8 372 L52 372 L68 330 L84 372 L120 372 L136 300 L152 372 L200 372 L214 348 L228 372 L392 372"
              fill="none"
              stroke="#8b5cf6"
              strokeWidth="1.5"
              strokeOpacity="0.7"
            />
          </g>
        </svg>

        {/* Readout */}
        <div className="absolute inset-x-0 bottom-0 border-t border-line bg-bg-primary/70 p-5 backdrop-blur-sm">
          <div className="flex items-end justify-between gap-4">
            <div>
              <p className="mono-label text-text-tertiary">Engineer</p>
              <p className="mt-1.5 font-display text-lg font-bold tracking-tight">
                {PERSON.name}
              </p>
            </div>
            <div className="text-right">
              <p className="mono-label text-accent">Active</p>
              <p className="mono-label mt-1.5 text-text-secondary">{PERSON.location}</p>
            </div>
          </div>
        </div>

        {/* Corner ticks */}
        {[
          'left-4 top-4 border-l border-t',
          'right-4 top-4 border-r border-t',
        ].map((pos) => (
          <span
            key={pos}
            aria-hidden="true"
            className={`absolute h-4 w-4 border-line-strong ${pos}`}
          />
        ))}
      </div>
      <figcaption className="mono-label mt-4 text-text-tertiary">
        Abstract identity composition — generated, not photographed
      </figcaption>
    </figure>
  )
}
