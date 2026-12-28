import { describe, expect, it } from 'vitest'
import type { ParentType, Relation } from './addRelative'
import { dissolvePartnership, removeParent, type RelationChange } from './editRelations'
import { layoutTree } from './layout'
import { linkRelative, singleParent, type Link, type LinkProblem } from './linkRelative'
import { MAX_BYTES, parseFamily } from './parse'
import { relativesOf } from './relatives'
import { serializeFamily } from './serialize'
import type { FamilyData, Union } from './types'

const family = (ids: string, ...unions: Union[]): FamilyData => ({
  version: 1,
  persons: ids.split(' ').map((id) => ({ id, firstName: id })),
  unions,
})

const kids = (...ids: string[]) => ids.map((id) => ({ id, type: 'biological' as const }))

const partner: Relation = { kind: 'partner', married: '' }
const parent = (type: ParentType = 'biological', married = ''): Relation => ({ kind: 'parent', type, married })
const child = (unionId: string | null | undefined = null, type: ParentType = 'biological', married = ''): Relation => ({
  kind: 'child',
  type,
  unionId,
  married,
})

let next = 0
const link = (data: FamilyData, id: string, other: string, relation: Relation): Link => {
  const before = structuredClone(data)
  const result = linkRelative(data, id, other, relation, () => `new${++next}`)
  expect(data).toEqual(before)
  return result
}

// An allowed result can be opened again and laid out.
const linked = async (data: FamilyData, id: string, other: string, relation: Relation) => {
  const result = link(data, id, other, relation)
  if (!result.ok) throw new Error(result.error.code)
  expect(parseFamily(JSON.parse(serializeFamily(result.data))).ok).toBe(true)
  await layoutTree(result.data)
  return result
}

const refused = (data: FamilyData, id: string, other: string, relation: Relation): LinkProblem => {
  const result = link(data, id, other, relation)
  if (result.ok) throw new Error('allowed')
  return result.error
}

const unionsOf = (data: FamilyData) =>
  data.unions.map(({ partners, children, married }) => ({
    partners,
    children: children.map(({ id }) => id),
    ...(married && { married }),
  }))

describe('partners', () => {
  it('make a union without children, with a date or without (AC3)', async () => {
    const data = family('a b c', { id: 'u', partners: ['a'], children: kids('c') })

    const plain = await linked(data, 'a', 'b', partner)
    expect(unionsOf(plain.data)).toEqual([
      { partners: ['a'], children: ['c'] },
      { partners: ['a', 'b'], children: [] },
    ])
    expect(plain.offersDate).toBe(true)

    const dated = await linked(data, 'a', 'b', { kind: 'partner', married: '5/2001' })
    expect(dated.data.unions[1].married).toBe('2001-05')
    expect(dated.data.persons).toBe(data.persons)
  })

  it('are refused when already partners, crowded, in a ring or descendants (AC11)', () => {
    const data = family(
      'a b c d e f g',
      { id: 'u', partners: ['a', 'b'], children: kids('c') },
      { id: 'v', partners: ['b', 'd'], children: [] },
      { id: 'w', partners: ['c', 'e'], children: kids('f') },
    )

    expect(refused(data, 'a', 'b', partner)).toEqual({ code: 'alreadyPartners', ids: ['a', 'b'] })
    expect(refused(data, 'b', 'g', partner)).toEqual({ code: 'thirdPartner', personId: 'b' })
    expect(refused(data, 'g', 'b', partner)).toEqual({ code: 'thirdPartner', personId: 'b' })
    expect(refused(data, 'a', 'd', partner)).toEqual({ code: 'partnerRing' })
    for (const [first, second] of [
      ['a', 'c'],
      ['f', 'a'],
      // Through the partnership of e.
      ['a', 'e'],
    ]) {
      expect(refused(data, first, second, partner)).toEqual({ code: 'partnerDescendant' })
    }
  })
})

describe('a child without parents of the type', () => {
  it('is linked from the parent with a partner or without, as either type (AC4)', async () => {
    const data = family('a b c d', { id: 'u', partners: ['a', 'b'], married: '1970', children: kids('c') })

    const both = await linked(data, 'a', 'd', child('u', 'adopted'))
    expect(both.data.unions[0].children).toEqual([...kids('c'), { id: 'd', type: 'adopted' }])
    expect(both.offersDate).toBe(false)

    const alone = await linked(data, 'a', 'd', child(null))
    expect(unionsOf(alone.data)[1]).toEqual({ partners: ['a'], children: ['d'] })
  })

  it('gets that parent only and becomes a full sibling of the other such children (AC5)', async () => {
    const data = family('a b c', { id: 'u', partners: ['a'], children: kids('b') })

    for (const result of [await linked(data, 'c', 'a', parent()), await linked(data, 'a', 'c', child(null))]) {
      expect(unionsOf(result.data)).toEqual([{ partners: ['a'], children: ['b', 'c'] }])
      expect(relativesOf(result.data, 'c').siblings).toMatchObject([{ half: false }])
    }
  })

  it('needs the other parent to be chosen', () => {
    expect(refused(family('a b'), 'a', 'b', { kind: 'child', type: 'biological', unionId: undefined })).toEqual({ code: 'noPartnerChosen' })
  })
})

