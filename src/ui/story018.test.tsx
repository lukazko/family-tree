// Story 018: one toolbar, the menu "Soubor", zoom buttons in the corner and the legend in the header.
// Focus, keys, positions and sizes in a browser are covered by the scenarios of the story.
import { Children, isValidElement, type ReactElement, type ReactNode, type RefObject } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it, vi } from 'vitest'
import { sampleFamily } from '../model/sampleFamily'
import { App } from './App'
import { FileBar } from './FileBar'
import { popupShift } from './searchState'
import type { Shown } from './shown'
import { strings } from './strings'
import { noActions } from './testActions'
import { TreeContent } from './TreeContent'
import { loadTree, type TreeState } from './treeState'

const page = vi.hoisted(() => ({}) as { state: Shown['state'] })

vi.mock('./shown', async (original) => {
  const module = await original<typeof import('./shown')>()
  return {
    ...module,
    // Read at every render, so that each test can set up its own page.
    get initialShown() {
      return { ...module.initialShown, state: page.state }
    },
  }
})

const ready = await loadTree(sampleFamily)
const failed: TreeState = { status: 'error' }
const loading: Shown['state'] = { status: 'loading' }

const app = (state: Shown['state']) => {
  page.state = state
  return renderToStaticMarkup(<App />).replace(/<svg.*?<\/svg>/g, '')
}
// The labels of the buttons and of the search field and the separators, in the order of the page.
const parts = (html: string) =>
  [...html.matchAll(/<(?:button|label)[^>]*>([^<]*)|<span class="separator"|<hr\/>/g)].map(
    ([match, label]) => label ?? (match.startsWith('<hr') ? '[line]' : '|'),
  )
const between = (html: string, start: string, end: string) => html.slice(html.indexOf(start), html.indexOf(end))

const bar = (busy: boolean, onChangePassword?: () => void) =>
  renderToStaticMarkup(
    <FileBar
      busy={busy}
      onNew={() => {}}
      onOpen={() => {}}
      onSave={() => {}}
      onSavePlain={() => {}}
      onChangePassword={onChangePassword}
    />,
  ).replace(/<svg.*?<\/svg>/g, '')

const items = (html: string) => [...html.matchAll(/<button[^>]*role="menuitem"[^>]*>/g)].map(([tag]) => tag)

describe('the toolbar (AC1, AC8)', () => {
  const file = [
    strings.fileMenu,
    strings.newTree,
    strings.openFile,
    strings.saveFile,
    '[line]',
    strings.savePlain,
    strings.saveFile,
    '|',
    strings.addPerson,
  ]

  it('is one, with the menu, saving, adding and searching', () => {
    const html = app(ready)

    expect(html.match(/class="toolbar"/g)).toHaveLength(1)
    expect(parts(between(html, 'class="toolbar"', 'class="workspace"'))).toEqual([...file, '|', strings.search.label])
  })

  it.each([
    ['loading', loading],
    ['error', failed],
  ])('has no search and zoom buttons, and an unseen legend, without a tree: %s', (_, state) => {
    const html = app(state)

    expect(parts(html.slice(html.indexOf('class="toolbar"')))).toEqual(file)
    expect(html).not.toContain('zoom-buttons')
    // In its place, so that the header does not wrap differently once the tree is there.
    expect(html).toContain('<ul class="legend unseen">')
  })
})

describe('the legend (AC11)', () => {
  it('is in the header, seen with the tree', () => {
    const header = between(app(ready), '<header>', '</header>')

    expect(header).toContain('<ul class="legend">')
    expect(header).toContain(strings.legendBiological)
    expect(header).toContain(strings.legendAdopted)
  })
})

