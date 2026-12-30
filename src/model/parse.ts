// Turns an untrusted value read from a file into FamilyData. Nothing is repaired or ignored:
// the first fault rejects the whole file.
import { FIELDS } from './fields'
import { fullName } from './format'
import { checkRelations, type RelationProblem } from './rules'
import type { Child, FamilyData, LifeEvent, Person, Union } from './types'

export const MAX_PERSONS = 1000
export const MAX_BYTES = 5 * 1024 * 1024

/** Where in the file a fault is. `name` is the person's name or an id, `position` counts from 1. */
export interface Place {
  kind: 'person' | 'union'
  position: number
  name?: string
}

export type ParseError =
  | { code: 'structure'; place?: Place; field?: string }
  | { code: 'unknownField'; place?: Place; field: string }
  | { code: 'noVersion' }
  | { code: 'unsupportedVersion'; version: string }
  | { code: 'tooManyPersons' }
  | { code: 'noPersons' }
  | { code: 'duplicatePersonId'; id: string; name: string }
  | { code: 'duplicateUnionId'; id: string }
  | { code: 'missingPerson'; id: string; unionId: string }
  | { code: 'childType'; name: string; type: string }
  | { code: RelationProblem; name: string }

export type ParseResult = { ok: true; data: FamilyData } | { ok: false; error: ParseError }

class Rejected {
  readonly error: ParseError
  constructor(error: ParseError) {
    this.error = error
  }
}

function reject(error: ParseError): never {
  throw new Rejected(error)
}

type Json = Record<string, unknown>

const isObject = (value: unknown): value is Json => typeof value === 'object' && value !== null && !Array.isArray(value)

function asObject(value: unknown, place?: Place, field?: string): Json {
  return isObject(value) ? value : reject({ code: 'structure', place, field })
}

function asList(value: unknown, place: Place | undefined, field: string): unknown[] {
  return Array.isArray(value) ? value : reject({ code: 'structure', place, field })
}

function asId(value: unknown, place: Place, field: string): string {
  return typeof value === 'string' && value !== '' ? value : reject({ code: 'structure', place, field })
}

/** An optional text; a missing and an empty one are the same. */
function optionalText(object: Json, key: string, place: Place, prefix = ''): string | undefined {
  if (!Object.hasOwn(object, key)) return undefined
  const value = object[key]
  if (typeof value !== 'string') reject({ code: 'structure', place, field: prefix + key })
  return value || undefined
}

function checkFields(object: Json, known: object, place?: Place, prefix = ''): void {
  const unknown = Object.keys(object).find((key) => !Object.hasOwn(known, key))
  if (unknown !== undefined) reject({ code: 'unknownField', place, field: prefix + unknown })
}

// Leaves out what is not there, so that a saved file has no empty fields.
function compact<T extends object>(object: T): T {
  return Object.fromEntries(Object.entries(object).filter(([, value]) => value !== undefined)) as T
}

function readEvent(object: Json, key: 'birth' | 'death', place: Place): LifeEvent | undefined {
  if (!Object.hasOwn(object, key)) return undefined
  const event = asObject(object[key], place, key)
  checkFields(event, FIELDS.event, place, `${key}.`)
  const result = compact({
    date: optionalText(event, 'date', place, `${key}.`),
    place: optionalText(event, 'place', place, `${key}.`),
  })
  return Object.keys(result).length > 0 ? result : undefined
}

// The name shown in messages, taken from a person that may still be faulty.
function rawName({ id, firstName, lastName }: Json): string | undefined {
  const text = (value: unknown) => (typeof value === 'string' ? value : undefined)
  return fullName({ id: '', firstName: text(firstName), lastName: text(lastName) }, text(id) ?? '') || undefined
}

function readPerson(value: unknown, index: number): Person {
  const at: Place = { kind: 'person', position: index + 1 }
  const object = asObject(value, at)
  const place: Place = { ...at, name: rawName(object) }
  checkFields(object, FIELDS.person, place)
  const sex = optionalText(object, 'sex', place)
  if (sex !== undefined && sex !== 'M' && sex !== 'F') reject({ code: 'structure', place, field: 'sex' })
  return compact({
    id: asId(object.id, place, 'id'),
    firstName: optionalText(object, 'firstName', place),
    lastName: optionalText(object, 'lastName', place),
    birthSurname: optionalText(object, 'birthSurname', place),
    sex,
    birth: readEvent(object, 'birth', place),
    death: readEvent(object, 'death', place),
    occupation: optionalText(object, 'occupation', place),
    notes: optionalText(object, 'notes', place),
  })
}

function readUnion(value: unknown, index: number, names: Map<string, string>): Union {
  const at: Place = { kind: 'union', position: index + 1 }
  const object = asObject(value, at)
  const place: Place = { ...at, name: typeof object.id === 'string' && object.id ? object.id : undefined }
  checkFields(object, FIELDS.union, place)
  const id = asId(object.id, place, 'id')

  const reference = (value: unknown, field: string) => {
    const personId = asId(value, place, field)
    if (!names.has(personId)) reject({ code: 'missingPerson', id: personId, unionId: id })
    return personId
  }

  const list = asList(object.partners, place, 'partners')
  if (list.length < 1 || list.length > 2) reject({ code: 'structure', place, field: 'partners' })
  const partners = list.map((partner) => reference(partner, 'partners')) as Union['partners']

  const children = asList(object.children, place, 'children').map((value): Child => {
    const child = asObject(value, place, 'children')
    checkFields(child, FIELDS.child, place, 'children.')
    const personId = reference(child.id, 'children.id')
    const { type } = child
    if (typeof type !== 'string') reject({ code: 'structure', place, field: 'children.type' })
    if (type !== 'biological' && type !== 'adopted') reject({ code: 'childType', name: names.get(personId)!, type })
    return { id: personId, type }
  })

  return compact({ id, partners, married: optionalText(object, 'married', place), children })
}

function readFamily(value: unknown): FamilyData {
  const root = asObject(value)
  // The version comes first: another version may well have other fields.
  if (!Object.hasOwn(root, 'version')) reject({ code: 'noVersion' })
  if (root.version !== 1) reject({ code: 'unsupportedVersion', version: JSON.stringify(root.version) })
  checkFields(root, FIELDS.family)
  const personList = asList(root.persons, undefined, 'persons')
  const unionList = asList(root.unions, undefined, 'unions')
  if (personList.length === 0) reject({ code: 'noPersons' })
  if (personList.length > MAX_PERSONS) reject({ code: 'tooManyPersons' })

  const names = new Map<string, string>()
  const persons = personList.map((value, index) => {
    const person = readPerson(value, index)
    const name = fullName(person, person.id)
    if (names.has(person.id)) reject({ code: 'duplicatePersonId', id: person.id, name })
    names.set(person.id, name)
    return person
  })

  const unionIds = new Set<string>()
  const unions = unionList.map((value, index) => {
    const union = readUnion(value, index, names)
    if (unionIds.has(union.id)) reject({ code: 'duplicateUnionId', id: union.id })
    unionIds.add(union.id)
    return union
  })

  const data: FamilyData = { version: 1, persons, unions }
  const broken = checkRelations(data)
  if (broken) reject({ code: broken.code, name: names.get(broken.personId)! })
  return data
}

export function parseFamily(value: unknown): ParseResult {
  try {
    return { ok: true, data: readFamily(value) }
  } catch (error) {
    if (error instanceof Rejected) return { ok: false, error: error.error }
    throw error
  }
}
