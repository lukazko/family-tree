import type { Point } from '../model/layout'

export const CORNER_RADIUS = 10
/** Of the small arc by which a horizontal line jumps over a vertical one it has nothing to do with. */
export const HOP_RADIUS = 5

// Lines of the tree run only horizontally or vertically.
const straight = (a: Point, b: Point, c: Point) => (a.x === b.x && b.x === c.x) || (a.y === b.y && b.y === c.y)

const distance = (a: Point, b: Point) => Math.hypot(b.x - a.x, b.y - a.y)

const towards = (from: Point, to: Point, length: number): Point => {
  const ratio = length / distance(from, to)
  return { x: from.x + (to.x - from.x) * ratio, y: from.y + (to.y - from.y) * ratio }
}

// A point on a straight run is no corner and must not shorten the rounding of the next one.
const cornersOf = (points: Point[]) =>
  points.reduce<Point[]>((kept, point) => {
    const [before, last] = kept.slice(-2)
    if (last && straight(before, last, point)) kept.pop()
    kept.push(point)
    return kept
  }, [])

const xy = ({ x, y }: Point) => `${x} ${y}`

const onSegment = (point: Point, a: Point, b: Point) =>
  a.y === b.y && point.y === a.y && point.x > Math.min(a.x, b.x) && point.x < Math.max(a.x, b.x)

// The arcs over the crossings of one horizontal segment; crossings close to each other share one.
function hopCommands(from: Point, to: Point, crossings: Point[]): string {
  const direction = Math.sign(to.x - from.x)
  const xs = crossings
    .filter((point) => onSegment(point, from, to))
    .map((point) => point.x)
    .sort((a, b) => direction * (a - b))
  const groups: [number, number][] = []
  for (const x of xs) {
    const last = groups.at(-1)
    if (last && Math.abs(x - last[1]) < 2 * HOP_RADIUS) last[1] = x
    else groups.push([x, x])
  }
  const sweep = direction > 0 ? 1 : 0
  const { y } = from
  return groups
    .map(([first, last]) => {
      const radius = Math.min(HOP_RADIUS, Math.abs(first - from.x), Math.abs(to.x - last))
      const arc = `A${radius} ${radius} 0 0 ${sweep} `
      const top = first === last ? '' : `L${last} ${y - radius}`
      return `L${first - direction * radius} ${y}${arc}${first} ${y - radius}${top}${arc}${last + direction * radius} ${y}`
    })
    .join('')
}

/**
 * SVG path of a line with rounded corners. A corner takes at most half of the two segments next to it,
 * so that two corners never run into each other and the ends stay where they are. `crossings` are
 * points of horizontal segments where the line hops over another one.
 */
export function linkPath(points: Point[], crossings: Point[] = []): string {
  const corners = cornersOf(points)
  // A rounded corner must leave room for the hop next to it.
  const room = (corner: Point, other: Point) =>
    Math.max(
      0,
      Math.min(
        ...crossings
          .filter((point) => onSegment(point, corner, other))
          .map((point) => distance(corner, point) - HOP_RADIUS),
        distance(corner, other) / 2,
      ),
    )

  let path = `M${xy(corners[0])}`
  for (let i = 1; i < corners.length; i++) {
    const [previous, corner, next] = [corners[i - 1], corners[i], corners[i + 1]]
    path += hopCommands(previous, corner, crossings)
    if (next === undefined) return `${path}L${xy(corner)}`
    const radius = Math.min(CORNER_RADIUS, room(corner, previous), room(corner, next))
    if (radius === 0) path += `L${xy(corner)}`
    else path += `L${xy(towards(corner, previous, radius))}Q${xy(corner)} ${xy(towards(corner, next, radius))}`
  }
  return path
}

/**
 * The paths of all lines of a tree. Where lines of two different partnerships cross, the horizontal
 * one hops over the vertical one; lines of the same partnership meet there as branches.
 */
export function linkPaths(links: { unionId: string; points: Point[] }[]): string[] {
  const lines = links.map(({ unionId, points }) => ({ unionId, corners: cornersOf(points) }))
  const verticals = lines.flatMap(({ unionId, corners }) =>
    corners.slice(1).flatMap((end, i) => {
      const start = corners[i]
      return start.x === end.x
        ? [{ unionId, x: start.x, top: Math.min(start.y, end.y), bottom: Math.max(start.y, end.y) }]
        : []
    }),
  )
  return lines.map(({ unionId, corners }) => {
    const crossings = corners.slice(1).flatMap((end, i) => {
      const start = corners[i]
      if (start.y !== end.y) return []
      const [left, right] = [Math.min(start.x, end.x), Math.max(start.x, end.x)]
      return verticals
        .filter(
          (line) =>
            line.unionId !== unionId && line.x > left && line.x < right && line.top < start.y && line.bottom > start.y,
        )
        .map((line) => ({ x: line.x, y: start.y }))
    })
    return linkPath(corners, crossings)
  })
}