describe('the menu (AC2, AC12)', () => {
  it('starts closed, with its items out of the order of Tab', () => {
    const html = bar(false, () => {})

    expect(html).toContain('aria-haspopup="menu" aria-expanded="false"')
    expect(html).toMatch(/role="menu"[^>]*hidden=""/)
    expect(items(html)).toHaveLength(5)
    for (const tag of items(html)) expect(tag).toContain('tabindex="-1"')
  })

  it('offers saving after opening the file, then changing the password, and saving unencrypted as the quiet item', () => {
    const menu = between(bar(false, () => {}), 'role="menu"', 'type="file"')

    expect(parts(menu)).toEqual([
      strings.newTree,
      strings.openFile,
      strings.saveFile,
      strings.changePassword,
      '[line]',
      strings.savePlain,
    ])
    expect(menu).toMatch(new RegExp(`class="quiet"[^>]*>${strings.savePlain}<`))
    expect(bar(false)).not.toContain(strings.changePassword)
  })

  it('has saving with the same icon and label as the button of the toolbar, which stays', () => {
    const html = renderToStaticMarkup(
      <FileBar busy={false} onNew={() => {}} onOpen={() => {}} onSave={() => {}} onSavePlain={() => {}} />,
    )
    const saving = [...html.matchAll(/<button[^>]*>(<svg(?:(?!<\/svg>).)*<\/svg>)([^<]*)<\/button>/g)].filter(
      ([, , label]) => label === strings.saveFile,
    )

    expect(saving).toHaveLength(2)
    expect(saving[0][1]).toBe(saving[1][1])
  })

  // Without a DOM the items cannot be clicked in a page, so their handlers are called directly.
  it('starts only the encrypted saving from the item, with the button of the menu as the opener', () => {
    const started: unknown[] = []
    type Node_ = ReactElement<{
      children?: ReactNode
      label?: string
      ref?: RefObject<unknown>
      'aria-haspopup'?: string
      onClick: () => void
    }>
    let tree!: Node_
    const Probe = () =>
      (tree = FileBar({
        busy: false,
        onNew: () => started.push('new'),
        onOpen: () => started.push('open'),
        onSave: (opener) => started.push('save', opener),
        onSavePlain: () => started.push('savePlain'),
        onChangePassword: () => started.push('changePassword'),
      }) as Node_)
    renderToStaticMarkup(<Probe />)
    const elements = (node: ReactNode): Node_[] =>
      Children.toArray(node).flatMap((child) =>
        isValidElement(child) ? [child as Node_, ...elements((child as Node_).props.children)] : [],
      )
    const all = elements(tree.props.children)
    const focus = vi.fn()
    const trigger = { focus }
    all.find(({ props }) => props['aria-haspopup'] === 'menu')!.props.ref!.current = trigger

    all.find(({ props }) => props.label === strings.saveFile)!.props.onClick()

    expect(started).toEqual(['save', trigger])
    // The focus is on the button of the menu before the saving starts (AC5).
    expect(focus).toHaveBeenCalledOnce()
  })

  it('keeps the file field outside, so that it stays while the menu is closed', () => {
    expect(bar(false)).toMatch(/<\/div><\/div><input [^>]*type="file"/)
  })
})

describe('a busy page (AC7)', () => {
  it('has the items and saving unavailable, but the menu can be opened', () => {
    const html = bar(true)

    for (const tag of items(html)) expect(tag).toContain('aria-disabled="true"')
    expect(html).toMatch(/<button[^>]*class="primary" aria-disabled="true">/)
    expect(/<button[^>]*aria-haspopup="menu"[^>]*>/.exec(html)![0]).not.toContain('disabled')
  })
})

describe('the zoom buttons (AC9, AC12)', () => {
  const html = renderToStaticMarkup(<TreeContent state={ready} data={sampleFamily} actions={noActions} />)

  it('follow the stage without being inside it, each named only by its attributes', () => {
    const zoom = html.slice(html.indexOf('<div class="zoom-buttons">'))

    // The stage is closed before them.
    expect(html).toContain('</svg></div><div class="zoom-buttons">')
    const buttons = [...zoom.matchAll(/<button type="button" aria-label="([^"]*)" title="([^"]*)"><svg.*?<\/svg><\/button>/g)]
    expect(buttons.map(([, label]) => label)).toEqual([strings.zoomIn, strings.zoomOut, strings.fit])
    for (const [, label, title] of buttons) expect(title).toBe(label)
  })
})

describe('popupShift (AC13)', () => {
  it('leaves a popup which fits where it is', () => {
    expect(popupShift(1280, 400, 448)).toBe(0)
  })

  it('moves one which would reach over the right edge to the left, keeping a margin', () => {
    expect(popupShift(800, 500, 448)).toBe(-164)
    // As wide as the window allows: it starts at the margin.
    expect(popupShift(600, 16 + 300, 568)).toBe(-300)
  })
})
