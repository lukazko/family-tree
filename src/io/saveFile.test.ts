import { afterEach, beforeEach, describe, expect, it, vi, type MockInstance } from 'vitest'
import { sampleFamily } from '../model/sampleFamily'
import { serializeFamily } from '../model/serialize'
import { importPassword } from './crypto'
import { readFamilyFile } from './readFile'
import { savedFileName, saveEncryptedFile, saveFamilyFile } from './saveFile'

const link = { href: '', download: '', click: vi.fn() }
let create: MockInstance<typeof URL.createObjectURL>
let revoke: MockInstance<typeof URL.revokeObjectURL>

beforeEach(() => {
  link.click.mockClear()
  vi.stubGlobal('document', { createElement: () => link })
  create = vi.spyOn(URL, 'createObjectURL').mockReturnValue('blob:test')
  revoke = vi.spyOn(URL, 'revokeObjectURL').mockImplementation(() => {})
})

afterEach(() => {
  vi.restoreAllMocks()
  vi.unstubAllGlobals()
  vi.useRealTimers()
})

const downloaded = () => create.mock.calls[0][0] as Blob

describe('savedFileName', () => {
  it.each([
    [undefined, 'rodokmen.rodokmen', 'rodokmen.json'],
    ['moje.json', 'moje.rodokmen', 'moje.json'],
    ['moje.rodokmen', 'moje.rodokmen', 'moje.json'],
    ['Moje.JSON', 'Moje.rodokmen', 'Moje.json'],
    ['strom.txt', 'strom.txt.rodokmen', 'strom.txt.json'],
    ['a.json.bak', 'a.json.bak.rodokmen', 'a.json.bak.json'],
    ['.json', 'rodokmen.rodokmen', 'rodokmen.json'],
  ])('%s gives %s and %s', (opened, encrypted, plain) => {
    expect(savedFileName(opened, '.rodokmen')).toBe(encrypted)
    expect(savedFileName(opened, '.json')).toBe(plain)
  })
})

describe('saveFamilyFile', () => {
  it('downloads the readable family and releases the address', async () => {
    vi.useFakeTimers()

    saveFamilyFile(sampleFamily, 'moje.rodokmen')

    expect(link).toMatchObject({ href: 'blob:test', download: 'moje.json' })
    expect(link.click).toHaveBeenCalledOnce()
    vi.runAllTimers()
    expect(revoke).toHaveBeenCalledWith('blob:test')
    expect(await downloaded().text()).toBe(serializeFamily(sampleFamily))
  })
})

describe('saveEncryptedFile', () => {
  it('downloads a file with nothing readable that opens with the password', async () => {
    const password = await importPassword('heslo')

    expect(await saveEncryptedFile(sampleFamily, password, 'moje.json')).toBe(true)

    expect(link.download).toBe('moje.rodokmen')
    expect(link.click).toHaveBeenCalledOnce()
    const text = await downloaded().text()
    const written = sampleFamily.persons.flatMap((person) =>
      [person.firstName, person.lastName, person.birth?.place, person.death?.place, person.notes].filter(Boolean),
    )
    expect(written.length).toBeGreaterThan(0)
    for (const value of [...written, 'persons', 'birth', 'heslo']) expect(text).not.toContain(value)
    expect(await readFamilyFile(downloaded(), password)).toMatchObject({ ok: true })
  })

  it.each(['encrypt', 'decrypt', 'deriveKey'] as const)('downloads nothing when %s fails', async (method) => {
    const password = await importPassword('a')
    const log = vi.spyOn(console, 'error')
    vi.spyOn(crypto.subtle, method).mockRejectedValue(new Error('boom'))

    expect(await saveEncryptedFile(sampleFamily, password)).toBe(false)

    expect(create).not.toHaveBeenCalled()
    expect(link.click).not.toHaveBeenCalled()
    expect(log).not.toHaveBeenCalled()
  })

  it('downloads nothing when the file would not decrypt to the same', async () => {
    const password = await importPassword('a')
    vi.spyOn(crypto.subtle, 'decrypt').mockResolvedValue(new ArrayBuffer(1))

    expect(await saveEncryptedFile(sampleFamily, password)).toBe(false)
    expect(link.click).not.toHaveBeenCalled()
  })
})
