import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { sampleFamily } from '../model/sampleFamily'
import { createSearch } from '../model/search'
import type { FamilyData } from '../model/types'
import { personChoices } from './personChoices'
import { MAX_RESULTS, PersonSearch, SearchPopup } from './PersonSearch'
import { emptySearch, entered, left, popupHeight, searchKey, typed } from './searchState'
import { addedShown, editedShown, initialShown, openedShown } from './shown'
import { strings } from './strings'

const find = (data: FamilyData, query: string) => {
  const matches = createSearch(data.persons)(query)
  return matches && personChoices(data).filter(({ id }) => matches.has(id))
}

const popup = (data: FamilyData, query: string, active = 0) =>
  renderToStaticMarkup(<SearchPopup listId="list" found={find(data, query)} active={active} onChoose={() => {}} />)

const options = (html: string) => [...html.matchAll(/<li[^>]*>([^<]*)<\/li>/g)].map((match) => match[1])

const family = (...persons: FamilyData['persons']): FamilyData => ({ version: 1, persons, unions: [] })

describe('PersonSearch', () => {
  it('is a labelled field which keeps the text to itself (AC1, AC12)', () => {
    const html = renderToStaticMarkup(<PersonSearch data={sampleFamily} onSelect={() => {}} />)

    expect(html).toContain(`>${strings.search.label}</label>`)
    expect(html).toContain('autoComplete="off"')
    expect(html).toContain('spellCheck="false"')
    expect(html).not.toContain('<form')
    expect(html).not.toContain(' name=')
    expect(options(html)).toEqual([])
  })
})

describe('SearchPopup', () => {
  it('shows name, years and birth place, ordered by last and first name (AC4)', () => {
    const data = family(
      { id: '1', firstName: 'Zora', lastName: 'Ádová' },
      { id: '2', firstName: 'Adam', lastName: 'Čada', birth: { date: '1900', place: 'Vzorov' } },
      { id: '3', firstName: 'Ada' },
      { id: '4', firstName: 'Ada', lastName: 'Cadová', death: { date: '1950' } },
    )

    expect(options(popup(data, 'ad'))).toEqual(['Ada', 'Zora Ádová', 'Ada Cadová, † 1950', 'Adam Čada, * 1900, Vzorov'])
  })

  it('numbers entries which would read the same (AC4)', () => {
    const data = family(
      { id: '1', firstName: 'Test', lastName: 'Dvojník' },
      { id: '2', firstName: 'Test', lastName: 'Dvojník' },
    )

    expect(options(popup(data, 'dvojnik'))).toEqual(['Test Dvojník (1)', 'Test Dvojník (2)'])
  })

  it('shows at most 20 and says how many there are (AC5)', () => {
    const total = find(sampleFamily, 'vzorn')!.length
    const html = popup(sampleFamily, 'vzorn')

    expect(total).toBeGreaterThan(MAX_RESULTS)
    expect(options(html)).toHaveLength(MAX_RESULTS)
    expect(html).toContain(strings.search.more(total, MAX_RESULTS))
  })

  it('says that nobody matches, and nothing for an empty field (AC5)', () => {
    expect(popup(sampleFamily, 'xyz')).toContain(`<p role="status">${strings.search.none}</p>`)
    expect(popup(sampleFamily, '  ')).toContain('<p role="status"></p>')
    expect(popup(sampleFamily, '  ')).toContain('hidden=""')
  })

  it('marks the highlighted entry (AC6)', () => {
    const html = popup(sampleFamily, 'vzorn', 1)

    expect(html.match(/aria-selected="true"/g)).toHaveLength(1)
    expect(html).toContain('id="list-1" role="option" aria-selected="true"')
  })

  it('shows markup as text and shortens a long name (AC11)', () => {
    expect(popup(sampleFamily, 'zkouska')).toContain('&lt;b&gt;Zkouška&lt;/b&gt;')

    const long = family({ id: '1', firstName: 'a'.repeat(100_000) })
    expect(options(popup(long, 'aaa'))[0].length).toBeLessThanOrEqual(80)
  })

  it('answers with the changed data (AC10)', () => {
    const before = family({ id: '1', firstName: 'Staré' }, { id: '2', firstName: 'Druhé' })
    const after = family({ id: '1', firstName: 'Nové' })

    expect(options(popup(before, 'stare'))).toEqual(['Staré'])
    expect(options(popup(after, 'stare'))).toEqual([])
    expect(options(popup(after, 'nove'))).toEqual(['Nové'])
    expect(options(popup(after, 'druhe'))).toEqual([])
  })
})

// The field lives in the tree view, which is mounted anew when the id of what is shown changes.
describe('the text of the field', () => {
  const tree = { width: 0, height: 0, cards: [], links: [] }

  it('goes with an opened file or a new tree and stays with an edit (AC10, AC12)', () => {
    const first = { data: sampleFamily, tree, id: sampleFamily.persons[0].id }

    expect(addedShown(initialShown, first, true).id).not.toBe(initialShown.id)
    expect(openedShown(initialShown, sampleFamily, tree, 'a.json').id).not.toBe(initialShown.id)
    expect(editedShown(initialShown, sampleFamily).id).toBe(initialShown.id)
  })
})

describe('searchKey', () => {
  const state = typed('a')
  const press = (key: string, from = state, count = 3) => searchKey(from, key, true, count)

  it('chooses the first result with Enter right after typing (AC6)', () => {
    expect(press('Enter')).toEqual({ state: left(state), choose: 0 })
  })

  it('moves with the arrows and stops at both ends (AC6)', () => {
    const second = press('ArrowDown')!.state
    const third = press('ArrowDown', second)!.state

    expect([second.active, third.active, press('ArrowDown', third)!.state.active]).toEqual([1, 2, 2])
    expect(press('Enter', third)!.choose).toBe(2)
    expect(press('ArrowUp', third)!.state.active).toBe(1)
    expect(press('ArrowUp')!.state.active).toBe(0)
  })

  it('stays within fewer results than before', () => {
    expect(press('Enter', { ...state, active: 5 }, 2)!.choose).toBe(1)
  })

  it('leaves the keys to the browser without results', () => {
    expect(press('Enter', state, 0)).toBeNull()
    expect(press('ArrowDown', state, 0)).toBeNull()
    expect(searchKey(left(state), 'Enter', false, 0)).toBeNull()
    expect(press('a')).toBeNull()
  })

  it('closes with the first Escape and empties with the second (AC9)', () => {
    const closed = press('Escape')!.state

    expect(closed).toEqual({ query: 'a', open: false, active: 0 })
    expect(searchKey(closed, 'Escape', false, 0)!.state).toEqual(emptySearch)
  })

  it('shows the results again after returning or typing (AC9)', () => {
    expect(entered(left(state))).toEqual(state)
    expect(typed('ab')).toEqual({ query: 'ab', open: true, active: 0 })
  })
})

describe('popupHeight', () => {
  it('ends at the bottom of the window, also a low one', () => {
    expect(popupHeight(700, 250.4)).toBe(449)
    expect(popupHeight(200, 250)).toBe(0)
  })
})
