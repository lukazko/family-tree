// Story 011: three and more partners of one person, and that nothing else has moved.
import { describe, expect, it } from 'vitest'
import { CARD_HEIGHT, CARD_WIDTH, layoutTree, PARTNER_GAP, type Link, type TreeLayout } from './layout'
import { orderedByDate, partnerRow } from './partnerRow'
import { checkRelations, partnerGroups } from './rules'
import { sampleFamily } from './sampleFamily'
import type { Child, FamilyData, Union } from './types'
import before from './fixtures/layoutBefore011.json'
import { parseFamily } from './parse'
import { serializeFamily } from './serialize'

// Taken from the layout as it was before this story.
describe('a family where nobody has three partners (AC11)', () => {
  it.each(before)('looks as before: $name', async ({ data, layout }) => {
    const family = (data as FamilyData | undefined) ?? sampleFamily

    expect(orderedByDate(family)).toBe(false)
    expect(await layoutTree(family)).toEqual(layout)
  })
})

interface Segment {
  link: Link
  left: number
  right: number
  top: number
  bottom: number
}

const segmentsOf = ({ links }: TreeLayout): Segment[] =>
  links.flatMap((link) =>
    link.points.slice(1).map((end, i) => {
      const start = link.points[i]
      return {
        link,
        left: Math.min(start.x, end.x),
        right: Math.max(start.x, end.x),
        top: Math.min(start.y, end.y),
        bottom: Math.max(start.y, end.y),
      }
    }),
  )

const flat = (s: Segment) => s.bottom - s.top < 0.01
const upright = (s: Segment) => s.right - s.left < 0.01

// Whether two segments lie on each other for more than a point.
const along = (a: Segment, b: Segment) =>
  (flat(a) && flat(b) && Math.abs(a.top - b.top) < 4 && Math.min(a.right, b.right) - Math.max(a.left, b.left) > 0.5) ||
  (upright(a) && upright(b) && Math.abs(a.left - b.left) < 4 && Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > 0.5)

/** Everything wrong with the drawing of a family; an empty list when it is fine. */
function faults(data: FamilyData, tree: TreeLayout): string[] {
  const found: string[] = []
  const cardOf = new Map(tree.cards.map((card) => [card.personId, card]))
  if (tree.cards.length !== data.persons.length || cardOf.size !== data.persons.length) found.push('not everybody once')

  tree.cards.forEach((a, i) => {
    for (const b of tree.cards.slice(i + 1)) {
      if (Math.abs(a.x - b.x) < CARD_WIDTH && Math.abs(a.y - b.y) < CARD_HEIGHT) found.push(`cards ${a.personId} ${b.personId}`)
    }
  })

  const segments = segmentsOf(tree)
  for (const s of segments) {
    if (!flat(s) && !upright(s)) found.push(`slanted ${s.link.key}`)
    for (const card of tree.cards) {
      if (
        s.right > card.x + 0.5 &&
        s.left < card.x + CARD_WIDTH - 0.5 &&
        s.bottom > card.y + 0.5 &&
        s.top < card.y + CARD_HEIGHT - 0.5
      ) {
        found.push(`${s.link.key} through ${card.personId}`)
      }
    }
  }
  segments.forEach((a, i) => {
    for (const b of segments.slice(i + 1)) {
      // Lines of one union share their trunk, but a solid one never covers a dashed one.
      if ((a.link.unionId !== b.link.unionId || a.link.adopted !== b.link.adopted) && along(a, b)) {
        found.push(`${a.link.key} on ${b.link.key}`)
      }
    }
  })

  for (const union of data.unions) {
    const parents = union.partners.map((id) => cardOf.get(id)!)
    const links = tree.links.filter((link) => link.unionId === union.id)
    const line = links.find((link) => link.childId === undefined)
    if (parents.length === 2) {
      // The line leads from one card to the other one.
      const [left, right] = [...parents].sort((a, b) => a.x - b.x)
      if (left.y !== right.y) found.push(`${union.id} in two rows`)
      if (!line) {
        found.push(`${union.id} without a line`)
        continue
      }
      const [first, last] = [line.points[0], line.points.at(-1)!]
      const touches = (point: { x: number; y: number }, card: { x: number; y: number }) =>
        point.x >= card.x && point.x <= card.x + CARD_WIDTH && point.y >= card.y && point.y <= card.y + CARD_HEIGHT
      if (!touches(first, left) || !touches(last, right)) found.push(`${union.id} line misses a card`)
    } else if (line) {
      found.push(`${union.id} with a line and one partner`)
    }
    const childLinks = links.filter((link) => link.childId !== undefined)
    if (childLinks.map((link) => link.childId).join() !== union.children.map((child) => child.id).join()) {
      found.push(`${union.id} children`)
    }
    for (const link of childLinks) {
      const child = cardOf.get(link.childId!)!
      if (parents.some((parent) => child.y <= parent.y)) found.push(`${link.key} child not below`)
      const [start, end] = [link.points[0], link.points.at(-1)!]
      if (end.x <= child.x || end.x >= child.x + CARD_WIDTH || Math.abs(end.y - child.y) > 0.01) found.push(`${link.key} misses the child`)
      // It starts on the line of its own partnership, or on the card of the only parent.
      const onLine =
        line &&
        segmentsOf({ ...tree, links: [line] }).some(
          (s) => flat(s) && Math.abs(start.y - s.top) < 0.01 && start.x > s.left - 16 && start.x < s.right + 16,
        )
      const [only] = parents
      const onCard = start.x > only.x && start.x < only.x + CARD_WIDTH && Math.abs(start.y - only.y - CARD_HEIGHT) < 0.01
      if (parents.length === 2 ? !onLine : !onCard) found.push(`${link.key} starts elsewhere`)
    }
    // The rings of a line under the cards lie on it, away from the lines of others.
    if (line?.rings) {
      const { x, y } = line.rings
      if (y !== line.points[1].y || x - 10 < line.points[1].x || x + 10 > line.points[2].x) found.push(`${union.id} rings off`)
      if (segments.some((s) => upright(s) && Math.abs(s.left - x) < 10 && s.top <= y && s.bottom >= y)) {
        found.push(`${union.id} rings on a line`)
      }
    }
  }
  return found
}

