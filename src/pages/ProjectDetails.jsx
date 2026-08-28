import { useEffect } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, ArrowUpRight, Github } from 'lucide-react'
import Navbar from '../components/Navbar.jsx'
import Footer from '../components/Footer.jsx'
import { BrowserFrame, ProjectMockup } from '../components/ProjectMockup.jsx'
import { Reveal, RevealGroup, RevealHeading, SectionLabel } from '../components/Primitives.jsx'
import { PROJECTS, getProject } from '../data/projects.js'
import { PERSON } from '../data/constants.js'
import { useCursorAttrs } from '../context/CursorContext.jsx'
import NotFound from './NotFound.jsx'

export default function ProjectDetails() {
  const { slug } = useParams()
  const project = getProject(slug)

  useEffect(() => {
    if (!project) return
    const previous = document.title
    document.title = `${project.title} — ${project.subtitle} · ${PERSON.name}`
    return () => {
      document.title = previous
    }
  }, [project])

  if (!project) return <NotFound />

  const cs = project.caseStudy
  const index = PROJECTS.findIndex((p) => p.slug === slug)
  const next = PROJECTS[(index + 1) % PROJECTS.length]

  return (
    <>
      <Navbar />

      <main id="main" className="pt-32 sm:pt-40">
        {/* ── Header ─────────────────────────────────────────── */}
        <header className="container-page">
          <BackLink />

          <div className="mt-10 flex flex-wrap items-center gap-x-4 gap-y-2">
            <span className="mono-label text-accent">{project.id}</span>
            <span className="h-px w-8 bg-line-strong" aria-hidden="true" />
            <span className="mono-label text-text-tertiary">{project.category}</span>
            <span className="mono-label text-text-tertiary">· {project.year}</span>
          </div>

          <RevealHeading
            as="h1"
            className="mt-6 text-display-lg font-bold uppercase leading-[0.88] tracking-[-0.045em]"
          >
            {project.title}
          </RevealHeading>

          <p className="mt-6 max-w-[46ch] font-display text-xl font-medium tracking-[-0.02em] text-text-secondary sm:text-2xl">
            {project.subtitle}
          </p>

          <div className="mt-10 flex flex-wrap items-center gap-x-6 gap-y-3">
            {project.github && <ActionLink href={project.github} label="Repository" kind="code" />}
            {project.live && <ActionLink href={project.live} label="Live site" kind="visit" />}
            {!project.live && (
              <span className="mono-label text-text-tertiary">Demo link not published</span>
            )}
          </div>
        </header>

        {/* ── Hero media ─────────────────────────────────────── */}
        <Reveal className="container-page mt-14 sm:mt-20" y={40}>
          <BrowserFrame url={`${project.slug}.app / ${project.subtitle.toLowerCase()}`}>
            <ProjectMockup variant={project.mockup} />
          </BrowserFrame>
          <p className="mono-label mt-4 text-text-tertiary">
            Interface composition — reconstructed for this case study, not a screenshot
          </p>
        </Reveal>

        {/* ── Overview ───────────────────────────────────────── */}
        <section className="container-page py-section" aria-labelledby="cs-overview">
          <SectionLabel index="01" label="Project overview" />
          <RevealHeading
            as="h2"
            id="cs-overview"
            className="mt-8 max-w-[26ch] text-display-sm font-bold leading-[1.02] tracking-[-0.03em]"
          >
            {project.description}
          </RevealHeading>
          <Reveal className="mt-8">
            <p className="max-w-[62ch] text-lg leading-relaxed text-text-secondary">{cs.overview}</p>
          </Reveal>

          <RevealGroup className="mt-14 grid gap-px overflow-hidden rounded-panel border border-line bg-line sm:grid-cols-3">
            <Fact k="Role" v="Design & full stack implementation" />
            <Fact k="Category" v={project.category} />
            <Fact k="Year" v={project.year} />
          </RevealGroup>
        </section>

        {/* ── Problem / Solution ─────────────────────────────── */}
        <section className="container-page pb-section" aria-labelledby="cs-problem">
          <div className="grid gap-16 lg:grid-cols-2 lg:gap-20">
            <Block index="02" label="Problem" id="cs-problem" heading="What made it hard." items={cs.problem} />
            <Block index="03" label="Solution" heading="How it was resolved." items={cs.solution} accent />
          </div>
        </section>

        {/* ── Role / Technology ──────────────────────────────── */}
        <section className="container-page pb-section">
          <div className="grid gap-16 lg:grid-cols-12 lg:gap-20">
            <div className="lg:col-span-5">
              <SectionLabel index="04" label="My role" />
              <RevealGroup className="mt-8" stagger={0.08}>
                {cs.role.map((r) => (
                  <p
                    key={r}
                    data-reveal-item
                    className="flex gap-4 border-b border-line py-4 text-base leading-relaxed text-text-secondary"
                  >
                    <span className="mt-2.5 h-1 w-1 shrink-0 rounded-full bg-accent" aria-hidden="true" />
                    {r}
                  </p>
                ))}
              </RevealGroup>
            </div>

            <div className="lg:col-span-7">
              <SectionLabel index="05" label="Technology" />
              <RevealGroup className="mt-8 flex flex-wrap gap-2.5" stagger={0.04}>
                {project.technologies.map((t) => (
                  <span
                    key={t}
                    data-reveal-item
                    className="rounded-full border border-line px-4 py-2 font-mono text-xs tracking-wide text-text-secondary transition-colors duration-300 hover:border-line-accent hover:text-text-primary"
                  >
                    {t}
                  </span>
                ))}
              </RevealGroup>
            </div>
          </div>
        </section>

        <CaseArchitecture project={project} />

        {/* ── Engineering / Challenges ───────────────────────── */}
        <section className="container-page pb-section">
          <div className="grid gap-16 lg:grid-cols-2 lg:gap-20">
            <Block index="07" label="Engineering details" heading="Decisions worth naming." items={cs.engineering} />
            <Block index="08" label="Challenges" heading="Where it pushed back." items={cs.challenges} />
          </div>
        </section>

        {/* ── Outcome ────────────────────────────────────────── */}
        <section className="container-page pb-section" aria-labelledby="cs-outcome">
          <SectionLabel index="09" label="Outcome" />
          <RevealHeading
            as="h2"
            id="cs-outcome"
            className="mt-8 max-w-[30ch] text-display-sm font-bold leading-[1.02] tracking-[-0.03em]"
          >
            {cs.outcome}
          </RevealHeading>
          <Reveal className="mt-8">
            <p className="mono-label max-w-[54ch] text-text-tertiary">
              No performance or usage figures are quoted here, because none were measured
              and published for this project.
            </p>
          </Reveal>
        </section>

        <NextProject next={next} />
      </main>

      <Footer />
    </>
  )
}

