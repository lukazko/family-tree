import { errorMessage } from './errorMessage'
import { strings } from './strings'
import type { OpenError } from './treeState'

export function LoadError({ error, onClose }: { error: OpenError; onClose: () => void }) {
  return (
    <div className="load-error">
      <p role="alert">{errorMessage(error)}</p>
      <button type="button" onClick={onClose}>
        {strings.closeError}
      </button>
    </div>
  )
}
