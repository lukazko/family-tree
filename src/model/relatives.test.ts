import { describe, expect, it } from 'vitest'
import { relativesOf } from './relatives'
import { sampleFamily } from './sampleFamily'
import type { FamilyData } from './types'

const of = (id: string) => {
  const { parents, siblings, partnerships } = relativesOf(sampleFamily, id)
  return {
    parents: parents.map((group) => ({ adopted: group.adopted, ids: group.parents.map((person) => person.id) })),
    siblings: siblings.map(({ person, half }) => (half ? `${person.id} half` : person.id)),
    partnerships: partnerships.map(({ partner, married, children }) => ({
      partner: partner?.id,
      married,
      children: children.map((child) => child.person.id),
    })),
  }
}

describe('relativesOf', () => {
  it('collects parents, siblings by age and partnerships by marriage (AC6)', () => {
    expect(of('karel')).toEqual({
      parents: [{ adopted: false, ids: ['josef', 'anezka'] }],
      siblings: ['bozena', 'frantiska', 'vaclav'],
      partnerships: [
        { partner: 'marie', married: '1936', children: ['jan', 'eliska', 'vojtech'] },
        { partner: 'anna', married: '1948', children: ['tomas', 'hana'] },
      ],
    })
    expect(of('anna').partnerships.map((union) => union.partner)).toEqual(['jindrich', 'karel'])
  })

  it('keeps biological and adoptive parents apart (AC7)', () => {
    expect(of('david')).toEqual({
      parents: [
        { adopted: true, ids: ['vojtech', 'zdenka'] },
        { adopted: false, ids: ['hana'] },
      ],
      siblings: ['michal'],
      partnerships: [{ partner: 'monika', married: '2001', children: ['samuel', 'ema', 'kamil'] }],
    })
    expect(of('eva').parents).toEqual([{ adopted: true, ids: ['jan', 'jarmila'] }])
  })

  it('marks half-siblings and leaves out step-siblings (AC8)', () => {
    expect(of('petr').siblings).toEqual(['tomas half', 'hana half'])
    expect(of('tomas').siblings).toEqual(['petr half', 'jan half', 'eliska half', 'vojtech half', 'hana'])
  })

  it('marks an adopted child in its partnership', () => {
    const [union] = relativesOf(sampleFamily, 'jan').partnerships
    expect(union.children.map((child) => [child.person.id, child.adopted])).toEqual([
      ['martin', false],
      ['eva', true],
    ])
  })

  it('knows a single parent (AC9)', () => {
    expect(of('bozena').partnerships).toEqual([{ partner: undefined, married: undefined, children: ['alois'] }])
    expect(of('alois').parents).toEqual([{ adopted: false, ids: ['bozena'] }])
  })

  it('has nothing but the partner for a person with no other relatives (AC10)', () => {
    expect(of('nodates')).toEqual({
      parents: [],
      siblings: [],
      partnerships: [{ partner: 'viktor', married: '2006', children: [] }],
    })
  })

  it('puts undated relatives last in the order of the data', () => {
    const data: FamilyData = {
      version: 1,
      persons: [
        { id: 'parent' },
        { id: 'me' },
        { id: 'x' },
        { id: 'young', birth: { date: '1950' } },
        { id: 'y', birth: { date: 'unknown' } },
        { id: 'old', birth: { date: 'about 1940' } },
      ],
      unions: [
        {
          id: 'u',
          partners: ['parent'],
          children: ['me', 'x', 'young', 'y', 'old'].map((id) => ({ id, type: 'biological' })),
        },
      ],
    }

    expect(relativesOf(data, 'me').siblings.map(({ person }) => person.id)).toEqual(['old', 'young', 'x', 'y'])
  })

  it('works for every person of the sample family', () => {
    for (const person of sampleFamily.persons) {
      const found = relativesOf(sampleFamily, person.id)
      const shown = [
        ...found.parents.flatMap((group) => group.parents),
        ...found.siblings.map((sibling) => sibling.person),
        ...found.partnerships.flatMap((union) => [union.partner, ...union.children.map((child) => child.person)]),
      ]
      expect(shown, person.id).not.toContain(person)
      // Only the partner may be missing.
      expect(shown.filter((relative) => !relative).length, person.id).toBeLessThanOrEqual(1)
    }
  })
})
