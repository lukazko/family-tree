// Screen position = world position * scale + (x, y).
export interface View {
  x: number
  y: number
  scale: number
}

export interface Size {
  width: number
  height: number
}

export const MAX_SCALE = 2
// From this scale on the names on the cards can be read.
const READABLE_SCALE = 1
const PADDING = 16

/** The whole content, centred. Its scale is also the smallest one the user can zoom out to. */
export function fitView(content: Size, container: Size): View {
  const available = (size: number) => Math.max(size - 2 * PADDING, 1)
  const scale = Math.min(
    available(container.width) / content.width,
    available(container.height) / content.height,
    MAX_SCALE,
  )
  return {
    x: (container.width - content.width * scale) / 2,
    y: (container.height - content.height * scale) / 2,
    scale,
  }
}

export function pan(view: View, dx: number, dy: number): View {
  return { ...view, x: view.x + dx, y: view.y + dy }
}

/** Scales around a point of the container, which keeps showing the same place of the content. */
export function zoomAt(view: View, factor: number, point: { x: number; y: number }, minScale: number): View {
  // After the window grows the current scale can be below the minimum; zooming out must not then zoom in.
  const lowest = Math.min(minScale, view.scale)
  const scale = Math.min(Math.max(view.scale * factor, lowest), MAX_SCALE)
  if (scale === view.scale) return view
  const ratio = scale / view.scale
  return { x: point.x - (point.x - view.x) * ratio, y: point.y - (point.y - view.y) * ratio, scale }
}

export interface Point {
  x: number
  y: number
}

/** The view itself if the box (in content coordinates) is wholly inside the area, otherwise one centred on it. */
export function reveal(view: View, box: Point & Size, area: Size): View {
  const left = box.x * view.scale + view.x
  const top = box.y * view.scale + view.y
  const [width, height] = [box.width * view.scale, box.height * view.scale]
  if (left >= 0 && top >= 0 && left + width <= area.width && top + height <= area.height) return view
  return pan(view, (area.width - width) / 2 - left, (area.height - height) / 2 - top)
}

/** The box (in content coordinates) in the middle of the area, at a scale which is at least the basic one. */
export function centerOn(view: View, box: Point & Size, area: Size): View {
  const scale = Math.max(view.scale, READABLE_SCALE)
  return {
    x: area.width / 2 - (box.x + box.width / 2) * scale,
    y: area.height / 2 - (box.y + box.height / 2) * scale,
    scale,
  }
}

/** The box of the given size whose centre is closest to the centre of the area. */
export function nearestToCentre<T extends Point>(boxes: T[], size: Size, view: View, area: Size): T | undefined {
  const x = (area.width / 2 - view.x) / view.scale - size.width / 2
  const y = (area.height / 2 - view.y) / view.scale - size.height / 2
  const distance = (box: T) => Math.hypot(box.x - x, box.y - y)
  return boxes.reduce<T | undefined>((best, box) => (!best || distance(box) < distance(best) ? box : best), undefined)
}

const isInside = (view: View, box: Point & Size, area: Size) => reveal(view, box, area) === view

/** The view itself if some box of the given size is wholly inside the area, otherwise one showing the nearest. */
export function keepOneVisible<T extends Point>(view: View, boxes: T[], size: Size, area: Size): View {
  if (boxes.some((box) => isInside(view, { ...box, ...size }, area))) return view
  const nearest = nearestToCentre(boxes, size, view, area)
  return nearest ? reveal(view, { ...nearest, ...size }, area) : view
}
