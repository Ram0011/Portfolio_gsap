import { Suspense, lazy, useCallback, useEffect, useState } from 'react'
import { Route, Routes, useLocation } from 'react-router-dom'
import CustomCursor from './components/CustomCursor.jsx'
import Preloader from './components/Preloader.jsx'
import PageTransition from './components/PageTransition.jsx'
import Home from './pages/Home.jsx'
import { useLenis } from './hooks/useLenis.js'
import { CursorProvider } from './context/CursorContext.jsx'
import { IntroStartedProvider } from './context/IntroContext.jsx'

// Case-study route is a separate chunk — the landing page never pays for it.
const ProjectDetails = lazy(() => import('./pages/ProjectDetails.jsx'))
const NotFound = lazy(() => import('./pages/NotFound.jsx'))

export default function App() {
  const location = useLocation()

  // The preloader is a first-visit event, not a per-route one.
  const [introDone, setIntroDone] = useState(
    () => typeof sessionStorage !== 'undefined' && sessionStorage.getItem('intro-played') === '1',
  )
  // Flips when the preloader starts its split reveal. Heavy hero work (the
  // Three.js scene, the wave canvas, ScrollTrigger measuring) waits for this
  // signal so none of it can block the main thread while the counter runs —
  // the split is the cover under which the page warms up.
  const [introExiting, setIntroExiting] = useState(false)
  const introStarted = introDone || introExiting

  useLenis(introStarted)

  // Stable identities matter: Preloader's effect depends on these, and a new
  // callback identity mid-animation would revert and restart its timeline.
  const handleIntroDone = useCallback(() => {
    sessionStorage.setItem('intro-played', '1')
    setIntroDone(true)
  }, [])

  const handleIntroExitStart = useCallback(() => {
    setIntroExiting(true)
  }, [])

  useEffect(() => {
    // Route changes should land at the top; the transition overlay hides the jump.
    window.scrollTo(0, 0)
  }, [location.pathname])

  return (
    <CursorProvider>
      <a className="skip-link" href="#main">
        Skip to content
      </a>

      {!introDone && (
        <Preloader onComplete={handleIntroDone} onExitStart={handleIntroExitStart} />
      )}
      <CustomCursor />

      <IntroStartedProvider started={introStarted}>
        <PageTransition>
          <Suspense fallback={<RouteFallback />}>
            <Routes location={location}>
              <Route
                path="/"
                element={<Home introDone={introDone} introExiting={introExiting} />}
              />
              <Route path="/work/:slug" element={<ProjectDetails />} />
              <Route path="*" element={<NotFound />} />
            </Routes>
          </Suspense>
        </PageTransition>
      </IntroStartedProvider>
    </CursorProvider>
  )
}

function RouteFallback() {
  return (
    <div className="flex min-h-screen items-center justify-center" role="status" aria-live="polite">
      <span className="mono-label text-text-tertiary">Loading</span>
    </div>
  )
}
