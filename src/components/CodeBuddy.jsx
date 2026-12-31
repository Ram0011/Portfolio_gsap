import { useCallback, useEffect, useRef, useState } from 'react'
import { Sparkles } from 'lucide-react'
import { useCursorAttrs } from '../context/CursorContext.jsx'
import { useIsMobile } from '../hooks/useMediaQuery.js'
import { useReducedMotion } from '../hooks/useReducedMotion.js'

/**
 * The hero's interactive 3D code buddy — a nerdy boy rendered live in WebGL.
 *
 * The Three.js scene is loaded as its own chunk so it never blocks the hero
 * text. The wrapper owns the DOM chrome (speech bubble, code chip, status pill)
 * and feeds lifecycle + accessibility events into the scene controller.
 */
export default function CodeBuddy({ className = '', introDone = true, introExiting = false }) {
  const canvasRef = useRef(null)
  const sceneRef = useRef(null)
  const [ready, setReady] = useState(false)
  const [failed, setFailed] = useState(false)
  const [bubble, setBubble] = useState(null)

  const reduced = useReducedMotion()
  const isMobile = useIsMobile()
  const cursorAttrs = useCursorAttrs('expand', 'Say hi')

  useEffect(() => {
    // Held until the preloader starts exiting. Importing the Three.js chunk
    // here used to happen behind the count, and parsing it plus building the
    // scene (PMREM, shader compiles, first render) blocked the main thread
    // for hundreds of ms — the count froze, then GSAP jumped to catch up.
    // Starting at the split gives the chunk the whole reveal to load under,
    // and the canvas already fades in via its opacity transition on ready.
    if (!introDone && !introExiting) return

    let cancelled = false
    let scene = null

    setReady(false)
    setFailed(false)
    setBubble(null)

    import('../three/coderScene.js')
      .then(({ createCoderScene }) => {
        if (cancelled || !canvasRef.current) return
        scene = createCoderScene(canvasRef.current, {
          reduced,
          lowPower: isMobile,
          onMessage: (msg) => {
            if (cancelled) return
            setBubble(msg && msg.text ? msg : null)
          },
        })
        sceneRef.current = scene
        if (import.meta.env.DEV) window.__coderBuddy = scene
        setReady(true)
      })
      .catch((error) => {
        console.warn('[CodeBuddy] WebGL scene unavailable', error)
        if (!cancelled) setFailed(true)
      })

    return () => {
      cancelled = true
      if (import.meta.env.DEV && window.__coderBuddy === scene) delete window.__coderBuddy
      sceneRef.current = null
      scene?.dispose()
    }
  }, [reduced, isMobile, introDone, introExiting])

  // Begin the experience (greeting wave) once the preloader has cleared and
  // the scene chunk is ready. On repeat visits `introDone` starts true.
  useEffect(() => {
    if (!ready || !introDone) return
    sceneRef.current?.start()
  }, [ready, introDone])

  const sayHi = useCallback(() => {
    sceneRef.current?.greet()
  }, [])

  const onKeyDown = (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault()
      sayHi()
    }
  }

  return (
    <div
      className={`buddy-stage group relative isolate w-full select-none outline-none ${className}`}
      data-ready={ready ? 'true' : 'false'}
      data-failed={failed ? 'true' : 'false'}
      role="button"
      tabIndex={0}
      aria-label="Interactive 3D code buddy. Click or press Enter to say hi."
      onClick={sayHi}
      onKeyDown={onKeyDown}
      {...cursorAttrs}
    >
      {/* Ambient light + technical dot field */}
      <div className="buddy-backdrop pointer-events-none absolute" aria-hidden="true" />
      <div className="buddy-dots pointer-events-none absolute" aria-hidden="true" />

      {/* Floating code chip — sits behind the character to add depth */}
      <div className="buddy-code-card pointer-events-none absolute z-[1] hidden xl:block" aria-hidden="true">
        <div className="mb-2 flex items-center gap-1.5">
          <span className="h-1.5 w-1.5 rounded-full bg-white/20" />
          <span className="h-1.5 w-1.5 rounded-full bg-white/20" />
          <span className="h-1.5 w-1.5 rounded-full bg-accent/80" />
          <span className="ml-auto font-mono text-[8.5px] tracking-[0.14em] text-text-tertiary">
            build.ts
          </span>
        </div>
        <div className="font-mono text-[11.5px] leading-[1.75] tracking-[-0.01em] text-text-secondary">
          <div>
            <span className="text-[#a78bfa]">while</span> (<span className="text-[#7dd3fc]">curious</span>) {'{'}
          </div>
          <div className="pl-3">
            <span className="text-[#f0ecff]">learn</span>
            <span className="text-text-tertiary">();</span>
          </div>
          <div className="pl-3">
            <span className="text-[#f0ecff]">build</span>
            <span className="text-text-tertiary">();</span>
          </div>
          <div className="pl-3">
            <span className="text-[#f0ecff]">ship</span>
            <span className="text-text-tertiary">();</span>
          </div>
          <div>{'}'}</div>
        </div>
        <span className="mt-1.5 block h-3 w-[2px] animate-pulse bg-accent" />
      </div>

      {/* Live 3D canvas */}
      <canvas
        ref={canvasRef}
        className="buddy-canvas absolute inset-0 z-[2] block h-full w-full"
        aria-hidden="true"
      />

      {failed && (
        <div className="buddy-fallback absolute inset-0 z-[2] flex items-center justify-center" aria-hidden="true">
          <div className="flex h-40 w-40 items-center justify-center rounded-full border border-accent/30 bg-accent/10 font-mono text-2xl text-accent shadow-[0_0_80px_-10px_rgba(139,92,246,0.7)]">
            {'</>'}
          </div>
        </div>
      )}

      {/* Dissolves the lower torso into the page */}
      <div className="buddy-bottom-fade pointer-events-none absolute inset-x-0 bottom-0 z-[3]" aria-hidden="true" />

      {/* Speech bubble */}
      <div className="buddy-bubble-wrap pointer-events-none absolute z-[5]" aria-hidden="true">
        {bubble?.text && (
          <div key={bubble.key} className="buddy-bubble">
            <Sparkles size={12} strokeWidth={1.8} className="mt-[2px] shrink-0 text-accent" />
            <span className="min-w-0">
              <span className="font-mono text-[10px] text-accent/85">// </span>
              {bubble.text}
            </span>
          </div>
        )}
      </div>

      {/* Status + affordance */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 z-[5] flex items-center justify-between gap-3" aria-hidden="true">
        <span className="buddy-pill">
          <span className="relative flex h-1.5 w-1.5">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-50" />
            <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-emerald-400" />
          </span>
          Available for work
        </span>
        <span className="buddy-pill text-text-tertiary">
          <span className="sm:hidden">Tap the buddy to say hi</span>
          <span className="hidden sm:inline">Click the buddy to say hi</span>
        </span>
      </div>
    </div>
  )
}
