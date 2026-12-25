import { afterEach, describe, expect, it, vi } from 'vitest'
import { sampleFamily } from '../model/sampleFamily'
import { serializeFamily } from '../model/serialize'
import { saveFamilyFile } from './saveFile'

afterEach(() => {
  vi.restoreAllMocks()
  vi.unstubAllGlobals()
  vi.useRealTimers()
})

describe('saveFamilyFile', () => {
  it.each([
    [undefined, 'rodokmen.json'],
    ['moje.json', 'moje.json'],
  ])('downloads the family (name %s) and releases the address', async (name, expected) => {
    vi.useFakeTimers()
    const link = { href: '', download: '', click: vi.fn() }
    vi.stubGlobal('document', { createElement: () => link })
    const create = vi.spyOn(URL, 'createObjectURL').mockReturnValue('blob:test')
    const revoke = vi.spyOn(URL, 'revokeObjectURL').mockImplementation(() => {})

    saveFamilyFile(sampleFamily, name)

    expect(link).toMatchObject({ href: 'blob:test', download: expected })
    expect(link.click).toHaveBeenCalledOnce()
    vi.runAllTimers()
    expect(revoke).toHaveBeenCalledWith('blob:test')
    expect(await (create.mock.calls[0][0] as Blob).text()).toBe(serializeFamily(sampleFamily))
  })
})
