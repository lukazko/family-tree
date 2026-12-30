import { describe, expect, it } from 'vitest'
import { sampleFamily } from './sampleFamily'
import { createSearch } from './search'
import type { Person } from './types'

const search = createSearch(sampleFamily.persons)
const found = (query: string) => [...(search(query) ?? [])]

describe('createSearch', () => {
  it('ignores case, diacritics and the order of the words (AC2)', () => {
    const sarka = createSearch([{ id: 'sarka', firstName: 'Šárka', lastName: 'Smyšlená' }])

    for (const query of ['SARKA', 'šárka', 'smyslena sar', '  Sar   SMYŠ ']) {
      expect(sarka(query)).toEqual(new Set(['sarka']))
    }
  })

  it('wants every word', () => {
    expect(found('vzorny karel')).toContain('karel')
    expect(found('karel neexistuje')).toEqual([])
  })

  it('does not search places, occupations, notes or the text for a nameless person (AC3)', () => {
    for (const query of ['vzorov', 'kovář', 'vyučil', 'neznámé', '1913']) expect(found(query)).toEqual([])
    expect(createSearch([{ id: 'x' }])('neznam')).toEqual(new Set())
  })

  it('has nothing to search for without a word (AC5)', () => {
    for (const query of ['', '   ', '\u0301']) expect(search(query)).toBeNull()
  })

  it('finds by the birth surname, also together with the other names (story 017)', () => {
    for (const query of ['MODELOVA', 'marie model', 'modelova vzorna']) expect(found(query)).toEqual(['marie'])
    expect(found('pomyslny radim')).toEqual(['radim'])
  })

  it('searches a first or a last name alone', () => {
    const persons: Person[] = [
      { id: 'a', firstName: 'Ada' },
      { id: 'b', lastName: 'Adamová' },
    ]

    expect(createSearch(persons)('ada')).toEqual(new Set(['a', 'b']))
  })
})
