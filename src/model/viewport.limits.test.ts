import { describe, expect, it } from 'vitest'
import { fitView, MAX_SCALE, pan, zoomAt, type Size, type View } from './viewport'

// Random but reproducible sequences of user actions (AC14).
const tree = { width: 6530, height: 570 }
const stages: Size[] = [
  { width: 1368, height: 780 },
  { width: 766, height: 449 },
  { width: 311, height: 240 },
  { width: 1866, height: 878 },
]

function randomFrom(seed: number) {
  let state = seed
  return () => (state = (state * 48271) % 2147483647) / 2147483647
}

const pointIn = (stage: Size, random: () => number) => ({
  x: random() * stage.width,
  y: random() * stage.height,
})

function expectWholeInSight(view: View, stage: Size) {
  expect(view.x).toBeGreaterThanOrEqual(16 - 1e-6)
  expect(view.y).toBeGreaterThanOrEqual(16 - 1e-6)
  expect(view.x + tree.width * view.scale).toBeLessThanOrEqual(stage.width - 16 + 1e-6)
  expect(view.y + tree.height * view.scale).toBeLessThanOrEqual(stage.height - 16 + 1e-6)
}

describe('zoom limits after arbitrary actions', () => {
  it('keeps the whole tree in sight whenever only zooming reaches the smallest scale', () => {
    for (let seed = 1; seed <= 300; seed++) {
      const random = randomFrom(seed)
      const stage = stages[seed % stages.length]
      const smallest = fitView(tree, stage).scale
      let view = fitView(tree, stage)
      for (let step = 0; step < 60; step++) {
        view = zoomAt(view, Math.exp((random() - 0.5) * 2), pointIn(stage, random), tree, stage)
        expect(view.scale).toBeGreaterThanOrEqual(smallest)
        expect(view.scale).toBeLessThanOrEqual(MAX_SCALE)
        if (view.scale === smallest) expectWholeInSight(view, stage)
      }
    }
  })

  it('brings the whole tree into sight by zooming out after dragging and resizing', () => {
    for (let seed = 1; seed <= 300; seed++) {
      const random = randomFrom(seed)
      let stage = stages[seed % stages.length]
      let view = fitView(tree, stage)
      for (let step = 0; step < 40; step++) {
        const action = random()
        if (action < 0.6) {
          view = zoomAt(view, Math.exp((random() - 0.3) * 2), pointIn(stage, random), tree, stage)
        } else if (action < 0.9) {
          view = pan(view, (random() - 0.5) * 4000, (random() - 0.5) * 2000)
        } else {
          stage = stages[Math.floor(random() * stages.length)]
        }
      }
      // A view already at or below the smallest scale cannot be zoomed out (a documented limit).
      const fitted = fitView(tree, stage)
      if (view.scale <= fitted.scale * (1 + 1e-9)) continue
      for (let i = 0; i < 60; i++) view = zoomAt(view, 0.8, pointIn(stage, random), tree, stage)

      expect(view.scale).toBe(fitted.scale)
      expectWholeInSight(view, stage)
      expect(zoomAt(view, 0.8, pointIn(stage, random), tree, stage)).toBe(view)
    }
  })
})
