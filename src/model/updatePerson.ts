// Editing a person through the same form as adding one. What the user did not touch must stay
// exactly as it was, even a text the form would trim or convert.
import { compact, inputDate, normalizeDate, optional, type PersonInput } from './addPerson'
import { fitsInFile, KEY_ORDER } from './serialize'
import type { FamilyData, LifeEvent, Person } from './types'

/** The values the form starts with. */
export function toInput(person: Person): PersonInput {
  return {
    firstName: person.firstName ?? '',
    lastName: person.lastName ?? '',
    birthSurname: person.birthSurname ?? '',
    sex: person.sex ?? '',
    birthDate: inputDate(person.birth?.date ?? ''),
    birthPlace: person.birth?.place ?? '',
    deathDate: inputDate(person.death?.date ?? ''),
    deathPlace: person.death?.place ?? '',
    occupation: person.occupation ?? '',
    notes: person.notes ?? '',
  }
}

export const sameInput = (first: PersonInput, second: PersonInput) =>
  (Object.keys(first) as (keyof PersonInput)[]).every((key) => first[key] === second[key])

export const hasName = ({ firstName, lastName }: Person) => Boolean(firstName?.trim() || lastName?.trim())

function changedPerson(person: Person, initial: PersonInput, input: PersonInput): Person {
  const value = (key: keyof PersonInput, old: string | undefined, read = optional) =>
    input[key] === initial[key] ? old : read(input[key])
  const event = (
    old: LifeEvent | undefined,
    date: 'birthDate' | 'deathDate',
    place: 'birthPlace' | 'deathPlace',
  ): LifeEvent | undefined => {
    const result = compact({
      date: value(date, old?.date, (text) => optional(normalizeDate(text))),
      place: value(place, old?.place),
    })
    return Object.keys(result).length > 0 ? result : undefined
  }

  return compact({
    id: person.id,
    firstName: value('firstName', person.firstName),
    lastName: value('lastName', person.lastName),
    birthSurname: value('birthSurname', person.birthSurname),
    sex: input.sex === initial.sex ? person.sex : input.sex || undefined,
    birth: event(person.birth, 'birthDate', 'birthPlace'),
    death: event(person.death, 'deathDate', 'deathPlace'),
    occupation: value('occupation', person.occupation),
    notes: value('notes', person.notes),
  })
}

export type UpdateProblem = 'noName' | 'tooLarge'

export type Update = { ok: true; data: FamilyData; changed: boolean } | { ok: false; error: UpdateProblem }

/**
 * The family with the person changed where `input` differs from `initial`, the values the form
 * started with. Without a change the family itself is returned.
 */
export function updatePerson(family: FamilyData, id: string, initial: PersonInput, input: PersonInput): Update {
  const person = family.persons.find((other) => other.id === id)!
  const result = changedPerson(person, initial, input)
  // Only somebody read from a file can be without a name, and may stay so.
  if (hasName(person) && !hasName(result)) return { ok: false, error: 'noName' }
  if (JSON.stringify(result, KEY_ORDER) === JSON.stringify(person, KEY_ORDER)) {
    return { ok: true, data: family, changed: false }
  }
  const data = { ...family, persons: family.persons.map((other) => (other === person ? result : other)) }
  if (!fitsInFile(data)) return { ok: false, error: 'tooLarge' }
  return { ok: true, data, changed: true }
}
