// What the form shows while a person of the tree is being linked.
import { relationOptions, type Relation } from '../model/addRelative'
import { linkRelative, singleParent } from '../model/linkRelative'
import type { FamilyData } from '../model/types'
import type { Existing } from './RelationFields'
import { linkReason, shortName } from './relationTexts'
import { strings } from './strings'

/** The state of the form when `otherId` of the tree is being linked to `id`; empty while nobody is chosen. */
export function linking(data: FamilyData, id: string, otherId: string, relation: Relation) {
  // Without the date: it does not change what can be linked.
  const link = otherId ? linkRelative(data, id, otherId, { ...relation, married: '' }) : undefined
  const get = (personId: string) => data.persons.find((person) => person.id === personId)!
  const singleChildren = (personId: string) => relationOptions(data, personId).partner.singleChildren

  const first = otherId && relation.kind === 'child' ? singleParent(data, otherId, relation.type) : undefined
  const existing: Existing = {
    // A partner is offered the date before anybody is chosen.
    offersDate: link ? link.ok && link.offersDate : relation.kind === 'partner',
    singleChildren:
      relation.kind === 'partner' ? [...singleChildren(id), ...(otherId ? singleChildren(otherId) : [])] : [],
    ...(first !== undefined &&
      first !== id && {
        joins: {
          child: get(otherId),
          unionId:
            relationOptions(data, id).child.partners.find(({ partner }) => partner.id === first)?.unionId ?? null,
          parent: get(first),
        },
      }),
  }

  const notes: string[] = []
  if (link?.ok && link.second) {
    const { parentId, besideId, newCouple } = link.second
    const childId = relation.kind === 'parent' ? id : otherId
    notes.push(strings.link.secondParent(shortName(data, parentId), shortName(data, besideId), shortName(data, childId)))
    if (newCouple) notes.push(strings.link.newCouple(shortName(data, besideId), shortName(data, parentId)))
  }
  const reason = link && !link.ok ? linkReason(data, link.error) : undefined
  return { link, existing, notes, reason }
}