/* ── Pieces ────────────────────────────────────────────────── */

function BackLink() {
  const cursor = useCursorAttrs('hover')
  return (
    <Link
      to="/"
      {...cursor}
      className="mono-label group inline-flex items-center gap-3 text-text-secondary transition-colors duration-300 hover:text-text-primary"
    >
      <ArrowLeft
        size={15}
        strokeWidth={1.5}
        className="transition-transform duration-500 ease-out-expo group-hover:-translate-x-1"
      />
      All work
    </Link>
  )
}

function ActionLink({ href, label, kind }) {
  const cursor = useCursorAttrs('expand', kind === 'code' ? 'Code' : 'Visit')
  return (
    <a href={href} target="_blank" rel="noreferrer noopener" {...cursor} className="btn-primary">
      {kind === 'code' ? <Github size={14} strokeWidth={1.6} /> : null}
      {label}
      <ArrowUpRight size={14} strokeWidth={1.6} />
    </a>
  )
}

function Fact({ k, v }) {
  return (
    <div data-reveal-item className="bg-bg-card p-6">
      <p className="mono-label text-text-tertiary">{k}</p>
      <p className="mt-2.5 font-display text-base font-semibold tracking-tight">{v}</p>
    </div>
  )
}

function Block({ index, label, heading, items, id, accent = false }) {
  return (
    <div>
      <SectionLabel index={index} label={label} />
      <RevealHeading
        as="h2"
        id={id}
        className={[
          'mt-8 text-display-sm font-bold leading-[1.02] tracking-[-0.03em]',
          accent ? 'text-accent' : '',
        ].join(' ')}
      >
        {heading}
      </RevealHeading>
      <RevealGroup className="mt-8 flex flex-col gap-5" stagger={0.09}>
        {items.map((t) => (
          <p
            key={t}
            data-reveal-item
            className="max-w-[58ch] text-base leading-relaxed text-text-secondary"
          >
            {t}
          </p>
        ))}
      </RevealGroup>
    </div>
  )
}

/**
 * Per-project architecture. The tiers are derived from the project's own
 * technology list — nothing is added that the project does not actually use,
 * and anything unrecognised falls into the application tier rather than being
 * dropped or invented into a new one.
 */
