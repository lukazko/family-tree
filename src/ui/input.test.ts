import { describe, expect, it } from 'vitest'
import {
  clickTarget,
  keyAction,
  movePress,
  startPress,
  wheelFactor,
  zoomIn,
  zoomOut,
  type KeyPress,
} from './input'

const press = (key: string, extra: Partial<KeyPress> = {}) =>
  keyAction({ key, code: '', ctrlKey: false, metaKey: false, altKey: false, ...extra })

describe('keyAction', () => {
  it('moves the view against the direction of the arrow', () => {
    expect(press('ArrowLeft')).toEqual({ type: 'pan', dx: 60, dy: 0 })
    expect(press('ArrowRight')).toEqual({ type: 'pan', dx: -60, dy: 0 })
    expect(press('ArrowUp')).toEqual({ type: 'pan', dx: 0, dy: 60 })
    expect(press('ArrowDown')).toEqual({ type: 'pan', dx: 0, dy: -60 })
  })

  it('zooms with plus, equals and minus', () => {
    expect(press('+')).toBe(zoomIn)
    expect(press('=')).toBe(zoomIn)
    expect(press('-')).toBe(zoomOut)
  })

  it('shows the whole tree with zero, also on the Czech layout', () => {
    expect(press('0')).toEqual({ type: 'fit' })
    expect(press('0', { code: 'Numpad0' })).toEqual({ type: 'fit' })
    expect(press('é', { code: 'Digit0' })).toEqual({ type: 'fit' })
  })

  it('opens a detail with Enter', () => {
    expect(press('Enter')).toEqual({ type: 'open' })
    expect(press('Enter', { ctrlKey: true })).toBeNull()
  })

  it('ignores other keys', () => {
    expect(press('é', { code: 'Digit2' })).toBeNull()
    expect(press('Tab', { code: 'Tab' })).toBeNull()
  })

  it.each(['ctrlKey', 'metaKey', 'altKey'] as const)('leaves shortcuts with %s to the browser', (modifier) => {
    expect(press('-', { [modifier]: true })).toBeNull()
    expect(press('0', { code: 'Digit0', [modifier]: true })).toBeNull()
  })
})

describe('wheelFactor', () => {
  it('zooms in when rolled away and out when rolled back', () => {
    expect(wheelFactor(-100, 0)).toBeGreaterThan(1)
    expect(wheelFactor(100, 0)).toBeLessThan(1)
    expect(wheelFactor(100, 0) * wheelFactor(-100, 0)).toBeCloseTo(1)
  })

  it('treats lines and pages as bigger steps than pixels', () => {
    expect(wheelFactor(-3, 1)).toBeCloseTo(wheelFactor(-48, 0))
    expect(wheelFactor(-1, 2)).toBeCloseTo(wheelFactor(-400, 0))
  })
})

describe('press', () => {
  const down = (card: string | null) => startPress(1, 100, 100, card)

  it('is a click while the pointer stays within 5 px and does not move the tree', () => {
    const moved = movePress(down('karel'), 103, 104)

    expect(moved).toMatchObject({ dx: 0, dy: 0 })
    expect(clickTarget(moved.press, 'karel')).toBe('karel')
  })

  it.each([
    [105, 100],
    [103, 104],
    [100, 95],
  ])('counts a movement of exactly 5 px to (%i, %i) as a click (AC2)', (x, y) => {
    expect(movePress(down('karel'), x, y).press.dragging).toBe(false)
  })

  it('becomes a drag beyond 5 px, moving by the whole distance', () => {
    const first = movePress(down('karel'), 106, 100)
    expect(first).toMatchObject({ dx: 6, dy: 0, press: { dragging: true } })
    expect(movePress(first.press, 110, 97)).toMatchObject({ dx: 4, dy: -3 })
  })

  it('stays a drag after returning to the start', () => {
    const away = movePress(down(null), 200, 100).press
    const back = movePress(away, 100, 100)

    expect(back).toMatchObject({ dx: -100, dy: 0 })
    expect(clickTarget(back.press, null)).toBeUndefined()
  })

  it('tells a click on the background from a release elsewhere', () => {
    expect(clickTarget(down(null), null)).toBeNull()
    expect(clickTarget(down(null), 'karel')).toBeUndefined()
    expect(clickTarget(down('karel'), null)).toBeUndefined()
    expect(clickTarget(down('karel'), 'anna')).toBeUndefined()
    expect(clickTarget(down(null), undefined)).toBeUndefined()
  })
})
