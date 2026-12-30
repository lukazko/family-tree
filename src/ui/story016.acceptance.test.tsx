// Story 016, AC3 and R6: the icons. The arrangement of the buttons is checked by story018.
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { AddPersonButton } from './AddPersonButton'
import { FileBar } from './FileBar'
import { PersonPanel } from './PersonPanel'
import { strings } from './strings'
import { noActions } from './testActions'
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

// R1: the icons are decoration only, the label of the button stays its name.
describe('the button for adding a person', () => {
  it('has an icon hidden from a screen reader and its label', () => {
    const html = renderToStaticMarkup(<AddPersonButton busy={false} onAdd={() => {}} />)

    expect(html).toMatch(/^<button[^>]*><svg class="icon"[^>]*aria-hidden="true"[^>]*>.*<\/svg>[^<]+<\/button>$/)
    expect(html).toContain(strings.addPerson)
  })
})

describe('the icons of the file bar', () => {
  it('are one in every button and hidden from a screen reader', () => {
    const buttons = [...render(true).matchAll(/<button[^>]*>(.*?)<\/button>/g)]

    // Six actions, saving twice, and the button of the menu, which has an arrow after its label.
    expect(buttons).toHaveLength(7)
    for (const [, content] of buttons) {
      expect(content).toMatch(/^<svg class="icon"[^>]*aria-hidden="true"[^>]*>.*<\/svg>[^<]+(<span aria-hidden="true">.<\/span>)?$/)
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
