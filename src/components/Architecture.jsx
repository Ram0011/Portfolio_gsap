import { useEffect, useRef } from 'react'
import { gsap } from 'gsap'
import { ARCHITECTURE } from '../data/projects.js'
import { RevealGroup, RevealHeading, SectionLabel } from './Primitives.jsx'
import {
  architectureAmbient,
  buildArchitectureTimeline,
} from '../animations/architectureAnimations.js'
import { useReducedMotion } from '../hooks/useReducedMotion.js'

/**
 * The signature interaction. A request descends through the layers — client,
 * boundary, services, persistence — then the response illuminates back up.
 *
 * Built as SVG so it stays crisp and animatable; never an exported image.
 */
export default function Architecture() {
  const root = useRef(null)
  const svgRef = useRef(null)
  const reduced = useReducedMotion()

  useEffect(() => {
    if (reduced || !svgRef.current) return
    let ambient = null
    const ctx = gsap.context(() => {
      buildArchitectureTimeline(svgRef.current)
      ambient = architectureAmbient(svgRef.current)
    }, root)

    // The ambient edge pulse runs forever; pause it whenever the diagram is
    // offscreen so it doesn't repaint for nothing while reading other sections.
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!ambient) return
        if (entry.isIntersecting) ambient.resume()
        else ambient.pause()
      },
      { rootMargin: '120px' },
    )
    if (root.current) io.observe(root.current)

    return () => {
      io.disconnect()
      ctx.revert()
    }
  }, [reduced])

  return (
    <section
      id="systems"
      ref={root}
      className="relative py-section"
      aria-labelledby="systems-heading"
    >
      <div className="container-page">
        <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <SectionLabel index={ARCHITECTURE.index} label={ARCHITECTURE.label} />
            <RevealHeading
              as="h2"
              id="systems-heading"
              className="mt-8 text-display-md font-bold uppercase leading-[0.95]"
            >
              What’s under
              <br />
              the <span className="text-accent">interface</span>.
            </RevealHeading>
          </div>
          <p className="max-w-[42ch] text-sm leading-relaxed text-text-secondary">
            {ARCHITECTURE.intro}
          </p>
        </div>

        <div className="mt-16 grid gap-10 lg:mt-20 lg:grid-cols-12 lg:gap-12">
          {/* Diagram */}
          <div className="panel relative overflow-hidden p-4 sm:p-8 lg:col-span-8">
            <div
              aria-hidden="true"
              className="absolute inset-0 opacity-60"
              style={{
                background:
                  'radial-gradient(ellipse at 50% 0%, rgba(139,92,246,0.10), transparent 65%)',
              }}
            />
            <ArchitectureDiagram ref={svgRef} reduced={reduced} />
          </div>

          {/* Step commentary — the diagram in words, for anyone who can't see it */}
          <RevealGroup as="ol" className="lg:col-span-4" stagger={0.1}>
            {ARCHITECTURE.steps.map((step, i) => (
              <li
                key={step.label}
                data-reveal-item
                className="flex gap-4 border-b border-line py-5 last:border-b-0"
              >
                <span className="mono-label shrink-0 text-accent">{`0${i + 1}`}</span>
                <div>
                  <p className="font-display text-base font-semibold tracking-tight text-text-primary">
                    {step.label}
                  </p>
                  <p className="mt-1.5 text-sm leading-relaxed text-text-secondary">
                    {step.detail}
                  </p>
                </div>
              </li>
            ))}
          </RevealGroup>
        </div>
      </div>
    </section>
  )
}

/* ── Geometry ──────────────────────────────────────────────────
   Coordinates are explicit rather than computed: the diagram is a
   fixed composition, and hard numbers keep the SVG readable.
   ──────────────────────────────────────────────────────────────── */

const NODE_H = 68

const NODES = {
  web: { x: 400, y: 30, w: 200, label: 'React Client', meta: 'SPA', layer: 0 },
  api: { x: 350, y: 180, w: 300, label: 'REST API Gateway', meta: 'Express · Spring Boot', layer: 1 },
  auth: { x: 80, y: 330, w: 240, label: 'Auth', meta: 'JWT · RBAC', layer: 2 },
  product: { x: 380, y: 330, w: 240, label: 'Product', meta: 'Catalogue', layer: 2 },
  order: { x: 680, y: 330, w: 240, label: 'Order', meta: 'Workflow', layer: 2 },
  db: { x: 200, y: 490, w: 260, label: 'Database', meta: 'MySQL · MongoDB', layer: 3 },
  cache: { x: 540, y: 490, w: 260, label: 'Cache', meta: 'Read path', layer: 3 },
}

