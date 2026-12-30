// The field "find a person" with its results. The text lives only here, in memory.
import { useEffect, useId, useLayoutEffect, useMemo, useRef, useState, type KeyboardEvent } from 'react'
import { createSearch } from '../model/search'
import type { FamilyData } from '../model/types'
import { personChoices, type PersonChoice } from './personChoices'
import { emptySearch, entered, left, popupHeight, popupShift, searchKey, typed } from './searchState'
import { strings } from './strings'

const text = strings.search
export const MAX_RESULTS = 20

interface PopupProps {
  listId: string
  /** Everybody found, null when nothing is being searched for. */
  found: PersonChoice[] | null
  active: number
  onChoose: (id: string) => void
}

const optionId = (listId: string, index: number) => `${listId}-${index}`

export function SearchPopup({ listId, found, active, onChoose }: PopupProps) {
  const results = found?.slice(0, MAX_RESULTS) ?? []
  const message =
    found && (found.length === 0 ? text.none : found.length > MAX_RESULTS && text.more(found.length, MAX_RESULTS))
  // A popup reaching out of the window would give the page a scrollbar, which resizes the stage.
  const popup = useRef<HTMLDivElement>(null)
  useLayoutEffect(() => {
    const fit = () => {
      const element = popup.current!
      element.style.left = '0'
      const { top, left, width } = element.getBoundingClientRect()
      element.style.left = `${popupShift(document.documentElement.clientWidth, left, width)}px`
      element.style.maxHeight = `${popupHeight(document.documentElement.clientHeight, top)}px`
    }
    fit()
    // Also moves the field: the toolbar wraps differently.
    window.addEventListener('resize', fit)
    return () => window.removeEventListener('resize', fit)
  })
  return (
    // The focus stays in the field while the popup is clicked or scrolled.
    <div ref={popup} className="search-popup" tabIndex={-1} onMouseDown={(event) => event.preventDefault()}>
      {/* A scrollable area would otherwise be a stop for the Tab key. */}
      <ul id={listId} role="listbox" aria-label={text.results} tabIndex={-1} hidden={results.length === 0}>
        {results.map(({ id, label }, index) => (
          <li
            key={id}
            id={optionId(listId, index)}
            role="option"
            aria-selected={index === active}
            onClick={() => onChoose(id)}
          >
            {label}
          </li>
        ))}
      </ul>
      {/* Always in the page, so that a screen reader announces what appears in it. */}
      <p role="status">{message}</p>
    </div>
  )
}

export function PersonSearch({ data, onSelect }: { data: FamilyData; onSelect: (id: string) => void }) {
  const [state, setState] = useState(emptySearch)
  const inputId = useId()
  const listId = useId()
  const search = useMemo(() => createSearch(data.persons), [data])
  // Numbered among everybody, so that a number does not change while typing.
  const choices = useMemo(() => personChoices(data), [data])

  const matches = state.open ? search(state.query) : null
  const found = matches && choices.filter(({ id }) => matches.has(id))
  const count = Math.min(found?.length ?? 0, MAX_RESULTS)
  const active = Math.min(state.active, count - 1)
  const activeId = count > 0 ? optionId(listId, active) : undefined

  useEffect(() => {
    if (activeId) document.getElementById(activeId)?.scrollIntoView({ block: 'nearest' })
    // The query too: typing may keep the highlighted entry while the list is scrolled away from it.
  }, [activeId, state.query])

  const choose = (id: string) => {
    setState(left)
    onSelect(id)
  }
  const onKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    const { key, ctrlKey, metaKey, altKey, shiftKey, nativeEvent } = event
    if (ctrlKey || metaKey || altKey || shiftKey || nativeEvent.isComposing) return
    const result = searchKey(state, key, found !== null, count)
    if (!result) return
    event.preventDefault()
    if (result.choose !== undefined) choose(found![result.choose].id)
    else setState(result.state)
  }

  return (
    <div className="search">
      <label htmlFor={inputId}>{text.label}</label>
      <input
        id={inputId}
        type="text"
        role="combobox"
        aria-autocomplete="list"
        aria-expanded={count > 0}
        aria-controls={listId}
        aria-activedescendant={activeId}
        autoComplete="off"
        spellCheck={false}
        value={state.query}
        onChange={(event) => setState(typed(event.target.value))}
        onFocus={() => setState(entered)}
        onBlur={() => setState(left)}
        onKeyDown={onKeyDown}
      />
      <SearchPopup listId={listId} found={found} active={active} onChoose={choose} />
    </div>
  )
}
