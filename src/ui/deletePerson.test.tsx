// Story 006: deleting a person from the shown tree, with the example of the manual scenarios.
import { describe, expect, it } from 'vitest'
import small from '../../examples/004/ok-mala-rodina.json?raw'
import { readFamilyFile } from '../io/readFile'
import { relativesOf } from '../model/relatives'
import { serializeFamily } from '../model/serialize'
import type { FamilyData } from '../model/types'
import { deletedShown, initialShown, sourceText } from './shown'
import { strings } from './strings'
import { deleteFromTree } from './treeState'

const example = async () => {
  const read = await readFamilyFile(new Blob([small]))
  if (!read.ok) throw new Error(read.error.code)
  return read.data
}

const remove = async (family: FamilyData, id: string) => {
  const result = await deleteFromTree(family, id)
  if (!result.ok) throw new Error(result.error)
  expect(serializeFamily(result.data)).not.toContain(`"${id}"`)
  return result
}

describe('deleteFromTree', () => {
  it('leaves three children to Květa and forgets the marriage (AC10)', async () => {
    const { data, tree } = await remove(await example(), 'p1')
    const { partnerships } = relativesOf(data, 'p2')

    expect(tree.cards).toHaveLength(7)
    expect(partnerships).toHaveLength(1)
    expect(partnerships[0].children).toHaveLength(3)
    expect(serializeFamily(data)).not.toContain('1974')
  })

  it('leaves children without parents and siblings (AC11)', async () => {
    let { data } = await remove(await example(), 'p3')
    expect(relativesOf(data, 'p6').parents).toEqual([])

    data = (await remove((await remove(await example(), 'p2')).data, 'p1')).data
    for (const id of ['p3', 'p4', 'p5']) {
      expect(relativesOf(data, id)).toMatchObject({ parents: [], siblings: [] })
    }

    data = (await remove(await example(), 'p7')).data
    expect(relativesOf(data, 'p4').partnerships).toEqual([])
  })

  it('changes nothing without a layout or with a single person', async () => {
    const family = await example()

    expect(await deleteFromTree(family, 'p1', () => Promise.reject(new Error('boom')))).toEqual({
      ok: false,
      error: 'layout',
    })
    expect(await deleteFromTree({ version: 1, persons: [{ id: 'a' }], unions: [] }, 'a')).toEqual({
      ok: false,
      error: 'lastPerson',
    })
  })

  it('marks the work unsaved and the sample edited', () => {
    const shown = deletedShown(initialShown, initialShown.data, { width: 0, height: 0, cards: [], links: [] })

    expect(shown).toMatchObject({ unsaved: true, id: initialShown.id, removed: {} })
    expect(sourceText(shown)).toBe(strings.editedSampleNotice)
  })
})
