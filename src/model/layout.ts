import ELK from 'elkjs/lib/elk.bundled.js'
import type { ElkExtendedEdge, ElkNode, ElkPort } from 'elkjs/lib/elk-api'
import { partnerRow } from './partnerRow'
import { partnerGroups, ringMember } from './rules'
import type { Child, FamilyData, Union } from './types'

export const CARD_WIDTH = 150
export const CARD_HEIGHT = 72
export const PARTNER_GAP = 30
const ADOPTED_OFFSET = 8
/** Distance of the levels on which partners who do not stand side by side are joined. */
export const LEVEL_STEP = 16
// Half of the width of the two rings.
const RINGS_HALF = 10

export interface Point {
  x: number
  y: number
}

export interface Card extends Point {
  personId: string
}

export interface Link {
  key: string
  unionId: string
  /** Missing on the line that joins two partners. */
  childId?: string
  adopted: boolean
  points: Point[]
  /** Where the rings go on a line under the cards; on a line between neighbours it is its middle. */
  rings?: Point
}

export interface TreeLayout {
  width: number
  height: number
  cards: Card[]
  links: Link[]
}

export interface LayoutEngine {
  layout(graph: ElkNode): Promise<ElkNode>
}

// Partners standing side by side; ELK places such a block as a single node.
interface Block {
  members: string[]
  generation: number
}

const slotX = (slot: number) => slot * (CARD_WIDTH + PARTNER_GAP)

// Offset of the index-th of several lines attached to one card, never outside of it.
const spread = (index: number, count: number) => (index - (count - 1) / 2) * Math.min(40, CARD_WIDTH / count)

function buildBlocks(data: FamilyData): Block[] {
  // A ring of partners, which a repeated couple is too, cannot be drawn.
  if (ringMember(data.unions) !== undefined) throw new Error('Unsupported combination of partnerships')
  return partnerGroups(data).map((group) => ({ members: partnerRow(group, data), generation: 0 }))
}

// A line under the cards, between the partners in the slots `left` and `right` of one block.
interface Arc {
  union: Union
  block: Block
  left: number
  right: number
  level: number
}

function findArcs(unions: Union[], blockOf: Map<string, Block>): Arc[] {
  const arcs = unions.flatMap((union) => {
    if (union.partners.length < 2) return []
    const block = blockOf.get(union.partners[0])!
    const [left, right] = union.partners.map((id) => block.members.indexOf(id)).sort((a, b) => a - b)
    return right - left > 1 ? [{ union, block, left, right, level: 1 }] : []
  })
  // A line goes below all those it spans, so the shorter ones come first.
  arcs.sort((a, b) => a.right - a.left - (b.right - b.left))
  arcs.forEach((arc, i) => {
    for (const inner of arcs.slice(0, i)) {
      if (inner.block === arc.block && inner.left >= arc.left && inner.right <= arc.right) {
        arc.level = Math.max(arc.level, inner.level + 1)
      }
    }
  })
  return arcs
}

const childTypes = (union: Union) => [...new Set(union.children.map((child) => child.type))]

/**
 * Under a card with lines to distant partners everything that leaves it downwards gets its own place:
 * the ends of those lines and the starting points of the lines to children. Returns the x of each
 * starting point inside the block, by union and type of child, and of each end, by union and slot.
 */
function underCards(unions: Union[], arcs: Arc[]) {
  const places = new Map<string, number>()
  const partnerships = (id: string) => unions.filter((union) => union.partners.length === 2 && union.partners.includes(id))
  const drops = (union: Union) => childTypes(union).map((type) => `${union.id} ${type}`)
  // The lines to the children of a distant couple start under the one with fewer partners.
  const holder = ({ block, left, right }: Arc) =>
    partnerships(block.members[left]).length < partnerships(block.members[right]).length ? left : right

  const cards = new Map<string, { block: Block; slot: number }>()
  for (const { block, left, right } of arcs) {
    for (const slot of [left, right]) cards.set(block.members[slot], { block, slot })
  }
  for (const [id, { block, slot }] of cards) {
    const here = arcs.filter((arc) => arc.block === block && (arc.left === slot || arc.right === slot))
    const own = (arc: Arc) => (holder(arc) === slot ? drops(arc.union) : [])
    const end = (arc: Arc) => `end ${arc.union.id} ${slot}`
    const items = [
      // To the left: the shallower line further left, so that no line crosses another from its card.
      ...here
        .filter((arc) => arc.right === slot)
        .sort((a, b) => a.level - b.level)
        .flatMap((arc) => [...own(arc), end(arc)]),
      ...unions.filter((union) => union.partners.length === 1 && union.partners[0] === id).flatMap(drops),
      ...here
        .filter((arc) => arc.left === slot)
        .sort((a, b) => b.level - a.level)
        .flatMap((arc) => [end(arc), ...own(arc)]),
    ]
    items.forEach((item, i) => places.set(item, slotX(slot) + (CARD_WIDTH * (i + 1)) / (items.length + 1)))
  }
  return places
}

