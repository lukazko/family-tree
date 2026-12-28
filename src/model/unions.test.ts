import { describe, expect, it } from 'vitest'
import type { Union } from './types'
import { freshUnionId, meaningless, withSingleParent } from './unions'

const ids = (...values: string[]) => () => values.shift()!

describe('unions', () => {
  it('skips an id already taken', () => {
    expect(freshUnionId([{ id: 'a', partners: ['p'], children: [] }], ids('a', 'b'))).toBe('b')
  })

  it('takes one parent without a child and a date as no relation', () => {
    expect(meaningless({ id: 'a', partners: ['p'], children: [] })).toBe(true)
    expect(meaningless({ id: 'a', partners: ['p'], married: '1960', children: [] })).toBe(false)
    expect(meaningless({ id: 'a', partners: ['p', 'q'], children: [] })).toBe(false)
  })

  it('puts the child into the first union of the parent alone, or a new one', () => {
    const unions: Union[] = [
      { id: 'a', partners: ['p'], children: [] },
      { id: 'b', partners: ['p'], children: [] },
    ]
    const child = { id: 'c', type: 'biological' as const }

    expect(withSingleParent(unions, 'p', child, ids()).map(({ children }) => children)).toEqual([[child], []])
    expect(withSingleParent(unions, 'q', child, ids('n')).at(-1)).toEqual({ id: 'n', partners: ['q'], children: [child] })
  })
})
