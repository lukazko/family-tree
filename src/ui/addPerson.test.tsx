// Story 005: adding a person and keeping unsaved work.
import { Children, isValidElement, type ReactElement, type ReactNode } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it, vi } from 'vitest'
import { emptyInput } from '../model/addPerson'
import { CARD_HEIGHT, CARD_WIDTH, layoutTree, type TreeLayout } from '../model/layout'
import { sampleFamily } from '../model/sampleFamily'
import type { FamilyData } from '../model/types'
import { AddPersonButton } from './AddPersonButton'
import { App } from './App'
import { FileBar } from './FileBar'
import { PersonForm } from './PersonForm'
import { PersonPanel } from './PersonPanel'
import { addedShown, initialShown, mayDiscard, openedShown, savedShown, sourceText } from './shown'
import { strings } from './strings'
import { noActions } from './testActions'
import { addToTree, oneAtATime } from './treeState'
import { warnBeforeUnload } from './unload'

const hostile = '<img src=x onerror=alert(1)>'
const input = { ...emptyInput, firstName: 'Nová' }

const add = async (family: FamilyData | undefined, values = input) => {
  const result = await addToTree(family, values)
  if (!result.ok) throw new Error(result.error)
  return result
}

function expectNoOverlap({ cards }: TreeLayout) {
  for (const [i, a] of cards.entries()) {
    for (const b of cards.slice(i + 1)) {
      expect(Math.abs(a.x - b.x) >= CARD_WIDTH || Math.abs(a.y - b.y) >= CARD_HEIGHT, `${a.personId} ${b.personId}`).toBe(
        true,
      )
    }
  }
}

describe('addToTree', () => {
  it('lays out a new tree of unrelated persons without overlaps', async () => {
    let result = await add(undefined)
    for (let i = 1; i < 20; i++) result = await add(result.data)

    expect(result.tree.cards).toHaveLength(20)
    expectNoOverlap(result.tree)
  })

  it('keeps the old relations and adds separate cards to the sample', async () => {
    const before = await layoutTree(sampleFamily)
    let result = await add(sampleFamily)
    for (let i = 1; i < 5; i++) result = await add(result.data)

    expect(result.tree.cards).toHaveLength(sampleFamily.persons.length + 5)
    expect(result.tree.links.length).toBe(before.links.length)
    expect(result.data.unions).toEqual(sampleFamily.unions)
    expectNoOverlap(result.tree)
  })

  it('passes on why nobody was added', async () => {
    expect(await addToTree(undefined, emptyInput)).toEqual({ ok: false, error: 'noName' })
    expect(await addToTree(undefined, input, () => Promise.reject(new Error('boom')))).toEqual({
      ok: false,
      error: 'layout',
    })
  })

  it('shows typed HTML only as text', async () => {
    const { data, id } = await add(undefined, { ...emptyInput, firstName: hostile, notes: hostile })
    const panel = renderToStaticMarkup(
      <PersonPanel data={data} selection={{ id }} onSelect={() => {}} onClose={() => {}} actions={noActions} />,
    )

    expect(panel).not.toContain('<img')
    expect(panel).toContain('&lt;img')
  })
})

describe('oneAtATime', () => {
  it('drops a task asked for while another one runs', async () => {
    const run = oneAtATime()
    const task = vi.fn(() => Promise.resolve())
    const first = run(task)

    expect(await run(task)).toBe(false)
    expect(await first).toBe(true)
    expect(await run(task)).toBe(true)
    expect(task).toHaveBeenCalledTimes(2)
  })

  it('is free again after a failed task', async () => {
    const run = oneAtATime()
    await expect(run(() => Promise.reject(new Error('boom')))).rejects.toThrow('boom')

    expect(await run(() => Promise.resolve())).toBe(true)
  })
})

describe('what is shown', () => {
  const addition = { data: sampleFamily, tree: { width: 0, height: 0, cards: [], links: [] }, id: 'x' }

  it('is unsaved after adding and saved after saving or opening', () => {
    const changed = addedShown(initialShown, addition, false)

    expect(initialShown.unsaved).toBe(false)
    expect(changed).toMatchObject({ unsaved: true, id: initialShown.id, added: { id: 'x' } })
    expect(savedShown(changed).unsaved).toBe(false)
    const opened = openedShown(changed, sampleFamily, addition.tree, 'a.json')
    expect(opened).toMatchObject({ unsaved: false, id: changed.id + 1 })
    expect(opened.added).toBeUndefined()
  })

  it('stops calling the sample made up once a person is added, even after saving', () => {
    const changed = addedShown(initialShown, addition, false)

    expect(sourceText(initialShown)).toBe(strings.sampleNotice)
    expect(sourceText(changed)).toBe(strings.extendedSampleNotice)
    expect(sourceText(savedShown(changed))).toBe(strings.extendedSampleNotice)
  })

  it('keeps the file name when adding and forgets it in a new tree', () => {
    const opened = openedShown(initialShown, sampleFamily, addition.tree, 'a.json')

    expect(sourceText(addedShown(opened, addition, false))).toBe(strings.openedFile('a.json'))
    const fresh = addedShown(opened, addition, true)
    expect(fresh).toMatchObject({ unsaved: true, id: opened.id + 1 })
    expect(fresh.fileName).toBeUndefined()
    expect(sourceText(fresh)).toBe(strings.newTreeNotice)
  })

  it('asks only when there is something to lose', () => {
    const ask = vi.fn(() => false)

    expect(mayDiscard(false, ask)).toBe(true)
    expect(ask).not.toHaveBeenCalled()
    expect(mayDiscard(true, ask)).toBe(false)
    expect(mayDiscard(true, () => true)).toBe(true)
  })
})

