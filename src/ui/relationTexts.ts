// The questions asked before a relationship is removed, and why one cannot be made.
import { fullName, truncate } from '../model/format'
import type { LinkProblem } from '../model/linkRelative'
import type { FamilyData } from '../model/types'
import { strings } from './strings'

const text = strings.relations

/** A name from a file may be megabytes long. */
export function shortName(data: FamilyData, id: string): string {
  const person = data.persons.find((other) => other.id === id)!
  return truncate(fullName(person, strings.unknownName), 80)
}

export function removeParentQuestion(data: FamilyData, unionId: string, childId: string, parentId: string): string {
  const union = data.unions.find((other) => other.id === unionId)!
  const second = union.partners.find((partner) => partner !== parentId)
  const parent = shortName(data, parentId)
  const child = shortName(data, childId)
  // A union of one parent ends with its last child.
  const dateGoes = second === undefined && union.children.length === 1 && union.married !== undefined
  return [
    text.confirmRemove(parent, child),
    second === undefined ? text.childLeaves(child, parent) : text.childStays(child, shortName(data, second)),
    ...(dateGoes ? [text.dateDeleted] : []),
  ].join(' ')
}

/** `id` is the person whose detail the partnership is ended from; they are named first. */
export function dissolveQuestion(data: FamilyData, unionId: string, id: string): string {
  const union = data.unions.find((other) => other.id === unionId)!
  const partner = union.partners.find((other) => other !== id)!
  return [
    text.confirmDissolve(shortName(data, id), shortName(data, partner)),
    ...(union.married ? [text.dateDeleted] : []),
  ].join(' ')
}

/** Why the two cannot be linked. A missing choice is not a reason yet. */
export function linkReason(data: FamilyData, problem: LinkProblem): string | undefined {
  const name = (id: string) => shortName(data, id)
  const reasons = strings.link.reasons
  switch (problem.code) {
    case 'alreadyPartners':
      return reasons.alreadyPartners(name(problem.ids[0]), name(problem.ids[1]))
    case 'thirdPartner':
      return reasons.thirdPartner(name(problem.personId))
    case 'alreadyChild':
      return reasons.alreadyChild(name(problem.childId), name(problem.parentId))
    case 'alreadyParent':
      return reasons.alreadyParent(name(problem.parentId), name(problem.childId))
    case 'twoParents':
      return reasons.twoParents[problem.type](name(problem.childId))
    case 'ownAncestor':
      return reasons.ownAncestor(name(problem.descendantId), name(problem.ancestorId))
    case 'noPartnerChosen':
      return undefined
    case 'partnerRing':
    case 'partnerDescendant':
      return reasons[problem.code]
    case 'tooLarge':
    case 'unsupported':
      return strings.link.errors[problem.code]
  }
}
