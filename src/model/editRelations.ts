// Changing relationships that already exist: removing a parent of a child, ending a partnership,
// the date of a marriage and the type of a child.
import type { ParentType } from './addRelative'
import { normalizeDate, optional } from './addPerson'
import { checkRelations } from './rules'
import { fitsInFile } from './serialize'
import type { FamilyData, Union } from './types'

export type RelationChangeProblem = 'children' | 'parentsOfType' | 'tooLarge' | 'unsupported'

export type RelationChange = { ok: true; data: FamilyData } | { ok: false; error: RelationChangeProblem }

const unionOf = (family: FamilyData, unionId: string) => family.unions.find((union) => union.id === unionId)!

// `replacement` takes the place of the union; without one the union disappears.
const replaced = (family: FamilyData, old: Union, replacement?: Union): Union[] =>
  family.unions.flatMap((union) => (union === old ? (replacement ?? []) : union))

// One parent without a child is no relation at all; a date from a file keeps it worth showing.
const meaningless = ({ partners, children, married }: Union) =>
  partners.length === 1 && children.length === 0 && !married

function checked(family: FamilyData, unions: Union[]): RelationChange {
  const data: FamilyData = { ...family, unions }
  // The same check as for an opened file.
  if (checkRelations(data)) return { ok: false, error: 'unsupported' }
  if (!fitsInFile(data)) return { ok: false, error: 'tooLarge' }
  return { ok: true, data }
}

/**
 * Ends the relation of one parent and one child. The other parent of the union, if there is one,
 * keeps the child, among their other children without a second parent.
 */
export function removeParent(
  family: FamilyData,
  unionId: string,
  childId: string,
  parentId: string,
  newId: () => string = () => crypto.randomUUID(),
): RelationChange {
  const union = unionOf(family, unionId)
  const child = union.children.find((other) => other.id === childId)!
  const left: Union = { ...union, children: union.children.filter((other) => other !== child) }
  const second = union.partners.find((partner) => partner !== parentId)

  if (second === undefined) {
    // With its only parent the union ends, together with a date it may carry.
    return checked(family, replaced(family, union, left.children.length > 0 ? left : undefined))
  }

  const unions = replaced(family, union, left)
  // Nobody can be twice in one union, so one that already has the child is passed over.
  const alone = unions.find(
    (other) =>
      other.partners.length === 1 &&
      other.partners[0] === second &&
      !other.children.some(({ id }) => id === childId),
  )
  if (alone) {
    return checked(
      family,
      unions.map((other) => (other === alone ? { ...alone, children: [...alone.children, child] } : other)),
    )
  }
  let id = newId()
  while (family.unions.some((other) => other.id === id)) id = newId()
  return checked(family, [...unions, { id, partners: [second], children: [child] }])
}

/** Ends a partnership without common children; both persons stay. */
export function dissolvePartnership(family: FamilyData, unionId: string): RelationChange {
  const union = unionOf(family, unionId)
  if (union.children.length > 0) return { ok: false, error: 'children' }
  return checked(family, replaced(family, union))
}

/** Whether the person already is a child of the type in some union. */
export const hasParentsOfType = (family: FamilyData, childId: string, type: ParentType) =>
  family.unions.some((union) => union.children.some((child) => child.id === childId && child.type === type))

export const otherType = (type: ParentType): ParentType => (type === 'adopted' ? 'biological' : 'adopted')

/** Turns a biological child of the union into an adopted one and back, towards both parents. */
export function changeChildType(family: FamilyData, unionId: string, childId: string): RelationChange {
  const union = unionOf(family, unionId)
  const type = otherType(union.children.find((child) => child.id === childId)!.type as ParentType)
  if (hasParentsOfType(family, childId, type)) return { ok: false, error: 'parentsOfType' }
  const children = union.children.map((child) => (child.id === childId ? { ...child, type } : child))
  return checked(family, replaced(family, union, { ...union, children }))
}

export type MarriageChange =
  | { ok: true; data: FamilyData; changed: boolean }
  | { ok: false; error: RelationChangeProblem }

/**
 * Sets or removes the date of a marriage. `initial` is the value the form started with: without
 * a change of it the family itself is returned, so that a text from a file stays as it was.
 */
export function setMarriageDate(family: FamilyData, unionId: string, initial: string, input: string): MarriageChange {
  const union = unionOf(family, unionId)
  const married = optional(normalizeDate(input))
  if (input === initial || married === union.married) return { ok: true, data: family, changed: false }

  const changed: Union = { ...union, married }
  if (married === undefined) delete changed.married
  const result = checked(family, replaced(family, union, meaningless(changed) ? undefined : changed))
  return result.ok ? { ...result, changed: true } : result
}