describe('a second parent', () => {
  // p has two children alone, a date from the file and a partner q who has nothing to do with them.
  const data = family('p q c d x', { id: 'u', partners: ['p'], married: '1960', children: kids('c', 'd') })

  it('is the same from the child and from the parent and only for that child (AC6, AC7)', async () => {
    const fromChild = await linked(data, 'c', 'q', parent('biological', '1961'))
    const fromParent = await linked(data, 'q', 'c', child(undefined, 'biological', '1961'))

    expect(unionsOf(fromChild.data)).toEqual(unionsOf(fromParent.data))
    expect(unionsOf(fromChild.data)).toEqual([
      { partners: ['p'], children: ['d'], married: '1960' },
      { partners: ['p', 'q'], children: ['c'], married: '1961' },
    ])
    expect(fromChild.second).toEqual({ parentId: 'q', besideId: 'p', newCouple: true })
    expect(fromChild.offersDate).toBe(true)
  })

  it('turns the union of an only child into that of the couple and keeps its date', async () => {
    const one = family('p q c', { id: 'u', partners: ['p'], married: '1960', children: kids('c') })
    const result = await linked(one, 'c', 'q', parent('biological', '1999'))

    expect(result.data.unions).toEqual([{ id: 'u', partners: ['p', 'q'], married: '1960', children: kids('c') }])
    expect(result.offersDate).toBe(false)

    const undated = family('p q c', { id: 'u', partners: ['p'], children: kids('c') })
    expect((await linked(undated, 'c', 'q', parent('biological', '1999'))).data.unions[0].married).toBe('1999')
  })

  it('puts the child among the common children of partners (AC8)', async () => {
    const couple = family(
      'p q c d',
      { id: 'u', partners: ['p'], children: kids('c') },
      { id: 'v', partners: ['p', 'q'], married: '1950', children: kids('d') },
    )
    const result = await linked(couple, 'c', 'q', parent('biological', '1999'))

    expect(result.data.unions).toEqual([{ id: 'v', partners: ['p', 'q'], married: '1950', children: kids('d', 'c') }])
    expect(result.second).toEqual({ parentId: 'q', besideId: 'p', newCouple: false })
    expect(result.offersDate).toBe(false)
  })

  it('keeps a dated union without a partner and children, beside an existing couple', async () => {
    const couple = family(
      'p q c',
      { id: 'u', partners: ['p'], married: '1940', children: kids('c') },
      { id: 'v', partners: ['p', 'q'], children: [] },
    )

    expect(unionsOf((await linked(couple, 'c', 'q', parent())).data)).toEqual([
      { partners: ['p'], children: [], married: '1940' },
      { partners: ['p', 'q'], children: ['c'] },
    ])
  })

  it('takes the child out of its own group when there are more such groups', async () => {
    const groups = family(
      'p q c d',
      { id: 'u', partners: ['p'], children: kids('c') },
      { id: 'v', partners: ['p'], children: kids('d') },
    )

    expect(unionsOf((await linked(groups, 'd', 'q', parent())).data)).toEqual([
      { partners: ['p'], children: ['c'] },
      { partners: ['p', 'q'], children: ['d'] },
    ])
  })

  it('can be one of the two partners of the first parent (AC13)', async () => {
    const crowded = family(
      'p q r c',
      { id: 'u', partners: ['p', 'q'], children: [] },
      { id: 'v', partners: ['p', 'r'], children: [] },
      { id: 'w', partners: ['p'], children: kids('c') },
    )

    expect(unionsOf((await linked(crowded, 'c', 'r', parent())).data)[1]).toEqual({
      partners: ['p', 'r'],
      children: ['c'],
    })
  })

  it('knows the only parent there is', () => {
    expect(singleParent(data, 'c', 'biological')).toBe('p')
    expect(singleParent(data, 'c', 'adopted')).toBeUndefined()
    expect(singleParent(data, 'q', 'biological')).toBeUndefined()
  })
})

