import { describe, expect, it } from 'vitest'
import { MAX_BYTES, parseFamily } from './parse'
import { fitsInFile, serializeFamily } from './serialize'
import type { FamilyData } from './types'

const withNotes = (notes: string): FamilyData => ({
  version: 1,
  persons: [{ id: 'a', firstName: 'A', notes }],
  unions: [],
})
const size = (text: string) => new TextEncoder().encode(text).length
// Characters of notes that make the file without spaces exactly as large as allowed.
const room = MAX_BYTES - size(JSON.stringify(withNotes('')))

describe('serializeFamily', () => {
  it('indents by two spaces and ends with a new line', () => {
    expect(serializeFamily(withNotes('x'))).toBe(`${JSON.stringify(withNotes('x'), null, 2)}\n`)
  })

  it('drops the indentation only when the indented file would be too large', () => {
    const data = withNotes('x'.repeat(room))
    const saved = serializeFamily(data)

    expect(saved).toBe(JSON.stringify(data))
    expect(size(saved)).toBe(MAX_BYTES)
    expect(fitsInFile(data)).toBe(true)
    expect(parseFamily(JSON.parse(saved)).ok).toBe(true)
    expect(fitsInFile(withNotes('x'.repeat(room + 1)))).toBe(false)
  })
})
