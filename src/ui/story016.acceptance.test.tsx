// Story 016, AC3 and AC4: the order of the file bar, which the style sheet relies on to tell the
// primary and the quiet button apart, and the separator between the file actions and the rest.
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { FileBar } from './FileBar'
import { strings } from './strings'

const render = (withPassword: boolean) =>
  renderToStaticMarkup(
    <FileBar
      busy={false}
      onNew={() => {}}
      onOpen={() => {}}
      onSave={() => {}}
      onSavePlain={() => {}}
      onChangePassword={withPassword ? () => {} : undefined}
      onAdd={() => {}}
    />,
  )

// The buttons, the hidden file field and the separator, in the order of the page.
const parts = (html: string) =>
  [...html.matchAll(/<button[^>]*>([^<]*)<\/button>|<input[^>]*class="file-field"|<span class="separator"/g)].map(
    ([match, label]) => label ?? (match.startsWith('<input') ? '[field]' : '[separator]'),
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
      // The style of the quiet button: the button right before the separator.
      strings.savePlain,
      '[separator]',
      strings.addPerson,
    ])
  })
})
