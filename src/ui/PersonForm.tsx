import { useEffect, useId, useLayoutEffect, useRef, useState, type FormEvent, type KeyboardEvent } from 'react'
import { emptyInput, isBlank, type PersonInput } from '../model/addPerson'
import {
  relationOptions,
  type Relation,
  type RelationOptions,
  type RelativeKind,
  type RelativeProblem,
} from '../model/addRelative'
import { fullName } from '../model/format'
import type { FamilyData, Person } from '../model/types'
import { hasName, sameInput, toInput, type UpdateProblem } from '../model/updatePerson'
import { RelationFields } from './RelationFields'
import { mayDiscard } from './shown'
import { strings } from './strings'
import type { AddError } from './treeState'
import { warnBeforeUnload } from './unload'

const text = strings.form

// Nothing typed here may be remembered by the browser or sent away by an extended spell check.
const PRIVATE = { autoComplete: 'off', spellCheck: false } as const

export type FormTask =
  /** `fresh` means the first person of a new tree. */
  | { kind: 'add'; fresh: boolean }
  | { kind: 'edit'; person: Person }
  /** A new person related to `person` of the family `data`. */
  | { kind: 'relative'; relation: RelativeKind; person: Person; data: FamilyData }

export type FormError = AddError | UpdateProblem | RelativeProblem

// What the form offers at the start: the first type that is allowed and the only partner there is.
function defaultRelation(kind: RelativeKind, { parent, child }: RelationOptions): Relation {
  if (kind === 'partner') return { kind, married: '' }
  if (kind === 'parent') return { kind, type: parent.biological.allowed ? 'biological' : 'adopted', married: '' }
  const { partners } = child
  const unionId = partners.length === 1 ? partners[0].unionId : partners.length === 0 ? null : undefined
  return { kind, type: 'biological', unionId }
}

// The date of a marriage that would be saved; the field is not offered to every relation.
function typedMarriage(relation: Relation, { parent }: RelationOptions): string {
  if (relation.kind === 'partner') return relation.married.trim()
  if (relation.kind !== 'parent') return ''
  const option = parent[relation.type]
  return option.allowed && option.second && !option.second.married ? relation.married.trim() : ''
}

interface Props {
  task: FormTask
  /** The tree with the new person is being prepared. */
  busy: boolean
  /** The button that opened the form gets the focus back. */
  opener?: HTMLElement
  /** Resolves to the reason why nothing was done. `initial` are the values the form started with. */
  onSubmit: (input: PersonInput, initial: PersonInput, relation?: Relation) => Promise<FormError | undefined>
  onCancel: () => void
}

