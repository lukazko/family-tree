// The encrypted file: a binary header followed by the family encrypted with AES-256-GCM.
// Web Crypto only. Nothing is logged and the password is never kept as text.
//
//   0  8 bytes   "RODOKMEN"
//   8  1 byte    version of the encrypted format
//   9  1 byte    key derivation, 1 = PBKDF2-HMAC-SHA256
//  10  4 bytes   number of iterations, big-endian
//  14 16 bytes   salt
//  30 12 bytes   initialization vector
//  42            ciphertext with its 16 byte tag
//
// The whole header is authenticated. Version 1 fixes the cipher and the lengths.

const MAGIC = new TextEncoder().encode('RODOKMEN')
const VERSION = 1
const PBKDF2_SHA256 = 1
const ITERATIONS_AT = 10
const SALT_AT = 14
const IV_AT = 30
const TAG_BYTES = 16

export const HEADER_BYTES = 42
/** How much longer the encrypted file is than its content. */
export const OVERHEAD_BYTES = HEADER_BYTES + TAG_BYTES

/** Written into new files; fewer are not accepted when reading. */
export const ITERATIONS = 600_000
/** More would let a forged file freeze the browser. */
export const MAX_ITERATIONS = 10_000_000

/** The remembered password: a key that cannot be exported, so the text does not have to be kept. */
export type PasswordKey = CryptoKey

export type HeaderError = 'truncated' | 'unknownEncryption' | 'badIterations'

/** The same letters typed on different systems give the same password. Nothing is trimmed. */
export const importPassword = (password: string): Promise<PasswordKey> =>
  crypto.subtle.importKey('raw', new TextEncoder().encode(password.normalize('NFC')), 'PBKDF2', false, ['deriveKey'])

/** Told by the content, not by the name of the file. */
export const isEncrypted = (bytes: Uint8Array) => MAGIC.every((byte, index) => bytes[index] === byte)

const iterationsOf = (bytes: Uint8Array) => new DataView(bytes.buffer, bytes.byteOffset).getUint32(ITERATIONS_AT)

/** What is wrong with an encrypted file and can be told without the password. */
export function headerError(bytes: Uint8Array): HeaderError | undefined {
  if (bytes.length < OVERHEAD_BYTES) return 'truncated'
  if (bytes[8] !== VERSION || bytes[9] !== PBKDF2_SHA256) return 'unknownEncryption'
  const iterations = iterationsOf(bytes)
  if (iterations < ITERATIONS || iterations > MAX_ITERATIONS) return 'badIterations'
  return undefined
}

/** `header` supplies the salt, the number of iterations and is itself authenticated. */
async function cipher(header: Uint8Array<ArrayBuffer>, password: PasswordKey, usage: 'encrypt' | 'decrypt') {
  const key = await crypto.subtle.deriveKey(
    { name: 'PBKDF2', hash: 'SHA-256', salt: header.subarray(SALT_AT, IV_AT), iterations: iterationsOf(header) },
    password,
    { name: 'AES-GCM', length: 256 },
    false,
    [usage],
  )
  const parameters = {
    name: 'AES-GCM',
    iv: header.subarray(IV_AT, HEADER_BYTES),
    additionalData: header,
    tagLength: TAG_BYTES * 8,
  }
  return { key, parameters }
}

/** A new salt and initialization vector every time. */
export async function encrypt(content: Uint8Array<ArrayBuffer>, password: PasswordKey): Promise<Uint8Array<ArrayBuffer>> {
  const header = new Uint8Array(HEADER_BYTES)
  header.set(MAGIC)
  header[8] = VERSION
  header[9] = PBKDF2_SHA256
  new DataView(header.buffer).setUint32(ITERATIONS_AT, ITERATIONS)
  crypto.getRandomValues(header.subarray(SALT_AT, HEADER_BYTES))

  const { key, parameters } = await cipher(header, password, 'encrypt')
  const encrypted = new Uint8Array(await crypto.subtle.encrypt(parameters, key, content))

  const file = new Uint8Array(HEADER_BYTES + encrypted.length)
  file.set(header)
  file.set(encrypted, HEADER_BYTES)
  return file
}

/**
 * For a file without a `headerError`. Rejects on a wrong password and on any changed byte,
 * the two cannot be told apart.
 */
export async function decrypt(file: Uint8Array<ArrayBuffer>, password: PasswordKey): Promise<Uint8Array<ArrayBuffer>> {
  const { key, parameters } = await cipher(file.slice(0, HEADER_BYTES), password, 'decrypt')
  return new Uint8Array(await crypto.subtle.decrypt(parameters, key, file.subarray(HEADER_BYTES)))
}
