import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react'
import type { TreeLayout } from '../model/layout'
import type { Person } from '../model/types'
import {
  fitView,
  pan,
  storedView,
  viewAfterResize,
  zoomAt,
  type Size,
  type View,
} from '../model/viewport'
import { keyAction, wheelFactor, zoomIn, zoomOut } from './input'
import { strings } from './strings'
import { TreeDrawing } from './TreeDrawing'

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
      if (result === current) return previous
      return storedView(result, fitted)
    })
  }
  const zoom = (factor: number, point?: { x: number; y: number }) => {
    if (!size) return
    const around = point ?? { x: size.width / 2, y: size.height / 2 }
    change((current) => zoomAt(current, factor, around, tree, size))
  }
  const move = (dx: number, dy: number) => change((current) => pan(current, dx, dy))

  useEffect(() => {
    let previous: Size | null = null
    const observer = new ResizeObserver(([entry]) => {
      const next = { width: entry.contentRect.width, height: entry.contentRect.height }
      const last = previous
      previous = next
      if (last) setView((current) => viewAfterResize(current, tree, last))
      setSize(next)
    })
    observer.observe(stage.current!)
    return () => observer.disconnect()
  }, [tree])

  // React registers wheel listeners as passive, which cannot stop the page from scrolling or zooming.
  const onWheel = useRef<(event: WheelEvent) => void>(() => {})
  useEffect(() => {
    onWheel.current = (event) => {
      event.preventDefault()
      const box = stage.current!.getBoundingClientRect()
      zoom(wheelFactor(event.deltaY, event.deltaMode), {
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
    const action = keyAction(event)
    if (!action) return
    event.preventDefault()
    if (action.type === 'pan') move(action.dx, action.dy)
    else if (action.type === 'zoom') zoom(action.factor)
    else setView(null)
  }

  return (
    <>
      <div className="toolbar">
        <button type="button" onClick={() => zoom(zoomIn.factor)}>
          {strings.zoomIn}
        </button>
        <button type="button" onClick={() => zoom(zoomOut.factor)}>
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
