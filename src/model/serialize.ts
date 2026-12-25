import { FIELDS } from './fields'
import type { FamilyData } from './types'

// An array as the replacer of JSON.stringify fixes the order of the keys in every object,
// so that the same family always gives the same file.
const keyOrder = Object.values(FIELDS).flatMap((fields) => Object.keys(fields))

export function serializeFamily(data: FamilyData): string {
  return `${JSON.stringify(data, keyOrder, 2)}\n`
}
