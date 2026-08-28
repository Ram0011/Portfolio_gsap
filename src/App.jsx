import { Suspense, lazy, useEffect, useState } from 'react'
import { Route, Routes, useLocation } from 'react-router-dom'
import CustomCursor from './components/CustomCursor.jsx'
import Preloader from './components/Preloader.jsx'
import PageTransition from './components/PageTransition.jsx'
import Home from './pages/Home.jsx'
import { useLenis } from './hooks/useLenis.js'
import { CursorProvider } from './context/CursorContext.jsx'

// Case-study route is a separate chunk — the landing page never pays for it.
const ProjectDetails = lazy(() => import('./pages/ProjectDetails.jsx'))
const NotFound = lazy(() => import('./pages/NotFound.jsx'))

export default function App() {
  useLenis()
  const location = useLocation()

  // The preloader is a first-visit event, not a per-route one.
  const [introDone, setIntroDone] = useState(
    () => typeof sessionStorage !== 'undefined' && sessionStorage.getItem('intro-played') === '1',
  )

  const handleIntroDone = () => {
    sessionStorage.setItem('intro-played', '1')
    setIntroDone(true)
  }

  useEffect(() => {
    // Route changes should land at the top; the transition overlay hides the jump.
    window.scrollTo(0, 0)
  }, [location.pathname])

  return (
    <CursorProvider>
      <a className="skip-link" href="#main">
        Skip to content
      </a>

      {!introDone && <Preloader onComplete={handleIntroDone} />}
      <CustomCursor />

      <PageTransition>
        <Suspense fallback={<RouteFallback />}>
          <Routes location={location}>
            <Route path="/" element={<Home introDone={introDone} />} />
            <Route path="/work/:slug" element={<ProjectDetails />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </Suspense>
      </PageTransition>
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
