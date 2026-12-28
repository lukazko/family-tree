import { useId, useRef, useState } from 'react'
import { emptyInput, isBlank, type PersonInput } from '../model/addPerson'
import {
  relationOptions,
  type Relation,
  type RelationOptions,
  type RelativeKind,
  type RelativeProblem,
} from '../model/addRelative'
import { fullName } from '../model/format'
import type { LinkProblem } from '../model/linkRelative'
import type { FamilyData, Person } from '../model/types'
import { hasName, sameInput, toInput, type UpdateProblem } from '../model/updatePerson'
import { FormDialog } from './FormDialog'
import { LinkFields, type Source } from './LinkFields'
import { linking } from './linking'
import { personChoices } from './personChoices'
import { RelationFields } from './RelationFields'
import { strings } from './strings'
import type { AddError } from './treeState'

const text = strings.form

// Nothing typed here may be remembered by the browser or sent away by an extended spell check.
const PRIVATE = { autoComplete: 'off', spellCheck: false } as const

export type FormTask =
  /** `fresh` means the first person of a new tree. */
  | { kind: 'add'; fresh: boolean }
  | { kind: 'edit'; person: Person }
  /** A new person related to `person` of the family `data`. */
  | { kind: 'relative'; relation: RelativeKind; person: Person; data: FamilyData }

export type FormError = AddError | UpdateProblem | RelativeProblem | LinkProblem['code'] | 'noPersonChosen'

// What the form offers at the start: the first type that is allowed and the only partner there is.
function defaultRelation(kind: RelativeKind, { parent, child }: RelationOptions): Relation {
  if (kind === 'partner') return { kind, married: '' }
  if (kind === 'parent') {
    // Without a type for a new person, the first one a person of the tree can still take.
    const type =
      (['biological', 'adopted'] as const).find((other) => parent[other].allowed) ??
      (['biological', 'adopted'] as const).find((other) => {
        const option = parent[other]
        return !option.allowed && option.reason !== 'twoParents'
      }) ??
      'biological'
    return { kind, type, married: '' }
  }
  const { partners } = child
  const unionId = partners.length === 1 ? partners[0].unionId : partners.length === 0 ? null : undefined
  return { kind, type: 'biological', unionId }
}

// A new person cannot get a parent of a type which an existing one still can.
function typeForNew(relation: Relation, { parent }: RelationOptions): Relation {
  if (relation.kind !== 'parent' || parent[relation.type].allowed) return relation
  return { ...relation, type: parent.biological.allowed ? 'biological' : 'adopted' }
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
  /**
   * Resolves to the reason why nothing was done. `initial` are the values the form started with,
   * `existingId` the person of the tree to be linked instead of adding a new one.
   */
  onSubmit: (
    input: PersonInput,
    initial: PersonInput,
    relation?: Relation,
    existingId?: string,
  ) => Promise<FormError | undefined>
  onCancel: () => void
}

export function PersonForm({ task, busy, opener, onSubmit, onCancel }: Props) {
  const firstName = useRef<HTMLInputElement>(null)
  const [initial] = useState(() => (task.kind === 'edit' ? toInput(task.person) : emptyInput))
  const [input, setInput] = useState(initial)
  const [options] = useState(() => (task.kind === 'relative' ? relationOptions(task.data, task.person.id) : undefined))
  const [relation, setRelation] = useState(() =>
    task.kind === 'relative' ? defaultRelation(task.relation, options!) : undefined,
  )
  const newAllowed = relation?.kind !== 'parent' || Object.values(options!.parent).some(({ allowed }) => allowed)
  const [source, setSource] = useState<Source>(newAllowed ? 'new' : 'existing')
  const [otherId, setOtherId] = useState('')
  const [choices] = useState(() => (task.kind === 'relative' ? personChoices(task.data, task.person.id) : []))
  const personSelect = useRef<HTMLSelectElement>(null)
  const linked =
    task.kind === 'relative' && source === 'existing'
      ? linking(task.data, task.person.id, otherId, relation!)
      : undefined
  const firstChoice = useRef<HTMLInputElement>(null)
  // The number makes a repeated error a new element, so that screen readers announce it again.
  const [failure, setFailure] = useState<{ error: FormError; attempt: number }>()
  const attempts = useRef(0)
  const errorId = useId()
  const hintId = useId()
  const nameHintId = useId()
  const fieldId = useId()
  const editing = task.kind === 'edit'
  const marriage = linked
    ? linked.existing.offersDate
      ? (relation!.married ?? '').trim()
      : ''
    : relation
      ? typedMarriage(relation, options!)
      : ''
  const filled = editing ? !sameInput(input, initial) : !isBlank(input) || otherId !== '' || marriage !== ''
  const needsName = !editing || hasName(task.person)
  const title =
    task.kind === 'edit'
      ? text.editTitle
      : task.kind === 'relative'
        ? text.relativeTitles[task.relation](fullName(task.person, strings.unknownName))
        : task.fresh
          ? text.newTreeTitle
          : strings.addPerson
  const errors: Partial<Record<FormError, string>> = linked
    ? strings.link.errors
    : editing
      ? text.editErrors
      : text.errors
  const noName = failure?.error === 'noName'

  const fail = (error: FormError) => setFailure({ error, attempt: ++attempts.current })

  const submit = async () => {
    setFailure(undefined)
    if (linked) {
      const { link } = linked
      if (!link) {
        fail('noPersonChosen')
        return personSelect.current?.focus()
      }
      if (!link.ok) {
        if (link.error.code !== 'noPartnerChosen') return personSelect.current?.focus()
        fail(link.error.code)
        return firstChoice.current?.focus()
      }
    }
    const error = await onSubmit(input, initial, relation, linked && otherId)
    if (!error) return
    fail(error)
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
    <FormDialog
      title={title}
      filled={filled}
      discardQuestion={editing ? text.discardEdit : text.discard}
      submitLabel={editing ? text.save : text.submit}
      busy={busy}
      opener={opener}
      error={failure && { key: failure.attempt, id: errorId, text: errors[failure.error] }}
      onSubmit={() => void submit()}
      onCancel={onCancel}
    >
      {relation && (
        <LinkFields
          source={source}
          onSource={(next) => {
            setSource(next)
            if (next === 'new') setRelation(typeForNew(relation, options!))
            setFailure(undefined)
          }}
          newAllowed={newAllowed}
          choices={choices}
          chosen={otherId}
          onChoose={(id) => {
            setOtherId(id)
            setFailure(undefined)
          }}
          reason={linked?.reason}
          select={personSelect}
        />
      )}
      {relation && (
        <RelationFields
          options={options!}
          relation={relation}
          onChange={setRelation}
          firstChoice={firstChoice}
          existing={linked?.existing}
        />
      )}
      {linked && (
        <div role="status">
          {linked.notes.map((note) => (
            <p key={note}>{note}</p>
          ))}
        </div>
      )}
      {!linked && (
        <>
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
        </>
      )}
    </FormDialog>
  )
}
