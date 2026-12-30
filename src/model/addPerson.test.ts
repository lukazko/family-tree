import { describe, expect, it } from 'vitest'
import { addPerson, emptyInput, isBlank, normalizeDate, type PersonInput } from './addPerson'
import { MAX_BYTES, MAX_PERSONS, parseFamily } from './parse'
import { sampleFamily } from './sampleFamily'
import { serializeFamily } from './serialize'
import type { FamilyData } from './types'

const input = (values: Partial<PersonInput>): PersonInput => ({ ...emptyInput, ...values })

const added = (family: FamilyData | undefined, values: Partial<PersonInput>, newId?: () => string) => {
  const result = addPerson(family, input(values), newId)
  if (!result.ok) throw new Error(result.error)
  return result
}

const many = (count: number): FamilyData => ({
  version: 1,
  persons: Array.from({ length: count }, (_, i) => ({ id: `p${i}`, firstName: 'A' })),
  unions: [],
})

describe('normalizeDate', () => {
  it.each([
    ['2. 4. 1915', '1915-04-02'],
    ['2.4.1915', '1915-04-02'],
    [' 02. 04. 1915 ', '1915-04-02'],
    ['5/1921', '1921-05'],
    ['1921', '1921'],
    ['1921-05', '1921-05'],
    ['1915-04-02', '1915-04-02'],
    ['asi 1890', 'about 1890'],
    ['Asi 5/1921', 'about 1921-05'],
    ['asi 2. 4. 1915', 'about 1915-04-02'],
    ['about 1890', 'about 1890'],
    ['31. 2. 1920', '1920-02-31'],
  ])('converts "%s" to "%s"', (typed, stored) => {
    expect(normalizeDate(typed)).toBe(stored)
  })

  it.each(['jaro 1920', 'asi jaro 1920', '13/1921', '32. 1. 1920', '0. 1. 1920', '1915-13-02', '2. 4. 15', ''])(
    'keeps "%s" as typed, only trimmed',
    (typed) => {
      expect(normalizeDate(` ${typed} `)).toBe(typed)
    },
  )
})

describe('isBlank', () => {
  it('ignores spaces and notices any filled field', () => {
    expect(isBlank(input({ firstName: '  ', notes: '\n' }))).toBe(true)
    expect(isBlank(input({ sex: 'F' }))).toBe(false)
    expect(isBlank(input({ deathPlace: 'x' }))).toBe(false)
  })
})

describe('addPerson', () => {
  it('adds one person at the end without touching the others or the input', () => {
    const before = structuredClone(sampleFamily)
    const { data, id } = added(sampleFamily, { firstName: 'Nová' })

    expect(sampleFamily).toEqual(before)
    expect(data.persons).toEqual([...before.persons, { id, firstName: 'Nová' }])
    expect(data.unions).toEqual(before.unions)
  })

  it('starts a new family without a previous one', () => {
    const { data, id } = added(undefined, { lastName: 'Zkušební' })

    expect(data).toEqual({ version: 1, persons: [{ id, lastName: 'Zkušební' }], unions: [] })
  })

  it('never reuses an id of the family', () => {
    const ids = ['p0', 'p1', 'fresh']

    expect(added(many(2), { firstName: 'B' }, () => ids.shift()!).id).toBe('fresh')
    expect(added(many(1), { firstName: 'B' }).id).not.toBe(added(many(1), { firstName: 'B' }).id)
  })

  it('stores all fields trimmed', () => {
    const { data, id } = added(undefined, {
      firstName: ' Jan ',
      lastName: ' Zkušební ',
      sex: 'M',
      birthDate: ' 2. 4. 1915 ',
      birthPlace: ' Brno ',
      deathDate: 'asi 1990',
      deathPlace: 'Praha',
      occupation: ' tesař ',
      notes: ' první\ndruhý ',
    })

    expect(data.persons[0]).toStrictEqual({
      id,
      firstName: 'Jan',
      lastName: 'Zkušební',
      sex: 'M',
      birth: { date: '1915-04-02', place: 'Brno' },
      death: { date: 'about 1990', place: 'Praha' },
      occupation: 'tesař',
      notes: 'první\ndruhý',
    })
  })

  it('leaves out empty fields and events', () => {
    const { data, id } = added(undefined, { firstName: 'Jan', lastName: '  ', birthPlace: ' ', deathPlace: 'Brno' })

    expect(data.persons[0]).toStrictEqual({ id, firstName: 'Jan', death: { place: 'Brno' } })
  })

  it('stores the birth surname trimmed, also one equal to the last name, and leaves out a blank one (story 017)', () => {
    const { data, id } = added(undefined, { lastName: 'Zkušební', birthSurname: '  Zkušební  ' })
    expect(data.persons[0]).toStrictEqual({ id, lastName: 'Zkušební', birthSurname: 'Zkušební' })

    const blank = added(undefined, { firstName: 'Jan', birthSurname: '   ' })
    expect(blank.data.persons[0]).toStrictEqual({ id: blank.id, firstName: 'Jan' })
  })

  it('is not satisfied by a birth surname alone (story 017)', () => {
    expect(addPerson(undefined, input({ birthSurname: 'Modelová' }))).toEqual({ ok: false, error: 'noName' })
    expect(isBlank(input({ birthSurname: 'Modelová' }))).toBe(false)
  })

  it('requires a first or a last name', () => {
    expect(addPerson(undefined, input({ firstName: '  ', occupation: 'x' }))).toEqual({ ok: false, error: 'noName' })
  })

  it('gives a family that can be saved and read back unchanged', () => {
    const { data } = added(sampleFamily, { firstName: '<b>x</b>', birthDate: 'jaro 1920' })
    const saved = serializeFamily(data)
    const read = parseFamily(JSON.parse(saved))

    expect(read.ok && read.data).toEqual(data)
    expect(read.ok && serializeFamily(read.data)).toBe(saved)
    expect(data.version).toBe(1)
  })

  it('stops at the limit of persons', () => {
    const last = added(many(MAX_PERSONS - 1), { firstName: 'B' })

    expect(parseFamily(last.data).ok).toBe(true)
    expect(addPerson(last.data, input({ firstName: 'C' }))).toEqual({ ok: false, error: 'tooManyPersons' })
  })

  it('stops at the size of a file that could not be opened, counted in bytes', () => {
    // Near the limit the file is written without spaces.
    const empty = JSON.stringify(added(undefined, { firstName: 'A', notes: 'x' }, () => 'id').data)
    const room = MAX_BYTES - new TextEncoder().encode(empty).length + 1

    expect(addPerson(undefined, input({ firstName: 'A', notes: 'x'.repeat(room) }), () => 'id').ok).toBe(true)
    for (const notes of ['x'.repeat(room + 1), 'ž'.repeat(room / 2 + 1)]) {
      expect(addPerson(undefined, input({ firstName: 'A', notes }), () => 'id')).toEqual({ ok: false, error: 'tooLarge' })
    }
  })
})
