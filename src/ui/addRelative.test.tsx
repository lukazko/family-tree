// Story 006: adding a parent, a partner or a child, seen from the outside.
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import small from '../../examples/004/ok-mala-rodina.json?raw'
import { readFamilyFile } from '../io/readFile'
import { emptyInput } from '../model/addPerson'
import type { Relation, RelativeKind } from '../model/addRelative'
import { serializeFamily } from '../model/serialize'
import type { FamilyData } from '../model/types'
import { PersonForm } from './PersonForm'
import { PersonPanel } from './PersonPanel'
import { initialShown, relativeShown, savedShown, sourceText } from './shown'
import { strings } from './strings'
import { noActions } from './testActions'
import { addRelativeToTree, openFamily } from './treeState'

const example = async () => {
  const read = await readFamilyFile(new Blob([small]))
  if (!read.ok) throw new Error(read.error.code)
  return read.data
}

const add = async (family: FamilyData, id: string, firstName: string, relation: Relation) => {
  const result = await addRelativeToTree(family, id, { ...emptyInput, firstName }, relation)
  if (!result.ok) throw new Error(result.error)
  return result.data
}

const detail = (data: FamilyData, id: string) =>
  renderToStaticMarkup(
    <PersonPanel data={data} selection={{ id }} onSelect={() => {}} onClose={() => {}} actions={noActions} />,
  ).replace(/<!-- -->/g, '').replace(/<svg.*?<\/svg>/g, '')

const form = (data: FamilyData, id: string, relation: RelativeKind) =>
  renderToStaticMarkup(
    <PersonForm
      task={{ kind: 'relative', relation, data, person: data.persons.find((person) => person.id === id)! }}
      busy={false}
      onSubmit={() => Promise.resolve(undefined)}
      onCancel={() => {}}
    />,
  )

const button = (html: string, label: string) => new RegExp(`<button[^>]*>${label}</button>`).exec(html)![0]

describe('the scenarios of the example file', () => {
  it('gives Radka a second child and both children another parent (AC17, AC18)', async () => {
    let data = await add(await example(), 'p3', 'Ema', { kind: 'child', type: 'biological', unionId: null })

    const html = form(data, 'p6', 'parent')
    expect(html).toContain(strings.form.secondParent('Radka Zkušební'))
    expect(html).toContain('<li>Matyáš Zkušební</li><li>Ema</li>')
    expect(html).toContain(strings.form.marriedDate)

    data = await add(data, 'p6', 'Otec', { kind: 'parent', type: 'biological', married: '5/2001' })
    expect(detail(data, 'p3')).toContain('sňatek květen 2001')

    const saved = serializeFamily(data)
    const opened = await openFamily(new Blob([saved]))
    expect(opened.ok && opened.data).toEqual(data)
  })

  it('offers no third partner and says why (AC22)', async () => {
    const data = await add(await example(), 'p1', 'Dana', { kind: 'partner', married: '' })
    const html = detail(data, 'p1')

    expect(button(html, strings.addPartner)).toContain('aria-disabled="true"')
    expect(button(html, strings.addPartner)).toContain('aria-describedby=')
    expect(html).toContain(strings.tooManyPartners)
    expect(button(html, strings.addChild)).toContain('aria-disabled="false"')
    // A child of Bedřich needs a choice between the two.
    expect(form(data, 'p1', 'child').match(/type="radio"[^>]*checked=""/g)).toHaveLength(2)
  })

  it('chooses the only partner of a parent in advance (AC25)', async () => {
    const html = form(await example(), 'p1', 'child')

    expect(html.match(/type="radio"[^>]*checked=""/g)).toHaveLength(3)
    expect(html).toContain('Květa Zkušební')
    expect(html).not.toContain('nevlastní')
  })

  it('warns that a new partner is no parent of the children there are (AC23)', async () => {
    const html = form(await example(), 'p3', 'partner')

    expect(html).toContain(strings.form.singleChildren('Matyáš Zkušební'))
  })

  it('allows only a biological parent to Nela, and nothing once she has two (AC19, AC20)', async () => {
    const start = await example()
    const full = (html: string) => button(html, strings.addParent).includes('aria-disabled="true"')
    expect(full(detail(start, 'p5'))).toBe(false)
    expect(form(start, 'p5', 'parent')).toContain(strings.twoParents.adopted)

    let data = await add(start, 'p5', 'Matka', { kind: 'parent', type: 'biological', married: '' })
    data = await add(data, 'p5', 'Otec', { kind: 'parent', type: 'biological', married: '' })
    const html = detail(data, 'p5')

    expect(full(html)).toBe(true)
    expect(html).toContain(strings.twoParents.biological)
    expect(html).toContain(strings.twoParents.adopted)
  })

  it('names the person only as text in the title, the reasons and the choices (AC34)', () => {
    const hostile = '<img src=x>'
    const data: FamilyData = {
      version: 1,
      persons: ['a', 'b', 'c', 'd'].map((id) => ({ id, firstName: hostile })),
      unions: [
        { id: 'u', partners: ['b'], children: [{ id: 'a', type: 'biological' }] },
        { id: 'v', partners: ['b', 'c'], children: [] },
        { id: 'w', partners: ['b', 'd'], children: [] },
      ],
    }

    for (const html of [detail(data, 'a'), form(data, 'a', 'parent'), form(data, 'b', 'child')]) {
      expect(html).toContain('&lt;img')
      expect(html).not.toContain('<img')
    }
  })

  it('gives every field of the form an id and a name (AC33)', async () => {
    const data = await example()

    for (const relation of ['parent', 'partner', 'child'] as const) {
      for (const field of form(data, 'p1', relation).match(/<(input|textarea|select)\b[^>]*>/g)!) {
        expect(field).toMatch(/ id="[^"]+"/)
        expect(field).toMatch(/ name="[^"]+"/)
      }
    }
  })
})

describe('after adding a relative', () => {
  it('is unsaved and keeps the sample called extended, even after saving', () => {
    const tree = { width: 0, height: 0, cards: [], links: [] }
    const shown = relativeShown(initialShown, initialShown.data, tree, 'karel')

    expect(shown).toMatchObject({ unsaved: true, id: initialShown.id, kept: { id: 'karel' } })
    expect(shown.added).toBeUndefined()
    expect(sourceText(savedShown(shown))).toBe(strings.extendedSampleNotice)
  })
})