const kid = (id: string, type: Child['type'] = 'biological'): Child => ({ id, type })

// `count` partners p0, p1, … of one person, married in this order, each with a child.
function manyPartners(count: number): FamilyData {
  const persons = [{ id: 'hub' }]
  const unions: Union[] = []
  for (let i = 0; i < count; i++) {
    persons.push({ id: `p${i}` }, { id: `c${i}` })
    unions.push({ id: `u${i}`, partners: ['hub', `p${i}`], married: String(1900 + i), children: [kid(`c${i}`)] })
  }
  return { version: 1, persons, unions }
}

const rowFor = (data: FamilyData, id: string) =>
  partnerRow(partnerGroups(data).find((group) => group.includes(id))!, data)

const rowOf = (tree: TreeLayout, id: string) => {
  const { y } = tree.cards.find((card) => card.personId === id)!
  return tree.cards
    .filter((card) => card.y === y)
    .sort((a, b) => a.x - b.x)
    .map((card) => card.personId)
}

describe('many partners', () => {
  it.each([3, 4, 10])('stand in one row with the person, each joined by a line (%i)', async (count) => {
    const data = manyPartners(count)
    const tree = await layoutTree(data)

    expect(faults(data, tree)).toEqual([])
    expect(rowOf(tree, 'hub')).toHaveLength(count + 1)
    expect(tree.links.filter((link) => link.childId === undefined)).toHaveLength(count)
    expect(tree.links.filter((link) => link.rings)).toHaveLength(count - 2)
  })

  it.each([
    [3, ['p2', 'p0', 'hub', 'p1']],
    [4, ['p2', 'p0', 'hub', 'p1', 'p3']],
  ])('alternate around the person by the date of marriage (AC6, %i)', async (count, expected) => {
    // Written in the data the other way round.
    const data = manyPartners(count)
    data.unions.reverse()

    expect(rowOf(await layoutTree(data), 'hub')).toEqual(expected)
  })

  it('puts marriages without a date last, in the order of the data', () => {
    const data = manyPartners(4)
    delete data.unions[0].married
    delete data.unions[2].married

    expect(rowFor(data, 'hub')).toEqual(['p0', 'p1', 'hub', 'p3', 'p2'])
  })

  it('keeps the two nearest beside the person, on the line between neighbours', async () => {
    const tree = await layoutTree(manyPartners(3))
    const x = (id: string) => tree.cards.find((card) => card.personId === id)!.x

    expect([x('hub') - x('p0'), x('p1') - x('hub')]).toEqual([CARD_WIDTH + PARTNER_GAP, CARD_WIDTH + PARTNER_GAP])
    expect(tree.links.find((link) => link.key === 'p2')!.points).toHaveLength(4)
    expect(tree.links.find((link) => link.key === 'p0')!.points).toHaveLength(2)
  })

  it('brings along the partners of partners behind them', () => {
    const data = manyPartners(3)
    data.persons.push({ id: 'q' }, { id: 'r' })
    data.unions.push({ id: 'q', partners: ['p0', 'q'], children: [] }, { id: 'r', partners: ['q', 'r'], children: [] })

    expect(rowFor(data, 'hub')).toEqual(['p2', 'r', 'q', 'p0', 'hub', 'p1'])
  })

  // `far` is reached from the person in the middle through p0 and `near`, and stands on their left.
  it.each([
    // near is the second partner of far by date, so it stays on far's right: far's order holds.
    ['1960', ['p2', 'y', 'x', 'far', 'near', 'p0', 'hub', 'p1']],
    // Now near is the third one: only near is out of its place, y keeps the right side of far.
    ['1945', ['p2', 'x', 'far', 'y', 'near', 'p0', 'hub', 'p1']],
  ])('keeps the date order of a second such person where it can (y married %s)', async (married, expected) => {
    const data = manyPartners(3)
    data.persons.push({ id: 'near' }, { id: 'far' }, { id: 'x' }, { id: 'y' })
    data.unions.push(
      { id: 'n', partners: ['p0', 'near'], children: [] },
      { id: 'f0', partners: ['near', 'far'], married: '1950', children: [] },
      { id: 'f1', partners: ['far', 'x'], married: '1940', children: [] },
      { id: 'f2', partners: ['far', 'y'], married, children: [] },
    )

    expect(rowFor(data, 'hub')).toEqual(expected)
    expect(faults(data, await layoutTree(data))).toEqual([])
  })

  it('draws adopted and biological children and those of one parent apart (AC7)', async () => {
    const data = manyPartners(3)
    for (const id of ['a', 'b', 'c', 'd', 'e', 'f']) data.persons.push({ id })
    data.unions[2].children.push(kid('a', 'adopted'))
    data.unions[0].children.push(kid('b', 'adopted'))
    data.unions.push(
      { id: 's', partners: ['hub'], children: [kid('c'), kid('d', 'adopted')] },
      { id: 't', partners: ['p2'], children: [kid('e'), kid('f', 'adopted')] },
    )

    expect(checkRelations(data)).toBeUndefined()
    expect(faults(data, await layoutTree(data))).toEqual([])
  })

  it('raises all blocks alike, so that cards of one row stay level', async () => {
    const data = manyPartners(4)
    // A brother of the person with many partners.
    data.persons.push({ id: 'mother' }, { id: 'brother' })
    data.unions.push({ id: 'm', partners: ['mother'], children: [kid('hub'), kid('brother')] })
    const tree = await layoutTree(data)
    const y = (id: string) => tree.cards.find((card) => card.personId === id)!.y

    expect(y('brother')).toBe(y('hub'))
  })
})

