import {
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type PointerEvent,
  type ReactNode,
} from 'react'
import { flushSync } from 'react-dom'
import { CARD_HEIGHT, CARD_WIDTH, type TreeLayout } from '../model/layout'
import type { FamilyData } from '../model/types'
import { centerOn, fitView, keepOneVisible, nearestToCentre, pan, reveal, zoomAt, type Size, type View } from '../model/viewport'
import { dotGrid } from './dotGrid'
import { Icon } from './Icon'
import { clickTarget, keyAction, movePress, startPress, wheelFactor, zoomIn, zoomOut, type Press } from './input'
import { PersonPanel, type PersonActions, type Selection } from './PersonPanel'
import { PersonSearch } from './PersonSearch'
import type { Kept } from './shown'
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

const CARD = { width: CARD_WIDTH, height: CARD_HEIGHT }
// Distance of the frame of the selected card from the card, in tree coordinates.
const FRAME_GAP = 6

const cardAt = (element: Element) => element.closest('[data-person]')?.getAttribute('data-person') ?? null

interface Props {
  tree: TreeLayout
  data: FamilyData
  /** The person added last, to be shown. */
  added?: Selection
  /** A new object after every deletion. */
  removed?: object
  /** Whose relationships changed: the card stays in view and their detail open. */
  kept?: Kept
  actions: PersonActions
  addButton?: ReactNode
}

