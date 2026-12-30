// Story 011: acceptance checks of the tester, through the functions the application calls.
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { encrypt, importPassword } from '../io/crypto'
import ringFile from '../../examples/004/chyba-kruh-partneru.json?raw'
import many from '../../examples/011/ok-tri-partneri.json?raw'
import { parseFamily } from '../model/parse'
import { serializeFamily } from '../model/serialize'
import type { FamilyData } from '../model/types'
import { PersonPanel } from './PersonPanel'
import { strings } from './strings'
import { noActions } from './testActions'
import { linkRelativeInTree, openFamily } from './treeState'

const example = (): FamilyData => {
  const read = parseFamily(JSON.parse(many))
  if (!read.ok) throw new Error(read.error.code)
  return read.data
}

// a has three partners and one child without a second parent; x, y and z stand apart.
const start = (): FamilyData => {
  const data = example()
  data.persons.push({ id: 'x', firstName: 'Xaver' }, { id: 'y', firstName: 'Yveta' }, { id: 'z', firstName: 'Zora' })
  return data
}

const partnersOfA = (data: FamilyData) => data.unions.filter((u) => u.partners.length === 2 && u.partners.includes('a'))

const linked = async (data: FamilyData, id: string, other: string, relation: Parameters<typeof linkRelativeInTree>[3]) => {
  const result = await linkRelativeInTree(data, id, other, relation)
  if (!result.ok) throw new Error(result.error)
  expect(result.tree.cards).toHaveLength(result.data.persons.length)
  return result.data
}

const partner = { kind: 'partner', married: '' } as const

describe('story 011 acceptance', () => {
  it('links persons of the tree as the fourth and fifth partner (AC1)', async () => {
    const fourth = await linked(start(), 'a', 'x', partner)
    const fifth = await linked(fourth, 'a', 'y', partner)

    expect(partnersOfA(fifth)).toHaveLength(5)
  })

  it('adds an existing second parent to a parent with three partners (AC2)', async () => {
    // i is the child of a alone.
    const data = await linked(start(), 'i', 'x', { kind: 'parent', type: 'biological', married: '' })

    expect(partnersOfA(data)).toHaveLength(4)
    expect(data.unions.find((u) => u.children.some((c) => c.id === 'i'))!.partners).toEqual(['a', 'x'])
  })

  it('opens what was saved encrypted and plain with the same persons and unions (AC3)', async () => {
    const data = example()
    const password = await importPassword('smyslene-heslo')
    const plain = await openFamily(new Blob([serializeFamily(data)]))
    const sealed = await encrypt(new TextEncoder().encode(serializeFamily(data)), password)
    const opened = await openFamily(new Blob([sealed]), undefined, password)

    expect(plain.ok && plain.data).toEqual(data)
    expect(opened.ok && opened.data).toEqual(data)
  })

  it.each([
    // b is a partner of a, and so is c.
    ['a ring', 'b', 'c', 'partnerRing'],
    ['the same couple', 'a', 'b', 'alreadyPartners'],
    // e is the child of a and b.
    ['a descendant of a partner', 'b', 'e', 'partnerDescendant'],
  ])('still refuses %s beside three partners, leaving the data alone (AC4)', async (_, id, other, code) => {
    const data = start()
    const before = serializeFamily(data)

    expect(await linkRelativeInTree(data, id, other, partner)).toEqual({ ok: false, error: code })
    expect(serializeFamily(data)).toBe(before)
  })

  it('names somebody of the ring, not the person with many partners beside it (AC4)', async () => {
    const data = example()
    data.unions.push({ id: 'r', partners: ['b', 'c'], children: [] })
    const opened = await openFamily(new Blob([serializeFamily(data)]))

    expect(opened).toMatchObject({ ok: false, error: { code: 'partnerRing' } })
    expect(JSON.stringify(opened)).toMatch(/Adam|Běla|Cecílie/)
  })

  it('still refuses the example with a ring of partners (AC4)', async () => {
    expect(await openFamily(new Blob([ringFile]))).toMatchObject({ ok: false, error: { code: 'partnerRing' } })
  })

  it('lists all partnerships by date and the children by the other parent (AC12)', () => {
    const data = example()
    data.unions.reverse()
    const html = renderToStaticMarkup(
      <PersonPanel data={data} selection={{ id: 'a' }} onSelect={() => {}} onClose={() => {}} actions={noActions} />,
    ).replace(/<!-- -->|<svg.*?<\/svg>/g, '')
    const section = (title: string) => new RegExp(`<section><h3>${title}</h3>.*?</section>`).exec(html)![0]
    const order = ['Běla', 'Cecílie', 'Dana'].map((name) => section(strings.partners).indexOf(name))

    expect(order).toEqual([...order].sort((a, b) => a - b))
    expect(order[0]).toBeGreaterThan(-1)
    for (const name of ['Běla', 'Cecílie', 'Dana']) {
      expect(section(strings.children)).toContain(`Druhý rodič: ${name}`)
    }
    expect(section(strings.children)).toContain(strings.unknownParent)
  })
})
