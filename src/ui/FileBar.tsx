import { useRef } from 'react'
import { takeFile } from './input'
import { strings } from './strings'

export function FileBar({ onOpen, onSave }: { onOpen: (file: File) => void; onSave: () => void }) {
  const field = useRef<HTMLInputElement>(null)

  return (
    <div className="file-bar">
      <button type="button" onClick={() => field.current!.click()}>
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
      <p>{strings.notEncrypted}</p>
    </div>
  )
}
