import { useRef } from 'react'
import { takeFile } from './input'
import { strings } from './strings'

interface Props {
  /** While a tree is being prepared, nothing that would replace or change it can be started. */
  busy: boolean
  onNew: (opener: HTMLElement) => void
  onOpen: (file: File) => void
  onSave: () => void
  onAdd: (opener: HTMLElement) => void
}

export function FileBar({ busy, onNew, onOpen, onSave, onAdd }: Props) {
  const field = useRef<HTMLInputElement>(null)

  return (
    <div className="file-bar">
      <button type="button" disabled={busy} onClick={(event) => onNew(event.currentTarget)}>
        {strings.newTree}
      </button>
      <button type="button" disabled={busy} onClick={() => field.current!.click()}>
        {strings.openFile}
      </button>
      <input
        ref={field}
        className="file-field"
        type="file"
        accept=".json,application/json"
        onChange={(event) => {
          const file = takeFile(event.currentTarget)
          if (file) onOpen(file)
        }}
      />
      <button type="button" onClick={onSave}>
        {strings.saveFile}
      </button>
      <button type="button" disabled={busy} onClick={(event) => onAdd(event.currentTarget)}>
        {strings.addPerson}
      </button>
      <p>{strings.notEncrypted}</p>
    </div>
  )
}
