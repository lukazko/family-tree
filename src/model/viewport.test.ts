import { describe, expect, it } from 'vitest'
import { centerOn, fitView, MAX_SCALE, nearestToCentre, pan, reveal, zoomAt } from './viewport'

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

describe('reveal', () => {
  const view = { x: 10, y: 20, scale: 0.5 }
  const area = { width: 400, height: 300 }
  const box = { x: 100, y: 100, width: 200, height: 80 }

  it('keeps the view when the box is wholly visible, edges included', () => {
    expect(reveal(view, box, area)).toBe(view)
    const corner = { x: -50, y: -50, scale: 0.5 }
    expect(reveal(corner, box, { width: 100, height: 40 })).toBe(corner)
  })

  it.each([
    ['left', { ...view, x: -60 }],
    ['right, under the panel', { ...view, x: 260 }],
    ['top', { ...view, y: -60 }],
    ['bottom', { ...view, y: 250 }],
  ])('centres a box sticking out at the %s without scaling', (_, from) => {
    // The box is 100 by 40 on screen, so its centre lands in (200, 150).
    expect(reveal(from, box, area)).toEqual({ x: 100, y: 80, scale: 0.5 })
  })
})

describe('nearestToCentre', () => {
  const size = { width: 100, height: 50 }
  const boxes = [
    { id: 'a', x: 0, y: 0 },
    { id: 'b', x: 300, y: 0 },
    { id: 'c', x: 600, y: 0 },
  ]
  const area = { width: 200, height: 100 }

  it('picks by the centre of the visible area', () => {
    expect(nearestToCentre(boxes, size, { x: 0, y: 0, scale: 1 }, area)!.id).toBe('a')
    expect(nearestToCentre(boxes, size, { x: -280, y: 0, scale: 1 }, area)!.id).toBe('b')
    expect(nearestToCentre(boxes, size, { x: 0, y: 0, scale: 0.2 }, area)!.id).toBe('b')
  })

  it('works when nothing is on screen and with no boxes', () => {
    expect(nearestToCentre(boxes, size, { x: -5000, y: 0, scale: 1 }, area)!.id).toBe('c')
    expect(nearestToCentre([], size, { x: 0, y: 0, scale: 1 }, area)).toBeUndefined()
  })
})

describe('centerOn', () => {
  const box = { x: 1000, y: 400, width: 200, height: 100 }
  const area = { width: 600, height: 400 }
  // Where the centre of the box ends up on the screen.
  const centre = (view: { x: number; y: number; scale: number }) => [
    (box.x + box.width / 2) * view.scale + view.x,
    (box.y + box.height / 2) * view.scale + view.y,
  ]

  it('zooms in to the basic scale from a smaller one (AC7, AC8)', () => {
    const view = centerOn({ x: 5, y: 5, scale: 0.2 }, box, area)

    expect(view.scale).toBe(1)
    expect(centre(view)).toEqual([300, 200])
  })

  it('keeps a larger scale (AC7, AC8)', () => {
    const view = centerOn({ x: -9999, y: 9999, scale: 1.6 }, box, area)

    expect(view.scale).toBe(1.6)
    expect(centre(view)).toEqual([300, 200])
  })

  it('moves also a box which is already wholly visible (AC7)', () => {
    const view = centerOn({ x: -1000, y: -400, scale: 1 }, box, area)

    expect(centre(view)).toEqual([300, 200])
  })
})