const EDGES = [
  { id: 'e1', layer: 1, x1: 500, y1: 98, x2: 500, y2: 180, pulse: true },
  { id: 'e2', layer: 2, x1: 480, y1: 248, x2: 200, y2: 330, pulse: true },
  { id: 'e3', layer: 2, x1: 500, y1: 248, x2: 500, y2: 330, pulse: true },
  { id: 'e4', layer: 2, x1: 520, y1: 248, x2: 800, y2: 330, pulse: true },
  { id: 'e5', layer: 3, x1: 200, y1: 398, x2: 320, y2: 490 },
  { id: 'e6', layer: 3, x1: 490, y1: 398, x2: 340, y2: 490, pulse: true },
  { id: 'e7', layer: 3, x1: 520, y1: 398, x2: 660, y2: 490 },
  { id: 'e8', layer: 3, x1: 800, y1: 398, x2: 690, y2: 490 },
]

const LAYER_TITLES = ['Client', 'API layer', 'Services', 'Persistence']

/** React 19 passes `ref` as an ordinary prop — no forwardRef wrapper needed. */
function ArchitectureDiagram({ ref, reduced }) {
  return (
    <svg
      ref={ref}
      viewBox="0 0 1000 600"
      className="relative w-full"
      role="img"
      aria-label="Request path: React client to REST API gateway, out to auth, product and order services, down to database and cache, and the response returning to the client."
    >
      <defs>
        <linearGradient id="arch-node" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#14141c" />
          <stop offset="1" stopColor="#0b0b11" />
        </linearGradient>
      </defs>

      {/* Layer bands + titles */}
      {[0, 1, 2, 3].map((l) => {
        const y = [30, 180, 330, 490][l]
        return (
          <text
            key={l}
            x="8"
            y={y - 10}
            fill="#3f3f49"
            fontFamily="JetBrains Mono, monospace"
            fontSize="11"
            letterSpacing="3"
          >
            {LAYER_TITLES[l].toUpperCase()}
          </text>
        )
      })}

      {/* Response path — drawn last, illuminating back up the left flank */}
      <path
        data-arch-return
        d="M 250 558 L 40 558 L 40 64 L 400 64"
        fill="none"
        stroke="#8b5cf6"
        strokeWidth="1.5"
        strokeOpacity="0.75"
        strokeDasharray="6 6"
      />
      <text
        x="52"
        y="320"
        fill="#8b5cf6"
        fontFamily="JetBrains Mono, monospace"
        fontSize="10"
        letterSpacing="2"
        opacity="0.7"
        transform="rotate(-90 52 320)"
      >
        RESPONSE
      </text>

      {/* Edges */}
      {EDGES.map((e) => (
        <line
          key={e.id}
          data-arch-edge={e.layer}
          data-arch-edge-id={e.id}
          data-x1={e.x1}
          data-y1={e.y1}
          data-x2={e.x2}
          data-y2={e.y2}
          x1={e.x1}
          y1={e.y1}
          x2={e.x2}
          y2={e.y2}
          stroke="#8b5cf6"
          strokeOpacity="0.55"
          strokeWidth="1.25"
        />
      ))}

      {/* Travelling pulses — layered circles fake the glow without an SVG blur
          filter, which would re-rasterize on every frame of the motion path */}
      {EDGES.filter((e) => e.pulse).flatMap((e) => [
        <circle
          key={`p-halo-${e.id}`}
          data-arch-pulse={e.layer}
          data-arch-pulse-edge={e.id}
          cx={e.x1}
          cy={e.y1}
          r="10"
          fill="#8b5cf6"
          fillOpacity="0.18"
          opacity="0"
        />,
        <circle
          key={`p-${e.id}`}
          data-arch-pulse={e.layer}
          data-arch-pulse-edge={e.id}
          cx={e.x1}
          cy={e.y1}
          r="4"
          fill="#c4b5fd"
          opacity="0"
        />,
      ])}

      {/* Nodes, grouped per layer so the timeline can stage them */}
      {[0, 1, 2, 3].map((layer) => (
        <g key={layer} data-arch-layer={layer} style={reduced ? undefined : { opacity: 0 }}>
          {Object.entries(NODES)
            .filter(([, n]) => n.layer === layer)
            .map(([id, n]) => (
              <g key={id}>
                <rect
                  x={n.x}
                  y={n.y}
                  width={n.w}
                  height={NODE_H}
                  rx="10"
                  fill="url(#arch-node)"
                  stroke={layer === 1 ? 'rgba(139,92,246,0.45)' : 'rgba(255,255,255,0.10)'}
                  strokeWidth="1"
                />
                <text
                  x={n.x + n.w / 2}
                  y={n.y + 28}
                  textAnchor="middle"
                  fill="#f5f5f7"
                  fontFamily="Space Grotesk, Inter, sans-serif"
                  fontSize="17"
                  fontWeight="600"
                >
                  {n.label}
                </text>
                <text
                  x={n.x + n.w / 2}
                  y={n.y + 48}
                  textAnchor="middle"
                  fill="#6b6b76"
                  fontFamily="JetBrains Mono, monospace"
                  fontSize="10"
                  letterSpacing="1.5"
                >
                  {n.meta}
                </text>
              </g>
            ))}
        </g>
      ))}
    </svg>
  )
}
