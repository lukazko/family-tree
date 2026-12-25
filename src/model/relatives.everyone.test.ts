import { describe, expect, it } from 'vitest'
import { relativesOf } from './relatives'
import { sampleFamily } from './sampleFamily'
import type { Person } from './types'

const { persons, unions } = sampleFamily
const ids = (list: Person[]) => list.map((person) => person.id).sort()
const unique = (list: string[]) => [...new Set(list)].sort()
const parentsOf = (id: string) =>
  unions.filter((union) => union.children.some((child) => child.id === id)).flatMap((union) => union.partners)

// The definitions of the story, written independently of the implementation.
describe('relativesOf, checked for everyone in the sample family (AC6-AC10)', () => {
  it.each(persons.map(({ id }) => id))('%s', (id) => {
    const found = relativesOf(sampleFamily, id)
    const own = unions.filter((union) => union.partners.includes(id))
    const mine = parentsOf(id)
    const siblings = persons.filter((other) => other.id !== id && parentsOf(other.id).some((p) => mine.includes(p)))

    expect(ids(found.parents.flatMap((group) => group.parents))).toEqual(unique(mine))
    expect(ids(found.siblings.map((sibling) => sibling.person))).toEqual(ids(siblings))
    for (const { person, half } of found.siblings) {
      const sameUnion = unions.some((union) =>
        [id, person.id].every((wanted) => union.children.some((child) => child.id === wanted)),
      )
      expect(half, person.id).toBe(!sameUnion)
    }
    expect(found.partnerships.map((union) => union.unionId).sort()).toEqual(unique(own.map((union) => union.id)))
    for (const partnership of found.partnerships) {
      const union = own.find((candidate) => candidate.id === partnership.unionId)!
      expect(partnership.partner?.id).toBe(union.partners.find((partner) => partner !== id))
      expect(partnership.married).toBe(union.married)
      expect(
        partnership.children.map((child) => `${child.person.id} ${child.adopted ? 'adopted' : 'biological'}`).sort(),
      ).toEqual(union.children.map((child) => `${child.id} ${child.type}`).sort())
    }
  })
})
