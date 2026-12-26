// Story 014: changing existing relations, with the example of the manual scenarios.
import { describe, expect, it } from 'vitest'
import small from '../../examples/004/ok-mala-rodina.json?raw'
import { readFamilyFile } from '../io/readFile'
import { changeChildType, removeParent, setMarriageDate } from '../model/editRelations'
import { serializeFamily } from '../model/serialize'
import { initialShown, marriedShown, relatedShown, sourceText } from './shown'
import { strings } from './strings'
import { openFamily, relateInTree } from './treeState'

const example = async () => {
  const read = await readFamilyFile(new Blob([small]))
  if (!read.ok) throw new Error(read.error.code)
  return read.data
}

const tree = { width: 0, height: 0, cards: [], links: [] }

describe('relateInTree', () => {
  it('lays out the changed family, which can be saved and opened again (AC13)', async () => {
    const changed = await relateInTree(removeParent(await example(), 'u1', 'p3', 'p1'))
    if (!changed.ok) throw new Error(changed.error)

    expect(changed.tree.cards).toHaveLength(8)
    const opened = await openFamily(new Blob([serializeFamily(changed.data)]))
    expect(opened.ok && opened.data).toEqual(changed.data)
    expect(changed.data.version).toBe(1)
  })

  it('passes a refusal on and changes nothing without a layout', async () => {
    const family = await example()
    const broken = () => Promise.reject(new Error('boom'))

    expect(await relateInTree({ ok: false, error: 'children' })).toEqual({ ok: false, error: 'children' })
    expect(await relateInTree(changeChildType(family, 'u1', 'p3'), broken)).toEqual({ ok: false, error: 'layout' })
  })
})

describe('what is shown after a change', () => {
  it('is unsaved and keeps the person in view (AC12, AC13)', async () => {
    const family = await example()
    const related = relatedShown(initialShown, family, tree, 'p3')

    expect(related).toMatchObject({ unsaved: true, id: initialShown.id, kept: { id: 'p3', heading: true } })
    expect(sourceText(related)).toBe(strings.editedSampleNotice)
  })

  it('does not lay out again after a date of marriage (AC8)', async () => {
    const changed = setMarriageDate(await example(), 'u1', '1974', '12. 6. 1974')
    if (!changed.ok) throw new Error(changed.error)
    const shown = marriedShown(initialShown, changed.data, 'p1', false)

    expect(shown.state).toBe(initialShown.state)
    expect(shown).toMatchObject({ unsaved: true, kept: { id: 'p1', heading: false, still: true } })
  })
})
