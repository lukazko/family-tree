// Interpretation of keyboard, wheel and pointer events.
const ZOOM_STEP = 1.25
const KEY_PAN = 60
// Pixels per wheel unit for deltaMode 0 (pixels), 1 (lines) and 2 (pages).
const WHEEL_UNIT = [1, 16, 400]
const WHEEL_SENSITIVITY = 0.0015
// A pointer that stays this close to where it was pressed is a click, not a drag.
const CLICK_SLOP = 5

export type KeyAction =
  | { type: 'pan'; dx: number; dy: number }
  | { type: 'zoom'; factor: number }
  | { type: 'fit' }
  | { type: 'open' }

export interface KeyPress {
  key: string
  code: string
  ctrlKey: boolean
  metaKey: boolean
  altKey: boolean
}

export const zoomIn = { type: 'zoom', factor: ZOOM_STEP } as const
export const zoomOut = { type: 'zoom', factor: 1 / ZOOM_STEP } as const

// The arrows move the window over the tree, the same way they scroll a page.
const actions: Record<string, KeyAction> = {
  ArrowLeft: { type: 'pan', dx: KEY_PAN, dy: 0 },
  ArrowRight: { type: 'pan', dx: -KEY_PAN, dy: 0 },
  ArrowUp: { type: 'pan', dx: 0, dy: KEY_PAN },
  ArrowDown: { type: 'pan', dx: 0, dy: -KEY_PAN },
  '+': zoomIn,
  // The unshifted "+" key of the English layout.
  '=': zoomIn,
  '-': zoomOut,
  '0': { type: 'fit' },
  Enter: { type: 'open' },
}

export function keyAction({ key, code, ctrlKey, metaKey, altKey }: KeyPress): KeyAction | null {
  // Leave shortcuts such as Ctrl+minus to the browser.
  if (ctrlKey || metaKey || altKey) return null
  // The "0" key types another character without Shift on some layouts (Czech: "é").
  return actions[key] ?? (code === 'Digit0' ? actions['0'] : null)
}

export function wheelFactor(deltaY: number, deltaMode: number): number {
  return Math.exp(-deltaY * WHEEL_UNIT[deltaMode] * WHEEL_SENSITIVITY)
}

/** A held left button. */
export interface Press {
  pointer: number
  /** The card under the pointer when pressed, null for the background. */
  card: string | null
  startX: number
  startY: number
  /** Where the tree was last moved to. */
  x: number
  y: number
  dragging: boolean
}

export function startPress(pointer: number, x: number, y: number, card: string | null): Press {
  return { pointer, card, startX: x, startY: y, x, y, dragging: false }
}

/** How far to move the tree. Nothing until the press becomes a drag, then the whole way at once. */
export function movePress(press: Press, x: number, y: number): { press: Press; dx: number; dy: number } {
  if (!press.dragging && Math.hypot(x - press.startX, y - press.startY) <= CLICK_SLOP) {
    return { press, dx: 0, dy: 0 }
  }
  return { press: { ...press, x, y, dragging: true }, dx: x - press.x, dy: y - press.y }
}

/**
 * What a release means: the id of the clicked card, null for a click on the background,
 * undefined when it was no click at all (a drag, or released elsewhere than pressed).
 * `releasedOn` is undefined outside the drawing.
 */
export function clickTarget(press: Press, releasedOn: string | null | undefined): string | null | undefined {
  return !press.dragging && releasedOn === press.card ? press.card : undefined
}

/** The chosen file, if any. The field is emptied, so that choosing the same file again is noticed. */
export function takeFile(field: { files: ArrayLike<File> | null; value: string }): File | undefined {
  const file = field.files?.[0]
  field.value = ''
  return file
}
