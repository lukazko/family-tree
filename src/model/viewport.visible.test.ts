import { describe, expect, it } from 'vitest'
import { keepOneVisible } from './viewport'

const card = { width: 10, height: 10 }
const area = { width: 100, height: 100 }
const view = { x: 0, y: 0, scale: 2 }

describe('keepOneVisible', () => {
  it('leaves the view when some card is wholly visible', () => {
    expect(keepOneVisible(view, [{ x: 500, y: 0 }, { x: 40, y: 40 }], card, area)).toBe(view)
  })

  it('moves to the card nearest to the centre without changing the scale', () => {
    const moved = keepOneVisible(view, [{ x: 500, y: 0 }, { x: 60, y: 20 }], card, area)

    // The card at 60, 20 is now in the middle.
    expect(moved).toEqual({ x: -80, y: 0, scale: 2 })
  })

  it('has nothing to show without cards', () => {
    expect(keepOneVisible(view, [], card, area)).toBe(view)
  })
})
