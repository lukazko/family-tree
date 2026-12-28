// Story 015: linking persons who already are in the tree, with the example of the manual scenarios.
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import small from '../../examples/004/ok-mala-rodina.json?raw'
import { readFamilyFile } from '../io/readFile'
import { relationOptions, type Relation, type RelativeKind } from '../model/addRelative'
import { removeParent } from '../model/editRelations'
import { serializeFamily } from '../model/serialize'
import type { FamilyData } from '../model/types'
import { LinkFields } from './LinkFields'
import { linking, parentType } from './linking'
import { personChoices } from './personChoices'
import { PersonForm } from './PersonForm'
import { PersonPanel } from './PersonPanel'
import { RelationFields } from './RelationFields'
import { initialShown, linkedShown, sourceText } from './shown'
import { strings } from './strings'
import { noActions } from './testActions'
import { linkRelativeInTree, openFamily } from './treeState'

const example = async () => {
  const read = await readFamilyFile(new Blob([small]))
  if (!read.ok) throw new Error(read.error.code)
  return read.data
}

const render = (element: Parameters<typeof renderToStaticMarkup>[0]) =>
  renderToStaticMarkup(element).replace(/<!-- -->/g, '').replace(/<svg.*?<\/svg>/g, '')

const detail = (data: FamilyData, id: string) =>
  render(<PersonPanel data={data} selection={{ id }} onSelect={() => {}} onClose={() => {}} actions={noActions} />)

const form = (data: FamilyData, id: string, relation: RelativeKind) =>
  render(
    <PersonForm
      task={{ kind: 'relative', relation, data, person: data.persons.find((person) => person.id === id)! }}
      busy={false}
      onSubmit={() => Promise.resolve(undefined)}
      onCancel={() => {}}
    />,
  )

// The fields of the relation while `other` of the tree is chosen.
const fields = (data: FamilyData, id: string, other: string, relation: Relation) =>
  render(
    <RelationFields
      options={relationOptions(data, id)}
      relation={relation}
      onChange={() => {}}
      firstChoice={null}
      existing={linking(data, id, other, relation).existing}
    />,
  )

const section = (html: string, title: string) =>
  new RegExp(`<section><h3>${title}</h3>.*?</section>`).exec(html)![0]

const without = (data: FamilyData, unionId: string, childId: string, parentId: string) => {
  const result = removeParent(data, unionId, childId, parentId)
  if (!result.ok) throw new Error(result.error)
  return result.data
}

describe('the detail', () => {
  it('has the buttons in their sections, also without any relation (AC1)', async () => {
    const html = detail(await example(), 'p8')

    expect(section(html, strings.parents)).toContain(strings.addParent)
    expect(section(html, strings.partners)).toContain(strings.addPartner)
    expect(section(html, strings.children)).toContain(strings.addChild)
    expect(/<div class="person-actions">.*?<\/div>/.exec(html)![0]).not.toContain('Přidat')
    expect(html).not.toContain(strings.siblings)
  })

  it('lists partners apart from children grouped by their other parent (AC1)', async () => {
    const data = await example()
    data.unions.push(
      { id: 'x', partners: ['p1', 'p8'], children: [] },
      { id: 'y', partners: ['p1'], married: '1960', children: [] },
      { id: 'z', partners: ['p1'], children: [{ id: 'p7', type: 'biological' }] },
    )
    const html = detail(data, 'p1')
    const partners = section(html, strings.partners)
    const children = section(html, strings.children)

    expect(partners).toContain('Květa Zkušební')
    expect(partners).toContain('Samota Bezvazeb')
    // An unknown other parent is there only for the date.
    expect(partners.match(new RegExp(`>${strings.unknownParent}`, 'g'))).toHaveLength(1)
    expect(partners).not.toContain('>Radka')
    expect(partners.match(new RegExp(`>${strings.relations.editMarriage}<`, 'g'))).toHaveLength(3)
    expect(children).toContain(strings.otherParent('Květa Zkušební'))
    expect(children).toContain(strings.unknownParent)
    expect(children).toContain('Radka')
    // No group without children.
    expect(children).not.toContain('Samota')
    expect(children).not.toContain(strings.relations.editMarriage)
  })

  it('removes relations by a named symbol (AC16)', async () => {
    const data = await example()
    const symbols = (html: string) =>
      [...html.matchAll(/<button[^>]*aria-label="([^"]*)"[^>]*title="([^"]*)"[^>]*>×<\/button>/g)].map(
        ([, label, title]) => {
          expect(title).toBe(label)
          return label
        },
      )

    expect(symbols(detail(data, 'p3'))).toEqual([
      strings.relations.removeParentLabel('Bedřich Zkušební'),
      strings.relations.removeParentLabel('Květa Zkušební'),
      strings.relations.removeChildLabel('Matyáš Zkušební'),
    ])
    expect(symbols(detail(data, 'p1'))).toContain(strings.relations.dissolveLabel('Květa Zkušební'))
    expect(detail(data, 'p1')).toMatch(/aria-disabled="true" aria-describedby="[^"]+" title="Zrušit partnerství/)
  })
})

