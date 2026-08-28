import { useEffect, useState } from 'react'

/** Subscribes to a media query and re-renders on change. SSR-safe default. */
export function useMediaQuery(query) {
  const [matches, setMatches] = useState(() =>
    typeof window === 'undefined' ? false : window.matchMedia(query).matches,
  )

  useEffect(() => {
    const mql = window.matchMedia(query)
    const onChange = (e) => setMatches(e.matches)
    setMatches(mql.matches)
    mql.addEventListener('change', onChange)
    return () => mql.removeEventListener('change', onChange)
  }, [query])

  return matches
}

/** True on pointer-fine, hover-capable devices at desktop width. */
export const useIsDesktop = () =>
  useMediaQuery('(min-width: 1024px) and (hover: hover) and (pointer: fine)')

export const useIsMobile = () => useMediaQuery('(max-width: 767px)')
