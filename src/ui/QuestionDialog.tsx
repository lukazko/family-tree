// A question with a safe choice, or a notice that can only be closed.
import { useId, useLayoutEffect, useRef, type KeyboardEvent } from 'react'
import { accidentalClick, heldKey, type OpenPrompt } from './prompts'
import { strings } from './strings'

export function QuestionDialog({ prompt }: { prompt: OpenPrompt }) {
  const { title, text, confirm, cancel = strings.form.cancel, returnTo, answer } = prompt
  const dialog = useRef<HTMLDialogElement>(null)
  const safe = useRef<HTMLButtonElement>(null)
  const openedAt = useRef(0)
  const titleId = useId()
  const textId = useId()

  useLayoutEffect(() => {
    const element = dialog.current!
    const back = returnTo ?? (document.activeElement as HTMLElement | null)
    openedAt.current = performance.now()
    element.showModal()
    // Never on the confirming button: Enter alone confirms nothing.
    safe.current!.focus()
    return () => {
      element.close()
      // Whatever the confirmed action focuses comes later and wins.
      back?.focus()
    }
  }, [returnTo])

  const onKeyDown = (event: KeyboardEvent<HTMLDialogElement>) => {
    if (heldKey(event.key, event.repeat)) return event.preventDefault()
    if (event.key === 'Escape') {
      // Otherwise the browser closes the dialog itself.
      event.preventDefault()
      answer(false)
    }
    if (event.key === 'Tab' && !event.ctrlKey) {
      // The browser would let the focus leave for its own controls.
      event.preventDefault()
      const buttons = [...event.currentTarget.querySelectorAll('button')]
      const at = buttons.indexOf(document.activeElement as HTMLButtonElement)
      buttons[(at + (event.shiftKey ? buttons.length - 1 : 1)) % buttons.length].focus()
    }
  }

  return (
    <dialog
      ref={dialog}
      className="question"
      role="alertdialog"
      aria-labelledby={titleId}
      aria-describedby={textId}
      onKeyDown={onKeyDown}
      // A click beside the dialog must not take the focus from the button.
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) event.preventDefault()
      }}
      onCancel={(event) => {
        event.preventDefault()
        answer(false)
      }}
      // Closed by the browser; still open when React has only mounted the effect twice.
      onClose={() => {
        if (!dialog.current?.open) answer(false)
      }}
    >
      {/* The padding is inside, so that a click in it is not one beside the dialog. */}
      <div className="question-body">
        <h2 id={titleId}>{title}</h2>
        <p id={textId}>{text}</p>
        <div className="form-buttons">
          {confirm && (
            <button
              type="button"
              className={confirm.danger ? 'danger' : undefined}
              onClick={(event) => {
                if (!accidentalClick(event.detail, event.timeStamp - openedAt.current)) answer(true)
              }}
            >
              {confirm.label}
            </button>
          )}
          <button ref={safe} type="button" onClick={() => answer(false)}>
            {confirm ? cancel : strings.dialogs.close}
          </button>
        </div>
      </div>
    </dialog>
  )
}