const examples = import.meta.glob<string>('../../examples/011/*.json', { query: '?raw', import: 'default', eager: true })

describe('the example files of the story', () => {
  it.each(Object.entries(examples))('%s can be drawn, saved and read again (AC3, AC10)', async (_, text) => {
    const read = parseFamily(JSON.parse(text))
    if (!read.ok) throw new Error(read.error.code)
    const { data } = read

    expect(checkRelations(data)).toBeUndefined()
    expect(faults(data, await layoutTree(data))).toEqual([])
    const again = parseFamily(JSON.parse(serializeFamily(data)))
    expect(again.ok && again.data).toEqual(data)
  })
})

describe('random families with many partners (AC8)', () => {
  // Small deterministic generator, so that a failure can be repeated.
  function random(seed: number) {
    return (limit: number) => (seed = (seed * 48271) % 2147483647) % limit
  }

  // Partnerships only between somebody and a newcomer, so there is never a ring; some are favourites.
  function family(below: (limit: number) => number): FamilyData {
    const ids: string[] = []
    const person = () => {
      ids.push(`i${ids.length}`)
      return ids.at(-1)!
    }
    const unions: Union[] = []
    const union = (partners: Union['partners']) => {
      unions.push({
        id: `u${unions.length}`,
        partners,
        ...(below(2) === 0 && { married: String(1900 + below(100)) }),
        children: [],
      })
      return unions.at(-1)!
    }
    const couples = (first: string) => {
      const group = [first]
      for (let i = 3 + below(6); i > 0; i--) {
        // At least three partners of the first one, the rest anywhere in the group, often of the first two.
        const one = group.length < 4 ? first : group[below(3) === 0 ? below(group.length) : below(2)]
        const other = person()
        union([one, other])
        group.push(other)
      }
      return group
    }
    const parents = couples(person())
    // The second generation: children of these unions, some of them with many partners themselves.
    const children: string[] = []
    for (const one of [...unions]) {
      for (let i = below(3); i > 0; i--) {
        const child = person()
        children.push(child)
        one.children.push(kid(child, below(5) === 0 ? 'adopted' : 'biological'))
      }
    }
    for (let i = below(3); i > 0; i--) {
      const only = union([parents[below(parents.length)]])
      const child = person()
      children.push(child)
      only.children.push(kid(child, below(3) === 0 ? 'adopted' : 'biological'))
    }
    if (children.length > 0) {
      for (const one of couples(children[below(children.length)])) {
        if (below(3) !== 0) continue
        union([one]).children.push(kid(person()))
      }
    }
    // Sometimes another pair of parents above, so that lines also come to a wide row from above.
    for (let i = below(3); i > 0; i--) {
      const child = parents[below(parents.length)]
      if (unions.some((other) => other.children.some(({ id }) => id === child))) continue
      union([person(), person()]).children.push(kid(child))
    }
    return { version: 1, persons: ids.map((id) => ({ id })), unions }
  }

  it('never overlaps cards or lines', async () => {
    const below = random(5)
    let checked = 0
    for (let run = 0; run < 150; run++) {
      const data = family(below)
      expect(checkRelations(data), `run ${run}`).toBeUndefined()
      expect(orderedByDate(data)).toBe(true)
      expect(faults(data, await layoutTree(data)), `run ${run}: ${JSON.stringify(data.unions)}`).toEqual([])
      checked++
    }
    expect(checked).toBe(150)
  }, 120_000)
})
