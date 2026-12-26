import { describe, expect, it } from 'vitest'
import { changeChildType, dissolvePartnership, removeParent, setMarriageDate } from './editRelations'
import { layoutTree } from './layout'
import { MAX_BYTES, parseFamily } from './parse'
import { serializeFamily } from './serialize'
import type { Child, FamilyData, Union } from './types'

const bio = (id: string): Child => ({ id, type: 'biological' })
const adopted = (id: string): Child => ({ id, type: 'adopted' })
const union = (id: string, partners: Union['partners'], children: Child[] = [], married?: string): Union => ({
  id,
  partners,
  ...(married && { married }),
  children,
})
const family = (...unions: Union[]): FamilyData => ({
  version: 1,
  persons: [...new Set(unions.flatMap((u) => [...u.partners, ...u.children.map((child) => child.id)]))].map((id) => ({
    id,
    firstName: id,
  })),
  unions,
})

const newId = () => 'new'

// Every result must be a file the application opens and can show; the input must not change.
async function result(before: FamilyData, change: (data: FamilyData) => ReturnType<typeof dissolvePartnership>) {
  const copy = structuredClone(before)
  const changed = change(before)
  expect(before).toEqual(copy)
  if (!changed.ok) throw new Error(changed.error)
  expect(parseFamily(JSON.parse(serializeFamily(changed.data)))).toEqual({ ok: true, data: changed.data })
  await layoutTree(changed.data)
  expect(changed.data.persons).toEqual(before.persons)
  return changed.data.unions
}

describe('removeParent', () => {
  it('leaves the child with the other parent and the couple married (AC3)', async () => {
    const data = family(union('u', ['a', 'b'], [bio('x'), adopted('y')], '1970'))

    expect(await result(data, (d) => removeParent(d, 'u', 'y', 'a', newId))).toEqual([
      union('u', ['a', 'b'], [bio('x')], '1970'),
      union('new', ['b'], [adopted('y')]),
    ])
  })

  it('keeps the couple without any child', async () => {
    const data = family(union('u', ['a', 'b'], [bio('x')], '1970'))

    expect(await result(data, (d) => removeParent(d, 'u', 'x', 'b', newId))).toEqual([
      union('u', ['a', 'b'], [], '1970'),
      union('new', ['a'], [bio('x')]),
    ])
  })

  it('adds the child to the others of the parent without a second parent', async () => {
    const data = family(union('u', ['a', 'b'], [bio('x')]), union('s', ['b'], [bio('z')]))

    expect(await result(data, (d) => removeParent(d, 'u', 'x', 'a', newId))).toEqual([
      union('u', ['a', 'b'], []),
      union('s', ['b'], [bio('z'), bio('x')]),
    ])
  })

  it('does not put a child twice into one union', async () => {
    const data = family(union('u', ['a', 'b'], [bio('x')]), union('s', ['b'], [adopted('x')]))

    expect(await result(data, (d) => removeParent(d, 'u', 'x', 'a', newId))).toEqual([
      union('u', ['a', 'b'], []),
      union('s', ['b'], [adopted('x')]),
      union('new', ['b'], [bio('x')]),
    ])
  })

  it('does not reuse the id of a union', async () => {
    const data = family(union('u', ['a', 'b'], [bio('x')]))
    const ids = ['u', 'free']

    const unions = await result(data, (d) => removeParent(d, 'u', 'x', 'a', () => ids.shift()!))
    expect(unions[1].id).toBe('free')
  })

  it('forgets the union of a single parent with its last child (AC4)', async () => {
    const data = family(union('s', ['a'], [bio('x'), bio('y')]))

    expect(await result(data, (d) => removeParent(d, 's', 'x', 'a'))).toEqual([union('s', ['a'], [bio('y')])])
    const one = family(union('s', ['a'], [bio('x')], '1970'))
    expect(await result(one, (d) => removeParent(d, 's', 'x', 'a'))).toEqual([])
  })
})

describe('dissolvePartnership', () => {
  const chain = family(union('u', ['a', 'b'], [], '1970'), union('v', ['b', 'c'], []), union('s', ['a'], [bio('x')]))

  it('removes a link at the end or in the middle of a chain of partners (AC6)', async () => {
    const long = family(union('u', ['a', 'b']), union('v', ['b', 'c']), union('w', ['c', 'd']))

    expect((await result(chain, (d) => dissolvePartnership(d, 'u'))).map(({ id }) => id)).toEqual(['v', 's'])
    expect((await result(long, (d) => dissolvePartnership(d, 'v'))).map(({ id }) => id)).toEqual(['u', 'w'])
  })

  it('refuses a couple with a common child (AC7)', () => {
    const data = family(union('u', ['a', 'b'], [adopted('x')]))

    expect(dissolvePartnership(data, 'u')).toEqual({ ok: false, error: 'children' })
  })
})

describe('changeChildType', () => {
  it('changes the type there and back (AC10)', async () => {
    const data = family(union('u', ['a', 'b'], [bio('x'), bio('y')]))
    const there = await result(data, (d) => changeChildType(d, 'u', 'x'))

    expect(there).toEqual([union('u', ['a', 'b'], [adopted('x'), bio('y')])])
    expect(await result({ ...data, unions: there }, (d) => changeChildType(d, 'u', 'x'))).toEqual(data.unions)
  })

  it('refuses a second couple of parents of one type (AC11)', () => {
    const data = family(union('u', ['a'], [bio('x')]), union('v', ['b'], [adopted('x')]))

    expect(changeChildType(data, 'u', 'x')).toEqual({ ok: false, error: 'parentsOfType' })
    expect(changeChildType(data, 'v', 'x')).toEqual({ ok: false, error: 'parentsOfType' })
  })
})

describe('setMarriageDate', () => {
  const data = family(union('u', ['a', 'b'], [bio('x')], 'jaro 1970'))
  const married = (initial: string, input: string) => {
    const changed = setMarriageDate(data, 'u', initial, input)
    if (!changed.ok) throw new Error(changed.error)
    return changed
  }

  it.each([
    ['12. 6. 1974', '1974-06-12'],
    ['5/1921', '1921-05'],
    ['1921', '1921'],
    ['asi 1890', 'about 1890'],
    [' léto 1980 ', 'léto 1980'],
  ])('stores %s as %s (AC8)', (input, stored) => {
    expect(married('jaro 1970', input).data.unions[0].married).toBe(stored)
  })

  it('removes the date with an empty field (AC8)', () => {
    expect(married('jaro 1970', '  ').data.unions[0]).not.toHaveProperty('married')
  })

  it('keeps an unchanged text byte for byte (AC9)', () => {
    const odd = family(union('u', ['a', 'b'], [], ' 2.4.1915 '))
    const same = setMarriageDate(odd, 'u', ' 2.4.1915 ', ' 2.4.1915 ')

    expect(same).toEqual({ ok: true, data: odd, changed: false })
    expect(same.ok && same.data).toBe(odd)
    expect(married('jaro 1970', 'jaro 1970 ')).toMatchObject({ changed: false })
  })

  it('forgets a union of one parent that had nothing but the date', () => {
    const lone = family(union('s', ['a'], [], '1970'))

    expect(setMarriageDate(lone, 's', '1970', '')).toMatchObject({ data: { unions: [] } })
  })

  it('refuses a file over 5 MB', () => {
    expect(setMarriageDate(data, 'u', '', 'a'.repeat(MAX_BYTES))).toEqual({ ok: false, error: 'tooLarge' })
  })
})
