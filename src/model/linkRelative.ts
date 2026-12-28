// Two persons who already are in the tree becoming parent and child, or partners.
import { compact, normalizeDate, optional } from './addPerson'
import type { ParentType, Relation } from './addRelative'
import { checkRelations } from './rules'
import { fitsInFile } from './serialize'
import type { Child, FamilyData, Union } from './types'

/** Why two persons cannot be linked, with those the reason is about. */
export type LinkProblem =
  | { code: 'alreadyPartners'; ids: [string, string] }
  | { code: 'thirdPartner'; personId: string }
  | { code: 'partnerRing' }
  | { code: 'partnerDescendant' }
  | { code: 'alreadyChild'; childId: string; parentId: string }
  /** The partner the child would be added with already is its parent of the other type. */
  | { code: 'alreadyParent'; childId: string; parentId: string }
  | { code: 'twoParents'; childId: string; type: ParentType }
  | { code: 'ownAncestor'; descendantId: string; ancestorId: string }
  | { code: 'noPartnerChosen' }
  | { code: 'tooLarge' }
  | { code: 'unsupported' }

/** Set when the child gets a second parent: `parentId` joins `besideId`. */
export interface Joining {
  parentId: string
  besideId: string
  /** The two were not partners before. */
  newCouple: boolean
}

export type Link =
  /** `offersDate` when a couple comes into being whose date of marriage is not known yet. */
  | { ok: true; data: FamilyData; second?: Joining; offersDate: boolean }
  | { ok: false; error: LinkProblem }

type Unions = { unions: Union[]; second?: Joining; offersDate: boolean } | LinkProblem

const isParent = (unions: Union[], parentId: string, childId: string) =>
  unions.some((union) => union.partners.includes(parentId) && union.children.some(({ id }) => id === childId))

const parentUnion = (unions: Union[], childId: string, type: ParentType) =>
  unions.find((union) => union.children.some((child) => child.id === childId && child.type === type))

const coupleOf = (unions: Union[], first: string, second: string) =>
  unions.find((union) => union.partners.includes(first) && union.partners.includes(second))

/** The one parent of the type the child has, when there is room for a second one. */
export function singleParent({ unions }: FamilyData, childId: string, type: ParentType): string | undefined {
  const union = parentUnion(unions, childId, type)
  return union?.partners.length === 1 ? union.partners[0] : undefined
}

function isDescendant(unions: Union[], id: string, ancestorId: string): boolean {
  const seen = new Set([ancestorId])
  for (const parent of seen) {
    for (const union of unions) {
      if (union.partners.includes(parent)) union.children.forEach((child) => seen.add(child.id))
    }
  }
  return id !== ancestorId && seen.has(id)
}

// Puts the two into `relation`; `parentId` and `childId` are set for a parent and a child.
function linked(
  unions: Union[],
  id: string,
  otherId: string,
  relation: Relation,
  newId: () => string,
): Unions {
  const freshId = () => {
    let unionId = newId()
    while (unions.some((union) => union.id === unionId)) unionId = newId()
    return unionId
  }
  const married = optional(normalizeDate(relation.married ?? ''))
  const changed = (old: Union, replacement: Union) => unions.map((union) => (union === old ? replacement : union))

  if (relation.kind === 'partner') {
    if (coupleOf(unions, id, otherId)) return { code: 'alreadyPartners', ids: [id, otherId] }
    const union: Union = { id: freshId(), partners: [id, otherId], married, children: [] }
    return { unions: [...unions, compact(union)], offersDate: true }
  }

  const [parentId, childId] = relation.kind === 'parent' ? [otherId, id] : [id, otherId]
  const { type } = relation
  if (isParent(unions, parentId, childId)) return { code: 'alreadyChild', childId, parentId }
  const current = parentUnion(unions, childId, type)
  if (current?.partners.length === 2) return { code: 'twoParents', childId, type }
  if (isDescendant(unions, parentId, childId)) {
    return { code: 'ownAncestor', descendantId: parentId, ancestorId: childId }
  }

  const child: Child = { id: childId, type }
  const withChild = (union: Union): Union => ({ ...union, children: [...union.children, child] })

  if (current) {
    const besideId = current.partners[0]
    const couple = coupleOf(unions, besideId, parentId)
    const second: Joining = { parentId, besideId, newCouple: !couple }
    const left: Union = { ...current, children: current.children.filter((other) => other.id !== childId) }
    // The same clean-up as after removing a relation: a date keeps an empty union worth showing.
    const rest =
      left.children.length > 0 || left.married
        ? changed(current, left)
        : unions.filter((union) => union !== current)
    if (couple) {
      return { unions: rest.map((union) => (union === couple ? withChild(couple) : union)), second, offersDate: false }
    }
    if (left.children.length === 0) {
      // The union of the first parent becomes that of the couple; a date from the file stays.
      const joined: Union = {
        ...current,
        partners: [besideId, parentId],
        married: current.married ?? married,
        children: [child],
      }
      return { unions: changed(current, compact(joined)), second, offersDate: !current.married }
    }
    const union: Union = { id: freshId(), partners: [besideId, parentId], married, children: [child] }
    return { unions: [...rest, compact(union)], second, offersDate: true }
  }

  if (relation.kind === 'child' && relation.unionId !== null) {
    if (relation.unionId === undefined) return { code: 'noPartnerChosen' }
    const union = unions.find((other) => other.id === relation.unionId && other.partners.includes(parentId))
    const partnerId = union?.partners.find((partner) => partner !== parentId)
    if (!union || partnerId === undefined) return { code: 'unsupported' }
    if (partnerId === childId) return { code: 'partnerDescendant' }
    if (isParent(unions, partnerId, childId)) return { code: 'alreadyParent', childId, parentId: partnerId }
    if (isDescendant(unions, partnerId, childId)) {
      return { code: 'ownAncestor', descendantId: partnerId, ancestorId: childId }
    }
    return { unions: changed(union, withChild(union)), offersDate: false }
  }

  // Among the other children without a second parent, who are full siblings then.
  const alone = unions.find((union) => union.partners.length === 1 && union.partners[0] === parentId)
  return {
    unions: alone
      ? changed(alone, withChild(alone))
      : [...unions, { id: freshId(), partners: [parentId], children: [child] }],
    offersDate: false,
  }
}

/** The family with the person `id` of the detail related to the person `otherId`; no person is added. */
export function linkRelative(
  family: FamilyData,
  id: string,
  otherId: string,
  relation: Relation,
  newId: () => string = () => crypto.randomUUID(),
): Link {
  const result = linked(family.unions, id, otherId, relation, newId)
  if ('code' in result) return { ok: false, error: result }
  const { unions, second, offersDate } = result
  const data: FamilyData = { ...family, unions }

  // The same check as for an opened file.
  const broken = checkRelations(data)
  if (broken) {
    const { code, personId } = broken
    if (code === 'thirdPartner') return { ok: false, error: { code, personId } }
    if (code === 'partnerRing' || code === 'partnerDescendant') return { ok: false, error: { code } }
    return { ok: false, error: { code: 'unsupported' } }
  }
  if (!fitsInFile(data)) return { ok: false, error: { code: 'tooLarge' } }
  return { ok: true, data, ...(second && { second }), offersDate }
}
