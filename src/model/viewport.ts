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

// Rounding errors of repeated zoom steps must not keep the view just beside a limit.
const TOLERANCE = 1e-9

const isClose = (a: number, b: number) => Math.abs(a - b) <= TOLERANCE * Math.max(1, Math.abs(b))

function isFitted(view: View, fitted: View): boolean {
  return isClose(view.scale, fitted.scale) && isClose(view.x, fitted.x) && isClose(view.y, fitted.y)
}

/** What to remember: null stands for the whole tree, which then follows the size of the window. */
export function storedView(view: View, fitted: View): View | null {
  return isFitted(view, fitted) ? null : view
}

/** A view zoomed out to the limit with the whole tree in sight goes on showing the whole tree. */
export function viewAfterResize(view: View | null, content: Size, previous: Size): View | null {
  if (!view) return null
  const inside = (start: number, length: number, size: number) =>
    start >= -TOLERANCE && start + length * view.scale <= size + TOLERANCE
  const whole =
    view.scale <= fitView(content, previous).scale * (1 + TOLERANCE) &&
    inside(view.x, content.width, previous.width) &&
    inside(view.y, content.height, previous.height)
  return whole ? null : view
}

/**
 * Zooming keeps the place under the point. When zooming out, the position is adjusted only as far as needed
 * for the whole content to be in sight at the smallest scale.
 */
export function zoomAt(
  view: View,
  factor: number,
  point: { x: number; y: number },
  content: Size,
  container: Size,
): View {
  const fitted = fitView(content, container)
  // After the window grows the current scale can be below the minimum; zooming out must not then zoom in.
  const lowest = Math.min(fitted.scale, view.scale)
  let scale = Math.min(Math.max(view.scale * factor, lowest), MAX_SCALE)
  if (lowest === fitted.scale && factor < 1 && scale <= lowest * (1 + TOLERANCE)) scale = lowest
  if (scale === view.scale) return view

  const ratio = scale / view.scale
  const anchored = { x: point.x - (point.x - view.x) * ratio, y: point.y - (point.y - view.y) * ratio, scale }
  if (scale > view.scale) return anchored

  // Share of the way to the smallest scale that still remains after this step.
  const remaining = (scale - fitted.scale) / (view.scale - fitted.scale)
  const limit = (axis: 'x' | 'y', length: number, size: number) => {
    // The content stays inside the container, or covers it when it is larger.
    const near = PADDING
    const far = size - PADDING - length * scale
    // Content already dragged beyond that is brought back gradually, not in one step.
    const gradual = fitted[axis] + (view[axis] - fitted[axis]) * remaining
    return Math.min(Math.max(anchored[axis], Math.min(near, far, gradual)), Math.max(near, far, gradual))
  }
  const result = {
    x: limit('x', content.width, container.width),
    y: limit('y', content.height, container.height),
    scale,
  }
  return isFitted(result, fitted) ? fitted : result
}
