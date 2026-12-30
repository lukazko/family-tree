// Story 017: the birth surname, seen from the outside.
import { renderToStaticMarkup } from 'react-dom/server'
import { afterEach, describe, expect, it, vi } from 'vitest'
import small from '../../examples/004/ok-mala-rodina.json?raw'
import { importPassword } from '../io/crypto'
import { readFamilyFile } from '../io/readFile'
import { saveEncryptedFile, saveFamilyFile } from '../io/saveFile'
import { emptyInput } from '../model/addPerson'
import { addRelative } from '../model/addRelative'
import { deletePerson } from '../model/deletePerson'
import { changeChildType, dissolvePartnership, removeParent } from '../model/editRelations'
import { layoutTree } from '../model/layout'
import { linkRelative } from '../model/linkRelative'
import { sampleFamily } from '../model/sampleFamily'
import { serializeFamily } from '../model/serialize'
import type { FamilyData, Person } from '../model/types'
import { PersonForm, type FormTask } from './PersonForm'
import { PersonPanel } from './PersonPanel'
import { personChoices } from './personChoices'
import { strings } from './strings'
import { noActions } from './testActions'
import { TreeDrawing } from './TreeDrawing'

// A static render cannot switch the form to a person of the tree, so the test starts it there.
const start = vi.hoisted(() => ({ existing: false }))
vi.mock('react', async (importOriginal) => {
  const react = await importOriginal<typeof import('react')>()
  return { ...react, useState: (initial: unknown) => react.useState(start.existing && initial === 'new' ? 'existing' : initial) }
})

afterEach(() => {
  start.existing = false
  vi.restoreAllMocks()
  vi.unstubAllGlobals()
})

const render = (element: Parameters<typeof renderToStaticMarkup>[0]) =>
  renderToStaticMarkup(element).replace(/<!-- -->/g, '').replace(/<svg.*?<\/svg>/g, '')

const form = (task: FormTask) =>
  render(<PersonForm task={task} busy={false} onSubmit={() => Promise.resolve(undefined)} onCancel={() => {}} />)

const detail = (person: Person) =>
  render(
    <PersonPanel
      data={{ version: 1, persons: [person], unions: [] }}
      selection={{ id: person.id }}
      onSelect={() => {}}
      onClose={() => {}}
      actions={noActions}
    />,
  )

const birthSurnames = (data: FamilyData) =>
  Object.fromEntries(data.persons.flatMap(({ id, birthSurname }) => (birthSurname ? [[id, birthSurname]] : [])))

const person = (id: string) => sampleFamily.persons.find((other) => other.id === id)!

const without: FamilyData = {
  ...sampleFamily,
  persons: sampleFamily.persons.map((person) => {
    const rest = { ...person }
    delete rest.birthSurname
    return rest
  }),
}

describe('form (AC1, AC3)', () => {
  const field = /Příjmení<input[^>]*name="lastName"[^>]*\/><\/label><label>Rodné příjmení<input[^>]*name="birthSurname"/

  it.each(['josef', 'marie', 'nodates'])('has the field below the last name when editing %s', (id) => {
    expect(form({ kind: 'edit', person: person(id) })).toMatch(field)
  })

  it('has it when adding, also the first person of a new tree and a relative', () => {
    expect(form({ kind: 'add', fresh: false })).toMatch(field)
    expect(form({ kind: 'add', fresh: true })).toMatch(field)
    for (const relation of ['parent', 'partner', 'child'] as const) {
      const data: FamilyData = { version: 1, persons: [{ id: 'a', firstName: 'A' }, { id: 'b' }], unions: [] }
      expect(form({ kind: 'relative', relation, data, person: data.persons[0] })).toMatch(field)
    }
  })

  it('has no such field for a person of the tree', () => {
    start.existing = true
    const data: FamilyData = { version: 1, persons: [{ id: 'a', firstName: 'A' }, { id: 'b' }], unions: [] }
    const html = form({ kind: 'relative', relation: 'partner', data, person: data.persons[0] })

    expect(html).toContain('name="person"')
    expect(html).not.toContain('name="birthSurname"')
  })

  it('is filled in with the stored value and has no completion or spell check', () => {
    const [input] = /<input[^>]*name="birthSurname"[^>]*>/.exec(form({ kind: 'edit', person: person('marie') }))!

    expect(input).toContain('value="Modelová"')
    expect(input).toContain('autoComplete="off"')
    expect(input).toContain('spellCheck="false"')
  })
})

