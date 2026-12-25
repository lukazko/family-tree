import { beforeAll, describe, expect, it } from 'vitest'
import { CARD_HEIGHT, CARD_WIDTH, layoutTree, PARTNER_GAP, type Card, type Link, type TreeLayout } from './layout'
import { sampleFamily } from './sampleFamily'
import type { FamilyData } from './types'

const { persons, unions } = sampleFamily

// Axis-parallel pieces of a link.
const segments = (link: Link) =>
  link.points.slice(1).map((end, i) => {
    const start = link.points[i]
    return {
      left: Math.min(start.x, end.x),
      right: Math.max(start.x, end.x),
      top: Math.min(start.y, end.y),
      bottom: Math.max(start.y, end.y),
    }
  })

let tree: TreeLayout
let cardOf: Map<string, Card>
beforeAll(async () => {
  tree = await layoutTree(sampleFamily)
  cardOf = new Map(tree.cards.map((card) => [card.personId, card]))
})

describe('layout of the sample family', () => {
  it('places every person exactly once, inside the drawing', () => {
    expect(tree.cards.map((card) => card.personId).sort()).toEqual(persons.map((p) => p.id).sort())
    for (const card of tree.cards) {
      expect(card.x).toBeGreaterThanOrEqual(0)
      expect(card.y).toBeGreaterThanOrEqual(0)
      expect(card.x + CARD_WIDTH).toBeLessThanOrEqual(tree.width)
      expect(card.y + CARD_HEIGHT).toBeLessThanOrEqual(tree.height)
    }
  })

  it('uses five rows', () => {
    expect(new Set(tree.cards.map((card) => card.y)).size).toBe(5)
  })

  it('never overlaps two cards', () => {
    const overlapping = tree.cards.flatMap((a, i) =>
      tree.cards
        .slice(i + 1)
        .filter((b) => Math.abs(a.x - b.x) < CARD_WIDTH && Math.abs(a.y - b.y) < CARD_HEIGHT)
        .map((b) => `${a.personId}/${b.personId}`),
    )
    expect(overlapping).toEqual([])
  })

  it('draws only straight angles, none of them through a card', () => {
    for (const link of tree.links) {
      for (const s of segments(link)) {
        expect(Math.min(s.right - s.left, s.bottom - s.top), link.key).toBeLessThan(0.01)
        const crossed = tree.cards.filter(
          (card) =>
            s.right > card.x + 0.5 &&
            s.left < card.x + CARD_WIDTH - 0.5 &&
            s.bottom > card.y + 0.5 &&
            s.top < card.y + CARD_HEIGHT - 0.5,
        )
        expect(crossed.map((card) => card.personId), link.key).toEqual([])
      }
    }
  })

  it('never draws the lines of two unions on top of each other', () => {
    const all = tree.links.flatMap((link) => segments(link).map((s) => ({ ...s, union: link.unionId })))
    const shared = (a0: number, a1: number, b0: number, b1: number) => Math.min(a1, b1) - Math.max(a0, b0)
    const merged = all.flatMap((a, i) =>
      all
        .slice(i + 1)
        .filter((b) => a.union !== b.union)
        .filter(
          (b) =>
            (Math.abs(a.top - b.top) < 4 && a.top === a.bottom && b.top === b.bottom && shared(a.left, a.right, b.left, b.right) > 0.5) ||
            (Math.abs(a.left - b.left) < 4 && a.left === a.right && b.left === b.right && shared(a.top, a.bottom, b.top, b.bottom) > 0.5),
        )
        .map((b) => `${a.union}/${b.union}`),
    )
    expect(merged).toEqual([])
  })

  it('puts partners side by side in one row', () => {
    for (const { partners } of unions) {
      if (partners.length !== 2) continue
      const [a, b] = partners.map((id) => cardOf.get(id)!)
      expect(a.y).toBe(b.y)
      expect(Math.abs(a.x - b.x)).toBeCloseTo(CARD_WIDTH + PARTNER_GAP)
    }
  })

  it('leads from each union exactly to its own children, which are lower than the parents', () => {
    for (const union of unions) {
      const links = tree.links.filter((link) => link.unionId === union.id && link.childId !== undefined)
      expect(links.map((link) => link.childId)).toEqual(union.children.map((child) => child.id))
      const parents = union.partners.map((id) => cardOf.get(id)!)
      for (const link of links) {
        const child = cardOf.get(link.childId!)!
        for (const parent of parents) expect(child.y).toBeGreaterThan(parent.y)
        const start = link.points[0]
        expect(start.x).toBeGreaterThanOrEqual(Math.min(...parents.map((p) => p.x)))
        expect(start.x).toBeLessThanOrEqual(Math.max(...parents.map((p) => p.x)) + CARD_WIDTH)
        const end = link.points.at(-1)!
        expect(end.y).toBeCloseTo(child.y)
        expect(end.x).toBeGreaterThan(child.x)
        expect(end.x).toBeLessThan(child.x + CARD_WIDTH)
      }
    }
  })

  it('marks exactly the adoptive links', () => {
    const adopted = tree.links.filter((link) => link.adopted).map((link) => link.childId)
    expect(adopted.sort()).toEqual(['david', 'eva'])
    expect(tree.links.some((link) => link.childId === 'david' && !link.adopted)).toBe(true)
  })
})

describe('layoutTree', () => {
  const family = (partners: [string, string][], children: Record<number, string> = {}): FamilyData => ({
    version: 1,
    persons: ['a', 'b', 'c', 'd'].map((id) => ({ id })),
    unions: partners.map((pair, i) => ({
      id: `u${i}`,
      partners: pair,
      children: children[i] ? [{ id: children[i], type: 'biological' }] : [],
    })),
  })

  it.each([
    ['a third partner', family([['a', 'b'], ['a', 'c'], ['a', 'd']])],
    ['a ring of partners', family([['a', 'b'], ['b', 'c'], ['c', 'a']])],
    ['the same couple twice', family([['a', 'b'], ['b', 'a']])],
    ['somebody being their own ancestor', family([['a', 'b'], ['c', 'd']], { 0: 'c', 1: 'a' })],
  ])('rejects %s instead of drawing it wrongly', async (_, data) => {
    await expect(layoutTree(data)).rejects.toThrow()
  })

  it('passes a failure of the library on', async () => {
    const engine = { layout: () => Promise.reject(new Error('boom')) }
    await expect(layoutTree(sampleFamily, engine)).rejects.toThrow('boom')
  })
})
