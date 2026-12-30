import type { Point } from '../model/layout'

export const CORNER_RADIUS = 10

// Lines of the tree run only horizontally or vertically.
const straight = (a: Point, b: Point, c: Point) => (a.x === b.x && b.x === c.x) || (a.y === b.y && b.y === c.y)

const distance = (a: Point, b: Point) => Math.hypot(b.x - a.x, b.y - a.y)

const towards = (from: Point, to: Point, length: number): Point => {
  const ratio = length / distance(from, to)
  return { x: from.x + (to.x - from.x) * ratio, y: from.y + (to.y - from.y) * ratio }
}

/**
 * SVG path of a line with rounded corners. A corner takes at most half of the two segments next to it,
 * so that two corners never run into each other and the ends stay where they are.
 */
export function linkPath(points: Point[]): string {
  // A point on a straight run is no corner and must not shorten the rounding of the next one.
  const corners = points.reduce<Point[]>((kept, point) => {
    const [before, last] = kept.slice(-2)
    if (last && straight(before, last, point)) kept.pop()
    kept.push(point)
    return kept
  }, [])

  const xy = ({ x, y }: Point) => `${x} ${y}`
  const commands = corners.slice(1, -1).map((corner, i) => {
    const [previous, next] = [corners[i], corners[i + 2]]
    const radius = Math.min(CORNER_RADIUS, distance(previous, corner) / 2, distance(corner, next) / 2)
    if (radius === 0) return `L${xy(corner)}`
    return `L${xy(towards(corner, previous, radius))}Q${xy(corner)} ${xy(towards(corner, next, radius))}`
  })
  return `M${xy(corners[0])}${commands.join('')}L${xy(corners[corners.length - 1])}`
}
