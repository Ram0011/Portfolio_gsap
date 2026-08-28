import { CERTIFICATIONS } from '../data/experience.js'
import { RevealGroup, SectionLabel } from './Primitives.jsx'
import { useCursorAttrs } from '../context/CursorContext.jsx'

/** Minimal horizontal list. Hover lifts the row and draws the accent rule. */
export default function Certifications() {
  return (
    <section id="certifications" className="relative pb-section" aria-labelledby="certs-heading">
      <div className="container-page">
        <SectionLabel index="—" label="Certifications" />
        <h2 id="certs-heading" className="sr-only">
          Certifications
        </h2>

        <RevealGroup className="mt-10 flex flex-col" stagger={0.08}>
          {CERTIFICATIONS.map((c, i) => (
            <CertRow key={c.title} cert={c} n={i + 1} />
          ))}
        </RevealGroup>
      </div>
    </section>
  )
}

function CertRow({ cert, n }) {
  const cursor = useCursorAttrs('hover')
  return (
    <div
      data-reveal-item
      tabIndex={0}
      {...cursor}
      className="group relative flex items-baseline gap-5 border-t border-line py-6 last:border-b sm:gap-10"
    >
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-px origin-left scale-x-0 bg-accent transition-transform duration-600 ease-out-expo group-hover:scale-x-100 group-focus-visible:scale-x-100"
      />
      <span className="mono-label shrink-0 text-text-tertiary transition-colors duration-400 group-hover:text-accent">
        {String(n).padStart(2, '0')}
      </span>
      <h3 className="min-w-0 flex-1 font-display text-lg font-medium tracking-[-0.02em] text-text-primary transition-transform duration-500 ease-out-expo group-hover:translate-x-1.5 sm:text-2xl">
        {cert.title}
      </h3>
      <span className="mono-label hidden shrink-0 text-text-tertiary sm:block">{cert.kind}</span>
    </div>
  )
}
