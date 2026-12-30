// Story 016: a form asks before it throws away what was typed.
import { isValidElement, type ReactElement, type ReactNode } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it, vi } from 'vitest'
import { AskContext } from './askContext'
import { FormDialog } from './FormDialog'
import type { Ask } from './prompts'
import { strings } from './strings'

type Element = ReactElement<{ children?: ReactNode; onClick?: () => void }>

// The click handler of the button with the label, found in what the component returns.
function click(node: ReactNode, label: string): (() => void) | undefined {
  if (Array.isArray(node)) return node.map((child) => click(child, label)).find(Boolean)
  if (!isValidElement(node)) return undefined
  const { children, onClick } = (node as Element).props
  if (node.type === 'button' && children === label) return onClick
  return click(children, label)
}

function cancelButton(filled: boolean, ask: Ask, busy = false) {
  const onCancel = vi.fn()
  let form!: ReactNode
  const Probe = () => {
    form = FormDialog({
      title: 't',
      filled,
      discardQuestion: strings.form.discard,
      submitLabel: 's',
      busy,
      onSubmit: () => {},
      onCancel,
      children: null,
    })
    return null
  }
  renderToStaticMarkup(
    <AskContext value={ask}>
      <Probe />
    </AskContext>,
  )
  return { press: click(form, strings.form.cancel)!, onCancel }
}

const settle = () => new Promise((resolve) => setTimeout(resolve))

describe('closing a form', () => {
  it('asks nothing while nothing is filled in', async () => {
    const ask = vi.fn<Ask>()
    const { press, onCancel } = cancelButton(false, ask)

    press()
    await settle()

    expect(ask).not.toHaveBeenCalled()
    expect(onCancel).toHaveBeenCalledTimes(1)
  })

  it.each([
    [true, 1],
    [false, 0],
  ])('of a filled one asks once and closes only when confirmed: %s', async (confirmed, closed) => {
    const ask = vi.fn<Ask>(() => Promise.resolve(confirmed))
    const { press, onCancel } = cancelButton(true, ask)

    press()
    press()
    await settle()

    expect(ask).toHaveBeenCalledTimes(1)
    expect(ask.mock.calls[0][0]).toMatchObject({ title: 'Zahodit rozepsané?', text: strings.form.discard })
    expect(onCancel).toHaveBeenCalledTimes(closed)
  })

  it('does nothing while the change is being prepared', async () => {
    const ask = vi.fn<Ask>()
    const { press, onCancel } = cancelButton(true, ask, true)

    press()
    await settle()

    expect(ask).not.toHaveBeenCalled()
    expect(onCancel).not.toHaveBeenCalled()
  })
})
