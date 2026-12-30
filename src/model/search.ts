// Finding persons by a part of their name.
import type { Person } from './types'

// Without diacritics and in lower case, so that neither of them matters.
const plain = (text: string) => text.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase()

/**
 * Prepares the names once, a name from a file may be megabytes long. The returned function gives the ids of
 * those whose first name, last name and birth surname together contain every word of the query, or null if there is no word.
 */
export function createSearch(persons: Person[]): (query: string) => Set<string> | null {
  const names = persons.map(({ id, firstName, lastName, birthSurname }) => ({
    id,
    name: plain(`${firstName ?? ''} ${lastName ?? ''} ${birthSurname ?? ''}`),
  }))
  return (query) => {
    const words = plain(query).split(/\s+/).filter(Boolean)
    if (words.length === 0) return null
    return new Set(names.filter(({ name }) => words.every((word) => name.includes(word))).map(({ id }) => id))
  }
}
