import { useEffect, useRef, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { gsap } from 'gsap'
import { useReducedMotion } from '../hooks/useReducedMotion.js'

/**
 * Route transition: a dark layer wipes across, children swap behind it, then it
 * clears. Held to ~600ms total so navigation never feels gated.
 */
export default function PageTransition({ children }) {
  const location = useLocation()
  const reduced = useReducedMotion()
  const overlay = useRef(null)
  const labelRef = useRef(null)

  const [rendered, setRendered] = useState({ key: location.pathname, node: children })
  const isFirst = useRef(true)

  // Keep the live children in sync while the path is unchanged (e.g. re-renders).
  useEffect(() => {
    if (rendered.key === location.pathname) {
      setRendered((prev) => ({ ...prev, node: children }))
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [children])

  useEffect(() => {
    if (location.pathname === rendered.key) return

    if (reduced || isFirst.current) {
      isFirst.current = false
      setRendered({ key: location.pathname, node: children })
      return
    }

    const el = overlay.current
    const tl = gsap.timeline()

    tl.set(el, { display: 'block', clipPath: 'inset(0% 0% 100% 0%)' })
      .to(el, { clipPath: 'inset(0% 0% 0% 0%)', duration: 0.42, ease: 'expo.inOut' })
      .fromTo(labelRef.current, { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: 0.22 }, '<0.12')
      .add(() => {
        // New route triggers measure themselves on mount; refreshing here
        // would only remeasure the old, about-to-unmount DOM.
        setRendered({ key: location.pathname, node: children })
      })
      .to(labelRef.current, { opacity: 0, duration: 0.18 })
      .to(el, { clipPath: 'inset(100% 0% 0% 0%)', duration: 0.5, ease: 'expo.inOut' }, '<')
      .set(el, { display: 'none' })

    return () => tl.kill()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [location.pathname])

  return (
    <>
      <div
        ref={overlay}
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-90 hidden items-center justify-center bg-bg-primary"
        style={{ display: 'none' }}
      >
        <div className="flex h-full w-full items-center justify-center">
          <span ref={labelRef} className="mono-label text-accent">
            RAM
          </span>
        </div>
      </div>
      {rendered.node}
    </>
  )
}
