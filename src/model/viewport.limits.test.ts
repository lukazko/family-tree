import { describe, expect, it } from 'vitest'
import { fitView, MAX_SCALE, zoomAt, type View } from './viewport'

// Random but reproducible sequences of zoom steps (AC11, AC14).
const tree = { width: 6530, height: 570 }
const stage = { width: 1368, height: 780 }

function randomFrom(seed: number) {
  let state = seed
  return () => (state = (state * 48271) % 2147483647) / 2147483647
}

const worldAt = (view: View, point: { x: number; y: number }) => ({
  x: (point.x - view.x) / view.scale,
  y: (point.y - view.y) / view.scale,
})

describe('zooming after arbitrary steps', () => {
  it('stays within the limits and keeps the place under the pointer', () => {
    const fitted = fitView(tree, stage)
    for (let seed = 1; seed <= 300; seed++) {
      const random = randomFrom(seed)
      let view = fitted
      for (let step = 0; step < 60; step++) {
        const point = { x: random() * stage.width, y: random() * stage.height }
        const next = zoomAt(view, Math.exp((random() - 0.5) * 2), point, fitted.scale)

        expect(next.scale).toBeGreaterThanOrEqual(fitted.scale)
        expect(next.scale).toBeLessThanOrEqual(MAX_SCALE)
        expect(worldAt(next, point).x).toBeCloseTo(worldAt(view, point).x, 5)
        expect(worldAt(next, point).y).toBeCloseTo(worldAt(view, point).y, 5)
        view = next
      }
    }
  })
})
