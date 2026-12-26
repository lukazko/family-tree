// The questions asked before a relationship is removed.
import { fullName, truncate } from '../model/format'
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
    text.noWayBack,
  ].join(' ')
}

/** `id` is the person whose detail the partnership is ended from; they are named first. */
export function dissolveQuestion(data: FamilyData, unionId: string, id: string): string {
  const union = data.unions.find((other) => other.id === unionId)!
  const partner = union.partners.find((other) => other !== id)!
  return [
    text.confirmDissolve(shortName(data, id), shortName(data, partner)),
    ...(union.married ? [text.dateDeleted] : []),
    text.noWayBack,
  ].join(' ')
}
