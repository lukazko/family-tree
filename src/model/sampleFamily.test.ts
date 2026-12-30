import { describe, expect, it } from 'vitest'
import { fullName } from './format'
import { sampleFamily } from './sampleFamily'
import type { Person, Union } from './types'

const { persons, unions } = sampleFamily
const byId = new Map(persons.map((person) => [person.id, person]))
const name = (id: string) => fullName(byId.get(id)!, '')
const unionsOf = (id: string): Union[] => unions.filter((union) => union.partners.includes(id))
const parentUnions = (id: string) => unions.filter((union) => union.children.some((child) => child.id === id))
const find = (predicate: (person: Person) => boolean) => persons.find(predicate)!
const named = (firstName: string, lastName: string) =>
  find((person) => person.firstName === firstName && person.lastName === lastName).id
const childIds = (union: Union) => union.children.map((child) => child.id)

describe('sample family', () => {
  it('has 95 to 110 persons and unique ids', () => {
    expect(persons.length).toBeGreaterThanOrEqual(95)
    expect(persons.length).toBeLessThanOrEqual(110)
    const ids = [...persons, ...unions].map((item) => item.id)
    expect(new Set(ids).size).toBe(ids.length)
  })

  it('refers only to existing persons', () => {
    const referenced = unions.flatMap((union) => [...union.partners, ...childIds(union)])
    expect(referenced.filter((id) => !byId.has(id))).toEqual([])
  })

  it('is one connected tree spanning 5 generations', () => {
    const generation = new Map([['josef', 0]])
    const queue = ['josef']
    const visit = (id: string, value: number) => {
      if (generation.has(id)) return
      generation.set(id, value)
      queue.push(id)
    }
    for (const id of queue) {
      const own = generation.get(id)!
      for (const union of unionsOf(id)) {
        union.partners.forEach((partner) => visit(partner, own))
        childIds(union).forEach((child) => visit(child, own + 1))
      }
      for (const union of parentUnions(id)) union.partners.forEach((parent) => visit(parent, own - 1))
    }

    expect(generation.size).toBe(persons.length)
    expect(new Set(generation.values())).toEqual(new Set([0, 1, 2, 3, 4]))
  })

  it('P1, P2: Karel has children with two partners and Anna a son of her own', () => {
    const karel = named('Karel', 'Vzorný')
    const [marie, anna] = [named('Marie', 'Vzorná'), named('Anna', 'Vzorná')]
    for (const partner of [marie, anna]) {
      const shared = unionsOf(karel).find((union) => union.partners.includes(partner))!
      expect(shared.children.length).toBeGreaterThanOrEqual(2)
    }
    const petr = parentUnions(named('Petr', 'Smyšlený'))
    expect(petr).toHaveLength(1)
    expect(petr[0].partners).toContain(anna)
    expect(petr[0].partners).not.toContain(karel)
  })

  it('P3, P4: adoptions', () => {
    const eva = parentUnions(named('Eva', 'Vzorná'))
    expect(eva).toHaveLength(1)
    expect(eva[0].partners).toHaveLength(2)
    expect(eva[0].children.find((child) => child.id === 'eva')!.type).toBe('adopted')

    const david = named('David', 'Vzorný')
    const types = parentUnions(david).map((union) => ({
      parents: union.partners.length,
      type: union.children.find((child) => child.id === david)!.type,
    }))
    expect(types).toContainEqual({ parents: 1, type: 'biological' })
    expect(types).toContainEqual({ parents: 2, type: 'adopted' })
  })

  it('P5: Božena is the only known parent of Alois', () => {
    const [union] = parentUnions(named('Alois', 'Vzorný'))
    expect(union.partners.map(name)).toEqual(['Božena Vzorná'])
  })

  it('P6: incomplete data', () => {
    expect(persons.some((person) => !person.firstName && person.lastName)).toBe(true)
    expect(persons.some((person) => !person.birth && !person.death)).toBe(true)
    expect(persons.some((person) => !person.birth && person.death)).toBe(true)
    expect(persons.some((person) => person.birth?.date === '1921-05')).toBe(true)
    expect(byId.get(named('Josef', 'Vzorný'))!.birth?.date).toBe('about 1890')
  })

  it('P7, P8: a long name and a name looking like HTML', () => {
    expect(persons.some((person) => fullName(person, '').length >= 40)).toBe(true)
    expect(byId.get('ota')).toMatchObject({ firstName: 'Ota', lastName: '<b>Zkouška</b>' })
  })

  it('has fictional birth surnames that repeat no last name (story 017)', () => {
    const born = persons.filter((person) => person.birthSurname)
    expect(born.filter((person) => person.sex === 'F').length).toBeGreaterThanOrEqual(3)
    expect(born.filter((person) => person.sex === 'M').length).toBeGreaterThanOrEqual(1)
    expect(born.some((person) => person.birthSurname!.includes('<'))).toBe(true)
    const lastNames = persons.flatMap((person) => person.lastName ?? [])
    for (const { birthSurname } of born) {
      expect(lastNames.filter((lastName) => birthSurname!.includes(lastName))).toEqual([])
    }
  })

  it('carries the details added for story 003', () => {
    expect(byId.get('karel')).toMatchObject({
      birth: { date: '1913-07-21', place: 'Vzorov' },
      death: { date: '1988-01-15', place: 'Příkladov' },
      occupation: 'kovář',
    })
    expect(byId.get('karel')!.notes!.split('\n')).toHaveLength(2)
    expect(byId.get('anna')).toMatchObject({ birth: { date: '1921-05', place: 'Ukázkov' }, occupation: 'učitelka' })
    expect(byId.get('ota')!.occupation).toBe('<i>tesař</i>')
    const long = byId.get('alzbeta')!.notes!
    expect(long.split('\n').length).toBeGreaterThanOrEqual(40)
    expect(long).toMatch(/(^|\s)\S{100}(\s|$)/)
    expect(long.endsWith('Konec poznámky.')).toBe(true)
  })

  it('P9: a childless couple and partners who never married', () => {
    const couples = unions.filter((union) => union.partners.length === 2)
    expect(couples.some((union) => union.children.length === 0)).toBe(true)
    expect(couples.some((union) => !union.married)).toBe(true)
  })
})
