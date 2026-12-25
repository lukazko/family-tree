import { describe, expect, it } from 'vitest'
import { fitView, MAX_SCALE, pan, zoomAt } from './viewport'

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
  const worldAt = (v: typeof view) => [(point.x - v.x) / v.scale, (point.y - v.y) / v.scale]

  it('keeps the place under the point', () => {
    const zoomed = zoomAt(view, 1.5, point, 0.25)

    expect(zoomed.scale).toBe(1.5)
    expect(worldAt(zoomed)).toEqual(worldAt(view))
  })

  it('keeps the place under the pointer when zooming out after the pointer moved', () => {
    const zoomed = zoomAt(view, 1.5, { x: 800, y: 100 }, 0.25)
    const out = zoomAt(zoomed, 0.8, point, 0.25)

    expect(out.scale).toBeCloseTo(1.2)
    expect(worldAt(out)[0]).toBeCloseTo(worldAt(zoomed)[0])
    expect(worldAt(out)[1]).toBeCloseTo(worldAt(zoomed)[1])
  })

  it('stops at the limits without drifting', () => {
    const largest = zoomAt(view, 100, point, 0.25)
    expect(largest.scale).toBe(MAX_SCALE)
    expect(zoomAt(largest, 1.2, point, 0.25)).toBe(largest)

    const smallest = zoomAt(view, 0.001, point, 0.25)
    expect(smallest.scale).toBe(0.25)
    expect(zoomAt(smallest, 0.8, point, 0.25)).toBe(smallest)
  })

  it('does not zoom in when asked to zoom out below a raised minimum', () => {
    const small = { x: 0, y: 0, scale: 0.2 }
    expect(zoomAt(small, 0.8, point, 0.5)).toBe(small)
  })
})
