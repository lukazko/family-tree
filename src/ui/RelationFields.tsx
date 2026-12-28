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
  /** The id of an explanation written elsewhere, shared by the choices it rules out. */
  ruledOutBy?: string
  onSelect: () => void
  ref?: Ref<HTMLInputElement>
}

export function Radio({ group, label, checked, reason, ruledOutBy, onSelect, ref }: RadioProps) {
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
        aria-disabled={reason || ruledOutBy ? true : undefined}
        aria-describedby={reason ? reasonId : ruledOutBy}
        onChange={() => {
          if (!reason && !ruledOutBy) onSelect()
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
  /** Set when a person of the tree is being linked instead of a new one added. */
  existing?: Existing
}

export interface Existing {
  /** A couple comes into being and its date of marriage is not known. */
  offersDate: boolean
  /** Children without a second parent of either of the two future partners. */
  singleChildren: Person[]
  /** The chosen child and its only parent of the type, beside whom the second one can only be. */
  joins?: { child: Person; parent: Person }
}

export function RelationFields({ options, relation, onChange, firstChoice, existing }: Props) {
  const group = useId()
  const onlyId = useId()
  const marriedId = useId()
  const hintId = useId()

  const married = (
    <div className="married">
      <label htmlFor={marriedId}>{text.marriedDate}</label>
      <input
        id={marriedId}
        name="married"
        type="text"
        autoComplete="off"
        spellCheck={false}
        aria-describedby={hintId}
        value={relation.married ?? ''}
        onChange={(event) => onChange({ ...relation, married: event.target.value })}
      />
      <span id={hintId} className="hint">
        {text.dateHint}
      </span>
    </div>
  )

  if (relation.kind === 'partner') {
    const singleChildren = existing ? existing.singleChildren : options.partner.singleChildren
    return (
      <>
        {singleChildren.length > 0 && <p>{text.singleChildren(singleChildren.map(name).join(', '))}</p>}
        {(!existing || existing.offersDate) && married}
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
    const second = !existing && option.allowed ? option.second : undefined
    const reasons = Object.fromEntries(
      TYPES.flatMap((type) => {
        const other = options.parent[type]
        if (other.allowed || (existing && other.reason !== 'twoParents')) return []
        return [[type, reasonText(other, type)]]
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
        {(existing ? existing.offersDate : second && !second.married) && married}
      </>
    )
  }

  const { partners } = options.child
  const joins = existing?.joins
  // The only parent of the child need not be a partner yet; then there is no union to choose.
  const stranger = joins && !partners.some(({ partner }) => partner.id === joins.parent.id) ? joins.parent : undefined
  const choices: { unionId: string | null; person?: Person }[] = [
    ...partners.map(({ unionId, partner }) => ({ unionId, person: partner })),
    ...(stranger ? [{ unionId: null, person: stranger }] : []),
    { unionId: null },
  ]
  return (
    <>
      {partners.length === 0 && !joins ? (
        <p>{strings.unknownParent}</p>
      ) : (
        <fieldset>
          <legend>{text.withWhom}</legend>
          {choices.map(({ unionId, person }, index) => {
            const given = joins !== undefined && person?.id === joins.parent.id
            return (
              <Radio
                key={index}
                ref={index === 0 ? firstChoice : undefined}
                group={`${group}-with`}
                label={person ? name(person) : strings.unknownParent}
                checked={joins ? given : relation.unionId === unionId}
                ruledOutBy={joins && !given ? onlyId : undefined}
                onSelect={() => {
                  if (!joins) onChange({ ...relation, unionId })
                }}
              />
            )
          })}
          {joins && (
            <p id={onlyId} className="hint">
              {strings.link.onlyFirstParent(name(joins.child), name(joins.parent))}
            </p>
          )}
        </fieldset>
      )}
      {types(text.childType, text.childTypes)}
      {existing?.offersDate && married}
    </>
  )
}
