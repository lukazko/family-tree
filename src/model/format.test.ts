import { describe, expect, it } from 'vitest'
import { fullName, lifeYears, nameLines, truncate } from './format'
import type { Person } from './types'

const dated = (birth?: string, death?: string): Person => ({
  id: 'p',
  ...(birth && { birth: { date: birth } }),
  ...(death && { death: { date: death } }),
})

describe('names', () => {
  it('uses whatever part of the name is known', () => {
    expect(fullName({ id: 'p', firstName: 'Jan', lastName: 'Vzorný' }, '?')).toBe('Jan Vzorný')
    expect(fullName({ id: 'p', lastName: 'Vzorný', firstName: '' }, '?')).toBe('Vzorný')
    expect(nameLines({ id: 'p', firstName: 'Jan' }, '?')).toEqual(['Jan'])
  })

  it('falls back to the placeholder when both are missing', () => {
    expect(fullName({ id: 'p' }, 'Neznámé jméno')).toBe('Neznámé jméno')
    expect(nameLines({ id: 'p', firstName: '', lastName: '' }, 'Neznámé jméno')).toEqual(['Neznámé jméno'])
  })

  it('truncates only what is too long', () => {
    expect(truncate('abcde', 5)).toBe('abcde')
    expect(truncate('abcdef', 5)).toBe('abcd…')
    expect(truncate('abc def', 5)).toBe('abc…')
  })
})

describe('lifeYears', () => {
  it.each([
    [dated('1921-05-02', '1990'), '1921 – 1990'],
    [dated('1921-05'), '* 1921'],
    [dated(undefined, '1990'), '† 1990'],
    [dated(), ''],
    [dated('about 1890', '1961'), 'asi 1890 – 1961'],
    [dated('unreadable'), ''],
  ])('formats %j', (person, expected) => {
    expect(lifeYears(person, 'asi')).toBe(expected)
  })
})
