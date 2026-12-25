import { describe, expect, it } from 'vitest'
import { findDuplicateKey } from './duplicateKey'

describe('findDuplicateKey', () => {
  it.each([
    ['the root', '{"version":1,"persons":[],"version":1}', 'version'],
    ['a person', '{"persons":[{"id":"a","id":"b"}]}', 'id'],
    ['a birth', '{"persons":[{"birth":{"date":"1","date":"2"}}]}', 'date'],
    ['a union', '{"unions":[{"married":"1","children":[{"id":"a"}],"married":"2"}]}', 'married'],
    ['a child', '{"unions":[{"children":[{"id":"a","type":"x","type":"y"}]}]}', 'type'],
    ['an escaped name', '{"notes":"x","n\\u006ftes":"y"}', 'notes'],
  ])('finds a name repeated in %s', (_, text, name) => {
    expect(() => JSON.parse(text)).not.toThrow()
    expect(findDuplicateKey(text)).toBe(name)
  })

  it('accepts the same name in other objects and any text in values', () => {
    const value = {
      id: '{"id":1,"id":2}',
      a: [{ id: 'id' }, { id: 'id' }],
      b: { a: 'a":{', 'c"d\\': 'c"d\\' },
      'x:y': ':',
    }

    expect(findDuplicateKey(JSON.stringify(value))).toBeUndefined()
    expect(findDuplicateKey(JSON.stringify(value, null, 2))).toBeUndefined()
  })

  it('copes with a text of megabytes', () => {
    const long = 'a\\'.repeat(1_000_000)

    expect(findDuplicateKey(JSON.stringify({ notes: long, other: long }))).toBeUndefined()
  })
})
