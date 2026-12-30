// Story 014: changing existing relations, with the example of the manual scenarios.
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import small from '../../examples/004/ok-mala-rodina.json?raw'
import { readFamilyFile } from '../io/readFile'
import { changeChildType, dissolvePartnership, removeParent, setMarriageDate } from '../model/editRelations'
import { orderedByDate } from '../model/partnerRow'
import { relativesOf } from '../model/relatives'
import { sampleFamily } from '../model/sampleFamily'
import { serializeFamily } from '../model/serialize'
import type { FamilyData } from '../model/types'
import { MarriageForm } from './MarriageForm'
import { PersonPanel } from './PersonPanel'
import { dissolveQuestion, removeParentQuestion } from './relationTexts'
import { initialShown, marriedShown, relatedShown, sourceText } from './shown'
import { strings } from './strings'
import { noActions } from './testActions'
import { marryInTree, openFamily, relateInTree } from './treeState'

const example = async () => {
  const read = await readFamilyFile(new Blob([small]))
  if (!read.ok) throw new Error(read.error.code)
  return read.data
}

const tree = { width: 0, height: 0, cards: [], links: [] }

const text = strings.relations

const detail = (data: FamilyData, id: string, actions = noActions) =>
  renderToStaticMarkup(
    <PersonPanel data={data} selection={{ id }} onSelect={() => {}} onClose={() => {}} actions={actions} />,
  ).replace(/<!-- -->/g, '')

// The buttons for changing relationships, by what a screen reader calls them.
const controls = (html: string) =>
  [...html.matchAll(/<button[^>]*class="relation-action" aria-label="([^"]*)" aria-disabled="(true|false)"/g)].map(
    ([, name, disabled]) => [name, disabled === 'true'] as const,
  )

const unwrap = <T extends { ok: boolean }>(result: T) => {
  if (!result.ok) throw new Error('refused')
  return result as Extract<T, { ok: true }>
}

describe('the detail of a person', () => {
  it('names whom every removal concerns and offers none for siblings (AC1)', async () => {
    const data = await example()

    expect(controls(detail(data, 'p3')).map(([name]) => name)).toEqual([
      text.removeParentLabel('Bedřich Zkušební'),
      text.removeParentLabel('Květa Zkušební'),
      `${text.changeType.adopted}: Bedřich Zkušební, Květa Zkušební`,
      text.removeChildLabel('Matyáš Zkušební'),
    ])
  })

  it('offers to edit the marriage and end the partnership (AC6, AC7)', async () => {
    const data = await example()
    const html = detail(data, 'p1')

    expect(controls(html)).toContainEqual([text.editMarriageLabel('Květa Zkušební'), false])
    expect(controls(html)).toContainEqual([text.dissolveLabel('Květa Zkušební'), true])
    expect(html).toContain(text.commonChildren('Radka Zkušební, &lt;b&gt;Zkouška&lt;/b&gt; Zkušební, Nela Zkušební'))
    expect(html).toMatch(/aria-disabled="true" aria-describedby="[^"]+"/)
    expect(controls(detail(data, 'p7'))).toContainEqual([
      text.dissolveLabel('&lt;b&gt;Zkouška&lt;/b&gt; Zkušební'),
      false,
    ])
    // A parent whose partner is unknown has no marriage to edit.
    expect(controls(detail(data, 'p3')).map(([name]) => name)).not.toContain(
      text.editMarriageLabel(strings.unknownParent),
    )
  })

  it('shows neither the partnership nor the date after ending it (AC6)', async () => {
    const dated = unwrap(setMarriageDate(await example(), 'u3', '', '2000')).data
    const { data } = unwrap(dissolvePartnership(dated, 'u3'))

    expect(relativesOf(data, 'p4').partnerships).toEqual([])
    expect(relativesOf(data, 'p7').partnerships).toEqual([])
    expect(serializeFamily(data)).not.toContain('2000')
  })

  it('shows a changed date at both partners and a removed one nowhere (AC8)', async () => {
    const changed = unwrap(setMarriageDate(await example(), 'u1', '1974', '12. 6. 1974')).data
    for (const id of ['p1', 'p2']) expect(detail(changed, id)).toContain('sňatek 12. 6. 1974')

    const removed = unwrap(setMarriageDate(changed, 'u1', '12. 6. 1974', '')).data
    for (const id of ['p1', 'p2']) expect(detail(removed, id)).not.toContain('sňatek 1')
  })

  it('labels an adoption at the child and the parents and removes the label again (AC10)', async () => {
    const data = await example()
    const adopted = unwrap(changeChildType(data, 'u1', 'p3')).data

    expect(detail(adopted, 'p3')).toContain(strings.adoptiveParents)
    expect(detail(adopted, 'p1').split(strings.adoption)).toHaveLength(3)
    const back = unwrap(changeChildType(adopted, 'u1', 'p3')).data
    expect(detail(back, 'p3')).not.toContain(`>${strings.adoptiveParents}<`)
    expect(detail(back, 'p1').split(strings.adoption)).toHaveLength(2)
  })

  it('says why the type cannot be changed (AC11)', async () => {
    const data = await example()
    // Nela gets biological parents beside the adoptive ones.
    data.unions.push({ id: 'u9', partners: ['p8'], children: [{ id: 'p5', type: 'biological' }] })
    const html = detail(data, 'p5')

    expect(controls(html).filter(([name]) => name.startsWith('Změnit')).map(([, disabled]) => disabled)).toEqual([
      true,
      true,
    ])
    expect(html).toContain(text.hasParents.adopted)
    expect(html).toContain(text.hasParents.biological)
  })

  it('cannot start anything while a tree is being prepared', async () => {
    const html = detail(await example(), 'p3', { ...noActions, busy: true })

    expect(controls(html).every(([, disabled]) => disabled)).toBe(true)
  })
})

