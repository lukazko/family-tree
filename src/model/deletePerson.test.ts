import { describe, expect, it } from 'vitest'
import { deletePerson } from './deletePerson'
import { layoutTree } from './layout'
import { parseFamily } from './parse'
import { sampleFamily } from './sampleFamily'
import { serializeFamily } from './serialize'
import type { ChildType, FamilyData, Union } from './types'

const family = (ids: string, unions: Union[]): FamilyData => ({
  version: 1,
  persons: ids.split(' ').map((id) => ({ id })),
  unions,
})
const union = (id: string, partners: Union['partners'], children: string[] = [], married?: string): Union => ({
  id,
  partners,
  children: children.map((child) => ({ id: child, type: 'biological' })),
  ...(married && { married }),
})

// The result must be a file that opens and a tree that can be shown.
async function removed(data: FamilyData, id: string): Promise<FamilyData> {
  const before = structuredClone(data)
  const result = deletePerson(data, id)
  if (!result.ok) throw new Error(result.error)

  expect(data).toEqual(before)
  expect(result.data.persons).toEqual(data.persons.filter((person) => person.id !== id))
  const read = parseFamily(JSON.parse(serializeFamily(result.data)))
  expect(read.ok && read.data).toEqual(result.data)
  expect((await layoutTree(result.data)).cards).toHaveLength(data.persons.length - 1)
  return result.data
}

describe('deletePerson', () => {
  const couple = family('a b c d', [union('u', ['a', 'b'], ['c', 'd'], '1970')])

  it('leaves the children to the other parent and forgets the marriage', async () => {
    expect((await removed(couple, 'a')).unions).toEqual([union('u', ['b'], ['c', 'd'])])
  })

  it('takes a deleted child out and keeps the couple', async () => {
    const data = await removed(couple, 'c')

    expect(data.unions).toEqual([union('u', ['a', 'b'], ['d'], '1970')])
    expect((await removed(data, 'd')).unions).toEqual([union('u', ['a', 'b'], [], '1970')])
  })

  it('drops a couple without children', async () => {
    expect((await removed(family('a b', [union('u', ['a', 'b'], [], '1970')]), 'a')).unions).toEqual([])
  })

  it('drops the union of a lone parent, and of one left without a child', async () => {
    const lone = family('a b c', [union('u', ['a'], ['b', 'c'])])

    expect((await removed(lone, 'a')).unions).toEqual([])
    expect((await removed(family('a b c', [union('u', ['a'], ['b'])]), 'b')).unions).toEqual([])
  })

  it('removes both a biological and an adoptive child relation', async () => {
    const adopted: Union = { id: 'v', partners: ['b'], children: [{ id: 'c', type: 'adopted' as ChildType }] }
    const data = await removed(family('a b c d', [union('u', ['a'], ['c', 'd']), adopted]), 'c')

    expect(data.unions).toEqual([union('u', ['a'], ['d'])])
  })

  const chain = family('a b c d x y', [
    union('ab', ['a', 'b'], ['x']),
    union('bc', ['b', 'c'], ['y']),
    union('cd', ['c', 'd']),
  ])

  it('handles the middle and the end of a chain of partners', async () => {
    expect((await removed(chain, 'b')).unions).toEqual([
      union('ab', ['a'], ['x']),
      union('bc', ['c'], ['y']),
      union('cd', ['c', 'd']),
    ])
    expect((await removed(chain, 'd')).unions).toEqual(chain.unions.slice(0, 2))
  })

  it('leaves unions of others alone, even one that says nothing', async () => {
    const odd = family('a b c', [union('empty', ['a'])])

    expect((await removed(odd, 'c')).unions).toEqual(odd.unions)
  })

  it('can delete anybody of the sample', async () => {
    for (const { id } of sampleFamily.persons.filter((_, i) => i % 9 === 0)) await removed(sampleFamily, id)
  }, 60_000)

  it('refuses to delete the only person', () => {
    expect(deletePerson(family('a', []), 'a')).toEqual({ ok: false, error: 'lastPerson' })
  })
})
