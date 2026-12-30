// Story 018, AC4: the keys of the "Soubor" menu.
import { describe, expect, it } from 'vitest'
import { focusLeft, menuKey } from './menuState'

const focus = (index: number) => ({ type: 'focus', index })

describe('menuKey', () => {
  it('opens at the first item with the down arrow and at the last with the up arrow', () => {
    expect(menuKey('ArrowDown', false, -1, 4)).toEqual(focus(0))
    expect(menuKey('ArrowUp', false, -1, 4)).toEqual(focus(3))
  })

  it('goes round the items with the arrows', () => {
    expect([0, 1, 2].map((at) => menuKey('ArrowDown', true, at, 3))).toEqual([focus(1), focus(2), focus(0)])
    expect([0, 1, 2].map((at) => menuKey('ArrowUp', true, at, 3))).toEqual([focus(2), focus(0), focus(1)])
  })

  it('enters a menu opened by the mouse from its button', () => {
    expect(menuKey('ArrowDown', true, -1, 3)).toEqual(focus(0))
    expect(menuKey('ArrowUp', true, -1, 3)).toEqual(focus(2))
  })

  it('jumps to the ends with Home and End', () => {
    expect(menuKey('Home', true, 2, 3)).toEqual(focus(0))
    expect(menuKey('End', true, 0, 3)).toEqual(focus(2))
  })

  it('closes with Escape and lets Tab go on', () => {
    expect(menuKey('Escape', true, 1, 3)).toEqual({ type: 'close' })
    expect(menuKey('Tab', true, 1, 3)).toEqual({ type: 'leave' })
  })

  it('leaves other keys and a closed menu to the browser', () => {
    for (const key of ['Enter', ' ', 'a']) expect(menuKey(key, true, 0, 3)).toBeNull()
    for (const key of ['Escape', 'Tab', 'Home', 'End']) expect(menuKey(key, false, -1, 3)).toBeNull()
  })
})

describe('focusLeft', () => {
  const inside = new EventTarget()
  const menu = { contains: (node: unknown) => node === inside }

  it('is true only when something outside the menu takes the focus', () => {
    expect(focusLeft(menu, new EventTarget())).toBe(true)
    expect(focusLeft(menu, inside)).toBe(false)
  })

  it('is false when nothing takes it, as after a click on the button in some browsers', () => {
    expect(focusLeft(menu, null)).toBe(false)
  })
})
