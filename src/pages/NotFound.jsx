import { useEffect } from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeft, ArrowUpRight } from 'lucide-react'
import Navbar from '../components/Navbar.jsx'
import Footer from '../components/Footer.jsx'
import { Reveal, RevealHeading } from '../components/Primitives.jsx'
import { PROJECTS } from '../data/projects.js'
import { PERSON } from '../data/constants.js'
import { useCursorAttrs } from '../context/CursorContext.jsx'

/** 404 — same design language as the rest of the site, no apology graphics. */
export default function NotFound() {
  useEffect(() => {
    const previous = document.title
    document.title = `Page not found · ${PERSON.name}`
    return () => {
      document.title = previous
    }
  }, [])

  return (
    <>
      <Navbar />

      <main id="main" className="pt-32 sm:pt-40">
        <section className="container-page pb-section" aria-labelledby="nf-heading">
          <p className="mono-label text-accent">404</p>

          <RevealHeading
            as="h1"
            id="nf-heading"
            className="mt-8 text-display-lg font-bold uppercase leading-[0.88] tracking-[-0.045em]"
          >
            Nothing
            <br />
            <span className="text-accent">here.</span>
          </RevealHeading>

          <Reveal className="mt-10">
            <p className="max-w-[44ch] text-lg leading-relaxed text-text-secondary">
              This route does not resolve to anything. The link may be out of date, or the
              address may have been mistyped.
            </p>
          </Reveal>

          <Reveal className="mt-12" delay={0.1}>
            <HomeLink />
          </Reveal>

          {/* An empty page is a dead end; the real work is one click away. */}
          <div className="mt-24 border-t border-line pt-10">
            <p className="mono-label text-text-tertiary">Selected work</p>
            <ul className="mt-6 flex flex-col">
              {PROJECTS.map((p) => (
                <li key={p.slug}>
                  <Link
                    to={`/work/${p.slug}`}
                    className="group flex items-center justify-between gap-6 border-b border-line py-5"
                  >
                    <span className="flex items-baseline gap-5">
                      <span className="mono-label text-text-tertiary">{p.id}</span>
                      <span className="font-display text-xl font-semibold tracking-[-0.02em] transition-transform duration-500 ease-out-expo group-hover:translate-x-2 sm:text-2xl">
                        {p.title}
                      </span>
                    </span>
                    <ArrowUpRight
                      size={18}
                      strokeWidth={1.4}
                      className="shrink-0 text-text-tertiary transition-all duration-500 ease-out-expo group-hover:-translate-y-1 group-hover:translate-x-1 group-hover:text-accent"
                    />
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>
      </main>

      <Footer />
    </>
  )
}

function HomeLink() {
  const cursor = useCursorAttrs('expand', 'Home')
  return (
    <Link to="/" {...cursor} className="btn-primary">
      <ArrowLeft size={14} strokeWidth={1.6} />
      Back to the start
    </Link>
  )
}
