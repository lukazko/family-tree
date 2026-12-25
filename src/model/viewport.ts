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
