import { describe, expect, it } from 'vitest'
import { fitView, MAX_SCALE, pan, storedView, viewAfterResize, zoomAt, type View } from './viewport'

const content = { width: 4000, height: 1000 }
const container = { width: 1032, height: 600 }

describe('fitView', () => {
  it('shows the whole content centred', () => {
    const view = fitView(content, container)

    expect(view.scale).toBe(0.25)
    expect(view.x).toBe(16)
    expect(view.y).toBe((600 - 250) / 2)
  })

  it('does not enlarge small content beyond the maximum', () => {
    expect(fitView({ width: 10, height: 10 }, container).scale).toBe(MAX_SCALE)
  })

  it('stays positive in a container smaller than the padding', () => {
    expect(fitView(content, { width: 0, height: 0 }).scale).toBeGreaterThan(0)
  })
})

describe('pan', () => {
  it('moves without scaling', () => {
    expect(pan({ x: 1, y: 2, scale: 0.5 }, 10, -5)).toEqual({ x: 11, y: -3, scale: 0.5 })
  })
})

// Roughly the sample tree in a 1400x900 window.
const tree = { width: 6530, height: 570 }
const stage = { width: 1368, height: 780 }
const whole = fitView(tree, stage)
const centre = { x: stage.width / 2, y: stage.height / 2 }
const corners = [
  { x: 2, y: 2 },
  { x: 1366, y: 2 },
  { x: 2, y: 778 },
  { x: 1366, y: 778 },
  centre,
]

type Point = { x: number; y: number }
const zoom = (view: View, factor: number, point: Point) => zoomAt(view, factor, point, tree, stage)
const repeat = (from: View, factor: number, point: Point, times = 40) => {
  let view = from
  for (let i = 0; i < times; i++) view = zoom(view, factor, point)
  return view
}
const worldAt = (view: View, point: Point) => ({
  x: (point.x - view.x) / view.scale,
  y: (point.y - view.y) / view.scale,
})
const expectSamePlace = (before: View, after: View, point: Point) => {
  expect(worldAt(after, point).x).toBeCloseTo(worldAt(before, point).x)
  expect(worldAt(after, point).y).toBeCloseTo(worldAt(before, point).y)
}
const expectWholeInSight = (view: View) => {
  expect(view.scale).toBe(whole.scale)
  expect(view.x).toBeGreaterThanOrEqual(16 - 1e-6)
  expect(view.y).toBeGreaterThanOrEqual(16 - 1e-6)
  expect(view.x + tree.width * view.scale).toBeLessThanOrEqual(stage.width - 16 + 1e-6)
  expect(view.y + tree.height * view.scale).toBeLessThanOrEqual(stage.height - 16 + 1e-6)
}

describe('zoomAt', () => {
  it('keeps the place under the point when zooming in', () => {
    const point = { x: 300, y: 200 }
    const zoomed = zoom(whole, 1.5, point)

    expect(zoomed.scale).toBeCloseTo(whole.scale * 1.5)
    expectSamePlace(whole, zoomed, point)
  })

  it('keeps the place under the pointer when zooming out after the pointer moved', () => {
    const zoomed = repeat(whole, 1.25, { x: 500, y: 390 }, 7)
    const moved = { x: 1200, y: 390 }
    const out = zoom(zoomed, 0.9, moved)

    expect(out.scale).toBeCloseTo(zoomed.scale * 0.9)
    expectSamePlace(zoomed, out, moved)
  })

  it('gives way at the edge of the tree so that no gap opens there', () => {
    // The tree starts at the left edge; zooming out around the right one would pull it away.
    const atStart = { x: 16, y: 100, scale: 1 }
    const out = zoom(atStart, 0.8, { x: 1300, y: 390 })

    expect(out.x).toBeCloseTo(16)
    expectSamePlace(atStart, out, { x: 16, y: 390 })
  })

  it.each(corners)('returns the same way when zoomed in and out around %o', (point) => {
    const views = [whole]
    for (let i = 0; i < 9; i++) views.push(zoom(views[i], 1.25, point))

    let view = views[9]
    for (let i = 8; i >= 0; i--) {
      view = zoom(view, 0.8, point)
      expect(view.scale).toBeCloseTo(views[i].scale)
      expect(view.x).toBeCloseTo(views[i].x)
      expect(view.y).toBeCloseTo(views[i].y)
    }
    expect(view).toEqual(whole)
  })

  it('returns exactly to the whole tree after one step there and back', () => {
    for (let width = 400; width <= 2000; width++) {
      const container = { width, height: 780 }
      const fitted = fitView(tree, container)
      const point = { x: width / 3, y: 300 }
      const back = zoomAt(zoomAt(fitted, 1.25, point, tree, container), 0.8, point, tree, container)

      expect(back).toEqual(fitted)
    }
  })

  it('stops at the limits without drifting', () => {
    const largest = zoom(whole, 100, centre)
    expect(largest.scale).toBe(MAX_SCALE)
    expect(zoom(largest, 1.2, centre)).toBe(largest)

    const smallest = zoom(largest, 0.001, centre)
    expect(zoom(smallest, 0.8, corners[0])).toBe(smallest)
  })

  it('does not zoom in when asked to zoom out below a raised minimum', () => {
    const small = { x: 0, y: 0, scale: whole.scale / 2 }
    expect(zoom(small, 0.8, centre)).toBe(small)
  })

  it.each(corners)('shows the whole tree at the limit after zooming in elsewhere, pointer at %o', (point) => {
    for (const from of corners) expectWholeInSight(repeat(repeat(whole, 1.25, from), 0.8, point))
  })

  // How far the tree is out of the stage (at the largest scale it is larger than the stage in both directions).
  const gap = (view: View) =>
    Math.max(0, view.x - 16, stage.width - 16 - view.x - tree.width * view.scale) +
    Math.max(0, view.y - 16, stage.height - 16 - view.y - tree.height * view.scale)

  it.each([
    [-20000, 0],
    [20000, 3000],
    [0, -3000],
  ])('brings a tree dragged by %i, %i back step by step', (dx, dy) => {
    const start = pan(repeat(whole, 1.25, centre), dx, dy)
    const first = zoom(start, 0.8, centre)
    // Not snapped back at once.
    expect(gap(first)).toBeGreaterThan(gap(start) / 2)

    expectWholeInSight(repeat(start, 0.8, centre))
  })
})

describe('storedView', () => {
  it('forgets a view that equals the whole tree, even with rounding errors', () => {
    expect(storedView({ ...whole, x: whole.x + 1e-12 }, whole)).toBeNull()
  })

  it('keeps any other view', () => {
    const moved = pan(whole, 1, 0)
    expect(storedView(moved, whole)).toBe(moved)
  })
})

describe('viewAfterResize', () => {
  const offCentre = { ...whole, y: 100 }

  it('follows the window again when zoomed out with the whole tree in sight', () => {
    expect(viewAfterResize(offCentre, tree, stage)).toBeNull()
    expect(viewAfterResize(null, tree, stage)).toBeNull()
  })

  it('keeps a zoomed in view and a tree dragged out of sight', () => {
    const zoomed = repeat(whole, 1.25, centre, 3)
    const away = pan(whole, -600, 0)

    expect(viewAfterResize(zoomed, tree, stage)).toBe(zoomed)
    expect(viewAfterResize(away, tree, stage)).toBe(away)
  })
})
