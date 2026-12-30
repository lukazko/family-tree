// The order in which the partners of one group stand in their row.
import { byDate } from './relatives'
import type { FamilyData, Union } from './types'

/** Somebody with more partners than can stand beside them. */
export const MANY_PARTNERS = 3

/** Whether some row depends on the dates of the marriages. */
export function orderedByDate({ unions }: FamilyData): boolean {
  const count = new Map<string, number>()
  for (const { partners } of unions) {
    if (partners.length < 2) continue
    for (const id of partners) count.set(id, (count.get(id) ?? 0) + 1)
  }
  return [...count.values()].some((partners) => partners >= MANY_PARTNERS)
}

/**
 * The row of a group of partners without a ring, as `partnerGroups` gives it. Chains stay as they
 * are. Otherwise the person with the most partners stands in the middle and the partners alternate
 * around them by the date of marriage: the first on the left, the second on the right, the third
 * further left and so on. Everybody a partner brings along stands behind that partner, so the lines
 * between partners only nest and never cross.
 */
export function partnerRow(group: string[], { persons, unions }: FamilyData): string[] {
  const inGroup = new Set(group)
  const couples = new Map<string, Union[]>(group.map((id) => [id, []]))
  for (const union of unions) {
    if (union.partners.length === 2 && inGroup.has(union.partners[0])) {
      for (const id of union.partners) couples.get(id)!.push(union)
    }
  }
  const count = (id: string) => couples.get(id)!.length
  if (group.every((id) => count(id) < MANY_PARTNERS)) return group

  // The one with the most partners; of several the first in the data.
  const most = Math.max(...group.map(count))
  const centre = persons.find(({ id }) => inGroup.has(id) && count(id) === most)!.id
  const partnersByDate = (id: string) =>
    byDate(couples.get(id)!, (union) => union.married).map((union) => union.partners.find((other) => other !== id)!)

  // The row on one side of `from`, beginning with `id` next to them; `side` is 0 to the left, 1 to the right.
  const branch = (id: string, from: string, side: number): string[] => {
    const partners = partnersByDate(id)
    // Somebody further away with many partners keeps the date order where it can: those belonging to
    // the side they were reached from stand between.
    const between =
      from !== centre && partners.length >= MANY_PARTNERS
        ? partners.filter((other, i) => other !== from && i % 2 !== side)
        : []
    const behind = partners.filter((other) => other !== from && !between.includes(other))
    return [
      // Seen from `id` they go the other way.
      ...between.flatMap((other) => branch(other, id, 1 - side)).reverse(),
      id,
      ...behind.flatMap((other) => branch(other, id, side)),
    ]
  }

  const partners = partnersByDate(centre)
  const side = (which: number) => partners.filter((_, i) => i % 2 === which).flatMap((id) => branch(id, centre, which))
  return [...side(0).reverse(), centre, ...side(1)]
}
