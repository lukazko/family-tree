import { describe, expect, it } from 'vitest'
import { linkPath } from './linkPath'

const p = (x: number, y: number) => ({ x, y })

describe('linkPath', () => {
  it('leaves a straight line alone', () => {
    expect(linkPath([p(0, 0), p(30, 0)])).toBe('M0 0L30 0')
  })

  it('rounds the corners and keeps the ends', () => {
    expect(linkPath([p(0, 0), p(0, 50), p(100, 50), p(100, 90)])).toBe(
      'M0 0L0 40Q0 50 10 50L90 50Q100 50 100 60L100 90',
    )
  })

  it('takes at most half of a short segment', () => {
    expect(linkPath([p(0, 0), p(0, 50), p(8, 50), p(8, 100)])).toBe('M0 0L0 46Q0 50 4 50L4 50Q8 50 8 54L8 100')
  })

  it('ignores points on a straight run', () => {
    expect(linkPath([p(0, 0), p(0, 4), p(0, 50), p(100, 50)])).toBe('M0 0L0 40Q0 50 10 50L100 50')
  })

  it('copes with a repeated point', () => {
    expect(linkPath([p(0, 0), p(0, 0), p(0, 20)])).not.toContain('NaN')
  })
})
