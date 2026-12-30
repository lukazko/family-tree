// Turns the values of the person form into a new person of the family.
import { MAX_PERSONS } from './parse'
import { fitsInFile } from './serialize'
import type { FamilyData, LifeEvent, Person, Sex } from './types'

/** The values of the form, exactly as typed. */
export interface PersonInput {
  firstName: string
  lastName: string
  birthSurname: string
  sex: Sex | ''
  birthDate: string
  birthPlace: string
  deathDate: string
  deathPlace: string
  occupation: string
  notes: string
}

export const emptyInput: PersonInput = {
  firstName: '',
  lastName: '',
  birthSurname: '',
  sex: '',
  birthDate: '',
  birthPlace: '',
  deathDate: '',
  deathPlace: '',
  occupation: '',
  notes: '',
}

export const isBlank = (input: PersonInput) => Object.values(input).every((value) => value.trim() === '')

const DATE_SHAPES = [
  /^(?<day>\d{1,2})\s*\.\s*(?<month>\d{1,2})\s*\.\s*(?<year>\d{4})$/,
  /^(?<month>\d{1,2})\s*\/\s*(?<year>\d{4})$/,
  /^(?<year>\d{4})(?:-(?<month>\d{2})(?:-(?<day>\d{2}))?)?$/,
]

const inRange = (value: string | undefined, max: number) =>
  value === undefined || (Number(value) >= 1 && Number(value) <= max)

/**
 * A recognised date in the format of the file (see data-model.md), any other text only trimmed.
 * Whether such a day really exists is not checked.
 */
export function normalizeDate(input: string): string {
  const text = input.trim()
  const [, approximate, rest] = /^((?:asi|about)\s+)?(.*)$/is.exec(text)!
  for (const shape of DATE_SHAPES) {
    const groups = shape.exec(rest)?.groups
    if (!groups) continue
    const { year, month, day } = groups
    if (!inRange(month, 12) || !inRange(day, 31)) break
    const date = [year, month?.padStart(2, '0'), day?.padStart(2, '0')].filter(Boolean).join('-')
    return approximate ? `about ${date}` : date
  }
  return text
}

/** A stored date written the Czech way for the form; any other text is returned as it is. */
export function inputDate(date: string): string {
  const match = /^(about )?(\d{4})(?:-(\d{2})(?:-(\d{2}))?)?$/.exec(date)
  if (!match) return date
  const [, approximate, year, month, day] = match
  if (!inRange(month, 12) || !inRange(day, 31)) return date
  let text = year
  if (day) text = `${Number(day)}. ${Number(month)}. ${year}`
  else if (month) text = `${Number(month)}/${year}`
  return approximate ? `asi ${text}` : text
}

export const optional = (value: string) => value.trim() || undefined

// Leaves out what was not filled in, the same way as reading a file does.
export function compact<T extends object>(object: T): T {
  return Object.fromEntries(Object.entries(object).filter(([, value]) => value !== undefined)) as T
}

function event(date: string, place: string): LifeEvent | undefined {
  const result = compact({ date: optional(normalizeDate(date)), place: optional(place) })
  return Object.keys(result).length > 0 ? result : undefined
}

function toPerson(input: PersonInput, id: string): Person {
  return compact({
    id,
    firstName: optional(input.firstName),
    lastName: optional(input.lastName),
    birthSurname: optional(input.birthSurname),
    sex: input.sex || undefined,
    birth: event(input.birthDate, input.birthPlace),
    death: event(input.deathDate, input.deathPlace),
    occupation: optional(input.occupation),
    notes: optional(input.notes),
  })
}

export type AddProblem = 'noName' | 'tooManyPersons' | 'tooLarge'

export type Addition = { ok: true; data: FamilyData; id: string } | { ok: false; error: AddProblem }

/**
 * The family with one more person at the end; without a family a new one is started.
 * Refuses what the application could not open again after saving.
 */
export function addPerson(
  family: FamilyData | undefined,
  input: PersonInput,
  newId: () => string = () => crypto.randomUUID(),
): Addition {
  if (!input.firstName.trim() && !input.lastName.trim()) return { ok: false, error: 'noName' }
  const persons = family?.persons ?? []
  if (persons.length >= MAX_PERSONS) return { ok: false, error: 'tooManyPersons' }

  const taken = new Set(persons.map((person) => person.id))
  let id = newId()
  while (taken.has(id)) id = newId()

  const data: FamilyData = {
    version: 1,
    persons: [...persons, toPerson(input, id)],
    unions: family?.unions ?? [],
  }
  if (!fitsInFile(data)) return { ok: false, error: 'tooLarge' }
  return { ok: true, data, id }
}
