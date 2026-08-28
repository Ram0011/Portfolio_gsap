import { LAB } from '../data/constants.js'
import { RevealGroup, RevealHeading, SectionLabel } from './Primitives.jsx'
import { useCursorAttrs } from '../context/CursorContext.jsx'

/**
 * Lab — smaller experiments, presented as an evolving workspace rather than
 * finished work. Each tile carries its own generated glyph.
 */
export default function Lab() {
  return (
    <section id="lab" className="relative py-section" aria-labelledby="lab-heading">
      <div className="container-page">
        <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <SectionLabel index="06" label="Lab" />
            <RevealHeading
              as="h2"
              id="lab-heading"
              className="mt-8 text-display-md font-bold uppercase leading-[0.95]"
            >
              Experiments.
            </RevealHeading>
          </div>
          <p className="max-w-[34ch] text-sm leading-relaxed text-text-secondary">
            Things built to understand something, not to ship it. The parts of this site
            worth keeping mostly started here.
          </p>
        </div>

        <RevealGroup
          className="mt-14 grid gap-px overflow-hidden rounded-panel border border-line bg-line sm:grid-cols-2 lg:mt-20 lg:grid-cols-3"
          stagger={0.07}
        >
          {LAB.map((item, i) => (
            <LabTile key={item.title} item={item} n={i} />
          ))}
        </RevealGroup>
      </div>
    </section>
  )
}

function LabTile({ item, n }) {
  const cursor = useCursorAttrs('hover')
  return (
    <article
      data-reveal-item
      tabIndex={0}
      {...cursor}
      className="group relative overflow-hidden bg-bg-card p-6 transition-colors duration-500 hover:bg-bg-elevated focus-visible:bg-bg-elevated sm:p-8"
    >
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -right-8 -top-10 h-32 w-32 rounded-full opacity-0 blur-3xl transition-opacity duration-700 group-hover:opacity-100 group-focus-visible:opacity-100"
        style={{ background: 'radial-gradient(circle, rgba(139,92,246,0.4), transparent 70%)' }}
      />

      <LabGlyph n={n} />

      <div className="relative mt-8">
        <span className="mono-label text-accent">{item.tag}</span>
        <h3 className="mt-3 font-display text-xl font-semibold tracking-[-0.02em] transition-transform duration-500 ease-out-expo group-hover:translate-x-1">
          {item.title}
        </h3>
        <p className="mt-3 text-sm leading-relaxed text-text-secondary">{item.body}</p>
      </div>
    </article>
  )
}

/**
 * Six distinct generated glyphs — one per experiment. Pure SVG, so they cost
 * nothing and stay sharp.
 */
function LabGlyph({ n }) {
  const stroke = 'rgba(139,92,246,0.75)'
  const faint = 'rgba(245,245,247,0.14)'

  const shapes = [
    // Scroll timeline
    <g key="a">
      {[0, 1, 2, 3].map((i) => (
        <line key={i} x1="6" y1={10 + i * 12} x2={20 + i * 16} y2={10 + i * 12} stroke={i === 2 ? stroke : faint} strokeWidth="2" />
      ))}
    </g>,
    // Masked type reveal
    <g key="b">
      <rect x="6" y="12" width="72" height="14" fill="none" stroke={faint} strokeWidth="1.5" />
      <rect x="6" y="26" width="52" height="14" fill={stroke} opacity="0.5" />
      <rect x="6" y="40" width="72" height="14" fill="none" stroke={faint} strokeWidth="1.5" />
    </g>,
    // Flow field
    <g key="c">
      {[0, 1, 2, 3, 4].map((i) => (
        <path
          key={i}
          d={`M4 ${14 + i * 9} Q 28 ${4 + i * 9} 46 ${16 + i * 9} T 84 ${10 + i * 9}`}
          fill="none"
          stroke={i === 2 ? stroke : faint}
          strokeWidth="1.5"
        />
      ))}
    </g>,
    // Service decomposition
    <g key="d">
      <rect x="30" y="4" width="26" height="16" fill="none" stroke={stroke} strokeWidth="1.5" />
      {[6, 32, 58].map((x) => (
        <rect key={x} x={x} y="42" width="22" height="16" fill="none" stroke={faint} strokeWidth="1.5" />
      ))}
      {[17, 43, 69].map((x) => (
        <line key={x} x1="43" y1="20" x2={x} y2="42" stroke={faint} strokeWidth="1" />
      ))}
    </g>,
    // Contract-first REST
    <g key="e">
      <circle cx="16" cy="30" r="9" fill="none" stroke={faint} strokeWidth="1.5" />
      <circle cx="68" cy="30" r="9" fill="none" stroke={faint} strokeWidth="1.5" />
      <line x1="25" y1="30" x2="59" y2="30" stroke={stroke} strokeWidth="2" strokeDasharray="4 4" />
      <polyline points="52,24 59,30 52,36" fill="none" stroke={stroke} strokeWidth="2" />
    </g>,
    // CSS-composited depth
    <g key="f">
      {[0, 1, 2].map((i) => (
        <rect
          key={i}
          x={10 + i * 12}
          y={12 + i * 8}
          width="44"
          height="28"
          fill="none"
          stroke={i === 2 ? stroke : faint}
          strokeWidth="1.5"
          transform={`skewY(-8)`}
        />
      ))}
    </g>,
  ]

  return (
    <svg viewBox="0 0 90 62" className="h-14 w-24" aria-hidden="true">
      {shapes[n % shapes.length]}
    </svg>
  )
}
