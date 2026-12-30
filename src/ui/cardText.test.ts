import { describe, expect, it } from 'vitest'
import { cardLine } from './cardText'

describe('cardLine', () => {
  it.each(['Vzorníková', 'Procházková', 'Švestková', 'Dvořáková', 'NOVOTNÁ'])('keeps %s', (name) => {
    expect(cardLine(name, 'last')).toBe(name)
  })

  it('keeps a usual pair of first names', () => {
    expect(cardLine('Alžběta Kristýna', 'first')).toBe('Alžběta Kristýna')
  })

  // What a browser showed to fit: these ran over the card before.
  it.each([
    ['NOVOTNÁ-HORÁKOVÁ', 'NOVOTNÁ-H…'],
    ['Holubová-Bohuslavová', 'Holubová-Bo…'],
    ['WWWWWWWWWWWW', 'WWWWWW…'],
    ['ŽĎÁŘSKÝCH-ŠŤASTNÝCH', 'ŽĎÁŘSKÝCH…'],
  ])('cuts the wide last name %s', (name, shown) => {
    expect(cardLine(name, 'last')).toBe(shown)
  })

  it('keeps fewer wide letters than narrow ones', () => {
    const kept = (letter: string) => cardLine(letter.repeat(40), 'last').length
    expect(kept('W')).toBeLessThan(kept('A'))
    expect(kept('A')).toBeLessThan(kept('a'))
    expect(kept('a')).toBeLessThan(kept('l'))
  })

  it('counts a letter with diacritics as its base letter', () => {
    expect(cardLine('Ő'.repeat(40), 'last')).toHaveLength(cardLine('O'.repeat(40), 'last').length)
  })

  // Quadratic cutting of a name of this length would run far over the time limit of a test.
  it('cuts a very long name quickly', () => {
    expect(cardLine('a'.repeat(1_000_000), 'last')).toMatch(/^a{5,20}…$/)
  })

  it('never cuts a surrogate pair in half', () => {
    expect(cardLine('😀'.repeat(30), 'first')).toMatch(/^(😀)+…$/u)
  })
})
