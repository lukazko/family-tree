// A new person added as a parent, a partner or a child of somebody: which relationships can be
// added at all, and how the unions change.
import { addPerson, compact, normalizeDate, optional, type AddProblem, type PersonInput } from './addPerson'
import { relativesOf } from './relatives'
import { checkRelations } from './rules'
import { fitsInFile } from './serialize'
import type { FamilyData, Person, Union } from './types'

export type ParentType = 'biological' | 'adopted'
export type RelativeKind = 'parent' | 'partner' | 'child'

export type Relation =
  | { kind: 'parent'; type: ParentType; married: string }
  | { kind: 'partner'; married: string }
  /** `unionId` is null for an unknown other parent and undefined when nothing has been chosen. */
  /** `married` only for an existing child whose second parent becomes a new partner. */
  | { kind: 'child'; type: ParentType; unionId: string | null | undefined; married?: string }

/** Set when the new parent joins the one parent there already is. */
export interface SecondParent {
  unionId: string
  parent: Person
  married?: string
  /** Every child of the union: all of them get the new parent. */
  children: Person[]
}

export type ParentOption =
  | { allowed: true; second?: SecondParent }
  | { allowed: false; reason: 'twoParents' }
  | { allowed: false; reason: 'parentHasTwoPartners'; parent: Person }

export interface RelationOptions {
  parent: Record<ParentType, ParentOption>
  /** `singleChildren` have no other parent and do not get the new partner as one. */
  partner: { allowed: boolean; singleChildren: Person[] }
  /** The partners a child can be added with; without one is always possible. */
  child: { partners: { unionId: string; partner: Person }[] }
}

const MAX_PARTNERS = 2

export function relationOptions(family: FamilyData, id: string): RelationOptions {
  const byId = new Map(family.persons.map((person) => [person.id, person]))
  const get = (personId: string) => byId.get(personId)!
  const partnerCount = (personId: string) =>
    family.unions.filter((union) => union.partners.length === 2 && union.partners.includes(personId)).length

  const parent = (type: ParentType): ParentOption => {
    const union = family.unions.find((other) => other.children.some((child) => child.id === id && child.type === type))
    if (!union) return { allowed: true }
    if (union.partners.length === 2) return { allowed: false, reason: 'twoParents' }
    const first = get(union.partners[0])
    if (partnerCount(first.id) >= MAX_PARTNERS) return { allowed: false, reason: 'parentHasTwoPartners', parent: first }
    const children = union.children.map((child) => get(child.id))
    return { allowed: true, second: { unionId: union.id, parent: first, married: union.married, children } }
  }

  const { partnerships } = relativesOf(family, id)
  return {
    parent: { biological: parent('biological'), adopted: parent('adopted') },
    partner: {
      allowed: partnerCount(id) < MAX_PARTNERS,
      singleChildren: partnerships.flatMap(({ partner, children }) =>
        partner ? [] : children.map((child) => child.person),
      ),
    },
    child: {
      partners: partnerships.flatMap(({ unionId, partner }) => (partner ? [{ unionId, partner }] : [])),
    },
  }
}

export type RelativeProblem = AddProblem | 'noPartnerChosen' | 'unsupported'

export type RelativeAddition = { ok: true; data: FamilyData; id: string } | { ok: false; error: RelativeProblem }

// The unions after `relation` of the person `id` to the new person `added`.
function joined(
  family: FamilyData,
  id: string,
  added: string,
  relation: Relation,
  newId: () => string,
): Union[] | RelativeProblem {
  const { unions } = family
  const options = relationOptions(family, id)
  const freshId = () => {
    let unionId = newId()
    while (unions.some((union) => union.id === unionId)) unionId = newId()
    return unionId
  }
  const changed = (unionId: string, change: (union: Union) => Union) =>
    unions.map((union) => (union.id === unionId ? change(union) : union))
  const married = (text: string) => optional(normalizeDate(text))

  if (relation.kind === 'partner') {
    if (!options.partner.allowed) return 'unsupported'
    const union: Union = { id: freshId(), partners: [id, added], married: married(relation.married), children: [] }
    return [...unions, compact(union)]
  }

  if (relation.kind === 'parent') {
    const option = options.parent[relation.type]
    if (!option.allowed) return 'unsupported'
    if (!option.second) {
      return [...unions, { id: freshId(), partners: [added], children: [{ id, type: relation.type }] }]
    }
    const { unionId, parent } = option.second
    return changed(unionId, (union) =>
      // A date from the file stays: the form does not ask for another one.
      compact({ ...union, partners: [parent.id, added], married: union.married ?? married(relation.married) }),
    )
  }

  if (relation.unionId === undefined) return 'noPartnerChosen'
  const child = { id: added, type: relation.type }
  const withChild = (union: Union): Union => ({ ...union, children: [...union.children, child] })
  if (relation.unionId !== null) {
    if (!options.child.partners.some((choice) => choice.unionId === relation.unionId)) return 'unsupported'
    return changed(relation.unionId, withChild)
  }
  // A file may hold more unions with an unknown other parent: the first one is used.
  const alone = unions.find((union) => union.partners.length === 1 && union.partners[0] === id)
  return alone ? changed(alone.id, withChild) : [...unions, { id: freshId(), partners: [id], children: [child] }]
}

/** The family with a new person related to the person `id`. */
export function addRelative(
  family: FamilyData,
  id: string,
  input: PersonInput,
  relation: Relation,
  newId: () => string = () => crypto.randomUUID(),
): RelativeAddition {
  const addition = addPerson(family, input, newId)
  if (!addition.ok) return addition
  const unions = joined(family, id, addition.id, relation, newId)
  if (!Array.isArray(unions)) return { ok: false, error: unions }

  const data: FamilyData = { ...addition.data, unions }
  // The same check as for an opened file.
  if (checkRelations(data)) return { ok: false, error: 'unsupported' }
  if (!fitsInFile(data)) return { ok: false, error: 'tooLarge' }
  return { ok: true, data, id: addition.id }
}