describe('the list of persons', () => {
  it('offers everybody else in Czech order, the nameless last (AC1)', async () => {
    const labels = personChoices(await example(), 'p1').map(({ label }) => label)

    expect(labels).toHaveLength(7)
    expect(labels[0]).toBe('Samota Bezvazeb, † 1999')
    expect(labels.at(-1)).toBe(strings.unknownName)
  })

  it('describes by years and place and numbers entries that read the same', () => {
    const person = { firstName: 'Jan', lastName: 'Čech', birth: { date: '1900', place: 'Vzorov' } }
    const data: FamilyData = {
      version: 1,
      persons: [{ id: 'a', ...person }, { id: 'b', ...person }, { id: 'c', lastName: 'Zeman' }, { id: 'me' }],
      unions: [],
    }

    expect(personChoices(data, 'me').map(({ label }) => label)).toEqual([
      'Jan Čech, * 1900, Vzorov (1)',
      'Jan Čech, * 1900, Vzorov (2)',
      'Zeman',
    ])
  })

  it('shows names and reasons only as text (AC15)', () => {
    const html = render(
      <LinkFields
        source="existing"
        onSource={() => {}}
        newAllowed
        choices={[{ id: 'a', label: '<img src=x>' }]}
        chosen=""
        onChoose={() => {}}
        reason="<b>x</b>"
        select={null}
      />,
    )

    expect(html).toContain('&lt;img')
    expect(html).not.toMatch(/<(img|b)\b/)
  })
})

