import { describe, expect, it } from 'vitest'
import { cardLine } from './cardText'

describe('cardLine', () => {
  it('keeps a name that fits', () => {
    expect(cardLine('Vzorníková', 15)).toBe('Vzorníková')
  })

  it('cuts a long name', () => {
    expect(cardLine('Alžběta Kristýna Magdaléna', 17)).toBe('Alžběta Kristýna…')
  })

  it('keeps fewer wide letters than narrow ones', () => {
    const kept = (letter: string) => cardLine(letter.repeat(40), 15).length
    expect(kept('W')).toBeLessThan(kept('A'))
    expect(kept('A')).toBeLessThan(kept('a'))
    expect(kept('a')).toBeLessThan(kept('l'))
  })

  // Quadratic cutting of a name of this length would run far over the time limit of a test.
  it('cuts a very long name quickly', () => {
    expect(cardLine('a'.repeat(1_000_000), 15)).toBe(`${'a'.repeat(14)}…`)
  })

  it('never cuts a surrogate pair in half', () => {
    expect(cardLine('😀'.repeat(30), 10)).toBe(`${'😀'.repeat(9)}…`)
  })
})