const TIERS = [
  {
    id: 'client',
    title: 'Client',
    note: 'Rendering, state and interaction',
    match: [
      'React', 'React.js', 'Next.js', 'Tailwind CSS', 'Ant Design', 'Bootstrap',
      'Framer Motion', 'Aceternity UI', 'Axios', 'Responsive Web Development',
    ],
  },
  {
    id: 'boundary',
    title: 'Boundary',
    note: 'Identity and authorization',
    match: ['JWT', 'Role-based access control'],
  },
  {
    id: 'service',
    title: 'Services',
    note: 'Business rules and request handling',
    match: ['Node.js', 'Express', 'Express.js', 'Spring Boot', 'Multer'],
  },
  {
    id: 'data',
    title: 'Persistence',
    note: 'Storage and read paths',
    match: ['MongoDB', 'MySQL'],
  },
]

function buildTiers(technologies) {
  const claimed = new Set()
  const tiers = TIERS.map((tier) => {
    const items = technologies.filter((t) => tier.match.includes(t))
    items.forEach((t) => claimed.add(t))
    return { ...tier, items }
  })
  // Unmatched technologies belong somewhere visible, not nowhere.
  const rest = technologies.filter((t) => !claimed.has(t))
  const service = tiers.find((t) => t.id === 'service')
  service.items = [...service.items, ...rest]
  return tiers.filter((t) => t.items.length > 0)
}

function CaseArchitecture({ project }) {
  const tiers = buildTiers(project.technologies)

  return (
    <section className="border-y border-line bg-bg-secondary py-section" aria-labelledby="cs-arch">
      <div className="container-page">
        <SectionLabel index="06" label="Architecture" />
        <RevealHeading
          as="h2"
          id="cs-arch"
          className="mt-8 max-w-[24ch] text-display-sm font-bold leading-[1.02] tracking-[-0.03em]"
        >
          How the pieces sit.
        </RevealHeading>
        <Reveal className="mt-8">
          <p className="max-w-[58ch] text-base leading-relaxed text-text-secondary">
            Request flows downward through the tiers below; the response returns along the
            same path. Each tier lists only what this project actually runs.
          </p>
        </Reveal>

        <RevealGroup className="mt-14 flex flex-col" stagger={0.1}>
          {tiers.map((tier, i) => (
            <div key={tier.id} data-reveal-item>
              <div className="grid gap-4 rounded-panel border border-line bg-bg-card p-6 sm:grid-cols-12 sm:items-center sm:gap-8 sm:p-7">
                <div className="sm:col-span-4">
                  <p className="mono-label text-accent">
                    {String(i + 1).padStart(2, '0')} / {tier.title}
                  </p>
                  <p className="mt-2 text-sm leading-relaxed text-text-tertiary">{tier.note}</p>
                </div>
                <ul className="flex flex-wrap gap-2 sm:col-span-8">
                  {tier.items.map((t) => (
                    <li
                      key={t}
                      className="rounded-full border border-line-accent/60 bg-bg-elevated px-3.5 py-1.5 font-mono text-xs text-text-secondary"
                    >
                      {t}
                    </li>
                  ))}
                </ul>
              </div>

              {i < tiers.length - 1 && (
                <div className="flex h-10 items-center justify-center sm:justify-start sm:pl-12" aria-hidden="true">
                  <span className="h-full w-px bg-gradient-to-b from-line-accent to-line" />
                </div>
              )}
            </div>
          ))}
        </RevealGroup>

        <p className="mono-label mt-8 text-text-tertiary">
          Tier view only — no internal service topology is published for this project.
        </p>
      </div>
    </section>
  )
}

function NextProject({ next }) {
  const cursor = useCursorAttrs('expand', 'View')
  return (
    <section className="border-t border-line" aria-label="Next project">
      <Link to={`/work/${next.slug}`} {...cursor} className="group block">
        <div className="container-page py-20">
          <p className="mono-label text-text-tertiary">Next project</p>
          <div className="mt-6 flex items-end justify-between gap-8">
            <h2 className="font-display text-display-md font-bold uppercase leading-[0.9] tracking-[-0.04em] transition-transform duration-700 ease-out-expo group-hover:translate-x-3">
              {next.title}
            </h2>
            <ArrowUpRight
              size={40}
              strokeWidth={1}
              className="mb-2 shrink-0 text-text-tertiary transition-all duration-700 ease-out-expo group-hover:rotate-45 group-hover:text-accent"
            />
          </div>
          <p className="mt-4 text-sm text-text-secondary">{next.subtitle}</p>
        </div>
      </Link>
    </section>
  )
}