// Every block goes one row below its lowest parent; blocks without parents sit just above their children.
function assignGenerations(blocks: Block[], edges: { from: Block; to: Block }[]): void {
  const waiting = new Map(blocks.map((block) => [block, edges.filter((edge) => edge.to === block).length]))
  const queue = blocks.filter((block) => waiting.get(block) === 0)
  const roots = [...queue]
  for (const block of queue) {
    for (const { to } of edges.filter((edge) => edge.from === block)) {
      to.generation = Math.max(to.generation, block.generation + 1)
      waiting.set(to, waiting.get(to)! - 1)
      if (waiting.get(to) === 0) queue.push(to)
    }
  }
  if (queue.length !== blocks.length) {
    throw new Error('Somebody is their own ancestor')
  }
  for (const root of roots) {
    const below = edges.filter((edge) => edge.from === root).map((edge) => edge.to.generation)
    if (below.length > 0) root.generation = Math.min(...below) - 1
  }
}

const port = (id: string, side: 'NORTH' | 'SOUTH', x: number, height: number): ElkPort => ({
  id,
  x,
  y: side === 'NORTH' ? 0 : height,
  width: 0,
  height: 0,
  layoutOptions: { 'elk.port.side': side },
})

// x of the point inside the block where the lines to the children of a union start.
function unionX(union: Union, block: Block, unions: Union[]): number {
  const slots = union.partners.map((id) => block.members.indexOf(id))
  if (slots.length === 2) {
    return slotX(Math.min(...slots)) + CARD_WIDTH + PARTNER_GAP / 2
  }
  const alone = unions.filter((other) => other.partners.length === 1 && other.partners[0] === union.partners[0])
  return slotX(slots[0]) + CARD_WIDTH / 2 + spread(alone.indexOf(union), alone.length)
}

// A union with both kinds of children has two starting points, so that a shared solid line
// never covers the dashed one.
function sourceOffset(union: Union, type: Child['type']): number {
  if (new Set(union.children.map((child) => child.type)).size < 2) return 0
  return type === 'adopted' ? ADOPTED_OFFSET : -ADOPTED_OFFSET
}

