// Whether the relative is a new person or one who already is in the tree, and which one.
import { useId, type Ref } from 'react'
import type { PersonChoice } from './personChoices'
import { Radio } from './RelationFields'
import { strings } from './strings'

const text = strings.link

export type Source = 'new' | 'existing'

interface Props {
  source: Source
  onSource: (source: Source) => void
  /** False when only a person of the tree can still be related this way. */
  newAllowed: boolean
  /** Everybody who can be chosen. */
  choices: PersonChoice[]
  chosen: string
  onChoose: (id: string) => void
  /** Why the chosen person cannot be linked. */
  reason?: string
  select: Ref<HTMLSelectElement>
}

export function LinkFields({ source, onSource, newAllowed, choices, chosen, onChoose, reason, select }: Props) {
  const group = useId()
  const selectId = useId()
  const reasonId = useId()
  return (
    <>
      <fieldset>
        <legend>{text.source}</legend>
        <Radio
          group={group}
          label={text.newPerson}
          checked={source === 'new'}
          reason={newAllowed ? undefined : text.newUnavailable}
          onSelect={() => onSource('new')}
        />
        <Radio
          group={group}
          label={text.existing}
          checked={source === 'existing'}
          reason={choices.length === 0 ? text.nobodyElse : undefined}
          onSelect={() => onSource('existing')}
        />
      </fieldset>
      {source === 'existing' && (
        <>
          <label htmlFor={selectId}>{text.person}</label>
          <select
            ref={select}
            id={selectId}
            name="person"
            autoComplete="off"
            aria-describedby={reason ? reasonId : undefined}
            aria-invalid={reason ? true : undefined}
            value={chosen}
            onChange={(event) => onChoose(event.target.value)}
          >
            <option value="">{text.choose}</option>
            {choices.map(({ id, label }) => (
              <option key={id} value={id}>
                {label}
              </option>
            ))}
          </select>
          {/* Always in the page, so that a screen reader announces what appears in it. */}
          <p id={reasonId} className="form-error" role="status">
            {reason}
          </p>
        </>
      )}
    </>
  )
}