export function PersonForm({ task, busy, opener, onSubmit, onCancel }: Props) {
  const dialog = useRef<HTMLDialogElement>(null)
  const firstName = useRef<HTMLInputElement>(null)
  const [initial] = useState(() => (task.kind === 'edit' ? toInput(task.person) : emptyInput))
  const [input, setInput] = useState(initial)
  const [options] = useState(() => (task.kind === 'relative' ? relationOptions(task.data, task.person.id) : undefined))
  const [relation, setRelation] = useState(() =>
    task.kind === 'relative' ? defaultRelation(task.relation, options!) : undefined,
  )
  const firstChoice = useRef<HTMLInputElement>(null)
  // The number makes a repeated error a new element, so that screen readers announce it again.
  const [failure, setFailure] = useState<{ error: FormError; attempt: number }>()
  const attempts = useRef(0)
  const titleId = useId()
  const errorId = useId()
  const hintId = useId()
  const nameHintId = useId()
  const fieldId = useId()
  const editing = task.kind === 'edit'
  const filled = editing
    ? !sameInput(input, initial)
    : !isBlank(input) || (relation !== undefined && typedMarriage(relation, options!) !== '')
  const needsName = !editing || hasName(task.person)
  const title =
    task.kind === 'edit'
      ? text.editTitle
      : task.kind === 'relative'
        ? text.relativeTitles[task.relation](fullName(task.person, strings.unknownName))
        : task.fresh
          ? text.newTreeTitle
          : strings.addPerson
  const errors: Partial<Record<FormError, string>> = editing ? text.editErrors : text.errors
  const noName = failure?.error === 'noName'

  // A modal dialog keeps the page under it out of reach. Layout effect: closed while still in the page.
  useLayoutEffect(() => {
    const element = dialog.current!
    element.showModal()
    return () => {
      element.close()
      opener?.focus()
    }
  }, [opener])

  useEffect(() => (filled ? warnBeforeUnload(window) : undefined), [filled])

  const cancel = () => {
    if (!busy && mayDiscard(filled, () => window.confirm(editing ? text.discardEdit : text.discard))) onCancel()
  }

  const onKeyDown = (event: KeyboardEvent) => {
    if (event.key !== 'Escape') return
    // Otherwise the browser closes the dialog itself, on a repeated Escape even without asking.
    event.preventDefault()
    if (!event.repeat) cancel()
  }

  const submit = async (event: FormEvent) => {
    event.preventDefault()
    if (busy) return
    setFailure(undefined)
    const error = await onSubmit(input, initial, relation)
    if (!error) return
    setFailure({ error, attempt: ++attempts.current })
    if (error === 'noName') firstName.current?.focus()
    if (error === 'noPartnerChosen') firstChoice.current?.focus()
  }

  const bind = (key: keyof PersonInput) => ({
    id: `${fieldId}-${key}`,
    name: key,
    value: input[key],
    onChange: (event: { target: { value: string } }) => {
      const { value } = event.target
      setInput((previous) => ({ ...previous, [key]: value }))
    },
  })

  const nameProps = {
    'aria-invalid': noName || undefined,
    'aria-describedby': noName ? `${errorId} ${nameHintId}` : needsName ? nameHintId : undefined,
  }

  const event = (legend: string, date: 'birthDate' | 'deathDate', place: 'birthPlace' | 'deathPlace') => (
    <fieldset>
      <legend>{legend}</legend>
      <label>
        {text.date}
        <input type="text" aria-describedby={hintId} {...PRIVATE} {...bind(date)} />
      </label>
      <label>
        {text.place}
        <input type="text" {...PRIVATE} {...bind(place)} />
      </label>
    </fieldset>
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
        cancel()
      }}
      // Closed by the browser although the form is still wanted.
      onClose={() => {
        const element = dialog.current
        if (element?.isConnected && !element.open) element.showModal()
      }}
    >
      <form onSubmit={(event) => void submit(event)} autoComplete="off">
        <h2 id={titleId}>{title}</h2>
        {relation && (
          <RelationFields options={options!} relation={relation} onChange={setRelation} firstChoice={firstChoice} />
        )}
        <label>
          {text.firstName}
          <input ref={firstName} type="text" {...nameProps} {...PRIVATE} {...bind('firstName')} />
        </label>
        <label>
          {text.lastName}
          <input type="text" {...nameProps} {...PRIVATE} {...bind('lastName')} />
        </label>
        {needsName && (
          <p id={nameHintId} className="hint">
            {text.nameHint}
          </p>
        )}
        <label>
          {strings.sex}
          <select autoComplete="off" {...bind('sex')}>
            <option value="">{text.unknownSex}</option>
            <option value="M">{strings.sexes.M}</option>
            <option value="F">{strings.sexes.F}</option>
          </select>
        </label>
        {event(strings.birth, 'birthDate', 'birthPlace')}
        {event(strings.death, 'deathDate', 'deathPlace')}
        <p id={hintId} className="hint">
          {text.dateHint}
        </p>
        <label>
          {strings.occupation}
          <input type="text" {...PRIVATE} {...bind('occupation')} />
        </label>
        <label>
          {strings.notes}
          <textarea rows={3} {...PRIVATE} {...bind('notes')} />
        </label>
        <p className="hint">{text.notEncrypted}</p>
        {failure && (
          <p key={failure.attempt} id={errorId} className="form-error" role="alert">
            {errors[failure.error]}
          </p>
        )}
        {busy && <p role="status">{strings.loading}</p>}
        {/* aria-disabled: a really disabled button would lose the focus, and Escape with it. */}
        <div className="form-buttons">
          <button type="submit" aria-disabled={busy}>
            {editing ? text.save : text.submit}
          </button>
          <button type="button" aria-disabled={busy} onClick={cancel}>
            {text.cancel}
          </button>
        </div>
      </form>
    </dialog>
  )
}