export function TreeView({ tree, data, added, removed, kept, actions, addButton }: Props) {
  const stage = useRef<HTMLDivElement>(null)
  const panel = useRef<HTMLElement>(null)
  const press = useRef<Press | null>(null)
  const dotsId = useId()
  const [selection, setSelection] = useState<Selection | null>(null)
  const [size, setSize] = useState<Size | null>(null)
  // null means "show the whole tree", which then follows the size of the window.
  const [view, setView] = useState<View | null>(null)
  // Width the panel covered when the whole tree was last asked for. Opening or closing the panel does
  // not change it, so that neither of them moves the tree.
  const [fitInset, setFitInset] = useState(0)
  // A newly added person gets their detail opened.
  const [seen, setSeen] = useState<Selection>()
  if (added !== seen) {
    setSeen(added)
    if (added) setSelection(added)
  }
  // Some changes take away the button that had the focus: a new selection moves it to the heading.
  const [seenKept, setSeenKept] = useState(kept)
  if (kept !== seenKept) {
    setSeenKept(kept)
    // Somebody who has meanwhile gone elsewhere is not brought back.
    if (kept?.heading && selection?.id === kept.id) setSelection({ id: kept.id })
  }
  // The detail is closed in the same render in which the person disappears from the data.
  const [seenRemoved, setSeenRemoved] = useState(removed)
  if (removed !== seenRemoved) {
    setSeenRemoved(removed)
    setSelection(null)
    setFitInset(0)
  }

  // The panel lies over the right part of the stage.
  const covered = () => panel.current?.offsetWidth ?? 0
  const beside = ({ width, height }: Size, inset: number): Size => ({ width: width - inset, height })
  const fitted = size && fitView(tree, beside(size, fitInset))
  const shown = view ?? fitted
  const dots = shown && dotGrid(shown)
  const selected = selection && tree.cards.find((card) => card.personId === selection.id)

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
    const { scale } = fitView(tree, beside(size, covered()))
    change((current) => zoomAt(current, factor, around, scale))
  }
  const move = (dx: number, dy: number) => change((current) => pan(current, dx, dy))
  const fit = () => {
    setFitInset(covered())
    setView(null)
  }
  const select = (id: string) => {
    // The panel has to be in the page before its width is known.
    flushSync(() => setSelection({ id }))
  }
  const open = (id: string) => {
    select(id)
    revealPerson(id)
  }
  // A found person is brought to the middle of the free part, readable.
  const goTo = (id: string) => {
    select(id)
    if (!size) return
    const card = tree.cards.find(({ personId }) => personId === id)!
    change((current) => centerOn(current, { ...card, ...CARD }, beside(size, covered())))
  }
  // Moves the tree only if the card of the person is not in the free part.
  const revealPerson = (id: string) => {
    if (!size) return
    const card = tree.cards.find(({ personId }) => personId === id)!
    change((current) => reveal(current, { ...card, ...CARD }, beside(size, covered())))
  }
  // Shows a card beside the panel, which by now is in the page.
  // A zoom set by the user stays; the whole tree is fitted into the free part instead.
  const showCard = useRef<(id: string) => void>(() => {})
  // After a deletion the cards have moved: a zoom set by the user stays, but not on an empty area.
  const showRest = useRef<() => void>(() => {})
  const revealCard = useRef<(id: string) => void>(() => {})
  useLayoutEffect(() => {
    showRest.current = () => {
      if (view && size) setView(keepOneVisible(view, tree.cards, CARD, size))
      // The button that had the focus is gone together with the panel.
      stage.current!.focus({ preventScroll: true })
    }
    revealCard.current = revealPerson
    showCard.current = (id) => {
      if (!view) return setFitInset(covered())
      revealPerson(id)
    }
  })
  useLayoutEffect(() => {
    if (added) showCard.current(added.id)
  }, [added])
  useLayoutEffect(() => {
    if (!kept) return
    // With the layout unchanged the tree moves only if the card is not in the free part.
    if (kept.still) revealCard.current(kept.id)
    else showCard.current(kept.id)
  }, [kept])
  useLayoutEffect(() => {
    if (removed) showRest.current()
  }, [removed])
  const close = () => {
    setSelection(null)
    stage.current!.focus({ preventScroll: true })
  }

  useEffect(() => {
    const observer = new ResizeObserver(([entry]) => {
      setSize({ width: entry.contentRect.width, height: entry.contentRect.height })
      // After a resize "the whole tree" means the area that is free now.
      setFitInset((previous) => previous && (panel.current?.offsetWidth ?? 0))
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
    // The card must be found now: the capture redirects all later events to the stage.
    const card = cardAt(event.target as Element)
    event.currentTarget.setPointerCapture(event.pointerId)
    press.current = startPress(event.pointerId, event.clientX, event.clientY, card)
  }
  const onPointerMove = (event: PointerEvent<HTMLDivElement>) => {
    if (press.current?.pointer !== event.pointerId) return
    const moved = movePress(press.current, event.clientX, event.clientY)
    press.current = moved.press
    if (moved.dx !== 0 || moved.dy !== 0) move(moved.dx, moved.dy)
  }
  const onPointerUp = (event: PointerEvent<HTMLDivElement>) => {
    const released = press.current
    if (released?.pointer !== event.pointerId) return
    press.current = null
    const under = document.elementFromPoint(event.clientX, event.clientY)
    const target = clickTarget(released, under && stage.current!.contains(under) ? cardAt(under) : undefined)
    if (target === null) {
      if (selection) close()
    } else if (target !== undefined) open(target)
  }
  const cancelPress = () => {
    press.current = null
  }

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const action = keyAction(event)
    if (!action) return
    event.preventDefault()
    if (action.type === 'pan') move(action.dx, action.dy)
    else if (action.type === 'zoom') zoom(action.factor)
    else if (action.type === 'fit') fit()
    // A held Enter must not reopen the panel right after it closed it.
    else if (!event.repeat && size && shown) {
      const nearest = nearestToCentre(tree.cards, CARD, shown, beside(size, covered()))
      if (nearest) open(nearest.personId)
    }
  }
  // Escape works from the tree and from the panel, which are siblings.
  const onEscape = (event: KeyboardEvent<HTMLDivElement>) => {
    // A held Escape that has just closed a question must not go on and close the detail.
    if (event.key !== 'Escape' || event.repeat || !selection) return
    event.preventDefault()
    close()
  }

  return (
    <>
      <div className="toolbar">
        {addButton && (
          <>
            {addButton}
            <span className="separator" aria-hidden="true" />
          </>
        )}
        <PersonSearch data={data} onSelect={goTo} />
        <span className="separator" aria-hidden="true" />
        <button type="button" onClick={() => zoom(zoomIn.factor)}>
          <Icon name="zoomIn" />
          {strings.zoomIn}
        </button>
        <button type="button" onClick={() => zoom(zoomOut.factor)}>
          <Icon name="zoomOut" />
          {strings.zoomOut}
        </button>
        <button type="button" onClick={fit}>
          <Icon name="fit" />
          {strings.fit}
        </button>
        <ul className="legend">
          <LegendItem className="link" label={strings.legendBiological} />
          <LegendItem className="link link-adopted" label={strings.legendAdopted} />
        </ul>
      </div>
      <div className="workspace" onKeyDown={onEscape}>
        <div
          ref={stage}
          className="stage"
          tabIndex={0}
          role="group"
          aria-label={strings.stageLabel}
          onKeyDown={onKeyDown}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={cancelPress}
          onLostPointerCapture={cancelPress}
        >
          <svg width="100%" height="100%">
            {dots && (
              <>
                <pattern
                  id={dotsId}
                  patternUnits="userSpaceOnUse"
                  x={dots.x}
                  y={dots.y}
                  width={dots.spacing}
                  height={dots.spacing}
                >
                  <circle className="paper-dot" cx={2} cy={2} r={dots.radius} />
                </pattern>
                <rect width="100%" height="100%" fill={`url(#${dotsId})`} />
              </>
            )}
            {shown && (
              <g transform={`translate(${shown.x} ${shown.y}) scale(${shown.scale})`}>
                <TreeDrawing tree={tree} persons={data.persons} unions={data.unions} />
                {selected && (
                  <rect
                    className="selection"
                    x={selected.x - FRAME_GAP}
                    y={selected.y - FRAME_GAP}
                    rx={10}
                    width={CARD_WIDTH + 2 * FRAME_GAP}
                    height={CARD_HEIGHT + 2 * FRAME_GAP}
                  />
                )}
              </g>
            )}
          </svg>
        </div>
        {selection && (
          <PersonPanel
            ref={panel}
            data={data}
            selection={selection}
            onSelect={open}
            onClose={close}
            actions={actions}
          />
        )}
      </div>
    </>
  )
}
