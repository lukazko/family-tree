import { describe, expect, it } from 'vitest'
import { inputDate, normalizeDate, type PersonInput } from './addPerson'
import { MAX_BYTES, parseFamily } from './parse'
import { serializeFamily } from './serialize'
import type { FamilyData, Person } from './types'
import { toInput, updatePerson } from './updatePerson'

// Texts that the form would trim or convert, as a file may contain them.
const raw: Person = {
  id: 'a',
  firstName: ' Jan ',
  lastName: 'Zkušební',
  sex: 'M',
  birth: { date: '2.4.1915', place: ' Vzorov ' },
  death: { date: 'about 1890-05' },
  occupation: 'tesař\nkovář',
  notes: ' první\r\ndruhý ',
}
const family: FamilyData = { version: 1, persons: [raw, { id: 'b' }], unions: [] }

const update = (data: FamilyData, id: string, values: Partial<PersonInput>) => {
  const initial = toInput(data.persons.find((person) => person.id === id)!)
  return updatePerson(data, id, initial, { ...initial, ...values })
}
const updated = (values: Partial<PersonInput>, data = family, id = 'a') => {
  const result = update(data, id, values)
  if (!result.ok) throw new Error(result.error)
  return result
}

describe('inputDate', () => {
  it.each([
    ['1915-04-02', '2. 4. 1915'],
    ['1921-05', '5/1921'],
    ['1921', '1921'],
    ['about 1890', 'asi 1890'],
    ['about 1890-05', 'asi 5/1890'],
    ['about 1915-04-02', 'asi 2. 4. 1915'],
  ])('writes "%s" as "%s", which converts back', (stored, shown) => {
    expect(inputDate(stored)).toBe(shown)
    expect(normalizeDate(shown)).toBe(stored)
  })

  it.each(['jaro 1920', '1915-13-02', '1915-04-32', '2.4.1915', 'About 1890', ''])('keeps "%s"', (text) => {
    expect(inputDate(text)).toBe(text)
  })
})

describe('updatePerson', () => {
  it('gives back the same family when nothing was changed', () => {
    const result = updated({})

    expect(result.changed).toBe(false)
    expect(result.data).toBe(family)
  })

  it('is not a change to add only spaces that are cut off again', () => {
    const data: FamilyData = { version: 1, persons: [{ id: 'a', firstName: 'Jan' }], unions: [] }

    expect(updated({ firstName: 'Jan ' }, data).changed).toBe(false)
  })

  it('changes only what was touched, byte for byte, without touching the input', () => {
    const before = structuredClone(family)
    const { data, changed } = updated({ notes: ' nové ' })

    expect(changed).toBe(true)
    expect(family).toEqual(before)
    expect(data.persons).toStrictEqual([{ ...raw, notes: 'nové' }, { id: 'b' }])
    expect(data.persons[1]).toBe(family.persons[1])
  })

  it('converts a changed date and keeps the other half of the event', () => {
    const { data } = updated({ birthDate: '5/1921', deathPlace: 'Příkladov' })

    expect(data.persons[0].birth).toStrictEqual({ date: '1921-05', place: ' Vzorov ' })
    expect(data.persons[0].death).toStrictEqual({ date: 'about 1890-05', place: 'Příkladov' })
  })

  it('removes emptied fields and events', () => {
    const { data } = updated({ sex: '', birthDate: '', birthPlace: ' ', occupation: '', deathDate: '' })

    expect(data.persons[0]).toStrictEqual({ id: 'a', firstName: ' Jan ', lastName: 'Zkušební', notes: raw.notes })
    expect(parseFamily(JSON.parse(serializeFamily(data))).ok).toBe(true)
  })

  it('keeps the stored birth surname byte for byte when other fields change (story 017)', () => {
    const data: FamilyData = { version: 1, persons: [{ ...raw, birthSurname: ' Modelová ' }], unions: [] }

    const result = updated({ occupation: 'tesař' }, data).data

    expect(result.persons[0].birthSurname).toBe(' Modelová ')
    expect(serializeFamily(result)).toContain('"birthSurname": " Modelová "')
  })

  it('changes and removes the birth surname (story 017)', () => {
    const changed = updated({ birthSurname: '  Zkouškový  ' }).data
    expect(changed.persons[0]).toStrictEqual({ ...raw, birthSurname: 'Zkouškový' })

    const removed = updated({ birthSurname: ' ' }, changed)
    expect(removed.changed).toBe(true)
    expect(removed.data.persons[0]).toStrictEqual(raw)
  })

  it('does not accept a birth surname in place of a name (story 017)', () => {
    const values = { firstName: '', lastName: '', birthSurname: 'Modelová' }

    expect(update(family, 'a', values)).toEqual({ ok: false, error: 'noName' })
  })

  it('keeps a named person named', () => {
    expect(update(family, 'a', { firstName: ' ', lastName: '' })).toEqual({ ok: false, error: 'noName' })
    expect(updated({ firstName: '' }).data.persons[0].lastName).toBe('Zkušební')
  })

  it('lets a nameless person be edited without a name', () => {
    expect(updated({ occupation: 'tesař' }, family, 'b').data.persons[1]).toStrictEqual({
      id: 'b',
      occupation: 'tesař',
    })
  })

  it('refuses a change after which the file could not be opened', () => {
    expect(update(family, 'a', { notes: 'x'.repeat(MAX_BYTES) })).toEqual({ ok: false, error: 'tooLarge' })
  })
})
