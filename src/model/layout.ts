import ELK from 'elkjs/lib/elk.bundled.js'
import type { ElkExtendedEdge, ElkNode, ElkPort } from 'elkjs/lib/elk-api'
import type { Child, FamilyData, Union } from './types'

export const CARD_WIDTH = 150
export const CARD_HEIGHT = 72
export const PARTNER_GAP = 30
const ADOPTED_OFFSET = 8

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

function buildBlocks({ persons, unions }: FamilyData): Block[] {
  const partners = new Map<string, string[]>(persons.map((person) => [person.id, []]))
  for (const union of unions) {
    const [first, second] = union.partners
    if (second === undefined) continue
    partners.get(first)!.push(second)
    partners.get(second)!.push(first)
  }

  const placed = new Set<string>()
  const chain = (start: string) => {
    const members: string[] = []
    for (let id: string | undefined = start; id !== undefined; id = partners.get(id)!.find((next) => !placed.has(next))) {
      members.push(id)
      placed.add(id)
    }
    return members
  }

  const blocks: Block[] = []
  // Chains start at an end: somebody with at most one partner.
  for (const person of persons) {
    if (!placed.has(person.id) && partners.get(person.id)!.length < 2) {
      blocks.push({ members: chain(person.id), generation: 0 })
    }
  }
  // A third partner, a ring of partners or a repeated couple cannot stand side by side.
  const couples = blocks.reduce((sum, block) => sum + block.members.length - 1, 0)
  if (placed.size !== persons.length || couples !== unions.filter((union) => union.partners.length === 2).length) {
    throw new Error('Unsupported combination of partnerships')
  }
  return blocks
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

const port = (id: string, side: 'NORTH' | 'SOUTH', x: number): ElkPort => ({
  id,
  x,
  y: side === 'NORTH' ? 0 : CARD_HEIGHT,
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
    const x = unionX(union, from, unions)
    const sources = new Map(union.children.map(({ type }) => [type, `s${u}.${type}`]))
    for (const [type, id] of sources) {
      ports.get(from)!.push(port(id, 'SOUTH', x + sourceOffset(union, type)))
    }
    union.children.forEach((child, c) => {
      const to = blockOf.get(child.id)!
      const parents = parentUnions.get(child.id)!
      const centre = slotX(to.members.indexOf(child.id)) + CARD_WIDTH / 2
      ports.get(to)!.push(port(`n${u}.${c}`, 'NORTH', centre + spread(parents.indexOf(union), parents.length)))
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
      height: CARD_HEIGHT,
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
    const couple = union.partners.length === 2
    const fromX = x + unionX(union, block, unions)
    if (couple) {
      const points = [
        { x: fromX - PARTNER_GAP / 2, y: middle },
        { x: fromX + PARTNER_GAP / 2, y: middle },
      ]
      links.push({ key: `p${u}`, unionId: union.id, adopted: false, points })
    }
    union.children.forEach((child, c) => {
      const section = (routes.get(`e${u}.${c}`) as ElkExtendedEdge).sections![0]
      const route = [section.startPoint, ...(section.bendPoints ?? []), section.endPoint]
      links.push({
        key: `c${u}.${c}`,
        unionId: union.id,
        childId: child.id,
        adopted: child.type === 'adopted',
        points: couple ? [{ x: section.startPoint.x, y: middle }, ...route] : route,
      })
    })
  })

  return { width: result.width!, height: result.height!, cards, links }
}
