import { describe, expect, it } from 'vitest'
import { dotGrid } from './dotGrid'

describe('dotGrid', () => {
  it('moves and grows with the tree', () => {
    expect(dotGrid({ x: 40, y: -5, scale: 1 })).toEqual({ x: 4, y: -5, spacing: 18, radius: 1.1 })
    expect(dotGrid({ x: 0, y: 0, scale: 2 }).spacing).toBe(36)
  })

  it('keeps the dots apart when the tree is small', () => {
    const { spacing } = dotGrid({ x: 0, y: 0, scale: 0.05 })
    expect(spacing).toBeGreaterThanOrEqual(12)
    expect(spacing).toBeLessThan(24)
  })
})
