// Reads a family from a file the user has chosen. Nothing leaves the browser and nothing is logged:
// the errors of the decoder and of JSON.parse may quote the data.
import { MAX_BYTES, parseFamily, type ParseError, type ParseResult } from '../model/parse'
import { findDuplicateKey } from './duplicateKey'

export { MAX_BYTES }

export type FileError =
  | ParseError
  | { code: 'tooLarge' | 'unreadable' | 'notUtf8' | 'notJson' }
  | { code: 'duplicateField'; field: string }

export type ReadResult = ParseResult | { ok: false; error: FileError }

const failed = (code: 'tooLarge' | 'unreadable' | 'notUtf8' | 'notJson'): ReadResult => ({ ok: false, error: { code } })

export async function readFamilyFile(file: Blob): Promise<ReadResult> {
  if (file.size > MAX_BYTES) return failed('tooLarge')

  let bytes: ArrayBuffer
  try {
    bytes = await file.arrayBuffer()
  } catch {
    return failed('unreadable')
  }

  let text: string
  try {
    // A byte order mark at the start is dropped by the decoder.
    text = new TextDecoder('utf-8', { fatal: true }).decode(bytes)
  } catch {
    return failed('notUtf8')
  }

  let value: unknown
  try {
    value = JSON.parse(text)
  } catch {
    return failed('notJson')
  }
  // Before the content is checked: that sees only the last of the two.
  const field = findDuplicateKey(text)
  if (field !== undefined) return { ok: false, error: { code: 'duplicateField', field } }
  return parseFamily(value)
}
