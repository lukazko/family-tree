import { useRef } from 'react'
import { takeFile } from './input'
import { strings } from './strings'

interface Props {
  /** While a tree is being prepared, nothing that would replace, change or save it can be started. */
  busy: boolean
  onNew: (opener: HTMLElement) => void
  onOpen: (file: File) => void
  onSave: () => void
  onAdd: (opener: HTMLElement) => void
}

export function FileBar({ busy, onNew, onOpen, onSave, onAdd }: Props) {
  const field = useRef<HTMLInputElement>(null)
  const unlessBusy = (start: () => void) => {
    if (!busy) start()
  }

  return (
    <div className="file-bar">
      {/* aria-disabled: a really disabled button would lose the focus. */}
      <button type="button" aria-disabled={busy} onClick={(event) => unlessBusy(() => onNew(event.currentTarget))}>
        {strings.newTree}
      </button>
      <button type="button" aria-disabled={busy} onClick={() => unlessBusy(() => field.current!.click())}>
        {strings.openFile}
      </button>
      <input
        ref={field}
        id="open-file"
        name="file"
        className="file-field"
        type="file"
        accept=".json,application/json"
        onChange={(event) => {
          const file = takeFile(event.currentTarget)
          if (file) onOpen(file)
        }}
      />
      <button type="button" aria-disabled={busy} onClick={() => unlessBusy(onSave)}>
        {strings.saveFile}
      </button>
      <button type="button" aria-disabled={busy} onClick={(event) => unlessBusy(() => onAdd(event.currentTarget))}>
        {strings.addPerson}
      </button>
      <p>{strings.notEncrypted}</p>
    </div>
  )
}
