// What the search field does with typing, focus and keys.
export interface SearchState {
  query: string
  /** Whether the results may be shown; with an empty query there are none anyway. */
  open: boolean
  /** The highlighted result. */
  active: number
}

export const emptySearch: SearchState = { query: '', open: false, active: 0 }

export const typed = (query: string): SearchState => ({ query, open: true, active: 0 })
export const entered = (state: SearchState): SearchState => ({ ...state, open: true })
export const left = (state: SearchState): SearchState => ({ ...state, open: false })

/** Height left for the popup between its top edge and the bottom of the window. */
export const popupHeight = (windowHeight: number, top: number): number => Math.max(0, Math.floor(windowHeight - top))

/**
 * How far to move the popup from the left edge of the field, never to the right, so that it stays in
 * the window with `margin` beside it.
 */
export const popupShift = (windowWidth: number, left: number, width: number, margin = 16): number =>
  Math.min(0, Math.floor(windowWidth - margin - left - width))

export interface KeyResult {
  state: SearchState
  /** Position of the chosen result. */
  choose?: number
}

/**
 * `shown` says whether the popup is on the screen and `count` how many results it offers.
 * Null leaves the key to the browser.
 */
export function searchKey(state: SearchState, key: string, shown: boolean, count: number): KeyResult | null {
  // The first Escape closes the popup, the second one empties the field.
  if (key === 'Escape') return { state: shown ? left(state) : emptySearch }
  if (!shown || count === 0) return null
  // There may be fewer results than before, when the data have changed.
  const active = Math.min(state.active, count - 1)
  if (key === 'Enter') return { state: left(state), choose: active }
  if (key !== 'ArrowDown' && key !== 'ArrowUp') return null
  const next = key === 'ArrowDown' ? Math.min(active + 1, count - 1) : Math.max(active - 1, 0)
  return { state: { ...state, active: next } }
}