describe('warnBeforeUnload', () => {
  it('holds the page until it is stopped', () => {
    const page = new EventTarget()
    const leave = () => {
      // Node's Event cannot be assigned to, unlike the browser's.
      const event = new Event('beforeunload', { cancelable: true })
      Object.defineProperty(event, 'returnValue', { writable: true, value: undefined })
      page.dispatchEvent(event)
      return { prevented: event.defaultPrevented, returnValue: event.returnValue as unknown }
    }
    const stop = warnBeforeUnload(page)

    expect(leave()).toEqual({ prevented: true, returnValue: true })
    stop()
    expect(leave()).toEqual({ prevented: false, returnValue: undefined })
  })
})

describe('controls', () => {
  it('cannot start anything new while a tree is being prepared', () => {
    const bar = (busy: boolean) =>
      renderToStaticMarkup(
        <>
          <FileBar busy={busy} onNew={() => {}} onOpen={() => {}} onSave={() => {}} onSavePlain={() => {}} />
          <AddPersonButton busy={busy} onAdd={() => {}} />
        </>,
      ).replace(/<svg.*?<\/svg>/g, '')

    const button = (busy: boolean, label: string) =>
      new RegExp(`<button type="button"[^>]*aria-disabled="${busy}"[^>]*>${label}</button>`)
    for (const text of [strings.newTree, strings.openFile, strings.saveFile, strings.savePlain, strings.addPerson]) {
      expect(bar(false)).toMatch(button(false, text))
      // Not really disabled, which would take the focus away from the button.
      expect(bar(true)).toMatch(button(true, text))
    }
    expect(bar(true)).not.toContain(' disabled')
    // At the start the sample is being prepared.
    const app = renderToStaticMarkup(<App />).replace(/<svg.*?<\/svg>/g, '')
    expect(app).toContain(`aria-disabled="true">${strings.addPerson}`)
    expect(app).not.toContain(strings.unsaved)
  })

  it('ignores a click on a button that is unavailable', () => {
    const started: string[] = []
    type Clickable = ReactElement<{ children?: ReactNode; onClick?: (event: object) => void }>
    let bar!: Clickable
    const Probe = () =>
      (bar = FileBar({
        busy: true,
        onNew: () => started.push('new'),
        onOpen: () => started.push('open'),
        onSave: () => started.push('save'),
        onSavePlain: () => started.push('savePlain'),
        onChangePassword: () => started.push('changePassword'),
      }))
    let add!: ReactElement<{ onClick: (event: object) => void }>
    const AddProbe = () => (add = AddPersonButton({ busy: true, onAdd: () => started.push('add') }))
    renderToStaticMarkup(<Probe />)
    renderToStaticMarkup(<AddProbe />)
    add.props.onClick({})

    // Opening would throw here: there is no file field to click without a DOM. The button of the
    // menu is left out, the menu may be opened.
    let clicked = 0
    const click = (node: ReactNode) => {
      for (const child of Children.toArray(node)) {
        if (!isValidElement(child)) continue
        const { props } = child as Clickable
        if (props.onClick && !('aria-haspopup' in props)) {
          props.onClick({})
          clicked++
        }
        click(props.children)
      }
    }
    click(bar.props.children)
    // Five items of the menu and the button for saving.
    expect(clicked).toBe(6)
    expect(started).toEqual([])
  })

  it('offers a labelled form that the browser neither remembers nor spell checks', () => {
    const html = renderToStaticMarkup(
      <PersonForm task={{ kind: 'add', fresh: false }} busy={false} onSubmit={() => Promise.resolve(undefined)} onCancel={() => {}} />,
    )
    const fields = html.match(/<(input|textarea|select)\b[^>]*>/g)!

    expect(fields).toHaveLength(10)
    expect(html.match(/<label>/g)).toHaveLength(10)
    for (const field of fields) {
      expect(field).toContain('autoComplete="off"')
      expect(field).toMatch(/ id="[^"]+"/)
      expect(field).toMatch(/ name="[^"]+"/)
      if (!field.startsWith('<select')) expect(field).toContain('spellCheck="false"')
    }
    for (const text of [strings.form.dateHint, strings.form.submit, strings.form.cancel]) {
      expect(html).toContain(text)
    }
  })
})
