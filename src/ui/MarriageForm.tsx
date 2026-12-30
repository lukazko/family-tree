import { useId, useRef, useState } from 'react'
import { inputDate } from '../model/addPerson'
import type { RelationChangeProblem } from '../model/editRelations'
import { FormDialog } from './FormDialog'
import { strings } from './strings'

interface Props {
  /** The partners, as they are called in the title. */
  names: string
  /** The stored date, if there is one. */
  married?: string
  busy: boolean
  opener?: HTMLElement
  /** Resolves to the reason why nothing was done. `initial` is the value the form started with. */
  onSubmit: (input: string, initial: string) => Promise<RelationChangeProblem | 'layout' | undefined>
  onCancel: () => void
}

export function MarriageForm({ names, married, busy, opener, onSubmit, onCancel }: Props) {
  const [initial] = useState(() => inputDate(married ?? ''))
  const [input, setInput] = useState(initial)
  const [failure, setFailure] = useState<{ error: RelationChangeProblem | 'layout'; attempt: number }>()
  const attempts = useRef(0)
  const fieldId = useId()
  const hintId = useId()
  const errorId = useId()

  const submit = async () => {
    setFailure(undefined)
    const error = await onSubmit(input, initial)
    if (error) setFailure({ error, attempt: ++attempts.current })
  }

  return (
    <FormDialog
      title={strings.relations.marriageTitle(names)}
      filled={input !== initial}
      discardQuestion={strings.form.discardEdit}
      submitLabel={strings.form.save}
      busy={busy}
      opener={opener}
      error={failure && { key: failure.attempt, id: errorId, text: strings.relations.errors[failure.error] }}
      onSubmit={() => void submit()}
      onCancel={onCancel}
    >
      <div className="married">
        <label htmlFor={fieldId}>{strings.form.marriedDate}</label>
        <input
          id={fieldId}
          name="married"
          type="text"
          autoComplete="off"
          spellCheck={false}
          aria-describedby={hintId}
          value={input}
          onChange={(event) => setInput(event.target.value)}
        />
        <span id={hintId} className="hint">
          {strings.form.dateHint}
        </span>
      </div>
    </FormDialog>
  )
}
