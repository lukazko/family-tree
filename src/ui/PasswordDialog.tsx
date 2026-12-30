// Setting, changing and asking for the password. The typed text lives only as long as the dialog.
import { useId, useRef, useState } from 'react'
import { truncate } from '../model/format'
import { FormDialog } from './FormDialog'
import { passwordProblem, type PasswordTask, type PasswordFailure } from './password'
import { strings } from './strings'

interface Props {
  task: PasswordTask
  /** The file is being encrypted or decrypted. */
  busy: boolean
  opener?: HTMLElement
  /** Resolves to the reason why nothing was done. */
  onSubmit: (password: string) => Promise<PasswordFailure | undefined>
  onCancel: () => void
}

const text = strings.password

export function PasswordDialog({ task, busy, opener, onSubmit, onCancel }: Props) {
  const [password, setPassword] = useState('')
  const [repeated, setRepeated] = useState('')
  const [visible, setVisible] = useState(false)
  const [failure, setFailure] = useState<{ error: string; attempt: number }>()
  const attempts = useRef(0)
  const id = useId()
  const errorId = useId()
  const opening = task.kind === 'open'

  const fail = (error: string) => setFailure({ error, attempt: ++attempts.current })

  const submit = async () => {
    setFailure(undefined)
    // Opening takes one entry, a new password two equal ones.
    const problem = passwordProblem(password, opening ? password : repeated)
    if (problem) return fail(text.errors[problem])
    const error = await onSubmit(password)
    if (error) fail(error === 'wrongPassword' ? strings.fileErrors.wrongPassword : strings.saveFailed)
  }

  const field = (name: string, label: string, value: string, change: (value: string) => void) => (
    <label htmlFor={`${id}-${name}`}>
      {label}
      {/* No name, and "new-password" keeps a password manager from filling in another one. */}
      <input
        id={`${id}-${name}`}
        type={visible ? 'text' : 'password'}
        autoComplete={opening ? 'off' : 'new-password'}
        autoCapitalize="none"
        spellCheck={false}
        aria-describedby={failure ? errorId : undefined}
        // Not while the password is being used.
        readOnly={busy}
        value={value}
        onChange={(event) => change(event.target.value)}
      />
    </label>
  )

  const [title, submitLabel] = {
    set: [text.setTitle, text.setSubmit],
    change: [text.changeTitle, text.changeSubmit],
    open: [text.openTitle, text.openSubmit],
  }[task.kind]

  return (
    <FormDialog
      noForm
      title={title}
      submitLabel={submitLabel}
      busy={busy}
      busyText={opening ? text.decrypting : text.encrypting}
      opener={opener}
      error={failure && { key: failure.attempt, id: errorId, text: failure.error }}
      onSubmit={() => void submit()}
      onCancel={onCancel}
    >
      {task.kind === 'set' && <p>{text.encrypts}</p>}
      {task.kind === 'open' ? (
        <p>{text.openFileName(truncate(task.file.name, 80))}</p>
      ) : (
        <p>{text.noRecovery}</p>
      )}
      {task.kind === 'change' && <p>{text.oldFiles}</p>}
      {field('password', task.kind === 'change' ? text.newPassword : text.password, password, setPassword)}
      {!opening && field('repeated', task.kind === 'change' ? text.newRepeated : text.repeated, repeated, setRepeated)}
      <label className="check">
        <input type="checkbox" checked={visible} onChange={(event) => setVisible(event.target.checked)} />
        {text.show}
      </label>
    </FormDialog>
  )
}
