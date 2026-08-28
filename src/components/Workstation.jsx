import { useEffect, useRef } from 'react'
import { gsap } from 'gsap'
import { useIsDesktop } from '../hooks/useMediaQuery.js'
import { useReducedMotion } from '../hooks/useReducedMotion.js'

/**
 * Cinematic developer workstation — composed entirely from DOM + CSS transforms
 * in a perspective container. No stock photography, no WebGL payload, and every
 * pixel is crisp at any DPR.
 *
 * The whole rig tilts with the pointer; screens carry their own parallax depth.
 */
export default function Workstation({ className = '' }) {
  const sceneRef = useRef(null)
  const rigRef = useRef(null)
  const isDesktop = useIsDesktop()
  const reduced = useReducedMotion()

  useEffect(() => {
    if (!isDesktop || reduced || !rigRef.current) return

    const rig = rigRef.current
    const rotX = gsap.quickTo(rig, 'rotationX', { duration: 1.1, ease: 'power3.out' })
    const rotY = gsap.quickTo(rig, 'rotationY', { duration: 1.1, ease: 'power3.out' })
    const moveX = gsap.quickTo(rig, 'x', { duration: 1.3, ease: 'power3.out' })

    const onMove = (e) => {
      const nx = e.clientX / window.innerWidth - 0.5
      const ny = e.clientY / window.innerHeight - 0.5
      // Small angles only — the rig should breathe, not swivel.
      rotY(nx * 7)
      rotX(-ny * 4)
      moveX(nx * -18)
    }

    window.addEventListener('pointermove', onMove, { passive: true })
    return () => {
      window.removeEventListener('pointermove', onMove)
      gsap.killTweensOf(rig)
    }
  }, [isDesktop, reduced])

  return (
    <div ref={sceneRef} className={`relative select-none ${className}`} aria-hidden="true">
      {/* Ambient purple key light behind the rig */}
      <div
        className="absolute left-1/2 top-[8%] h-[55%] w-[85%] -translate-x-1/2 rounded-full opacity-70 blur-[90px]"
        style={{ background: 'radial-gradient(ellipse, rgba(139,92,246,0.42), transparent 70%)' }}
      />

      <div className="relative" style={{ perspective: '1400px' }}>
        <div
          ref={rigRef}
          className="relative mx-auto w-full max-w-[820px]"
          style={{ transformStyle: 'preserve-3d' }}
        >
          {/* ── External monitor ───────────────────────────────── */}
          <div className="relative mx-auto w-[86%]" style={{ transform: 'translateZ(40px)' }}>
            <div
              className="relative overflow-hidden rounded-[14px] border border-white/10 p-[10px]"
              style={{
                background: 'linear-gradient(160deg, #16161d 0%, #0b0b10 60%)',
                boxShadow:
                  '0 40px 90px -30px rgba(0,0,0,0.9), 0 0 0 1px rgba(139,92,246,0.12), inset 0 1px 0 rgba(255,255,255,0.06)',
              }}
            >
              <CodeScreen />
              {/* Screen glass sheen */}
              <div
                className="pointer-events-none absolute inset-[10px] rounded-[8px]"
                style={{
                  background:
                    'linear-gradient(115deg, rgba(255,255,255,0.07) 0%, transparent 35%, transparent 70%, rgba(139,92,246,0.06) 100%)',
                }}
              />
            </div>

            {/* Stand */}
            <div className="mx-auto h-9 w-16 bg-gradient-to-b from-[#1a1a22] to-[#0c0c11]" />
            <div
              className="mx-auto h-1.5 w-44 rounded-full"
              style={{ background: 'linear-gradient(90deg, #101015, #22222c 50%, #101015)' }}
            />
          </div>

          {/* ── Laptop, foreground left ────────────────────────── */}
          <div
            className="absolute -bottom-4 -left-2 w-[42%] sm:-left-6"
            style={{ transform: 'translateZ(120px) rotateY(11deg)' }}
          >
            <div
              className="overflow-hidden rounded-t-[10px] border border-white/10 p-[6px]"
              style={{
                background: 'linear-gradient(160deg, #14141b, #0a0a0e)',
                boxShadow: '0 30px 60px -25px rgba(0,0,0,0.95)',
              }}
            >
              <TerminalScreen />
            </div>
            {/* Deck + keyboard */}
            <div
              className="relative h-3 rounded-b-[10px] border-x border-b border-white/8"
              style={{ background: 'linear-gradient(180deg, #1c1c24, #0e0e13)' }}
            >
              <div className="absolute left-1/2 top-1 h-0.5 w-10 -translate-x-1/2 rounded-full bg-white/10" />
            </div>
          </div>

          {/* ── Mechanical keyboard ────────────────────────────── */}
          <div
            className="absolute -bottom-8 right-0 w-[46%]"
            style={{ transform: 'translateZ(150px) rotateX(58deg) rotateZ(-3deg)' }}
          >
            <div
              className="grid grid-cols-14 gap-[3px] rounded-md border border-white/8 p-2"
              style={{
                background: 'linear-gradient(180deg, #15151c, #0b0b0f)',
                boxShadow: '0 0 40px -10px rgba(139,92,246,0.35)',
              }}
            >
              {Array.from({ length: 56 }).map((_, i) => (
                <span
                  key={i}
                  className="h-[7px] rounded-[2px]"
                  style={{
                    background: i % 17 === 5 ? 'rgba(139,92,246,0.55)' : 'rgba(255,255,255,0.07)',
                  }}
                />
              ))}
            </div>
          </div>

          {/* ── Desk plane + reflection ────────────────────────── */}
          <div
            className="absolute -bottom-10 left-1/2 h-40 w-[130%] -translate-x-1/2"
            style={{
              transform: 'translateZ(-10px) rotateX(74deg)',
              background:
                'linear-gradient(180deg, rgba(139,92,246,0.16) 0%, rgba(10,10,14,0.9) 45%, #050507 100%)',
              filter: 'blur(2px)',
            }}
          />
        </div>
      </div>

      {/* Floor falloff so the rig dissolves into the page */}
      <div className="pointer-events-none absolute inset-x-0 -bottom-2 h-32 bg-gradient-to-t from-bg-primary to-transparent" />
    </div>
  )
}

