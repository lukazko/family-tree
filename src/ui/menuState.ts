// What the keys do with the menu button and its menu.
export type MenuAction =
  /** Opens the menu, if need be, and focuses an item. */
  | { type: 'focus'; index: number }
  /** Closes the menu and returns the focus to its button. */
  | { type: 'close' }
  /** As 'close', and the browser then moves the focus on from the button. */
  | { type: 'leave' }

/** `focused` is the item with the focus, -1 for the button. Null leaves the key to the browser. */
export function menuKey(key: string, open: boolean, focused: number, count: number): MenuAction | null {
  const focus = (index: number) => ({ type: 'focus', index }) as const
  if (key === 'ArrowDown') return focus(open ? (focused + 1) % count : 0)
  if (key === 'ArrowUp') return focus(open && focused > 0 ? focused - 1 : count - 1)
  if (!open) return null
  if (key === 'Home') return focus(0)
  if (key === 'End') return focus(count - 1)
  if (key === 'Escape') return { type: 'close' }
  if (key === 'Tab') return { type: 'leave' }
  return null
}
