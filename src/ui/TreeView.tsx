import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react'
import type { TreeLayout } from '../model/layout'
import type { Person } from '../model/types'
import { fitView, pan, zoomAt, type Size, type View } from '../model/viewport'
import { strings } from './strings'
import { TreeDrawing } from './TreeDrawing'

const ZOOM_STEP = 1.25
const KEY_PAN = 60
// Pixels per wheel unit for deltaMode 0 (pixels), 1 (lines) and 2 (pages).
const WHEEL_UNIT = [1, 16, 400]
const WHEEL_SENSITIVITY = 0.0015

function LegendItem({ className, label }: { className: string; label: string }) {
  return (
    <li>
      <svg width="40" height="8" aria-hidden="true">
        <path className={className} d="M0 4H40" />
      </svg>
      {label}
    </li>
  )
}

export function TreeView({ tree, persons }: { tree: TreeLayout; persons: Person[] }) {
  const stage = useRef<HTMLDivElement>(null)
  const drag = useRef<{ pointer: number; x: number; y: number } | null>(null)
  const [size, setSize] = useState<Size | null>(null)
  // null means "show the whole tree", which then follows the size of the window.
  const [view, setView] = useState<View | null>(null)

  const fitted = size && fitView(tree, size)
  const shown = view ?? fitted

  const change = (next: (current: View, fitted: View) => View) => {
    if (!fitted) return
    setView((previous) => {
      const current = previous ?? fitted
      const result = next(current, fitted)
      return result === current ? previous : result
    })
  }
  const zoom = (factor: number, point?: { x: number; y: number }) => {
    if (!size) return
    const around = point ?? { x: size.width / 2, y: size.height / 2 }
    change((current, { scale }) => zoomAt(current, factor, around, scale))
  }
  const move = (dx: number, dy: number) => change((current) => pan(current, dx, dy))

  useEffect(() => {
    const observer = new ResizeObserver(([entry]) => {
      setSize({ width: entry.contentRect.width, height: entry.contentRect.height })
    })
    observer.observe(stage.current!)
    return () => observer.disconnect()
  }, [])

  // React registers wheel listeners as passive, which cannot stop the page from scrolling or zooming.
  const onWheel = useRef<(event: WheelEvent) => void>(() => {})
  useEffect(() => {
    onWheel.current = (event) => {
      event.preventDefault()
      const box = stage.current!.getBoundingClientRect()
      const delta = event.deltaY * WHEEL_UNIT[event.deltaMode]
      zoom(Math.exp(-delta * WHEEL_SENSITIVITY), {
        x: event.clientX - box.left - stage.current!.clientLeft,
        y: event.clientY - box.top - stage.current!.clientTop,
      })
    }
  })
  useEffect(() => {
    const element = stage.current!
    const listener = (event: WheelEvent) => onWheel.current(event)
    element.addEventListener('wheel', listener, { passive: false })
    return () => element.removeEventListener('wheel', listener)
  }, [])

  const onPointerDown = (event: PointerEvent<HTMLDivElement>) => {
    if (event.button !== 0) return
    event.currentTarget.setPointerCapture(event.pointerId)
    drag.current = { pointer: event.pointerId, x: event.clientX, y: event.clientY }
  }
  const onPointerMove = (event: PointerEvent<HTMLDivElement>) => {
    const last = drag.current
    if (last?.pointer !== event.pointerId) return
    const [dx, dy] = [event.clientX - last.x, event.clientY - last.y]
    if (dx === 0 && dy === 0) return
    drag.current = { pointer: event.pointerId, x: event.clientX, y: event.clientY }
    move(dx, dy)
  }
  const endDrag = () => {
    drag.current = null
  }

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    // Leave shortcuts such as Ctrl+minus to the browser.
    if (event.ctrlKey || event.metaKey || event.altKey) return
    const actions: Record<string, () => void> = {
      // The arrows move the window over the tree, the same way they scroll a page.
      ArrowLeft: () => move(KEY_PAN, 0),
      ArrowRight: () => move(-KEY_PAN, 0),
      ArrowUp: () => move(0, KEY_PAN),
      ArrowDown: () => move(0, -KEY_PAN),
      '+': () => zoom(ZOOM_STEP),
      '-': () => zoom(1 / ZOOM_STEP),
      '0': () => setView(null),
    }
    const action = actions[event.key]
    if (!action) return
    event.preventDefault()
    action()
  }

  return (
    <>
      <div className="toolbar">
        <button type="button" onClick={() => zoom(ZOOM_STEP)}>
          {strings.zoomIn}
        </button>
        <button type="button" onClick={() => zoom(1 / ZOOM_STEP)}>
          {strings.zoomOut}
        </button>
        <button type="button" onClick={() => setView(null)}>
          {strings.fit}
        </button>
        <ul className="legend">
          <LegendItem className="link" label={strings.legendBiological} />
          <LegendItem className="link link-adopted" label={strings.legendAdopted} />
        </ul>
      </div>
      <div
        ref={stage}
        className="stage"
        tabIndex={0}
        role="group"
        aria-label={strings.stageLabel}
        onKeyDown={onKeyDown}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
        onLostPointerCapture={endDrag}
      >
        <svg width="100%" height="100%">
          {shown && (
            <g transform={`translate(${shown.x} ${shown.y}) scale(${shown.scale})`}>
              <TreeDrawing tree={tree} persons={persons} />
            </g>
          )}
        </svg>
      </div>
    </>
  )
}
