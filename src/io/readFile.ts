// Reads a family from a file the user has chosen. Nothing leaves the browser and nothing is logged:
// the errors of the decoder and of JSON.parse may quote the data.
import { MAX_BYTES, parseFamily, type ParseError, type ParseResult } from '../model/parse'
import { decrypt, headerError, isEncrypted, OVERHEAD_BYTES, type HeaderError, type PasswordKey } from './crypto'
import { findDuplicateKey } from './duplicateKey'

export { MAX_BYTES }

type PlainError =
  | 'tooLarge'
  | 'unreadable'
  | 'notUtf8'
  | 'notJson'
  | HeaderError
  /** Encrypted and no password was given. */
  | 'passwordNeeded'
  /** Or a changed file. */
  | 'wrongPassword'

export type FileError = ParseError | { code: PlainError } | { code: 'duplicateField'; field: string }

export type ReadResult = ParseResult | { ok: false; error: FileError }

const failed = (code: PlainError): ReadResult => ({ ok: false, error: { code } })

/** `password` is used only for an encrypted file. */
export async function readFamilyFile(file: Blob, password?: PasswordKey): Promise<ReadResult> {
  // The limit is that of the family itself, the encryption around it does not count.
  if (file.size > MAX_BYTES + OVERHEAD_BYTES) return failed('tooLarge')

  let bytes: Uint8Array<ArrayBuffer>
  try {
    bytes = new Uint8Array(await file.arrayBuffer())
  } catch {
    return failed('unreadable')
  }

  if (isEncrypted(bytes)) {
    const fault = headerError(bytes)
    if (fault) return failed(fault)
    if (!password) return failed('passwordNeeded')
    try {
      bytes = await decrypt(bytes, password)
    } catch {
      return failed('wrongPassword')
    }
  } else if (bytes.length > MAX_BYTES) {
    return failed('tooLarge')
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
