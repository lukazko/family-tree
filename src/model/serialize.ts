import { FIELDS } from './fields'
import { MAX_BYTES } from './parse'
import type { FamilyData } from './types'

// An array as the replacer of JSON.stringify fixes the order of the keys in every object,
// so that the same family always gives the same file.
export const KEY_ORDER = Object.values(FIELDS).flatMap((fields) => Object.keys(fields))

const bytes = (text: string) => new TextEncoder().encode(text).length

/**
 * Indented by two spaces. Only a family whose indented form could not be opened again is written
 * without any spaces, so that a file the application has read can always be saved and reopened.
 */
export function serializeFamily(data: FamilyData): string {
  const indented = `${JSON.stringify(data, KEY_ORDER, 2)}\n`
  return bytes(indented) <= MAX_BYTES ? indented : JSON.stringify(data, KEY_ORDER)
}

/** Whether the saved file would be small enough to be opened. */
export const fitsInFile = (data: FamilyData) => bytes(serializeFamily(data)) <= MAX_BYTES
