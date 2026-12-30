// Story 016, AC3, AC4 and R5: the order of the file bar, which the style sheet relies on to tell the
// primary and the quiet button apart, and "add a person" at the start of the second bar.
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { AddPersonButton } from './AddPersonButton'
import { FileBar } from './FileBar'
import { PersonPanel } from './PersonPanel'
import { strings } from './strings'
import { noActions } from './testActions'
import { TreeContent } from './TreeContent'
import { loadTree } from './treeState'
import { sampleFamily } from '../model/sampleFamily'

const render = (withPassword: boolean) =>
  renderToStaticMarkup(
    <FileBar
      busy={false}
      onNew={() => {}}
      onOpen={() => {}}
      onSave={() => {}}
      onSavePlain={() => {}}
      onChangePassword={withPassword ? () => {} : undefined}
    />,
  )

// The buttons, the hidden file field, the separator and the notice, in the order of the page.
const parts = (html: string) =>
  [...html.matchAll(/<button[^>]*>(?:<svg.*?<\/svg>)?([^<]*)<\/button>|<input[^>]*class="file-field"|<span class="separator"|<p>/g)].map(
    ([match, label]) =>
      label ?? (match.startsWith('<input') ? '[field]' : match === '<p>' ? '[notice]' : '[separator]'),
  )

describe('the file bar', () => {
  it.each([false, true])('keeps its order, remembered password: %s', (withPassword) => {
    expect(parts(render(withPassword))).toEqual([
      strings.newTree,
      strings.openFile,
      // The style of the primary button: the button right after the field.
      '[field]',
      strings.saveFile,
      ...(withPassword ? [strings.changePassword] : []),
      // The style of the quiet button: the button right before the notice.
      strings.savePlain,
      '[notice]',
    ])
  })
})

// R1: the icons are decoration only, the label of the button stays its name.
describe('the button for adding a person', () => {
  it('has an icon hidden from a screen reader and its label', () => {
    const html = renderToStaticMarkup(<AddPersonButton busy={false} onAdd={() => {}} />)

    expect(html).toMatch(/^<button[^>]*><svg class="icon"[^>]*aria-hidden="true"[^>]*>.*<\/svg>[^<]+<\/button>$/)
    expect(parts(html)).toEqual([strings.addPerson])
  })
})

// R5: with a tree, without one yet and when it cannot be laid out.
describe('the second bar', () => {
  it.each([
    ['ready', () => loadTree(sampleFamily)],
    ['loading', async () => ({ status: 'loading' }) as const],
    ['error', () => loadTree(sampleFamily, () => Promise.reject(new Error('boom')))],
  ])('starts with "add a person", tree: %s', async (status, load) => {
    const state = await load()
    const addButton = <AddPersonButton busy={false} onAdd={() => {}} />
    const html = renderToStaticMarkup(
      <TreeContent state={state} data={sampleFamily} actions={noActions} addButton={addButton} />,
    )

    expect(state.status).toBe(status)
    expect(html.startsWith(`<div class="toolbar">${renderToStaticMarkup(addButton)}`)).toBe(true)
  })
})

describe('the icons of the file bar', () => {
  it('are one in every button and hidden from a screen reader', () => {
    const buttons = [...render(true).matchAll(/<button[^>]*>(.*?)<\/button>/g)]

    expect(buttons).toHaveLength(5)
    for (const [, content] of buttons) {
      expect(content).toMatch(/^<svg class="icon"[^>]*aria-hidden="true"[^>]*>.*<\/svg>[^<]+$/)
    }
  })
})

// R6: every button of the detail has an icon; a name bubble has only its cross.
describe('the icons of the detail', () => {
  it('are in every button except the names and the crosses', () => {
    const html = sampleFamily.persons
      .map(({ id }) =>
        renderToStaticMarkup(
          <PersonPanel data={sampleFamily} selection={{ id }} onSelect={() => {}} onClose={() => {}} actions={noActions} />,
        ),
      )
      .join('')

    for (const [, attributes, content] of html.matchAll(/<button([^>]*)>(.*?)<\/button>/g)) {
      if (attributes.includes('class="relative"') || attributes.includes('data-symbol')) {
        expect(content).not.toContain('<svg')
      } else {
        expect(content).toMatch(/^<svg class="icon"[^>]*aria-hidden="true"[^>]*>.*<\/svg>[^<]+$/)
      }
    }
  })
})
