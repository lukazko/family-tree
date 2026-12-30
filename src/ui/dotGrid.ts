import type { View } from '../model/viewport'

const SPACING = 18
// Closer dots would turn into a grey veil on a small tree.
const MIN_SPACING = 12

/** The dots of the paper under the tree, which move and grow with it. In screen coordinates. */
export function dotGrid({ x, y, scale }: View) {
  let spacing = SPACING * scale
  while (spacing < MIN_SPACING) spacing *= 2
  const radius = 1.1 * Math.min(Math.max(scale, 0.8), 1.4)
  return { x: x % spacing, y: y % spacing, spacing, radius }
}
