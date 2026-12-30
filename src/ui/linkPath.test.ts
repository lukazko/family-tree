import { describe, expect, it } from 'vitest'
import { linkPath, linkPaths } from './linkPath'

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

// Story 011 (AC15): where lines that have nothing to do with each other cross.
describe('a crossing', () => {
  it('is hopped over by the horizontal line, in either direction', () => {
    expect(linkPath([p(0, 50), p(100, 50)], [p(40, 50)])).toBe('M0 50L35 50A5 5 0 0 1 40 45A5 5 0 0 1 45 50L100 50')
    expect(linkPath([p(100, 50), p(0, 50)], [p(40, 50)])).toBe('M100 50L45 50A5 5 0 0 0 40 45A5 5 0 0 0 35 50L0 50')
  })

  it('shares one arc with a crossing close to it', () => {
    expect(linkPath([p(0, 50), p(100, 50)], [p(46, 50), p(40, 50)])).toBe(
      'M0 50L35 50A5 5 0 0 1 40 45L46 45A5 5 0 0 1 51 50L100 50',
    )
  })

  it('shortens the rounded corner next to it', () => {
    expect(linkPath([p(0, 0), p(0, 50), p(100, 50)], [p(8, 50)])).toBe(
      'M0 0L0 47Q0 50 3 50L3 50A5 5 0 0 1 8 45A5 5 0 0 1 13 50L100 50',
    )
  })

  it('makes a smaller hop next to the end of a line', () => {
    expect(linkPath([p(0, 50), p(100, 50)], [p(98, 50)])).toBe('M0 50L96 50A2 2 0 0 1 98 48A2 2 0 0 1 100 50L100 50')
  })

  const across = { unionId: 'a', points: [p(0, 50), p(100, 50)] }
  const down = (unionId: string, x = 50, top = 0, bottom = 100) => ({ unionId, points: [p(x, top), p(x, bottom)] })

  it('gets a hop only between different partnerships', () => {
    const [horizontal, vertical] = linkPaths([across, down('b')])

    expect(horizontal).toContain('A')
    expect(vertical).toBe(linkPath(down('b').points))
    expect(linkPaths([across, down('a')])[0]).not.toContain('A')
  })

  it('is none where a line only ends on or starts from another one', () => {
    for (const other of [down('b', 50, 0, 50), down('b', 50, 50, 100), down('b', 0), down('b', 100)]) {
      expect(linkPaths([across, other])[0]).not.toContain('A')
    }
  })

  it('is found in the middle of a run given in pieces', () => {
    const pieces = { unionId: 'b', points: [p(50, 0), p(50, 50), p(50, 100)] }

    expect(linkPaths([across, pieces])[0]).toContain('A')
  })
})
