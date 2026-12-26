// Story 014, acceptance criteria as the user meets them, on the example of the manual scenarios.
import { describe, expect, it } from 'vitest'
import small from '../../examples/004/ok-mala-rodina.json?raw'
import { readFamilyFile } from '../io/readFile'
import { changeChildType, removeParent, type RelationChange } from '../model/editRelations'
import { relativesOf } from '../model/relatives'
import { serializeFamily } from '../model/serialize'
import type { FamilyData } from '../model/types'
import { openFamily, relateInTree } from './treeState'

const example = async () => {
  const read = await readFamilyFile(new Blob([small]))
  if (!read.ok) throw new Error(read.error.code)
  return read.data
}

const related = async (change: RelationChange) => {
  const result = await relateInTree(change)
  if (!result.ok) throw new Error(result.error)
  return result
}

const halves = (data: FamilyData, id: string) =>
  relativesOf(data, id).siblings.map(({ person, half }) => [person.id, half])

describe('one parent of a couple removed', () => {
  it('turns full siblings into half siblings and keeps the couple and its date (AC3)', async () => {
    const before = await example()
    const { data } = await related(removeParent(before, 'u1', 'p3', 'p1'))

    expect(halves(before, 'p4')).toContainEqual(['p3', false])
    expect(halves(data, 'p4')).toContainEqual(['p3', true])
    expect(halves(data, 'p4')).toContainEqual(['p5', false])
    expect(data.unions.find(({ id }) => id === 'u1')).toMatchObject({ partners: ['p1', 'p2'], married: '1974' })
    expect(data.unions.filter(({ id }) => id === 'u2' || id === 'u3')).toEqual(before.unions.slice(1))
  })
})

describe('the only parent removed', () => {
  it('keeps both cards and takes the line between them away (AC4)', async () => {
    const before = await related({ ok: true, data: await example() })
    const after = await related(removeParent(before.data, 'u2', 'p6', 'p3'))

    expect(before.tree.links.some(({ childId }) => childId === 'p6')).toBe(true)
    expect(after.tree.links.some(({ childId }) => childId === 'p6')).toBe(false)
    expect(after.tree.cards).toHaveLength(before.tree.cards.length)
    expect(relativesOf(after.data, 'p6').parents).toEqual([])
    expect(relativesOf(after.data, 'p3').partnerships).toEqual([])
  })
})

describe('an adoption made of a biological child', () => {
  it('draws dashed lines until it is changed back (AC10)', async () => {
    const dashed = (tree: Awaited<ReturnType<typeof related>>['tree']) =>
      tree.links.filter(({ childId, adopted }) => childId === 'p3' && adopted).length
    const there = await related(changeChildType(await example(), 'u1', 'p3'))
    const back = await related(changeChildType(there.data, 'u1', 'p3'))

    expect(dashed(there.tree)).toBeGreaterThan(0)
    expect(dashed(back.tree)).toBe(0)
  })

  it('survives saving and opening (AC13)', async () => {
    const { data } = await related(changeChildType(await example(), 'u1', 'p3'))
    const opened = await openFamily(new Blob([serializeFamily(data)]))

    expect(opened.ok && opened.data).toEqual(data)
    expect(data.version).toBe(1)
  })
})