/* ─────────────────────────────────────────────────────────────
   Screen contents. Real-looking code, syntax-coloured by hand.
   ───────────────────────────────────────────────────────────── */

const CODE = [
  [['kw', 'const'], ['pl', ' router = '], ['fn', 'express'], ['pl', '.'], ['fn', 'Router'], ['pl', '()']],
  [],
  [['cm', '// GET /api/budget/:unitId — allocation summary']],
  [['pl', 'router.'], ['fn', 'get'], ['pl', '(']],
  [['st', "  '/budget/:unitId'"], ['pl', ',']],
  [['fn', '  authenticate'], ['pl', ', ']],
  [['fn', 'authorize'], ['pl', '(']],
  [['st', "'FINANCE_ADMIN'"], ['pl', '),']],
  [['kw', '  async'], ['pl', ' (req, res, next) => {']],
  [['kw', '    try'], ['pl', ' {']],
  [['kw', '      const'], ['pl', ' rows = '], ['kw', 'await'], ['pl', ' db.'], ['fn', 'query'], ['pl', '(']],
  [['st', '        `SELECT unit_id, allocated, utilised'], ['pl', '']],
  [['st', '         FROM budget_allocation'], ['pl', '']],
  [['st', '         WHERE unit_id = ? AND fy = ?`'], ['pl', ',']],
  [['pl', '        [req.params.unitId, fy],']],
  [['pl', '      )']],
  [['pl', '      res.'], ['fn', 'json'], ['pl', '('], ['fn', 'toSummary'], ['pl', '(rows))']],
  [['pl', '    } '], ['kw', 'catch'], ['pl', ' (err) { '], ['fn', 'next'], ['pl', '(err) }']],
  [['pl', '  },']],
  [['pl', ')']],
]

