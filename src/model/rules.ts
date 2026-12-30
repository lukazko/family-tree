// Rules about relationships that a family must keep to be shown. Meant for opening a file now
// and for editing later.
import type { FamilyData, Union } from './types'

export type RelationProblem =
  | 'repeatedInUnion'
  | 'parentsTwice'
  | 'ownAncestor'
  | 'repeatedCouple'
  | 'partnerRing'
  | 'partnerDescendant'

export interface RelationError {
  code: RelationProblem
  personId: string
}

export function partnersOf({ persons, unions }: FamilyData): Map<string, string[]> {
  const partners = new Map<string, string[]>(persons.map((person) => [person.id, []]))
  for (const union of unions) {
    const [first, second] = union.partners
    if (second === undefined) continue
    partners.get(first)!.push(second)
    partners.get(second)!.push(first)
  }
  return partners
}

/**
 * People connected by partnerships; a person without a partner is a group of one. A group starts with
 * its first person in the data who has at most one partner and goes on from there, so a chain of
 * partners comes in the order in which it stands. A ring without anybody beside it is left out.
 */
export function partnerGroups(data: FamilyData): string[][] {
  const partners = partnersOf(data)
  const placed = new Set<string>()
  const groups: string[][] = []
  for (const person of data.persons) {
    if (placed.has(person.id) || partners.get(person.id)!.length > 1) continue
    const members = [person.id]
    placed.add(person.id)
    for (const id of members) {
      for (const next of partners.get(id)!) {
        if (placed.has(next)) continue
        placed.add(next)
        members.push(next)
      }
    }
    groups.push(members)
  }
  return groups
}

/** Somebody in a ring of partners; the same couple written twice counts as one. */
export function ringMember(unions: Union[]): string | undefined {
  // Union-find: a partnership of two who are already connected closes a ring through both of them.
  const up = new Map<string, string>()
  const top = (id: string): string => {
    const parent = up.get(id)
    if (parent === undefined) return id
    const found = top(parent)
    up.set(id, found)
    return found
  }
  for (const { partners } of unions) {
    const [first, second] = partners
    if (second === undefined) continue
    const [a, b] = [top(first), top(second)]
    if (a === b) return first
    up.set(a, b)
  }
  return undefined
}

/** An edge that lies on a cycle of the directed graph, if there is one. */
function cycleEdge<N extends string | string[], E extends { from: N; to: N }>(edges: E[]): E | undefined {
  const waiting = new Map<N, number>()
  const outgoing = new Map<N, E[]>()
  for (const edge of edges) {
    waiting.set(edge.from, waiting.get(edge.from) ?? 0)
    waiting.set(edge.to, (waiting.get(edge.to) ?? 0) + 1)
    const list = outgoing.get(edge.from)
    if (list) list.push(edge)
    else outgoing.set(edge.from, [edge])
  }
  const queue = [...waiting.keys()].filter((node) => waiting.get(node) === 0)
  for (const node of queue) {
    for (const { to } of outgoing.get(node) ?? []) {
      waiting.set(to, waiting.get(to)! - 1)
      if (waiting.get(to) === 0) queue.push(to)
    }
  }
  if (queue.length === waiting.size) return undefined

  // Every node left has a parent that is left too, so walking upwards must end in a cycle.
  const stuck = (node: N) => waiting.get(node)! > 0
  const incoming = new Map(edges.filter((edge) => stuck(edge.from)).map((edge) => [edge.to, edge]))
  const seen = new Set<N>()
  let node = [...waiting.keys()].find(stuck)!
  while (!seen.has(node)) {
    seen.add(node)
    node = incoming.get(node)!.from
  }
  return incoming.get(node)
}

/** The first broken rule. Expects unique ids and references to existing persons only. */
export function checkRelations(data: FamilyData): RelationError | undefined {
  const { unions } = data

  const parentsSeen = { biological: new Set<string>(), adopted: new Set<string>(), step: new Set<string>() }
  for (const union of unions) {
    const members = new Set<string>()
    for (const id of [...union.partners, ...union.children.map((child) => child.id)]) {
      if (members.has(id)) return { code: 'repeatedInUnion', personId: id }
      members.add(id)
    }
    for (const { id, type } of union.children) {
      if (parentsSeen[type].has(id)) return { code: 'parentsTwice', personId: id }
      parentsSeen[type].add(id)
    }
  }

  const descent = unions.flatMap((union) =>
    union.partners.flatMap((from) => union.children.map((child) => ({ from, to: child.id }))),
  )
  const ancestor = cycleEdge<string, (typeof descent)[number]>(descent)
  if (ancestor) return { code: 'ownAncestor', personId: ancestor.to }

  const couples = new Set<string>()
  for (const { partners } of unions) {
    if (partners.length < 2) continue
    const couple = JSON.stringify([...partners].sort())
    if (couples.has(couple)) return { code: 'repeatedCouple', personId: partners[0] }
    couples.add(couple)
  }

  const ringed = ringMember(unions)
  if (ringed !== undefined) return { code: 'partnerRing', personId: ringed }

  const groupOf = new Map(partnerGroups(data).flatMap((group) => group.map((id) => [id, group] as const)))

  // Nobody is their own ancestor, but partners share a row, which may make the rows impossible.
  const rows = unions.flatMap((union) =>
    union.children.map((child) => ({
      from: groupOf.get(union.partners[0])!,
      to: groupOf.get(child.id)!,
      childId: child.id,
    })),
  )
  const mismatch = cycleEdge<string[], (typeof rows)[number]>(rows)
  return mismatch && { code: 'partnerDescendant', personId: mismatch.childId }
}
