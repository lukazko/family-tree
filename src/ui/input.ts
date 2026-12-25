// Translation of keyboard and wheel events into changes of the view.
const ZOOM_STEP = 1.25
const KEY_PAN = 60
// Pixels per wheel unit for deltaMode 0 (pixels), 1 (lines) and 2 (pages).
const WHEEL_UNIT = [1, 16, 400]
const WHEEL_SENSITIVITY = 0.0015

export type KeyAction = { type: 'pan'; dx: number; dy: number } | { type: 'zoom'; factor: number } | { type: 'fit' }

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
