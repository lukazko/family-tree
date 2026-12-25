import { describe, expect, it } from 'vitest'
import { fitView, MAX_SCALE, pan, zoomAt, type View } from './viewport'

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

describe('zoomAt', () => {
  const view = { x: 100, y: 50, scale: 1 }
  const point = { x: 300, y: 200 }
  const fitted = { x: 20, y: 30, scale: 0.25 }
  const worldAt = (v: typeof view) => [(point.x - v.x) / v.scale, (point.y - v.y) / v.scale]

  it('keeps the place under the point when zooming in', () => {
    const zoomed = zoomAt(view, 1.5, point, fitted)

    expect(zoomed.scale).toBe(1.5)
    expect(worldAt(zoomed)).toEqual(worldAt(view))
  })

  it('stops at the limits without drifting', () => {
    const largest = zoomAt(view, 100, point, fitted)
    expect(largest.scale).toBe(MAX_SCALE)
    expect(zoomAt(largest, 1.2, point, fitted)).toBe(largest)

    const smallest = zoomAt(view, 0.001, point, fitted)
    expect(smallest).toBe(fitted)
    expect(zoomAt(smallest, 0.8, point, fitted)).toBe(smallest)
  })

  it('moves towards the whole content in proportion to the scale when zooming out', () => {
    // Half of the way from scale 1 to 0.25.
    expect(zoomAt(view, 0.625, point, fitted)).toEqual({ x: 60, y: 40, scale: 0.625 })
  })

  it('returns to the same view when zoomed in and out around one point', () => {
    const out = zoomAt(zoomAt(fitted, 4, point, fitted), 0.5, point, fitted)
    const direct = zoomAt(fitted, 2, point, fitted)

    expect(out.x).toBeCloseTo(direct.x)
    expect(out.y).toBeCloseTo(direct.y)
  })

  it('does not zoom in when asked to zoom out below a raised minimum', () => {
    const small = { x: 0, y: 0, scale: 0.2 }
    expect(zoomAt(small, 0.8, point, { ...fitted, scale: 0.5 })).toBe(small)
  })
})

describe('zooming out to the limit', () => {
  // Roughly the sample tree in a 1400x900 window.
  const tree = { width: 6530, height: 570 }
  const stage = { width: 1368, height: 780 }
  const whole = fitView(tree, stage)
  const centre = { x: stage.width / 2, y: stage.height / 2 }
  const repeat = (from: View, factor: number, point: { x: number; y: number }) => {
    let view = from
    for (let i = 0; i < 40; i++) view = zoomAt(view, factor, point, whole)
    return view
  }

  it('shows the whole tree when the pointer moved after zooming in', () => {
    const zoomed = repeat(whole, 1.25, { x: 1324, y: 746 })

    expect(repeat(zoomed, 0.8, { x: 14, y: 16 })).toEqual(whole)
  })

  it('shows the whole tree after zooming in and panning away', () => {
    const panned = pan(repeat(whole, 1.25, centre), -4000, 0)

    expect(repeat(panned, 0.8, centre)).toEqual(whole)
  })

  it('gets there in steps no larger than the share of the scale', () => {
    let view = pan(repeat(whole, 1.25, centre), -4000, 500)
    const start = view
    while (view !== whole) {
      const next = zoomAt(view, 0.8, centre, whole)
      const share = (view.scale - next.scale) / (start.scale - whole.scale)
      expect(Math.abs(next.x - view.x)).toBeCloseTo(Math.abs(whole.x - start.x) * share)
      expect(Math.abs(next.y - view.y)).toBeCloseTo(Math.abs(whole.y - start.y) * share)
      view = next
    }
  })
})
