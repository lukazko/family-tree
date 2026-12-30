// The persons of the tree as they are offered for linking and found by the search.
import { fullName, lifeYears, truncate } from '../model/format'
import type { FamilyData, Person } from '../model/types'
import { strings } from './strings'

export interface PersonChoice {
  id: string
  label: string
}

const collator = new Intl.Collator('cs')

const nameless = (person: Person) => !person.firstName && !person.lastName

// By last name and first name, the nameless at the end.
const byName = (a: Person, b: Person) =>
  Number(nameless(a)) - Number(nameless(b)) ||
  collator.compare(a.lastName ?? '', b.lastName ?? '') ||
  collator.compare(a.firstName ?? '', b.firstName ?? '')

const name = ({ birthSurname, ...person }: Person) => {
  const full = truncate(fullName(person, strings.unknownName), 80)
  return birthSurname ? `${full} ${strings.withBirthSurname(truncate(birthSurname, 40))}` : full
}

// A text from a file may be megabytes long.
const description = (person: Person) =>
  [
    name(person),
    lifeYears(person, strings.about),
    person.birth?.place && truncate(person.birth.place, 40),
  ]
    .filter(Boolean)
    .join(', ')

/** Everybody but `id`, if given; entries that would read the same are numbered. */
export function personChoices({ persons }: FamilyData, id?: string): PersonChoice[] {
  const choices = persons
    .filter((person) => person.id !== id)
    .sort(byName)
    .map((person) => ({ id: person.id, label: description(person) }))
  const total = new Map<string, number>()
  for (const { label } of choices) total.set(label, (total.get(label) ?? 0) + 1)
  const seen = new Map<string, number>()
  return choices.map(({ id, label }) => {
    if (total.get(label) === 1) return { id, label }
    const position = (seen.get(label) ?? 0) + 1
    seen.set(label, position)
    return { id, label: `${label} (${position})` }
  })
}
