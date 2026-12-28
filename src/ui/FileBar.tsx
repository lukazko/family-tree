import { useRef } from 'react'
import { Icon } from './Icon'
import { takeFile } from './input'
import { strings } from './strings'

interface Props {
  /** While a tree is being prepared, nothing that would replace, change or save it can be started. */
  busy: boolean
  onNew: (opener: HTMLElement) => void
  /** `opener` is the button the focus returns to from a password dialog. */
  onOpen: (file: File, opener?: HTMLElement) => void
  onSave: (opener: HTMLElement) => void
  onSavePlain: () => void
  /** Only while a password is remembered. */
  onChangePassword?: (opener: HTMLElement) => void
  onAdd: (opener: HTMLElement) => void
}

export function FileBar({ busy, onNew, onOpen, onSave, onSavePlain, onChangePassword, onAdd }: Props) {
  const field = useRef<HTMLInputElement>(null)
  const openButton = useRef<HTMLButtonElement>(null)
  const unlessBusy = (start: () => void) => {
    if (!busy) start()
  }

  return (
    <div className="file-bar">
      {/* aria-disabled: a really disabled button would lose the focus. */}
      <button type="button" aria-disabled={busy} onClick={(event) => unlessBusy(() => onNew(event.currentTarget))}>
        <Icon name="newTree" />
        {strings.newTree}
      </button>
      <button
        ref={openButton}
        type="button"
        aria-disabled={busy}
        onClick={() => unlessBusy(() => field.current!.click())}
      >
        <Icon name="openFile" />
        {strings.openFile}
      </button>
      <input
        ref={field}
        id="open-file"
        name="file"
        className="file-field"
        type="file"
        accept=".rodokmen,.json,application/json"
        onChange={(event) => {
          const file = takeFile(event.currentTarget)
          if (file) onOpen(file, openButton.current ?? undefined)
        }}
      />
      <button type="button" aria-disabled={busy} onClick={(event) => unlessBusy(() => onSave(event.currentTarget))}>
        <Icon name="saveFile" />
        {strings.saveFile}
      </button>
      {onChangePassword && (
        <button
          type="button"
          aria-disabled={busy}
          onClick={(event) => unlessBusy(() => onChangePassword(event.currentTarget))}
        >
          <Icon name="changePassword" />
          {strings.changePassword}
        </button>
      )}
      <button type="button" aria-disabled={busy} onClick={() => unlessBusy(onSavePlain)}>
        <Icon name="savePlain" />
        {strings.savePlain}
      </button>
      <span className="separator" aria-hidden="true" />
      <button type="button" aria-disabled={busy} onClick={(event) => unlessBusy(() => onAdd(event.currentTarget))}>
        <Icon name="addPerson" />
        {strings.addPerson}
      </button>
      <p>{strings.encryptedNotice}</p>
    </div>
  )
}
