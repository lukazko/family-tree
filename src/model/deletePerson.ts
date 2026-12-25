import type { FamilyData, Union } from './types'

// What is left of a union without the person; nothing when the union has lost its meaning.
function without(union: Union, id: string): Union | undefined {
  const isPartner = union.partners.includes(id)
  if (!isPartner && !union.children.some((child) => child.id === id)) return union

  const [first, second] = union.partners.filter((partner) => partner !== id)
  const children = union.children.filter((child) => child.id !== id)
  // Without a parent there is nothing to hold the children together; one parent without a child
  // is no relation at all.
  if (first === undefined || (second === undefined && children.length === 0)) return undefined
  const left: Union = { ...union, partners: second === undefined ? [first] : [first, second], children }
  // The marriage was with the person who is gone.
  if (isPartner) delete left.married
  return left
}

export type Deletion = { ok: true; data: FamilyData } | { ok: false; error: 'lastPerson' }

/** The family without the person and without any reference to them. */
export function deletePerson(family: FamilyData, id: string): Deletion {
  // A file without any person cannot be opened.
  if (family.persons.length === 1) return { ok: false, error: 'lastPerson' }
  return {
    ok: true,
    data: {
      version: 1,
      persons: family.persons.filter((person) => person.id !== id),
      unions: family.unions.flatMap((union) => without(union, id) ?? []),
    },
  }
}