describe('the form', () => {
  it('starts with a new person and can switch to one of the tree (AC1)', async () => {
    for (const kind of ['parent', 'partner', 'child'] as const) {
      const html = form(await example(), 'p8', kind)
      expect(html).toContain(strings.link.newPerson)
      expect(html).toContain(strings.link.existing)
      expect(html).toContain(strings.form.firstName)
    }
  })

  it('offers no person of the tree when there is none', () => {
    const html = form({ version: 1, persons: [{ id: 'a' }], unions: [] }, 'a', 'partner')

    expect(html).toContain(strings.link.nobodyElse)
  })

  it('links a second parent whom a new person could not become (AC13)', async () => {
    const data = without(await example(), 'u1', 'p3', 'p1')
    data.unions.push({ id: 'x', partners: ['p2', 'p8'], children: [] })

    expect(detail(data, 'p3')).toMatch(/aria-disabled="false">Přidat rodiče/)
    expect(form(data, 'p3', 'parent')).toContain(strings.parentHasTwoPartners('Květa Zkušební'))
    const relation: Relation = { kind: 'parent', type: 'biological', married: '' }
    expect(fields(data, 'p3', 'p1', relation)).not.toContain('aria-disabled')
    expect(linking(data, 'p3', 'p1', relation).link?.ok).toBe(true)
    expect(linking(data, 'p3', 'p7', relation).reason).toContain('Květa Zkušební už má dva partnery.')
  })

  it('starts with a type and a mode that can still be used (AC13)', async () => {
    // Biological parents only for a person of the tree, adoptive ones full.
    const data: FamilyData = {
      version: 1,
      persons: ['c', 'p', 'q', 'r', 's', 't'].map((id) => ({ id, firstName: id })),
      unions: [
        { id: 'u', partners: ['p'], children: [{ id: 'c', type: 'biological' }] },
        { id: 'v', partners: ['p', 'q'], children: [] },
        { id: 'w', partners: ['p', 'r'], children: [] },
        { id: 'x', partners: ['s', 't'], children: [{ id: 'c', type: 'adopted' }] },
      ],
    }
    const html = form(data, 'c', 'parent')

    expect(html).toMatch(/checked=""[^>]*\/><label[^>]*>Osoba ze stromu/)
    expect(html).toMatch(/checked=""[^>]*\/><label[^>]*>biologický/)
    expect(html).toContain(strings.link.newUnavailable)
    expect(html).toContain('<select')
    expect(html).not.toContain(strings.form.firstName)
  })

  it('derives the type of the parent from the mode until the user picks one (AC13)', async () => {
    // The only biological parent has two partners: no new second one, but one of the tree.
    const data = without(await example(), 'u1', 'p3', 'p1')
    data.unions.push({ id: 'x', partners: ['p2', 'p8'], children: [] })
    const { parent } = relationOptions(data, 'p3')

    expect(parentType(parent, 'new')).toBe('adopted')
    expect(parentType(parent, 'existing')).toBe('biological')
    // A type the user has picked stays where it can be used.
    expect(parentType(parent, 'existing', 'adopted')).toBe('adopted')
    expect(parentType(parent, 'new', 'biological')).toBe('adopted')
    expect(parentType(parent, 'existing', 'biological')).toBe('biological')
    expect(form(data, 'p3', 'parent')).toMatch(/checked=""[^>]*\/><label[^>]*>adoptivní/)
  })

  it('says who becomes the second parent and whether they become partners (AC6, AC8)', async () => {
    const data = await example()
    const relation: Relation = { kind: 'parent', type: 'biological', married: '' }
    const fresh = linking(data, 'p6', 'p8', relation)

    expect(fresh.notes).toEqual([
      strings.link.secondParent('Samota Bezvazeb', 'Radka Zkušební', 'Matyáš Zkušební'),
      strings.link.newCouple('Radka Zkušební', 'Samota Bezvazeb'),
    ])
    expect(fields(data, 'p6', 'p8', relation)).toContain(strings.form.marriedDate)

    const couple = without(data, 'u1', 'p3', 'p1')
    expect(linking(couple, 'p3', 'p1', relation).notes).toHaveLength(1)
    expect(fields(couple, 'p3', 'p1', relation)).not.toContain(strings.form.marriedDate)
  })

  it('gives the other parent of a child who has one already (AC6)', async () => {
    const data = await example()
    const html = fields(data, 'p8', 'p6', { kind: 'child', type: 'biological', unionId: null })

    expect(html).toContain(strings.link.onlyFirstParent('Matyáš Zkušební', 'Radka Zkušební'))
    expect(html).toContain(strings.form.marriedDate)
    const choices = html.split('</fieldset>')[0]
    expect(choices).toMatch(/checked=""[^>]*\/><label[^>]*>Radka Zkušební/)
    expect(choices).toMatch(/aria-disabled="true"[^>]*\/><label[^>]*>Druhý rodič neuveden/)
  })

  it('names the children of both who stay without a second parent (AC3)', async () => {
    const data = await example()
    data.unions.push({ id: 'x', partners: ['p8'], children: [{ id: 'p5', type: 'biological' }] })

    expect(fields(data, 'p3', 'p8', { kind: 'partner', married: '' })).toContain(
      strings.form.singleChildren('Matyáš Zkušební, Nela Zkušební'),
    )
  })

  it('shows the reason of the table right after the choice (AC11, AC12)', async () => {
    const data = await example()
    const reason = (id: string, other: string, relation: Relation) => linking(data, id, other, relation).reason

    expect(reason('p1', 'p2', { kind: 'partner', married: '' })).toBe(
      'Osoby Bedřich Zkušební a Květa Zkušební už partnery jsou.',
    )
    expect(reason('p1', 'p6', { kind: 'parent', type: 'biological', married: '' })).toBe(
      'Matyáš Zkušební je potomkem osoby Bedřich Zkušební. Nikdo nemůže být svým vlastním předkem.',
    )
    expect(reason('p3', 'p2', { kind: 'parent', type: 'adopted', married: '' })).toBe(
      'Radka Zkušební už je dítětem osoby Květa Zkušební.',
    )
    // Without a choice of the other parent there is no reason yet.
    expect(reason('p1', 'p8', { kind: 'child', type: 'biological', unionId: undefined })).toBeUndefined()
  })
})

describe('linkRelativeInTree', () => {
  it('adds no card and gives a file that can be opened again (AC2, AC15)', async () => {
    const before = await example()
    const result = await linkRelativeInTree(before, 'p8', 'p7', { kind: 'partner', married: '' })
    if (!result.ok) throw new Error(result.error)

    expect(result.tree.cards).toHaveLength(8)
    const opened = await openFamily(new Blob([serializeFamily(result.data)]))
    expect(opened.ok && opened.data).toEqual(result.data)
    expect(result.data.version).toBe(1)

    const shown = linkedShown(initialShown, result.data, result.tree, 'p8')
    expect(shown).toMatchObject({ unsaved: true, kept: { id: 'p8' } })
    expect(sourceText(shown)).toBe(strings.editedSampleNotice)
  })

  it('changes nothing when refused or without a layout', async () => {
    const data = await example()
    const relation: Relation = { kind: 'partner', married: '' }

    expect(await linkRelativeInTree(data, 'p1', 'p2', relation)).toEqual({ ok: false, error: 'alreadyPartners' })
    expect(await linkRelativeInTree(data, 'p8', 'p7', relation, () => Promise.reject(new Error('boom')))).toEqual({
      ok: false,
      error: 'layout',
    })
  })
})