const TOKEN_CLASS = {
  kw: 'text-[#a78bfa]',
  fn: 'text-[#e2e2e8]',
  st: 'text-[#7dd3a0]',
  cm: 'text-[#4b4b57]',
  pl: 'text-[#8a8a94]',
}

function CodeScreen() {
  return (
    <div
      className="relative aspect-16/10 w-full overflow-hidden rounded-[8px]"
      style={{ background: 'linear-gradient(150deg, #0a0a10, #07070b)' }}
    >
      {/* Editor chrome */}
      <div className="flex items-center gap-3 border-b border-white/6 px-3 py-1.5">
        <div className="flex gap-1.5">
          <span className="h-1.5 w-1.5 rounded-full bg-white/15" />
          <span className="h-1.5 w-1.5 rounded-full bg-white/15" />
          <span className="h-1.5 w-1.5 rounded-full bg-accent/60" />
        </div>
        <span className="font-mono text-[6px] tracking-wider text-text-tertiary sm:text-[8px]">
          budget.routes.js
        </span>
        <span className="ml-auto font-mono text-[6px] text-text-tertiary sm:text-[8px]">
          node · express
        </span>
      </div>

      <div className="flex h-full">
        {/* Explorer rail */}
        <div className="hidden w-[16%] flex-col gap-1.5 border-r border-white/6 p-2 sm:flex">
          {['src', 'routes', 'services', 'models', 'db', 'utils'].map((f, i) => (
            <div key={f} className="flex items-center gap-1">
              <span
                className="h-[3px] w-[3px] rounded-sm"
                style={{ background: i === 1 ? 'rgb(139,92,246)' : 'rgba(255,255,255,0.16)' }}
              />
              <span
                className="font-mono text-[6px] tracking-wide sm:text-[7px]"
                style={{ color: i === 1 ? '#a78bfa' : '#3f3f49' }}
              >
                {f}
              </span>
            </div>
          ))}
        </div>

        {/* Code */}
        <div className="flex-1 overflow-hidden px-2 py-2">
          {CODE.map((line, i) => (
            <div key={i} className="flex gap-2 leading-[1.45]">
              <span className="w-3 shrink-0 text-right font-mono text-[5px] text-[#2c2c34] sm:text-[7px]">
                {i + 1}
              </span>
              <span className="truncate font-mono text-[5px] sm:text-[7px]">
                {line.map(([t, text], j) => (
                  <span key={j} className={TOKEN_CLASS[t]}>
                    {text}
                  </span>
                ))}
                {i === 16 && (
                  <span className="ml-0.5 inline-block h-[6px] w-[3px] translate-y-px bg-accent" />
                )}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Screen glow spilling from the content */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background: 'radial-gradient(ellipse at 30% 40%, rgba(139,92,246,0.10), transparent 60%)',
        }}
      />
    </div>
  )
}

const TERMINAL = [
  ['$', 'npm run dev'],
  ['>', 'vite v7  ready in 412 ms'],
  ['>', 'api listening on :4000'],
  ['$', 'curl /api/budget/1204'],
  ['ok', '200  allocated: ok'],
]

function TerminalScreen() {
  return (
    <div
      className="relative aspect-16/10 w-full overflow-hidden rounded-[5px] p-2"
      style={{ background: 'linear-gradient(150deg, #08080c, #05050a)' }}
    >
      <div className="mb-1 flex gap-1">
        <span className="h-1 w-1 rounded-full bg-white/15" />
        <span className="h-1 w-1 rounded-full bg-white/15" />
      </div>
      {TERMINAL.map(([mark, text], i) => (
        <div key={i} className="flex gap-1 font-mono text-[5px] leading-[1.7] sm:text-[6px]">
          <span className={mark === '$' ? 'text-accent' : mark === 'ok' ? 'text-[#7dd3a0]' : 'text-[#3f3f49]'}>
            {mark === 'ok' ? '✓' : mark}
          </span>
          <span className="truncate text-[#7a7a86]">{text}</span>
        </div>
      ))}
      <span className="mt-0.5 inline-block h-[5px] w-[3px] bg-accent/80" />
    </div>
  )
}