export async function layoutTree(data: FamilyData, engine: LayoutEngine = new ELK()): Promise<TreeLayout> {
  const { unions } = data
  const blocks = buildBlocks(data)
  const blockOf = new Map(blocks.flatMap((block) => block.members.map((id) => [id, block] as const)))
  const arcs = findArcs(unions, blockOf)
  const arcOf = new Map(arcs.map((arc) => [arc.union, arc]))
  const places = underCards(unions, arcs)
  // All blocks are equally high, or the cards of one row would not stand level.
  const height = CARD_HEIGHT + Math.max(0, ...arcs.map((arc) => arc.level)) * LEVEL_STEP
  // x inside the block of the point where the lines to the children of the type start.
  const startX = (union: Union, type: Child['type']) =>
    places.get(`${union.id} ${type}`) ?? unionX(union, blockOf.get(union.partners[0])!, unions) + sourceOffset(union, type)
  const ports = new Map<Block, ElkPort[]>(blocks.map((block) => [block, []]))
  const parentUnions = new Map<string, Union[]>()
  for (const union of unions) {
    for (const child of union.children) {
      parentUnions.set(child.id, [...(parentUnions.get(child.id) ?? []), union])
    }
  }

  // ELK gets only running numbers and sizes, never anything taken from the data.
  const edges: (ElkExtendedEdge & { from: Block; to: Block })[] = []
  unions.forEach((union, u) => {
    if (union.children.length === 0) return
    const from = blockOf.get(union.partners[0])!
    const sources = new Map(union.children.map(({ type }) => [type, `s${u}.${type}`]))
    for (const [type, id] of sources) {
      ports.get(from)!.push(port(id, 'SOUTH', startX(union, type), height))
    }
    union.children.forEach((child, c) => {
      const to = blockOf.get(child.id)!
      const parents = parentUnions.get(child.id)!
      const centre = slotX(to.members.indexOf(child.id)) + CARD_WIDTH / 2
      ports.get(to)!.push(port(`n${u}.${c}`, 'NORTH', centre + spread(parents.indexOf(union), parents.length), height))
      edges.push({ id: `e${u}.${c}`, sources: [sources.get(child.type)!], targets: [`n${u}.${c}`], from, to })
    })
  })
  assignGenerations(blocks, edges)

  const result = await engine.layout({
    id: 'root',
    layoutOptions: {
      'elk.algorithm': 'layered',
      'elk.direction': 'DOWN',
      'elk.edgeRouting': 'ORTHOGONAL',
      'elk.partitioning.activate': 'true',
      'elk.layered.considerModelOrder.strategy': 'NODES_AND_EDGES',
      'elk.layered.nodePlacement.strategy': 'NETWORK_SIMPLEX',
      'elk.layered.thoroughness': '30',
      'elk.spacing.nodeNode': '40',
      'elk.spacing.edgeNode': '20',
      'elk.spacing.edgeEdge': '14',
      'elk.layered.spacing.nodeNodeBetweenLayers': '40',
      'elk.layered.spacing.edgeNodeBetweenLayers': '24',
      'elk.layered.spacing.edgeEdgeBetweenLayers': '14',
    },
    children: blocks.map((block, b) => ({
      id: `b${b}`,
      width: slotX(block.members.length) - PARTNER_GAP,
      height,
      ports: ports.get(block),
      layoutOptions: {
        'elk.portConstraints': 'FIXED_POS',
        'elk.partitioning.partition': String(block.generation),
      },
    })),
    edges: edges.map(({ id, sources, targets }) => ({ id, sources, targets })),
  })

  const positions = new Map(result.children!.map((node) => [node.id, { x: node.x!, y: node.y! }]))
  const origin = new Map(blocks.map((block, b) => [block, positions.get(`b${b}`)!]))
  const routes = new Map(result.edges!.map((edge) => [edge.id, edge]))

  const cards = blocks.flatMap((block) => {
    const { x, y } = origin.get(block)!
    return block.members.map((personId, slot) => ({ personId, x: x + slotX(slot), y }))
  })

  const links: Link[] = []
  unions.forEach((union, u) => {
    const block = blockOf.get(union.partners[0])!
    const { x, y } = origin.get(block)!
    const middle = y + CARD_HEIGHT / 2
    const bottom = y + CARD_HEIGHT
    const couple = union.partners.length === 2
    const arc = arcOf.get(union)
    // Where the lines to the children leave their parents, above the point ELK routes them from.
    const from = arc ? bottom + arc.level * LEVEL_STEP : couple ? middle : bottom
    const own = { key: `p${u}`, unionId: union.id, adopted: false }
    if (arc) {
      const [left, right] = [arc.left, arc.right].map((slot) => x + places.get(`end ${union.id} ${slot}`)!)
      const points = [
        { x: left, y: bottom },
        { x: left, y: from },
        { x: right, y: from },
        { x: right, y: bottom },
      ]
      links.push({ ...own, points })
    } else if (couple) {
      const centre = x + unionX(union, block, unions)
      const points = [
        { x: centre - PARTNER_GAP / 2, y: middle },
        { x: centre + PARTNER_GAP / 2, y: middle },
      ]
      links.push({ ...own, points })
    }
    union.children.forEach((child, c) => {
      const section = (routes.get(`e${u}.${c}`) as ElkExtendedEdge).sections![0]
      const route = [section.startPoint, ...(section.bendPoints ?? []), section.endPoint]
      links.push({
        key: `c${u}.${c}`,
        unionId: union.id,
        childId: child.id,
        adopted: child.type === 'adopted',
        points: from < section.startPoint.y ? [{ x: section.startPoint.x, y: from }, ...route] : route,
      })
    })
  })
  placeRings(links)

  return { width: result.width!, height: result.height!, cards, links }
}

// The rings of a line under the cards go to the widest stretch of it that no other line crosses or leaves.
function placeRings(links: Link[]): void {
  const verticals = links.flatMap(({ points }) =>
    points.slice(1).flatMap((end, i) => {
      const start = points[i]
      return Math.abs(start.x - end.x) < 0.01
        ? [{ x: start.x, top: Math.min(start.y, end.y), bottom: Math.max(start.y, end.y) }]
        : []
    }),
  )
  for (const link of links) {
    if (link.childId !== undefined || link.points.length < 4) continue
    const [, start, end] = link.points
    const crossing = verticals
      .filter(({ x, top, bottom }) => x > start.x && x < end.x && top <= start.y && bottom >= start.y)
      .map(({ x }) => x)
    const stops = [start.x, ...crossing.sort((a, b) => a - b), end.x]
    const widest = stops.slice(1).reduce((best, stop, i) => (stop - stops[i] > stops[best + 1] - stops[best] ? i : best), 0)
    const centre = (stops[widest] + stops[widest + 1]) / 2
    link.rings = { x: Math.max(start.x + RINGS_HALF, Math.min(end.x - RINGS_HALF, centre)), y: start.y }
  }
}
