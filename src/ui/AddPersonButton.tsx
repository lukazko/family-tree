import { Icon } from './Icon'
import { strings } from './strings'

interface Props {
  /** While a tree is being prepared nobody can be added. */
  busy: boolean
  /** `opener` gets the focus back from the form. */
  onAdd: (opener: HTMLElement) => void
}

export function AddPersonButton({ busy, onAdd }: Props) {
  return (
    // aria-disabled: a really disabled button would lose the focus.
    <button
      type="button"
      aria-disabled={busy}
      onClick={(event) => {
        if (!busy) onAdd(event.currentTarget)
      }}
    >
      <Icon name="addPerson" />
      {strings.addPerson}
    </button>
  )
}
