import { createContext, useCallback, useContext, useMemo, useState } from 'react'

/**
 * Cursor state is split into two contexts: only the cursor itself subscribes
 * to the changing variant/label, while every interactive element consumes a
 * stable actions object so hovering a link never re-renders the page tree.
 */
const CursorStateContext = createContext({ variant: 'default', label: '' })
const CursorActionsContext = createContext({
  setCursor: () => {},
  resetCursor: () => {},
})

const DEFAULT = { variant: 'default', label: '' }

export function CursorProvider({ children }) {
  const [state, setState] = useState(DEFAULT)

  const setCursor = useCallback((variant, label = '') => setState({ variant, label }), [])
  const resetCursor = useCallback(() => setState(DEFAULT), [])
  const actions = useMemo(() => ({ setCursor, resetCursor }), [setCursor, resetCursor])

  return (
    <CursorActionsContext.Provider value={actions}>
      <CursorStateContext.Provider value={state}>{children}</CursorStateContext.Provider>
    </CursorActionsContext.Provider>
  )
}

/** Current cursor variant/label — only the custom cursor subscribes to this. */
export const useCursor = () => useContext(CursorStateContext)

/**
 * Returns the mouse handlers that put the cursor into a labelled state.
 * Focus/blur are included so keyboard users get the same affordance.
 *
 *   <a {...useCursorAttrs('view')}>
 */
export function useCursorAttrs(variant, label) {
  const { setCursor, resetCursor } = useContext(CursorActionsContext)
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