describe('detail (AC6, AC12)', () => {
  it('shows the row first, for anyone and also when equal to the last name', () => {
    const html = detail({ id: 'a', lastName: 'Zkušební', birthSurname: 'Zkušební', sex: 'M' })

    expect(html).toContain(`<dl><div><dt>${strings.birthSurname}</dt><dd>Zkušební</dd></div><div><dt>${strings.sex}</dt>`)
  })

  it('has no row without a value', () => {
    expect(detail(person('karel'))).not.toContain(strings.birthSurname)
  })

  it('shows markup as text', () => {
    expect(detail(person('ota'))).toContain('<dd>&lt;u&gt;Pokus&lt;/u&gt;</dd>')
  })
})

describe('lists of persons (AC9)', () => {
  const label = (data: FamilyData, id: string) => personChoices(data).find((choice) => choice.id === id)!.label

  it('puts the birth surname after the name and leaves the others alone', () => {
    expect(label(sampleFamily, 'marie')).toBe('Marie Vzorná (roz. Modelová), 1915 – 1946')
    const changed = personChoices(sampleFamily).filter(({ id, label: text }) => label(without, id) !== text)
    expect(changed.map(({ id }) => id).sort()).toEqual(Object.keys(birthSurnames(sampleFamily)).sort())
  })

  it('shortens a long one to 40 characters', () => {
    const data: FamilyData = { version: 1, persons: [{ id: 'a', firstName: 'A', birthSurname: 'x'.repeat(500) }], unions: [] }

    expect(label(data, 'a')).toBe(`A (roz. ${'x'.repeat(39)}…)`)
  })
})

describe('tree (AC7)', () => {
  it('looks the same with and without birth surnames', async () => {
    const tree = await layoutTree(sampleFamily)
    const draw = ({ persons, unions }: FamilyData) =>
      renderToStaticMarkup(<TreeDrawing tree={tree} persons={persons} unions={unions} />)

    expect(await layoutTree(without)).toEqual(tree)
    expect(draw(sampleFamily)).toBe(draw(without))
  })
})

describe('changes of other persons and relations (AC4)', () => {
  const data: FamilyData = {
    version: 1,
    persons: ['a', 'b', 'c', 'd'].map((id) => ({ id, firstName: id, birthSurname: `${id}-born` })),
    unions: [{ id: 'u', partners: ['a', 'b'], children: [{ id: 'c', type: 'biological' }] }],
  }
  const couple: FamilyData = { ...data, unions: [{ id: 'u', partners: ['a', 'b'], children: [] }] }

  it.each([
    ['adding a relative', () => addRelative(data, 'd', { ...emptyInput, firstName: 'e' }, { kind: 'partner', married: '' })],
    ['linking', () => linkRelative(data, 'd', 'c', { kind: 'partner', married: '' })],
    ['removing a parent', () => removeParent(data, 'u', 'c', 'a')],
    ['dissolving a partnership', () => dissolvePartnership(couple, 'u')],
    ['changing the type of a child', () => changeChildType(data, 'u', 'c')],
    ['deleting a person', () => deletePerson(data, 'd')],
  ])('keeps the birth surnames after %s', (_, change) => {
    const result = change()
    if (!result.ok) throw new Error('refused')

    for (const { id } of result.data.persons.filter(({ id }) => id in birthSurnames(data))) {
      expect(birthSurnames(result.data)[id]).toBe(`${id}-born`)
    }
  })
})

describe('saved file (AC10, AC11)', () => {
  const password = () => importPassword('heslo')

  const saved = async (save: () => unknown) => {
    vi.stubGlobal('document', { createElement: () => ({ click: () => {} }) })
    const create = vi.spyOn(URL, 'createObjectURL').mockReturnValue('blob:test')
    vi.spyOn(URL, 'revokeObjectURL').mockImplementation(() => {})
    await save()
    return create.mock.calls[0][0] as Blob
  }

  const reopened = async (file: Blob, key?: CryptoKey) => {
    const read = await readFamilyFile(file, key)
    if (!read.ok) throw new Error(read.error.code)
    return read.data
  }

  it('keeps the birth surnames unencrypted, after the last name, in version 1', async () => {
    const file = await saved(() => saveFamilyFile(sampleFamily))
    const text = await file.text()
    const data = await reopened(file)

    expect(birthSurnames(data)).toEqual(birthSurnames(sampleFamily))
    expect(data.version).toBe(1)
    expect(text).toMatch(/"lastName": "Vzorná",\n\s*"birthSurname": "Modelová",/)
    expect(text.match(/"birthSurname"/g)).toHaveLength(Object.keys(birthSurnames(sampleFamily)).length)
  })

  it('keeps them encrypted', async () => {
    const key = await password()
    const file = await saved(() => saveEncryptedFile(sampleFamily, key))

    expect(birthSurnames(await reopened(file, key))).toEqual(birthSurnames(sampleFamily))
  })

  it('adds none to an older file', async () => {
    const data = await reopened(new Blob([small]))

    expect(birthSurnames(data)).toEqual({})
    expect(serializeFamily(data)).not.toContain('birthSurname')
  })
})