describe('refused parents and children (AC12)', () => {
  const data = family(
    'a b c d e f g h',
    { id: 'u', partners: ['a', 'b'], children: [...kids('c'), { id: 'd', type: 'adopted' }] },
    { id: 'v', partners: ['c'], children: kids('e') },
    { id: 'w', partners: ['f', 'g'], children: [] },
    { id: 'x', partners: ['f', 'h'], children: [] },
  )
  // Both directions give the same reason.
  const both = (childId: string, parentId: string, type: ParentType) => {
    const fromChild = refused(data, childId, parentId, parent(type))
    expect(refused(data, parentId, childId, child(null, type))).toEqual(fromChild)
    return fromChild
  }

  it('when the relation exists or the child has two parents of the type', () => {
    expect(both('c', 'a', 'biological')).toEqual({ code: 'alreadyChild', childId: 'c', parentId: 'a' })
    expect(both('c', 'a', 'adopted')).toEqual({ code: 'alreadyChild', childId: 'c', parentId: 'a' })
    expect(both('c', 'h', 'biological')).toEqual({ code: 'twoParents', childId: 'c', type: 'biological' })
    expect(both('d', 'h', 'adopted')).toEqual({ code: 'twoParents', childId: 'd', type: 'adopted' })
  })

  it('when somebody would be their own ancestor', () => {
    expect(both('a', 'e', 'biological')).toEqual({ code: 'ownAncestor', descendantId: 'e', ancestorId: 'a' })
    expect(both('a', 'c', 'adopted')).toEqual({ code: 'ownAncestor', descendantId: 'c', ancestorId: 'a' })
  })

  it('when the parents could not be partners', () => {
    // g as the second parent beside c would not make a ring, f already has two partners.
    expect(both('e', 'f', 'biological')).toEqual({ code: 'thirdPartner', personId: 'f' })
    // a is the grandparent of e, whose only parent is c.
    expect(both('e', 'a', 'biological')).toEqual({ code: 'partnerDescendant' })
  })

  it('when the chosen partner is the parent already or is the child', () => {
    const other = family(
      'a b c',
      { id: 'u', partners: ['a', 'b'], children: [] },
      { id: 'v', partners: ['b'], children: kids('c') },
    )

    expect(refused(other, 'a', 'c', child('u', 'adopted'))).toEqual({
      code: 'alreadyParent',
      childId: 'c',
      parentId: 'b',
    })
    expect(refused(other, 'a', 'b', child('u'))).toEqual({ code: 'partnerDescendant' })
    expect(refused(other, 'a', 'b', child(null))).toEqual({ code: 'partnerDescendant' })
  })

  it('when the file would be too large to open', () => {
    const large = family('a b')
    large.persons[0].notes = ''
    // Fills the limit exactly, even written without indentation.
    large.persons[0].notes = 'x'.repeat(MAX_BYTES - new TextEncoder().encode(JSON.stringify(large)).length)

    expect(refused(large, 'a', 'b', partner)).toEqual({ code: 'tooLarge' })
  })
})

// Who is related to whom, without the ids of unions and the order of equals.
const relations = (data: FamilyData) =>
  data.persons.map(({ id }) => {
    const { parents, siblings, partnerships } = relativesOf(data, id)
    const sorted = (items: unknown[]) => items.map((item) => JSON.stringify(item)).sort()
    return {
      id,
      parents: sorted(parents.map((group) => [group.adopted, group.parents.map((one) => one.id).sort()])),
      siblings: sorted(siblings.map(({ person, half }) => [person.id, half])),
      partnerships: sorted(
        partnerships
          .filter(({ partner: other, children }) => other || children.length > 0)
          .map(({ partner: other, married, children }) => [
            other?.id,
            married,
            sorted(children.map(({ person, adopted }) => [person.id, adopted])),
          ]),
      ),
    }
  })

describe('restoring what was removed (AC9)', () => {
  const data = family(
    'a b c d e f g h',
    { id: 'u', partners: ['a', 'b'], married: '1970', children: [...kids('c', 'd'), { id: 'e', type: 'adopted' }] },
    { id: 'v', partners: ['c'], children: kids('f') },
    { id: 'w', partners: ['d', 'g'], children: [] },
  )
  const unwrap = (change: RelationChange) => {
    if (!change.ok) throw new Error(change.error)
    return change.data
  }
  const restored = async (removed: FamilyData, id: string, other: string, relation: Relation) =>
    expect(relations((await linked(removed, id, other, relation)).data)).toEqual(relations(data))

  it.each([
    ['c', 'a', 'biological'],
    ['c', 'b', 'biological'],
    ['e', 'a', 'adopted'],
  ] as const)('one parent of %s', async (childId, parentId, type) => {
    const removed = unwrap(removeParent(data, 'u', childId, parentId))

    await restored(removed, childId, parentId, parent(type))
    await restored(removed, parentId, childId, child(null, type))
  })

  it('the only parent', async () => {
    const removed = unwrap(removeParent(data, 'v', 'f', 'c'))

    await restored(removed, 'f', 'c', parent())
    await restored(removed, 'c', 'f', child(null))
  })

  it('a partnership', async () => {
    await restored(unwrap(dissolvePartnership(data, 'w')), 'd', 'g', partner)
  })
})
