import { describe, expect, it } from 'vitest'
import { layoutTree } from './layout'
import { MAX_PERSONS, parseFamily, type ParseError } from './parse'
import { sampleFamily } from './sampleFamily'
import { serializeFamily } from './serialize'

const file = (persons: unknown[] = [{ id: 'a' }, { id: 'b' }], unions: unknown[] = []) => ({
  version: 1,
  persons,
  unions,
})

const union = (extra: object = {}) => ({ id: 'u', partners: ['a'], children: [], ...extra })

const errorOf = (value: unknown) => {
  const result = parseFamily(value)
  return result.ok ? undefined : result.error
}

const dataOf = (value: unknown) => {
  const result = parseFamily(value)
  if (!result.ok) throw new Error(JSON.stringify(result.error))
  return result.data
}

describe('parseFamily', () => {
  it('accepts a person with nothing but an id', () => {
    expect(dataOf(file([{ id: 'a' }]))).toEqual({ version: 1, persons: [{ id: 'a' }], unions: [] })
  })

  it('leaves out empty texts and empty events', () => {
    const person = { id: 'a', firstName: '', sex: '', birth: { date: '', place: '' }, death: {}, notes: '' }

    expect(dataOf(file([person], [union({ married: '' })]))).toStrictEqual({
      version: 1,
      persons: [{ id: 'a' }],
      unions: [{ id: 'u', partners: ['a'], children: [] }],
    })
  })

  it('accepts any text as a date', () => {
    expect(dataOf(file([{ id: 'a', birth: { date: 'na jaře' } }])).persons[0].birth).toEqual({ date: 'na jaře' })
  })

  it.each<[string, unknown, ParseError['code']]>([
    ['a list instead of an object', [], 'structure'],
    ['null', null, 'structure'],
    ['a missing version', { persons: [], unions: [] }, 'noVersion'],
    ['version 2 with new fields', { ...file(), version: 2, extra: 1 }, 'unsupportedVersion'],
    ['the version as a text', { ...file(), version: '1' }, 'unsupportedVersion'],
    ['missing unions', { version: 1, persons: [] }, 'structure'],
    ['persons that are not a list', { ...file(), persons: {} }, 'structure'],
    ['no person', file([]), 'noPersons'],
    ['a person that is a text', file(['a']), 'structure'],
    ['a person without an id', file([{ firstName: 'Jan' }]), 'structure'],
    ['an empty id', file([{ id: '' }]), 'structure'],
    ['a number as a name', file([{ id: 'a', firstName: 1 }]), 'structure'],
    ['null as a text', file([{ id: 'a', notes: null }]), 'structure'],
    ['null as an event', file([{ id: 'a', birth: null }]), 'structure'],
    ['a number as a date', file([{ id: 'a', death: { date: 1990 } }]), 'structure'],
    ['an unknown sex', file([{ id: 'a', sex: 'X' }]), 'structure'],
    ['a union that is a list', file(undefined, [[]]), 'structure'],
    ['a union without an id', file(undefined, [{ partners: ['a'], children: [] }]), 'structure'],
    ['a union without partners', file(undefined, [union({ partners: [] })]), 'structure'],
    ['a union of three', file(undefined, [union({ partners: ['a', 'b', 'a'] })]), 'structure'],
    ['a partner that is not a text', file(undefined, [union({ partners: [1] })]), 'structure'],
    ['a union without children', file(undefined, [{ id: 'u', partners: ['a'] }]), 'structure'],
    ['a child that is a text', file(undefined, [union({ children: ['b'] })]), 'structure'],
    ['a child without a type', file(undefined, [union({ children: [{ id: 'b' }] })]), 'structure'],
    ['a step child', file(undefined, [union({ children: [{ id: 'b', type: 'step' }] })]), 'childType'],
    ['an unknown field of the file', { ...file(), title: 'x' }, 'unknownField'],
    ['an unknown field of a person', file([{ id: 'a', lastname: 'x' }]), 'unknownField'],
    ['an unknown field of an event', file([{ id: 'a', birth: { year: '1' } }]), 'unknownField'],
    ['an unknown field of a union', file(undefined, [union({ divorced: '1' })]), 'unknownField'],
    ['an unknown field of a child', file(undefined, [union({ children: [{ id: 'b', type: 'adopted', x: 1 }] })]), 'unknownField'],
    ['a field called __proto__', JSON.parse('{"version":1,"persons":[{"id":"a","__proto__":1}],"unions":[]}'), 'unknownField'],
    ['a repeated person id', file([{ id: 'a' }, { id: 'a' }]), 'duplicatePersonId'],
    ['a repeated union id', file(undefined, [union(), union()]), 'duplicateUnionId'],
    ['an unknown partner', file(undefined, [union({ partners: ['z'] })]), 'missingPerson'],
    ['an unknown child', file(undefined, [union({ children: [{ id: 'z', type: 'biological' }] })]), 'missingPerson'],
    ['a broken relationship rule', file(undefined, [union({ partners: ['a', 'a'] })]), 'repeatedInUnion'],
  ])('rejects %s', (_, value, code) => {
    expect(errorOf(value)?.code).toBe(code)
  })

  it('says where the fault is, by name or else by id', () => {
    const named = file([{ id: 'a', firstName: 'Jan', lastName: 'Novák', birth: { date: 1 } }])
    expect(errorOf(named)).toEqual({
      code: 'structure',
      place: { kind: 'person', position: 1, name: 'Jan Novák' },
      field: 'birth.date',
    })
    expect(errorOf(file([{ id: 'x9', lastname: 'N' }]))).toEqual({
      code: 'unknownField',
      place: { kind: 'person', position: 1, name: 'x9' },
      field: 'lastname',
    })
    expect(errorOf(file(undefined, [union({ partners: ['z'] })]))).toEqual({
      code: 'missingPerson',
      id: 'z',
      unionId: 'u',
    })
  })

  it('reads the birth surname and treats an empty one as missing (story 017)', () => {
    const { persons } = dataOf(file([{ id: 'a', birthSurname: ' Modelová ' }, { id: 'b', birthSurname: '' }, { id: 'c' }]))

    expect(persons).toStrictEqual([{ id: 'a', birthSurname: ' Modelová ' }, { id: 'b' }, { id: 'c' }])
  })

  it.each([5, null])('rejects the birth surname %s and names the person (story 017)', (birthSurname) => {
    expect(errorOf(file([{ id: 'a', firstName: 'Jan', birthSurname }]))).toEqual({
      code: 'structure',
      place: { kind: 'person', position: 1, name: 'Jan' },
      field: 'birthSurname',
    })
  })

  it('names the person that breaks a relationship rule', () => {
    const data = file(
      [{ id: 'a', firstName: 'Eva' }, { id: 'b' }],
      [union({ children: [{ id: 'a', type: 'biological' }] })],
    )

    expect(errorOf(data)).toEqual({ code: 'repeatedInUnion', name: 'Eva' })
  })

  it(`accepts ${MAX_PERSONS} persons and no more`, () => {
    const persons = (count: number) => Array.from({ length: count }, (_, i) => ({ id: `p${i}` }))

    expect(errorOf(file(persons(MAX_PERSONS)))).toBeUndefined()
    expect(errorOf(file(persons(MAX_PERSONS + 1)))).toEqual({ code: 'tooManyPersons' })
  })

  it('accepts unconnected families and lone persons, which can be shown', async () => {
    const data = dataOf(
      file(
        [{ id: 'a' }, { id: 'b' }, { id: 'c' }, { id: 'd' }, { id: 'e' }],
        [
          union({ children: [{ id: 'b', type: 'biological' }] }),
          { id: 'v', partners: ['c', 'd'], children: [] },
        ],
      ),
    )

    expect((await layoutTree(data)).cards).toHaveLength(5)
  })
})

