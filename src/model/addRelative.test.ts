import { describe, expect, it } from 'vitest'
import { emptyInput } from './addPerson'
import { addRelative, relationOptions, type ParentType, type Relation } from './addRelative'
import { CARD_HEIGHT, CARD_WIDTH, layoutTree } from './layout'
import { MAX_BYTES, MAX_PERSONS, parseFamily } from './parse'
import { serializeFamily } from './serialize'
import type { ChildType, FamilyData, Union } from './types'

const family = (ids: string, unions: Union[]): FamilyData => ({
  version: 1,
  persons: ids.split(' ').map((id) => ({ id, firstName: id })),
  unions,
})
const union = (
  id: string,
  partners: Union['partners'],
  children: [string, ChildType?][] = [],
  married?: string,
): Union => ({
  id,
  partners,
  children: children.map(([child, type = 'biological']) => ({ id: child, type })),
  ...(married && { married }),
})

const input = { ...emptyInput, firstName: 'Nová' }
const ids = () => {
  let number = 0
  return () => `new${++number}`
}

// Every allowed addition must give a file that opens and a tree without overlapping cards.
async function added(data: FamilyData, id: string, relation: Relation): Promise<FamilyData> {
  const before = structuredClone(data)
  const result = addRelative(data, id, input, relation, ids())
  if (!result.ok) throw new Error(result.error)

  expect(data).toEqual(before)
  expect(result.id).toBe('new1')
  expect(result.data.persons).toEqual([...data.persons, { id: 'new1', firstName: 'Nová' }])
  const read = parseFamily(JSON.parse(serializeFamily(result.data)))
  expect(read.ok && read.data).toEqual(result.data)
  const { cards } = await layoutTree(result.data)
  expect(cards).toHaveLength(data.persons.length + 1)
  for (const [i, a] of cards.entries()) {
    for (const b of cards.slice(i + 1)) {
      expect(Math.abs(a.x - b.x) >= CARD_WIDTH || Math.abs(a.y - b.y) >= CARD_HEIGHT, `${a.personId} ${b.personId}`).toBe(
        true,
      )
    }
  }
  return result.data
}

const refused = (data: FamilyData, id: string, relation: Relation) => addRelative(data, id, input, relation, ids())

const parent = (type: ParentType, married = ''): Relation => ({ kind: 'parent', type, married })
const partner = (married = ''): Relation => ({ kind: 'partner', married })
const child = (unionId: string | null | undefined, type: ParentType = 'biological'): Relation => ({
  kind: 'child',
  type,
  unionId,
})

describe.each(['biological', 'adopted'] as const)('a %s parent', (type) => {
  it('starts a union of one parent for somebody without such parents', async () => {
    const data = await added(family('a', []), 'a', parent(type, '1920'))

    // Without a partner there is no marriage to date.
    expect(data.unions).toEqual([union('new2', ['new1'], [['a', type]])])
  })

  it.each([
    ['', undefined],
    ['2. 4. 1915', '1915-04-02'],
    ['5/1921', '1921-05'],
    ['asi 1890', 'about 1890'],
    ['jaro 1920', 'jaro 1920'],
  ])('joins the only one, married "%s"', async (typed, stored) => {
    const start = family('a b c', [union('u', ['c'], [['a', type], ['b', type]])])
    const data = await added(start, 'a', parent(type, typed))

    expect(data.unions).toEqual([union('u', ['c', 'new1'], [['a', type], ['b', type]], stored)])
  })

  it('joins a parent who has a partner and keeps a date from the file', async () => {
    const start = family('a c d', [union('u', ['c'], [['a', type]], '1900'), union('v', ['c', 'd'])])
    const data = await added(start, 'a', parent(type, '1950'))

    expect(data.unions[0]).toEqual(union('u', ['c', 'new1'], [['a', type]], '1900'))
    expect(relationOptions(start, 'a').parent[type]).toMatchObject({ allowed: true, second: { married: '1900' } })
  })

  it('joins a parent who already has two partners', async () => {
    const start = family('a c d e', [union('u', ['c'], [['a', type]]), union('v', ['c', 'd']), union('w', ['c', 'e'])])
    const data = await added(start, 'a', parent(type))

    expect(data.unions[0]).toEqual(union('u', ['c', 'new1'], [['a', type]]))
  })

  it('is refused to two parents', () => {
    const full = family('a c d', [union('u', ['c', 'd'], [['a', type]])])

    expect(relationOptions(full, 'a').parent[type]).toEqual({ allowed: false })
    expect(refused(full, 'a', parent(type))).toEqual({ ok: false, error: 'unsupported' })
  })

  it('does not care about the parents of the other type', async () => {
    const other: ParentType = type === 'biological' ? 'adopted' : 'biological'
    const data = await added(family('a c d', [union('u', ['c', 'd'], [['a', other]])]), 'a', parent(type))

    expect(data.unions[1]).toEqual(union('new2', ['new1'], [['a', type]]))
  })
})

