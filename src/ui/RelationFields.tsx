// The part of the person form that says how the new person is related.
import { useId, type ReactNode, type Ref } from 'react'
import type { ParentType, Relation, RelationOptions } from '../model/addRelative'
import { fullName } from '../model/format'
import type { Person } from '../model/types'
import { reasonText } from './reasonText'
import { strings } from './strings'

const text = strings.form
const TYPES: ParentType[] = ['biological', 'adopted']
const name = (person: Person) => fullName(person, strings.unknownName)

interface RadioProps {
  group: string
  label: ReactNode
  checked: boolean
  /** Why it cannot be chosen. It stays reachable by keyboard. */
  reason?: string
  onSelect: () => void
  ref?: Ref<HTMLInputElement>
}

function Radio({ group, label, checked, reason, onSelect, ref }: RadioProps) {
  const id = useId()
  const reasonId = useId()
  return (
    <div className="choice">
      <input
        ref={ref}
        type="radio"
        id={id}
        name={group}
        checked={checked}
        aria-disabled={reason ? true : undefined}
        aria-describedby={reason ? reasonId : undefined}
        onChange={() => {
          if (!reason) onSelect()
        }}
      />
      <label htmlFor={id}>{label}</label>
      {reason && (
        <span id={reasonId} className="hint">
          {reason}
        </span>
      )}
    </div>
  )
}

interface Props {
  options: RelationOptions
  relation: Relation
  onChange: (relation: Relation) => void
  /** The first choice of the other parent of a child, to be focused when none is made. */
  firstChoice: Ref<HTMLInputElement>
}

export function RelationFields({ options, relation, onChange, firstChoice }: Props) {
  const group = useId()
  const marriedId = useId()
  const hintId = useId()

  const married = relation.kind !== 'child' && (
    <div className="married">
      <label htmlFor={marriedId}>{text.marriedDate}</label>
      <input
        id={marriedId}
        name="married"
        type="text"
        autoComplete="off"
        spellCheck={false}
        aria-describedby={hintId}
        value={relation.married}
        onChange={(event) => onChange({ ...relation, married: event.target.value })}
      />
      <span id={hintId} className="hint">
        {text.dateHint}
      </span>
    </div>
  )

  if (relation.kind === 'partner') {
    const { singleChildren } = options.partner
    return (
      <>
        {singleChildren.length > 0 && <p>{text.singleChildren(singleChildren.map(name).join(', '))}</p>}
        {married}
      </>
    )
  }

  const types = (legend: string, labels: Record<ParentType, string>, reasons?: Partial<Record<ParentType, string>>) => (
    <fieldset>
      <legend>{legend}</legend>
      {TYPES.map((type) => (
        <Radio
          key={type}
          group={`${group}-type`}
          label={labels[type]}
          checked={relation.type === type}
          reason={reasons?.[type]}
          onSelect={() => onChange({ ...relation, type })}
        />
      ))}
    </fieldset>
  )

  if (relation.kind === 'parent') {
    const option = options.parent[relation.type]
    const second = option.allowed ? option.second : undefined
    const reasons = Object.fromEntries(
      TYPES.flatMap((type) => {
        const other = options.parent[type]
        return other.allowed ? [] : [[type, reasonText(other, type)]]
      }),
    )
    return (
      <>
        {types(text.parentType, text.parentTypes, reasons)}
        {second && <p>{text.secondParent(name(second.parent))}</p>}
        {second && second.children.length > 1 && (
          <div>
            <p>{text.allChildren}</p>
            <ul>
              {second.children.map((child) => (
                <li key={child.id}>{name(child)}</li>
              ))}
            </ul>
          </div>
        )}
        {second && !second.married && married}
      </>
    )
  }

  const { partners } = options.child
  const choices = [
    ...partners.map(({ unionId, partner }) => ({ unionId: unionId as string | null, label: name(partner) })),
    { unionId: null, label: strings.unknownParent },
  ]
  return (
    <>
      {partners.length === 0 ? (
        <p>{strings.unknownParent}</p>
      ) : (
        <fieldset>
          <legend>{text.withWhom}</legend>
          {choices.map(({ unionId, label }, index) => (
            <Radio
              key={index}
              ref={index === 0 ? firstChoice : undefined}
              group={`${group}-with`}
              label={label}
              checked={relation.unionId === unionId}
              onSelect={() => onChange({ ...relation, unionId })}
            />
          ))}
        </fieldset>
      )}
      {types(text.childType, text.childTypes)}
    </>
  )
}
