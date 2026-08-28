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

export default function Home({ introDone }) {
  const navRef = useRef(null)

  // Lazy sections change document height as they mount; ScrollTrigger has to
  // remeasure or every trigger below them fires at the wrong point.
  useEffect(() => {
    const id = setTimeout(() => ScrollTrigger.refresh(), 300)
    return () => clearTimeout(id)
  }, [])

  return (
    <>
      <Navbar navRef={navRef} />

      <main id="main">
        <Hero introDone={introDone} navRef={navRef} />
        <Manifesto />
        <About />
        <Capabilities />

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
      </main>

      <Suspense fallback={null}>
        <Footer />
      </Suspense>
    </>
  )
}

/** Reserves height while a lazy chunk resolves, so the page doesn't jump. */
function SectionSkeleton() {
  return <div className="h-screen" aria-hidden="true" />
}
