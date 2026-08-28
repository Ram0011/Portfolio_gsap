import { ArrowUpRight } from 'lucide-react'
import { MANIFESTO } from '../data/constants.js'
import { Reveal, RevealHeading } from './Primitives.jsx'

/**
 * The handoff out of the hero. One statement, enormous type, deliberate
 * emptiness around it. Nothing else belongs in this section.
 */
export default function Manifesto() {
  return (
    <section
      id="manifesto"
      className="relative py-section"
      aria-labelledby="manifesto-heading"
    >
      <div className="container-page">
        <div className="mx-auto max-w-[90%] sm:max-w-[80%] lg:max-w-4xl">
          <RevealHeading
            as="h2"
            id="manifesto-heading"
            className="text-display-lg font-bold leading-[0.92] tracking-[-0.04em]"
            stagger={0.09}
          >
            I build software systems,{' '}
            <span className="text-text-tertiary">not just interfaces.</span>
          </RevealHeading>
        </div>

        <Reveal className="mt-16 flex justify-end lg:mt-24" y={30}>
          <div className="flex flex-col items-start gap-8">
            <p className="max-w-[42ch] border-l border-line-accent pl-6 text-base leading-relaxed text-text-secondary sm:text-lg">
              {MANIFESTO.body}
            </p>

            <a
              href="https://ramprakash-resume.tiiny.site/"
              target="_blank"
              rel="noreferrer noopener"
              className="btn-primary"
            >
              View Resume
              <ArrowUpRight size={15} strokeWidth={1.6} />
            </a>
          </div>
        </Reveal>
      </div>
    </section>
  )
}