describe('serializeFamily', () => {
  const text = serializeFamily(sampleFamily)

  it('writes the whole sample family as indented JSON', () => {
    expect(text.startsWith('{\n  "version": 1,\n  "persons": [\n    {\n      "id": "josef",')).toBe(true)
    expect(text.endsWith('}\n')).toBe(true)
    expect(JSON.parse(text)).toStrictEqual(sampleFamily)
  })

  it('gives the same data and the same file after reading it back', () => {
    const data = dataOf(JSON.parse(text))

    expect(data).toStrictEqual(sampleFamily)
    expect(serializeFamily(data)).toBe(text)
  })

  it('keeps every filled field and the order of lists, with a fixed order of fields', () => {
    const full = {
      unions: [
        { children: [{ type: 'adopted', id: 'c' }], married: '1950', partners: ['b', 'a'], id: 'u2' },
        { id: 'u1', partners: ['c'], children: [] },
      ],
      persons: [
        { notes: 'ř\ns <b>', occupation: 'o', death: { place: 'p', date: 'd' }, birth: { date: 'about 1890' }, sex: 'F', birthSurname: 'R', lastName: 'Ž', firstName: 'A', id: 'c' },
        { id: 'b' },
        { id: 'a' },
      ],
      version: 1,
    }
    const saved = serializeFamily(dataOf(full))

    expect(JSON.parse(saved)).toEqual(full)
    expect([...saved.matchAll(/^ {6}"(\w+)"/gm)].map((match) => match[1]).slice(0, 9)).toEqual([
      'id', 'firstName', 'lastName', 'birthSurname', 'sex', 'birth', 'death', 'occupation', 'notes',
    ])
  })
})
