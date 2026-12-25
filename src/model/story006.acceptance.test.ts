// Acceptance criteria of story 006 that run across editing, deleting, adding, saving and opening.
import { describe, expect, it } from 'vitest'
import { readFamilyFile } from '../io/readFile'
import { emptyInput } from './addPerson'
import { addRelative, type Relation } from './addRelative'
import { deletePerson } from './deletePerson'
import { MAX_BYTES } from './parse'
import { relativesOf } from './relatives'
import { serializeFamily } from './serialize'
import type { FamilyData } from './types'
import { toInput, updatePerson } from './updatePerson'
import example from '../../examples/004/ok-mala-rodina.json?raw'

const open = async (text: string): Promise<FamilyData> => {
  const read = await readFamilyFile(new Blob([text]))
  if (!read.ok) throw new Error(read.error.code)
  return read.data
}

function add(data: FamilyData, id: string, newId: string, relation: Relation): FamilyData {
  const result = addRelative(data, id, { ...emptyInput, firstName: newId }, relation, () =>
    // The same source gives the id of the person and of a new union.
    data.persons.some((person) => person.id === newId) ? `union-${newId}` : newId,
  )
  if (!result.ok) throw new Error(result.error)
  return result.data
}

function remove(data: FamilyData, id: string): FamilyData {
  const result = deletePerson(data, id)
  if (!result.ok) throw new Error(result.error)
  return result.data
}

const child = (unionId: string | null): Relation => ({ kind: 'child', type: 'biological', unionId })

describe('story 006 on the example file', () => {
  it('leaves no partnership after deleting the nameless partner (AC11)', async () => {
    const data = remove(await open(example), 'p7')

    expect(relativesOf(data, 'p4').partnerships).toEqual([])
  })

  it('makes two children of somebody alone full siblings (AC24)', async () => {
    let data = add(await open(example), 'p8', 'first', child(null))
    data = add(data, 'p8', 'second', child(null))

    expect(relativesOf(data, 'second').siblings).toMatchObject([{ person: { id: 'first' }, half: false }])
    expect(relativesOf(data, 'second').parents[0].parents.map((person) => person.id)).toEqual(['p8'])
  })

  it('makes a child with a second partner a half sibling (AC26)', async () => {
    let data = add(await open(example), 'p1', 'dana', { kind: 'partner', married: '' })
    const union = data.unions.find((other) => other.partners.includes('dana'))!
    data = add(data, 'p1', 'filip', child(union.id))

    const siblings = relativesOf(data, 'filip').siblings
    expect(siblings.map((sibling) => sibling.person.id).sort()).toEqual(['p3', 'p4', 'p5'])
    expect(siblings.every((sibling) => sibling.half)).toBe(true)
  })

  it('opens what it saves after edits, deletions and additions (AC29)', async () => {
    let data = await open(example)
    const person = data.persons[0]
    const edited = updatePerson(data, person.id, toInput(person), { ...toInput(person), deathDate: 'asi 2001' })
    if (!edited.ok) throw new Error(edited.error)
    data = add(edited.data, 'p6', 'otec', { kind: 'parent', type: 'biological', married: '5/2001' })
    data = add(data, 'p6', 'adoptive', { kind: 'parent', type: 'adopted', married: '' })
    data = add(data, 'p8', 'hugo', { kind: 'partner', married: '2. 4. 1915' })
    data = remove(data, 'p2')

    const reopened = await open(serializeFamily(data))

    expect(reopened).toEqual(data)
    expect(reopened.version).toBe(1)
    expect(serializeFamily(reopened)).toBe(serializeFamily(data))
  })
})

describe('story 006 size limit', () => {
  it('saves a compact file under the limit so that it opens again (AC31)', async () => {
    const family = (length: number): FamilyData => ({
      version: 1,
      persons: [{ id: 'a', firstName: 'A', notes: 'n'.repeat(length) }],
      unions: [],
    })
    const text = JSON.stringify(family(MAX_BYTES - JSON.stringify(family(0)).length - 10))
    expect(new Blob([`${JSON.stringify(JSON.parse(text), null, 2)}\n`]).size).toBeGreaterThan(MAX_BYTES)

    const saved = serializeFamily(await open(text))

    expect(new Blob([saved]).size).toBeLessThanOrEqual(MAX_BYTES)
    expect(await open(saved)).toEqual(JSON.parse(text))
  })
})
