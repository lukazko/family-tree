import { describe, expect, it } from 'vitest'
import { OVERHEAD_BYTES } from './crypto'
import { MAX_BYTES, readFamilyFile } from './readFile'

const family = '{"version":1,"persons":[{"id":"a","firstName":"Žofie"}],"unions":[]}'

const codeOf = async (file: Blob) => {
  const result = await readFamilyFile(file)
  return result.ok ? 'ok' : result.error.code
}

describe('readFamilyFile', () => {
  it.each([
    ['without a byte order mark', family],
    ['with a byte order mark', `\uFEFF${family}`],
  ])('reads UTF-8 %s', async (_, text) => {
    const result = await readFamilyFile(new Blob([text]))

    expect(result.ok && result.data.persons[0].firstName).toBe('Žofie')
  })

  it('rejects another encoding', async () => {
    // "Žofie" in Windows-1250.
    expect(await codeOf(new Blob([new Uint8Array([0x22, 0x8e, 0x6f, 0x66, 0x69, 0x65, 0x22])]))).toBe('notUtf8')
    expect(await codeOf(new Blob([new Uint8Array([0xff, 0xfe, 0x7b, 0x00])]))).toBe('notUtf8')
    // The start of a PNG image.
    expect(await codeOf(new Blob([new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a])]))).toBe('notUtf8')
  })

  it('rejects text that is not JSON', async () => {
    expect(await codeOf(new Blob(['{"version":1']))).toBe('notJson')
    expect(await codeOf(new Blob(['']))).toBe('notJson')
  })

  it('rejects an item written twice and names it', async () => {
    const twice = family.replace('"unions":[]', '"unions":[],"unions":[]')

    expect(await readFamilyFile(new Blob([twice]))).toEqual({
      ok: false,
      error: { code: 'duplicateField', field: 'unions' },
    })
  })

  it('rejects a file over 5 MB without reading it', async () => {
    const huge = {
      size: MAX_BYTES + OVERHEAD_BYTES + 1,
      arrayBuffer: () => Promise.reject(new Error('must not be read')),
    } as unknown as Blob

    expect(await codeOf(huge)).toBe('tooLarge')
    expect(await codeOf(new Blob([family.padEnd(MAX_BYTES + 1)]))).toBe('tooLarge')
    expect(await codeOf(new Blob([family.padEnd(MAX_BYTES - 1)]))).toBe('ok')
  })

  it('says so when the file cannot be read', async () => {
    const gone = { size: 1, arrayBuffer: () => Promise.reject(new Error('gone')) } as unknown as Blob

    expect(await codeOf(gone)).toBe('unreadable')
  })
})
