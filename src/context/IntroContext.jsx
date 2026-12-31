import { createContext, useContext } from 'react'

/**
 * `false` while the preloader is counting (first visit only). Components
 * with expensive setup — text splitting, ScrollTrigger creation/measuring,
 * lazy section mounting — wait for `true` so none of that work can block
 * the main thread and freeze the loading count. Flips when the preloader
 * starts its split reveal, so setup happens under that cover.
 *
 * Defaults to `true`: outside the provider (and on repeat visits, where the
 * provider starts settled) everything behaves exactly as before.
 */
const IntroContext = createContext(true)

export function IntroStartedProvider({ started, children }) {
  return <IntroContext.Provider value={started}>{children}</IntroContext.Provider>
}

export function useIntroStarted() {
  return useContext(IntroContext)
}
