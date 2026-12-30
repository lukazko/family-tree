import { describe, expect, it } from 'vitest'
import { layoutTree } from './layout'
import { checkRelations, partnerGroups, ringMember, type RelationProblem } from './rules'
import { sampleFamily } from './sampleFamily'
import type { Child, FamilyData, Union } from './types'

const IDS = ['a', 'b', 'c', 'd', 'e', 'f']

const family = (...unions: [Union['partners'], (string | Child)[]?][]): FamilyData => ({
  version: 1,
  persons: IDS.map((id) => ({ id })),
  unions: unions.map(([partners, children = []], i) => ({
    id: `u${i}`,
    partners,
    children: children.map((child) => (typeof child === 'string' ? { id: child, type: 'biological' } : child)),
  })),
})

describe('checkRelations', () => {
  it('accepts the sample family', () => {
    expect(checkRelations(sampleFamily)).toBeUndefined()
  })

  it('accepts biological and adoptive parents of one child and two partners of one person', () => {
    const data = family([['a', 'b'], ['c']], [['d', 'a'], [{ id: 'c', type: 'adopted' }]])

    expect(checkRelations(data)).toBeUndefined()
  })

  it.each<[string, FamilyData, RelationProblem, string[]]>([
    ['the same partner twice', family([['a', 'a']]), 'repeatedInUnion', ['a']],
    ['the same child twice', family([['a'], ['b', 'b']]), 'repeatedInUnion', ['b']],
    ['a partner as their own child', family([['a', 'b'], ['a']]), 'repeatedInUnion', ['a']],
    ['two biological pairs of parents', family([['a'], ['c']], [['b'], ['c']]), 'parentsTwice', ['c']],
    ['somebody being their own ancestor', family([['a'], ['b']], [['b'], ['a']]), 'ownAncestor', ['a', 'b']],
    ['a longer circle of descent', family([['a'], ['b']], [['b'], ['c']], [['c'], ['a']]), 'ownAncestor', ['a', 'b', 'c']],
    ['the same couple twice', family([['a', 'b']], [['b', 'a']]), 'repeatedCouple', ['a', 'b']],
    ['a ring of partners', family([['a', 'b']], [['b', 'c']], [['c', 'a']]), 'partnerRing', ['a', 'b', 'c']],
    ['a partner descending from another', family([['a', 'b'], ['c']], [['b', 'c']]), 'partnerDescendant', ['c']],
    // Nobody descends from their partner, yet each couple would be above the other.
    ['two couples above each other', family([['a'], ['c']], [['d'], ['b']], [['a', 'b']], [['c', 'd']]), 'partnerDescendant', ['b', 'c']],
  ])('finds %s and names somebody concerned', (_, data, code, concerned) => {
    const error = checkRelations(data)

    expect(error?.code).toBe(code)
    expect(concerned).toContain(error?.personId)
  })

  it('accepts three and more partners, also of partners', () => {
    const data = family([['a', 'b']], [['c', 'a']], [['a', 'd']], [['b', 'e']], [['b', 'f']])

    expect(checkRelations(data)).toBeUndefined()
  })

  it.each<[string, FamilyData, RelationProblem, string[]]>([
    // d has one partner and a four, none of them in the ring.
    ['a ring beside many partners', family([['a', 'd']], [['a', 'b']], [['b', 'c']], [['c', 'a']], [['a', 'e']]), 'partnerRing', ['a', 'b', 'c']],
    ['the same couple with many partners', family([['a', 'b']], [['a', 'c']], [['a', 'd']], [['d', 'a']]), 'repeatedCouple', ['a', 'd']],
    ['a partner descending from one of many', family([['a', 'b'], ['e']], [['a', 'c']], [['a', 'd']], [['d', 'e']]), 'partnerDescendant', ['e']],
  ])('still finds %s', (_, data, code, concerned) => {
    const error = checkRelations(data)

    expect(error?.code).toBe(code)
    expect(concerned).toContain(error?.personId)
  })

  it('names somebody on the circle, not a descendant of it', () => {
    const data = family([['b'], ['c']], [['c'], ['b', 'a']])

    expect(['b', 'c']).toContain(checkRelations(data)?.personId)
  })
})

describe('partnerGroups', () => {
  it('lists a chain of partners in its order and leaves a ring out', () => {
    const data = family([['b', 'a']], [['b', 'c']], [['d', 'e']], [['e', 'f']], [['f', 'd']])

    expect(partnerGroups(data)).toEqual([['a', 'b', 'c']])
    expect(['d', 'e', 'f']).toContain(ringMember(data.unions))
  })
})

describe('agreement with the layout', () => {
  // Small deterministic generator, so that a failure can be repeated.
  function* random(seed: number) {
    for (;;) {
      seed = (seed * 48271) % 2147483647
      yield seed / 2147483647
    }
  }

  it('lays out exactly the families that pass the check', async () => {
    const numbers = random(7)
    const below = (limit: number) => Math.floor((numbers.next().value as number) * limit)
    const pick = () => IDS[below(IDS.length)]
    let accepted = 0
    let rejected = 0

    for (let i = 0; i < 1500; i++) {
      const data = family(
        ...Array.from({ length: 1 + below(4) }, (): [Union['partners'], Child[]] => [
          below(4) === 0 ? [pick()] : [pick(), pick()],
          Array.from({ length: below(3) }, () => ({ id: pick(), type: below(4) === 0 ? 'adopted' : 'biological' })),
        ]),
      )
      const error = checkRelations(data)
      // These two are faults of the data; the layout does not look for them.
      if (error?.code === 'repeatedInUnion' || error?.code === 'parentsTwice') continue
      if (error) {
        rejected++
        await expect(layoutTree(data), JSON.stringify(data.unions)).rejects.toThrow()
      } else {
        accepted++
        await expect(layoutTree(data), JSON.stringify(data.unions)).resolves.toBeDefined()
      }
    }
    expect(Math.min(accepted, rejected)).toBeGreaterThan(50)
  }, 60_000)
})
