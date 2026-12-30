// Story 016: the questions and notices of the application.
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it, vi } from 'vitest'
import { accidentalClick, createPrompts, heldKey, type OpenPrompt, type Prompt } from './prompts'
import { QuestionDialog } from './QuestionDialog'
import {
  deletePrompt,
  discardChangesPrompt,
  discardFormPrompt,
  dissolvePrompt,
  noticePrompt,
  removeParentPrompt,
  savePlainPrompt,
} from './questions'
import { strings } from './strings'

const prompts = () => {
  const shown: (OpenPrompt | null)[] = []
  const ask = createPrompts((prompt) => shown.push(prompt))
  return { ask, shown, open: () => shown.at(-1)! }
}

describe('createPrompts', () => {
  it('resolves to the answer, after the dialog is gone', async () => {
    const { ask, shown, open } = prompts()

    for (const confirmed of [true, false]) {
      const answer = ask(savePlainPrompt())
      open().answer(confirmed)

      expect(shown.at(-1)).toBeNull()
      expect(await answer).toBe(confirmed)
    }
  })

  it('has at most one open and refuses the others', async () => {
    const { ask, shown, open } = prompts()

    const first = ask(savePlainPrompt())
    expect(await ask(noticePrompt('x'))).toBe(false)
    expect(shown).toHaveLength(1)

    open().answer(true)
    expect(await first).toBe(true)
  })

  it('takes only the first answer, also after another prompt has opened', async () => {
    const { ask, shown, open } = prompts()

    const first = ask(savePlainPrompt())
    const old = open()
    old.answer(false)
    old.answer(true)
    expect(await first).toBe(false)

    void ask(noticePrompt('x'))
    old.answer(true)
    expect(shown).toHaveLength(3)
    expect(open().key).not.toBe(old.key)
    expect(await ask(savePlainPrompt())).toBe(false)
  })
})

describe('accidental input', () => {
  it('ignores the second click of a double click', () => {
    expect(accidentalClick(2, 2000)).toBe(true)
    expect(accidentalClick(1, 100)).toBe(true)
    expect(accidentalClick(1, 600)).toBe(false)
    // The keyboard.
    expect(accidentalClick(0, 0)).toBe(false)
  })

  it('ignores the repetition of a held key', () => {
    for (const key of ['Enter', ' ', 'Escape']) {
      expect(heldKey(key, true)).toBe(true)
      expect(heldKey(key, false)).toBe(false)
    }
    expect(heldKey('Tab', true)).toBe(false)
  })
})

describe('the dialogs', () => {
  const rows: [string, Prompt, string, string, boolean, string][] = [
    ['discarding changes', discardChangesPrompt(), 'Zahodit změny?', 'Zahodit', true, 'Zrušit'],
    ['discarding a form', discardFormPrompt(strings.form.discard), 'Zahodit rozepsané?', 'Zahodit', true, 'Zrušit'],
    ['deleting', deletePrompt('Jan'), 'Smazat osobu?', 'Smazat', true, 'Zrušit'],
    ['removing a relation', removeParentPrompt('q'), 'Odebrat vazbu?', 'Odebrat', true, 'Zrušit'],
    ['ending a partnership', dissolvePrompt('q'), 'Zrušit partnerství?', 'Zrušit partnerství', true, 'Ponechat'],
    ['saving unencrypted', savePlainPrompt(), 'Uložit bez šifrování?', 'Uložit bez šifrování', false, 'Zrušit'],
  ]

  const render = (prompt: Prompt) =>
    renderToStaticMarkup(<QuestionDialog prompt={{ ...prompt, key: 1, answer: vi.fn() }} />)
  const buttons = (html: string) => [...html.matchAll(/<button([^>]*)>([^<]*)<\/button>/g)]

  it.each(rows)('%s has its title and buttons', (_, prompt, title, label, danger, safeLabel) => {
    const html = render(prompt)
    const [confirm, safe] = buttons(html)

    expect(html).toContain(`>${title}</h2>`)
    expect(confirm[2]).toBe(label)
    expect(confirm[1].includes('class="danger"')).toBe(danger)
    expect(safe[2]).toBe(safeLabel)
  })

  it('keeps the whole text of the questions', () => {
    expect(discardChangesPrompt().text).toBe(strings.discardChanges)
    expect(deletePrompt('Jan').text).toBe(strings.confirmDelete('Jan'))
    expect(savePlainPrompt().text).toBe(strings.confirmSavePlain)
  })

  it('has only one button in a notice', () => {
    const html = render(noticePrompt(strings.saveFailed))

    expect(html).toContain('>Upozornění</h2>')
    expect(html).toContain(strings.saveFailed)
    expect(buttons(html).map((button) => button[2])).toEqual(['Zavřít'])
  })

  it('shows a name looking like HTML as plain text', () => {
    const html = render(deletePrompt('<img src=x onerror=alert(1)>'))

    expect(html).not.toContain('<img')
    expect(html).toContain('&lt;img')
  })
})