describe('the questions before a removal', () => {
  const stays = (name: string, parent: string) => text.childStays(name, parent)

  it('names both persons and says what happens (AC2)', async () => {
    const data = await example()

    expect(removeParentQuestion(data, 'u1', 'p3', 'p1')).toBe(
      [
        text.confirmRemove('Bedřich Zkušební', 'Radka Zkušební'),
        stays('Radka Zkušební', 'Květa Zkušební'),
      ].join(' '),
    )
    expect(removeParentQuestion(data, 'u2', 'p6', 'p3')).toContain(
      text.childLeaves('Matyáš Zkušební', 'Radka Zkušební'),
    )
    expect(dissolveQuestion(data, 'u3', 'p7')).toBe(
      text.confirmDissolve(strings.unknownName, '<b>Zkouška</b> Zkušební'),
    )
  })

  it('warns about a date that will be deleted (AC2)', async () => {
    const data = unwrap(setMarriageDate(await example(), 'u3', '', '2000')).data
    expect(dissolveQuestion(data, 'u3', 'p4')).toContain(text.dateDeleted)

    data.unions[1].married = '1999'
    expect(removeParentQuestion(data, 'u2', 'p6', 'p3')).toContain(text.dateDeleted)
    expect(removeParentQuestion(data, 'u1', 'p3', 'p1')).not.toContain(text.dateDeleted)
  })
})

describe('the form of a marriage', () => {
  it('starts with the stored date written the Czech way (AC8)', () => {
    const html = renderToStaticMarkup(
      <MarriageForm
        names="<i>A</i>, B"
        married="1974-06-12"
        busy={false}
        onSubmit={() => Promise.resolve(undefined)}
        onCancel={() => {}}
      />,
    )

    expect(html).toContain('value="12. 6. 1974"')
    expect(html).toContain('&lt;i&gt;A&lt;/i&gt;, B')
    expect(html.match(/<input/g)).toHaveLength(1)
  })
})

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

describe('the date of a marriage beside many partners (story 011)', () => {
  const many: FamilyData = {
    version: 1,
    persons: ['a', 'b', 'c', 'd'].map((id) => ({ id })),
    unions: ['b', 'c', 'd'].map((partner, i) => ({
      id: partner,
      partners: ['a', partner],
      married: String(1950 + i),
      children: [],
    })),
  }

  it('moves the partners, so the tree is laid out again', async () => {
    const married = await marryInTree(many, 'd', '1952', '1940')
    if (!married.ok || !married.tree) throw new Error('not laid out')
    const order = [...married.tree.cards].sort((a, b) => a.x - b.x).map((card) => card.personId)

    expect(married.changed).toBe(true)
    expect(order).toEqual(['c', 'd', 'a', 'b'])
    expect(marriedShown(initialShown, married.data, 'a', false, married.tree).state).toEqual({
      status: 'ready',
      tree: married.tree,
    })
  })

  const broken = () => Promise.reject(new Error('boom'))

  it('changes nothing without a layout', async () => {
    expect(await marryInTree(many, 'd', '1952', '1940', broken)).toEqual({ ok: false, error: 'layout' })
    expect(many.unions[2].married).toBe('1952')
  })

  // A layout that fails shows that none was asked for.
  it('keeps the tree where nobody has three partners, where nothing changed or the date is wrong', async () => {
    expect(orderedByDate(sampleFamily)).toBe(false)
    const changed = await marryInTree(await example(), 'u1', '1974', '12. 6. 1974', broken)
    expect(changed).toMatchObject({ ok: true, changed: true })
    expect(changed).not.toHaveProperty('tree')
    expect(await marryInTree(many, 'd', '1952', '1952', broken)).toMatchObject({ ok: true, changed: false })
    expect(await marryInTree(many, 'd', '1952', 'nonsense', broken)).toMatchObject({ ok: false })
  })
})
