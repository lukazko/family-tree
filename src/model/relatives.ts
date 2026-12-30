import type { FamilyData, Person, Union } from './types'

export interface ParentGroup {
  unionId: string
  adopted: boolean
  parents: Person[]
}

export interface Sibling {
  person: Person
  /** Shares a parent, but comes from another union. */
  half: boolean
}

export interface Partnership {
  unionId: string
  /** Missing when the other parent is unknown. */
  partner?: Person
  married?: string
  children: { person: Person; adopted: boolean }[]
}

export interface Relatives {
  parents: ParentGroup[]
  siblings: Sibling[]
  partnerships: Partnership[]
}

// Dates are text; the ISO-like forms sort correctly as strings, anything else counts as unknown.
const sortKey = (date: string | undefined) => /^(?:about\s+)?(\d{4}.*)$/.exec(date ?? '')?.[1]

/** Oldest first; items without a date stay at the end in their original order. */
export function byDate<T>(items: T[], date: (item: T) => string | undefined): T[] {
  return [...items].sort((a, b) => {
    const [first, second] = [sortKey(date(a)), sortKey(date(b))]
    if (first === second) return 0
    if (first === undefined) return 1
    if (second === undefined) return -1
    return first < second ? -1 : 1
  })
}

export function relativesOf({ persons, unions }: FamilyData, id: string): Relatives {
  const byId = new Map(persons.map((person) => [person.id, person]))
  const get = (personId: string) => byId.get(personId)!
  const isChild = (union: Union) => union.children.some((child) => child.id === id)

  const parentUnions = unions.filter(isChild)
  const parentIds = new Set(parentUnions.flatMap((union) => union.partners))

  const siblingIds = new Set(
    unions
      .filter((union) => union.partners.some((partner) => parentIds.has(partner)))
      .flatMap((union) => union.children.map((child) => child.id)),
  )
  siblingIds.delete(id)
  const fullIds = new Set(parentUnions.flatMap((union) => union.children.map((child) => child.id)))

  return {
    // Biological parents first.
    parents: parentUnions
      .map((union) => ({
        unionId: union.id,
        adopted: union.children.find((child) => child.id === id)!.type === 'adopted',
        parents: union.partners.map(get),
      }))
      .sort((a, b) => Number(a.adopted) - Number(b.adopted)),
    siblings: byDate(
      [...siblingIds].map((sibling) => ({ person: get(sibling), half: !fullIds.has(sibling) })),
      ({ person }) => person.birth?.date,
    ),
    partnerships: byDate(
      unions.filter((union) => union.partners.includes(id)),
      (union) => union.married,
    ).map((union) => {
      const partnerId = union.partners.find((partner) => partner !== id)
      return {
        unionId: union.id,
        ...(partnerId !== undefined && { partner: get(partnerId) }),
        ...(union.married && { married: union.married }),
        children: byDate(
          union.children.map((child) => ({ person: get(child.id), adopted: child.type === 'adopted' })),
          ({ person }) => person.birth?.date,
        ),
      }
    }),
  }
}
