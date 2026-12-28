// The frame of a modal form: keeps the page out of reach and does not let what was typed get lost.
import {
  useContext,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  type FormEvent,
  type KeyboardEvent,
  type ReactNode,
} from 'react'
import { AskContext } from './askContext'
import { discardFormPrompt } from './questions'
import { mayDiscard } from './shown'
import { strings } from './strings'
import { warnBeforeUnload } from './unload'

interface Props {
  title: string
  /** Something typed would be lost by leaving. */
  filled?: boolean
  discardQuestion?: string
  /** No `form` element, so that there is nothing the browser could submit. Used for passwords. */
  noForm?: boolean
  /** What is being done while `busy`. */
  busyText?: string
  submitLabel: string
  /** The change is being prepared. */
  busy: boolean
  /** The button that opened the form gets the focus back. */
  opener?: HTMLElement
  /** `key` makes a repeated error a new element, so that screen readers announce it again. */
  error?: { key: number; id: string; text?: string }
  onSubmit: () => void
  onCancel: () => void
  children: ReactNode
}

export function FormDialog(props: Props) {
  const { title, filled = false, discardQuestion = '', submitLabel, busy, opener, error } = props
  const { noForm, busyText = strings.loading, onSubmit, onCancel, children } = props
  const dialog = useRef<HTMLDialogElement>(null)
  const titleId = useId()
  const ask = useContext(AskContext)
  // While the question about discarding lies over the form.
  const asking = useRef(false)

  // A modal dialog keeps the page under it out of reach. Layout effect: closed while still in the page.
  useLayoutEffect(() => {
    const element = dialog.current!
    element.showModal()
    return () => element.close()
  }, [])
  // Only after the page has been updated: the button may have been moved, which takes its focus away.
  useEffect(() => () => opener?.focus(), [opener])

  useEffect(() => (filled ? warnBeforeUnload(window) : undefined), [filled])

  const reopen = () => {
    const element = dialog.current
    if (element?.isConnected && !element.open) element.showModal()
  }

  const cancel = async () => {
    if (busy || asking.current) return
    asking.current = true
    const discard = await mayDiscard(filled, () => ask(discardFormPrompt(discardQuestion)))
    asking.current = false
    if (discard) onCancel()
    else reopen()
  }

  const confirm = () => {
    if (!busy) onSubmit()
  }

  const onKeyDown = (event: KeyboardEvent) => {
    // Without a form, Enter in a field has to be handled here.
    if (noForm && event.key === 'Enter' && isTextField(event.target)) {
      event.preventDefault()
      if (!event.repeat && !event.nativeEvent.isComposing) confirm()
    }
    if (event.key !== 'Escape') return
    // Otherwise the browser closes the dialog itself, on a repeated Escape even without asking.
    event.preventDefault()
    if (!event.repeat) void cancel()
  }

  const submit = (event: FormEvent) => {
    event.preventDefault()
    confirm()
  }

  const content = (
    <>
      <h2 id={titleId}>{title}</h2>
      {children}
      {error && (
        <p key={error.key} id={error.id} className="form-error" role="alert">
          {error.text}
        </p>
      )}
      {busy && <p role="status">{busyText}</p>}
      {/* aria-disabled: a really disabled button would lose the focus, and Escape with it. */}
      <div className="form-buttons">
        <button
          type={noForm ? 'button' : 'submit'}
          className="primary"
          aria-disabled={busy}
          onClick={noForm ? confirm : undefined}
        >
          {submitLabel}
        </button>
        <button type="button" aria-disabled={busy} onClick={() => void cancel()}>
          {strings.form.cancel}
        </button>
      </div>
    </>
  )

  return (
    <dialog
      ref={dialog}
      className="person-form"
      aria-labelledby={titleId}
      tabIndex={-1}
      onKeyDown={onKeyDown}
      onCancel={(event) => {
        event.preventDefault()
        void cancel()
      }}
      // Closed by the browser although the form is still wanted. Not over an open question, which
      // would end up under the form; it is reopened after the answer.
      onClose={() => {
        if (!asking.current) reopen()
      }}
    >
      {noForm ? (
        <div className="fields">{content}</div>
      ) : (
        <form onSubmit={submit} autoComplete="off">
          {content}
        </form>
      )}
    </dialog>
  )
}

const isTextField = (target: EventTarget) =>
  target instanceof HTMLInputElement && (target.type === 'password' || target.type === 'text')
