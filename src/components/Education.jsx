import { EDUCATION } from '../data/experience.js'
import { RevealGroup, SectionLabel } from './Primitives.jsx'

/** Deliberately secondary to experience: minimal, editorial, low contrast. */
export default function Education() {
  return (
    <section id="education" className="relative pb-section" aria-labelledby="education-heading">
      <div className="container-page">
        <SectionLabel index="—" label="Education" />

        <h2 id="education-heading" className="sr-only">
          Education
        </h2>

        <RevealGroup className="mt-10 border-t border-line" stagger={0.09}>
          {EDUCATION.map((e) => (
            <div
              key={e.qualification}
              data-reveal-item
              className="grid gap-4 border-b border-line py-8 sm:grid-cols-12 sm:gap-8"
            >
              <div className="sm:col-span-3">
                <p className="mono-label text-text-tertiary">{e.period}</p>
              </div>

              <div className="sm:col-span-5">
                <h3 className="font-display text-xl font-semibold tracking-[-0.02em] sm:text-2xl">
                  {e.qualification}
                </h3>
                <p className="mt-2 text-sm text-text-secondary">{e.institution}</p>
              </div>

              {e.focus.length > 0 && (
                <ul className="flex flex-wrap gap-x-2 gap-y-1.5 sm:col-span-4">
                  {e.focus.map((f) => (
                    <li
                      key={f}
                      className="font-mono text-[0.625rem] tracking-wide text-text-tertiary"
                    >
                      {f}
                      <span className="ml-2 text-line-strong" aria-hidden="true">
                        /
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          ))}
        </RevealGroup>
      </div>
    </section>
  )
}
