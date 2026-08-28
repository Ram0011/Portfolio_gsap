import { useEffect, useRef } from 'react'
import { gsap } from 'gsap'
import { useReducedMotion } from '../hooks/useReducedMotion.js'
import { lockScroll } from '../hooks/useLenis.js'

/**
 * Cinematic minimal intro: mark, then count, then the screen splits open.
 * Deliberately short — roughly 2s end to end. No spinner.
 */
export default function Preloader({ onComplete }) {
  const root = useRef(null)
  const markRef = useRef(null)
  const counterRef = useRef(null)
  const barRef = useRef(null)
  const topRef = useRef(null)
  const bottomRef = useRef(null)
  const reduced = useReducedMotion()

  useEffect(() => {
    if (reduced) {
      onComplete?.()
      return
    }

    lockScroll(true)

    const ctx = gsap.context(() => {
      const counter = { value: 0 }

      const tl = gsap.timeline({
        defaults: { ease: 'expo.out' },
        onComplete: () => {
          lockScroll(false)
          onComplete?.()
        },
      })

      tl.from(markRef.current.querySelectorAll('span'), {
        yPercent: 120,
        opacity: 0,
        duration: 0.9,
        stagger: 0.06,
      })
        .from(counterRef.current, { opacity: 0, duration: 0.4 }, 0.35)
        .from(barRef.current, { scaleX: 0, duration: 1.15, ease: 'power2.inOut' }, 0.4)
        .to(
          counter,
          {
            value: 100,
            duration: 1.15,
            ease: 'power2.inOut',
            onUpdate: () => {
              if (counterRef.current) {
                counterRef.current.textContent = String(Math.round(counter.value)).padStart(2, '0')
              }
            },
          },
          0.4,
        )
        // Content clears out before the reveal, so the split reads clean.
        .to([markRef.current, counterRef.current, barRef.current], {
          opacity: 0,
          y: -18,
          duration: 0.45,
          ease: 'power2.inOut',
        })
        .to(
          topRef.current,
          { yPercent: -100, duration: 1.05, ease: 'expo.inOut' },
          '>-0.1',
        )
        .to(bottomRef.current, { yPercent: 100, duration: 1.05, ease: 'expo.inOut' }, '<')
        .set(root.current, { pointerEvents: 'none', display: 'none' })
    }, root)

    return () => {
      ctx.revert()
      lockScroll(false)
    }
  }, [onComplete, reduced])

  if (reduced) return null

  return (
    <div
      ref={root}
      className="fixed inset-0 z-100 flex items-center justify-center"
      role="status"
      aria-live="polite"
      aria-label="Loading portfolio"
    >
      {/* Two halves that part to reveal the hero */}
      <div ref={topRef} className="absolute inset-x-0 top-0 h-1/2 bg-bg-primary" />
      <div ref={bottomRef} className="absolute inset-x-0 bottom-0 h-1/2 bg-bg-primary" />

      <div className="relative z-10 flex flex-col items-center gap-6">
        <h2
          ref={markRef}
          className="flex overflow-hidden text-[clamp(3rem,10vw,7rem)] leading-none tracking-[-0.04em]"
        >
          <span className="block">R</span>
          <span className="block">A</span>
          <span className="block text-accent">M</span>
        </h2>

        <div className="flex w-[min(56vw,320px)] flex-col items-center gap-3">
          <div className="relative h-px w-full overflow-hidden bg-line">
            <div
              ref={barRef}
              className="absolute inset-0 origin-left bg-accent"
            />
          </div>
          <span ref={counterRef} className="mono-label text-text-secondary tabular-nums">
            00
          </span>
        </div>
      </div>
    </div>
  )
}
