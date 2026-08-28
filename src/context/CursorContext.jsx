import { createContext, useCallback, useContext, useMemo, useState } from 'react'

/**
 * Cursor state lives above the tree so any element can claim the cursor by
 * spreading `cursorAttrs(...)` onto itself — no refs, no per-component listeners.
 */
const CursorContext = createContext({
  state: { variant: 'default', label: '' },
  setCursor: () => {},
  resetCursor: () => {},
})

const DEFAULT = { variant: 'default', label: '' }

export function CursorProvider({ children }) {
  const [state, setState] = useState(DEFAULT)

  const setCursor = useCallback((variant, label = '') => setState({ variant, label }), [])
  const resetCursor = useCallback(() => setState(DEFAULT), [])

  const value = useMemo(() => ({ state, setCursor, resetCursor }), [state, setCursor, resetCursor])

  return <CursorContext.Provider value={value}>{children}</CursorContext.Provider>
}

export const useCursor = () => useContext(CursorContext)

/**
 * Returns the mouse handlers that put the cursor into a labelled state.
 * Focus/blur are included so keyboard users get the same affordance.
 *
 *   <a {...useCursorAttrs('view')}>
 */
export function useCursorAttrs(variant, label) {
  const { setCursor, resetCursor } = useCursor()
  return useMemo(
    () => ({
      onMouseEnter: () => setCursor(variant, label),
      onMouseLeave: resetCursor,
      onFocus: () => setCursor(variant, label),
      onBlur: resetCursor,
    }),
    [variant, label, setCursor, resetCursor],
  )
}

/** Canonical cursor labels, so copy stays consistent across the site. */
export const CURSOR = {
  view: ['expand', 'View'],
  code: ['expand', 'Code'],
  visit: ['expand', 'Visit'],
  talk: ['expand', "Let's talk"],
  hover: ['hover', ''],
  drag: ['expand', 'Drag'],
}
