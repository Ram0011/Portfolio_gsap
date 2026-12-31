import { Suspense, lazy, useEffect, useRef } from 'react'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Navbar from '../components/Navbar.jsx'
import Hero from '../components/Hero.jsx'
import Manifesto from '../components/Manifesto.jsx'
import About from '../components/About.jsx'
import Capabilities from '../components/Capabilities.jsx'

// Below-the-fold sections load as separate chunks. The hero and the first
// scroll never wait on the architecture SVG or the lab tiles.
const TechStack = lazy(() => import('../components/TechStack.jsx'))
const Projects = lazy(() => import('../components/Projects.jsx'))
const Architecture = lazy(() => import('../components/Architecture.jsx'))
const Experience = lazy(() => import('../components/Experience.jsx'))
const Education = lazy(() => import('../components/Education.jsx'))
const Certifications = lazy(() => import('../components/Certifications.jsx'))
const Philosophy = lazy(() => import('../components/Philosophy.jsx'))
const Lab = lazy(() => import('../components/Lab.jsx'))
const Contact = lazy(() => import('../components/Contact.jsx'))
const Footer = lazy(() => import('../components/Footer.jsx'))

export default function Home({ introDone, introExiting = false }) {
  const navRef = useRef(null)

  // Measuring starts only once the preloader is exiting. Before that, every
  // lazy chunk landing behind the overlay changes the page height and would
  // fire a full ScrollTrigger.refresh() — a layout-thrash storm that froze
  // the loading count. By the exit the chunks have settled behind the split.
  const started = introDone || introExiting

  // Lazy sections change document height as they mount; ScrollTrigger has to
  // remeasure or every trigger below them fires at the wrong point. Observe
  // the main column and refresh once heights settle instead of guessing a
  // fixed delay that may fire before the chunks resolve.
  useEffect(() => {
    if (!started) return
    let raf = 0
    let timer = 0
    let lastHeight = -1
    let cancelled = false

    const scheduleRefresh = () => {
      if (cancelled) return
      clearTimeout(timer)
      timer = setTimeout(() => {
        cancelAnimationFrame(raf)
        raf = requestAnimationFrame(() => ScrollTrigger.refresh())
      }, 180)
    }

    const main = document.getElementById('main')
    const ro = new ResizeObserver(() => {
      const height = main?.offsetHeight ?? 0
      if (height === lastHeight) return
      lastHeight = height
      scheduleRefresh()
    })
    if (main) {
      lastHeight = main.offsetHeight
      ro.observe(main)
    }

    // Guarantee one debounced refresh after the first layout; fonts and lazy
    // chunks that settle later schedule additional coalesced refreshes.
    scheduleRefresh()
    document.fonts?.ready.then(scheduleRefresh)

    return () => {
      cancelled = true
      clearTimeout(timer)
      cancelAnimationFrame(raf)
      ro.disconnect()
    }
  }, [started])

  return (
    <>
      <Navbar navRef={navRef} />

      <main id="main">
        <Hero introDone={introDone} navRef={navRef} />
        <Manifesto />
        <About />
        <Capabilities />

        {/* Mounted only once the intro starts exiting: rendering nine
            sections behind the opaque preloader bought nothing and its
            chunk arrivals kept interrupting the count. The hero is a full
            viewport, so nothing below the fold is missed meanwhile. */}
        {started && (
          <Suspense fallback={<SectionSkeleton />}>
            <TechStack />
            <Projects />
            <Architecture />
            <Experience />
            <Education />
            <Certifications />
            <Philosophy />
            <Lab />
            <Contact />
          </Suspense>
        )}
      </main>

      {started && (
        <Suspense fallback={null}>
          <Footer />
        </Suspense>
      )}
    </>
  )
}

/** Reserves height while a lazy chunk resolves, so the page doesn't jump. */
function SectionSkeleton() {
  return <div className="h-screen" aria-hidden="true" />
}
