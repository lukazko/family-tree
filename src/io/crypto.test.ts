import { describe, expect, it } from 'vitest'
import {
  decrypt,
  encrypt,
  HEADER_BYTES,
  headerError,
  importPassword,
  isEncrypted,
  ITERATIONS,
  MAX_ITERATIONS,
  OVERHEAD_BYTES,
} from './crypto'

const encode = (text: string) => new TextEncoder().encode(text)
const decode = (bytes: Uint8Array) => new TextDecoder().decode(bytes)

const content = '{"note":"Žofie"}'

const withIterations = (file: Uint8Array<ArrayBuffer>, iterations: number) => {
  const changed = file.slice()
  new DataView(changed.buffer).setUint32(10, iterations)
  return changed
}

/** `file` with one bit of the byte at `position` flipped. */
const flipped = (file: Uint8Array<ArrayBuffer>, position: number) => {
  const changed = file.slice()
  changed[position] ^= 1
  return changed
}

describe('encrypted format', () => {
  it('can be read back with the same password only', async () => {
    const password = await importPassword(' žluťoučký kůň 2026 ')
    const file = await encrypt(encode(content), password)

    expect(isEncrypted(file)).toBe(true)
    expect(headerError(file)).toBeUndefined()
    expect(file.length).toBe(encode(content).length + OVERHEAD_BYTES)
    expect(decode(await decrypt(file, password))).toBe(content)
    // Nothing is trimmed.
    await expect(decrypt(file, await importPassword('žluťoučký kůň 2026'))).rejects.toThrow()
  })

  it('has the header of version 1', async () => {
    const file = await encrypt(encode(content), await importPassword('a'))

    expect(decode(file.subarray(0, 8))).toBe('RODOKMEN')
    expect([...file.subarray(8, 10)]).toEqual([1, 1])
    expect(new DataView(file.buffer).getUint32(10)).toBe(ITERATIONS)
  })

  it('differs every time, in the salt and in the initialization vector', async () => {
    const password = await importPassword('a')
    const [first, second] = [await encrypt(encode(content), password), await encrypt(encode(content), password)]

    expect(first.subarray(14, 30)).not.toEqual(second.subarray(14, 30))
    expect(first.subarray(30, HEADER_BYTES)).not.toEqual(second.subarray(30, HEADER_BYTES))
    expect(first.subarray(HEADER_BYTES)).not.toEqual(second.subarray(HEADER_BYTES))
    expect(decode(await decrypt(second, password))).toBe(content)
  })

  it('takes the same letters written in two ways for one password', async () => {
    const composed = 'Ž ů'.normalize('NFC')
    const decomposed = composed.normalize('NFD')
    expect(composed).not.toBe(decomposed)
    const file = await encrypt(encode(content), await importPassword(composed))

    expect(decode(await decrypt(file, await importPassword(decomposed)))).toBe(content)
  })

  it('keeps a key that cannot be exported', async () => {
    const password = await importPassword('a')

    expect(password.extractable).toBe(false)
    await expect(crypto.subtle.exportKey('raw', password)).rejects.toThrow()
  })

  // Made with node:crypto. Files saved by this version must stay readable by the later ones.
  it('opens a fixed sample', async () => {
    const sample =
      'Uk9ET0tNRU4BAQAJJ8ABAgMEBQYHCAkKCwwNDg8QZGVmZ2hpamtsbW5vygdWEZY1xZXhWZd08QqzfbCKBIEhFDb70jmQvGi+9agkQ4F556gu' +
      'reO0TflBLk5tRKELfw7QcXQp3dEa81+PNHWnvDtJ71nm/uiX9UfqFdiP+xoD2EgSySXG48AeNHqQ33WWo3kORMceEf0='
    const file = Uint8Array.from(atob(sample), (char) => char.charCodeAt(0))

    expect(decode(await decrypt(file, await importPassword('zkušební heslo 007')))).toBe(
      '{"version":1,"persons":[{"id":"a","firstName":"Žofie","lastName":"Vzorová"}],"unions":[]}',
    )
  })

  it('refuses a change of any part of the file', async () => {
    const password = await importPassword('a')
    const file = await encrypt(encode(content), password)

    // Salt, initialization vector, ciphertext and tag.
    for (const position of [14, 29, 30, 41, HEADER_BYTES, file.length - 1]) {
      await expect(decrypt(flipped(file, position), password), `byte ${position}`).rejects.toThrow()
    }
    // A number of iterations that is allowed but not the one used.
    await expect(decrypt(withIterations(file, ITERATIONS + 1), password)).rejects.toThrow()
  })

  it('tells a wrong header without the password', async () => {
    const file = await encrypt(encode(content), await importPassword('a'))

    expect(isEncrypted(flipped(file, 0))).toBe(false)
    expect(headerError(file.slice(0, 20))).toBe('truncated')
    expect(headerError(file.slice(0, OVERHEAD_BYTES - 1))).toBe('truncated')
    expect(headerError(flipped(file, 8))).toBe('unknownEncryption')
    expect(headerError(flipped(file, 9))).toBe('unknownEncryption')
    for (const iterations of [0, ITERATIONS - 1, MAX_ITERATIONS + 1, 0xffffffff]) {
      expect(headerError(withIterations(file, iterations))).toBe('badIterations')
    }
    expect(headerError(withIterations(file, MAX_ITERATIONS))).toBeUndefined()
  })
})
