import { useMediaQuery } from './useMediaQuery'

/**
 * Mirrors the CSS `prefers-reduced-motion` guard in JS so GSAP timelines can be
 * skipped entirely rather than merely shortened.
 */
export function useReducedMotion() {
  return useMediaQuery('(prefers-reduced-motion: reduce)')
}

/** Non-reactive read, for use inside animation modules outside React. */
export const prefersReducedMotion = () =>
  typeof window !== 'undefined' &&
  window.matchMedia('(prefers-reduced-motion: reduce)').matches
