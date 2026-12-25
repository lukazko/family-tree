import type { LifeEvent, Person } from './types'

export function fullName(person: Person, unknown: string): string {
  return [person.firstName, person.lastName].filter(Boolean).join(' ') || unknown
}

/** At most two card lines: first name and last name, or whichever is known. */
export function nameLines(person: Person, unknown: string): string[] {
  const lines = [person.firstName, person.lastName].filter((part): part is string => Boolean(part))
  return lines.length > 0 ? lines : [unknown]
}

export function truncate(text: string, maxLength: number): string {
  // By code points, so that a surrogate pair is never cut in half.
  const characters = Array.from(text)
  return characters.length <= maxLength ? text : `${characters.slice(0, maxLength - 1).join('').trimEnd()}…`
}

function year(event: LifeEvent | undefined, about: string): string {
  const match = /^(about\s+)?(\d{4})/.exec(event?.date ?? '')
  if (!match) return ''
  return match[1] ? `${about} ${match[2]}` : match[2]
}

export function lifeYears(person: Person, about: string): string {
  const born = year(person.birth, about)
  const died = year(person.death, about)
  if (born && died) return `${born} – ${died}`
  if (born) return `* ${born}`
  return died ? `† ${died}` : ''
}