const chain = family('a b c x y', [union('ab', ['a', 'b'], [['x']]), union('bc', ['b', 'c'], [['y']])])

describe('a partner', () => {
  it.each([
    ['somebody alone', family('a', [])],
    ['the parent of a child', family('a x', [union('u', ['a'], [['x']])])],
    ['an end of a chain', chain],
  ])('gets a new union without children with %s', async (_, start) => {
    const data = await added(start, 'a', partner('1. 1. 2000'))

    expect(data.unions).toEqual([...start.unions, union('new2', ['a', 'new1'], [], '2000-01-01')])
  })

  it('can be the third and the fourth one', async () => {
    const third = await added(chain, 'b', partner())
    const fourth = refused(third, 'b', partner())
    if (!fourth.ok) throw new Error(fourth.error)
    const { data } = fourth
    await layoutTree(data)

    expect(data.unions.filter((other) => other.partners.includes('b'))).toHaveLength(4)
  })

  it('counts the other parent of a child as a partner and names children without one', () => {
    const start = family('a x y z', [union('u', ['a', 'x'], [['y']]), union('v', ['a'], [['z']])])

    expect(relationOptions(start, 'a').partner.singleChildren.map((person) => person.id)).toEqual(['z'])
  })
})

describe.each(['biological', 'adopted'] as const)('a %s child', (type) => {
  it('of somebody alone starts a union, and the next one joins it', async () => {
    const first = await added(family('a', []), 'a', child(null, type))

    expect(first.unions).toEqual([union('new2', ['a'], [['new1', type]])])
  })

  it('joins the union without the other parent, the first one of more', async () => {
    const start = family('a b c d', [union('p', ['a', 'b']), union('u', ['a'], [['c']]), union('v', ['a'], [['d']])])
    const data = await added(start, 'a', child(null, type))

    expect(data.unions).toEqual([start.unions[0], union('u', ['a'], [['c'], ['new1', type]]), start.unions[2]])
  })

  it.each(['ab', 'bc', null])('joins the chosen union (%s) of somebody with two partners', async (unionId) => {
    const data = await added(chain, 'b', child(unionId, type))
    const target = data.unions.find((other) => other.children.some((one) => one.id === 'new1'))!

    expect(target.id).toBe(unionId ?? 'new2')
    expect(target.partners).toContain('b')
  })

  it('works for the ends of a chain with and without the partner', async () => {
    for (const [person, unionId] of [['a', 'ab'], ['a', null], ['c', 'bc'], ['c', null]] as const) {
      await added(chain, person, child(unionId, type))
    }
  })
})

describe('addRelative', () => {
  it('asks with whom when nothing was chosen, and takes only unions of the person', () => {
    expect(refused(chain, 'b', child(undefined))).toEqual({ ok: false, error: 'noPartnerChosen' })
    expect(refused(chain, 'a', child('bc'))).toEqual({ ok: false, error: 'unsupported' })
  })

  it('has the rules and limits of adding a person', () => {
    expect(addRelative(chain, 'a', emptyInput, child(null))).toEqual({ ok: false, error: 'noName' })
    const many = family(Array.from({ length: MAX_PERSONS }, (_, i) => `p${i}`).join(' '), [])
    expect(refused(many, 'p0', partner())).toEqual({ ok: false, error: 'tooManyPersons' })
    expect(refused(family('a', []), 'a', partner('x'.repeat(MAX_BYTES)))).toEqual({ ok: false, error: 'tooLarge' })
  })

  it('never reuses an id of a union', () => {
    const next = ['new', 'u', 'free']
    const result = addRelative(family('a b', [union('u', ['a', 'b'])]), 'a', input, partner(), () => next.shift()!)

    expect(result.ok && result.data.unions.map((one) => one.id)).toEqual(['u', 'free'])
  })
})
