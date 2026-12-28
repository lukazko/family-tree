import { Fragment, useEffect, useId, useRef, type Ref } from 'react'
import { relationOptions, type ParentType, type RelativeKind } from '../model/addRelative'
import { hasParentsOfType, otherType } from '../model/editRelations'
import { formatDate, fullName, lifeYears, truncate } from '../model/format'
import { relativesOf } from '../model/relatives'
import type { FamilyData, LifeEvent, Person } from '../model/types'
import { reasonText } from './reasonText'
import { strings } from './strings'

/** A new object for every opening, so that choosing a person again also moves the focus. */
export interface Selection {
  id: string
}

/** What can be done with the person of the detail. */
export interface PersonActions {
  /** While a tree is being prepared nothing else can be started. */
  busy: boolean
  /** `opener` gets the focus back from the form. */
  onEdit: (id: string, opener: HTMLElement) => void
  onDelete: (id: string) => void
  onAddRelative: (id: string, relation: RelativeKind, opener: HTMLElement) => void
  /** `id` is the person of the detail, who stays shown; the parent or the child is one of the others. */
  onRemoveParent: (id: string, unionId: string, childId: string, parentId: string) => void
  onDissolve: (id: string, unionId: string) => void
  onEditMarriage: (id: string, unionId: string, opener: HTMLElement) => void
  onChangeChildType: (id: string, unionId: string) => void
}

const date = (text: string) => formatDate(text, strings.about, strings.months)

const eventText = (event: LifeEvent | undefined) =>
  [event?.date && date(event.date), event?.place].filter(Boolean).join(', ')

function Relative({ person, note, onSelect }: { person: Person; note?: string; onSelect: (id: string) => void }) {
  const years = lifeYears(person, strings.about)
  return (
    <>
      <button type="button" className="relative" onClick={() => onSelect(person.id)}>
        {fullName(person, strings.unknownName)}
        {years && <span className="relative-years"> {years}</span>}
      </button>
      {note && <span className="relative-note"> {note}</span>}
    </>
  )
}

interface ActionProps {
  busy: boolean
  /** What a screen reader says, when the visible label does not name whom it concerns. */
  name: string
  /** Why it cannot be used; written next to the button, which stays in reach. */
  reason?: string
  onClick: (button: HTMLElement) => void
  children: string
  /** The label is only a symbol, so the name is also shown in a tooltip. */
  symbol?: boolean
}

// A button that changes an existing relationship.
function RelationButton({ busy, name, reason, onClick, children, symbol }: ActionProps) {
  const reasonId = useId()
  const unavailable = busy || Boolean(reason)
  return (
    <>
      <button
        type="button"
        className="relation-action"
        aria-label={name}
        aria-disabled={unavailable}
        aria-describedby={reason ? reasonId : undefined}
        title={symbol ? name : undefined}
        data-symbol={symbol || undefined}
        onClick={(event) => {
          if (!unavailable) onClick(event.currentTarget)
        }}
      >
        {children}
      </button>
      {reason && (
        <p id={reasonId} className="hint">
          {reason}
        </p>
      )}
    </>
  )
}

// Names in labels and reasons; a name from a file may be megabytes long.
const short = (person: Person) => truncate(fullName(person, strings.unknownName), 80)

const TYPES: ParentType[] = ['biological', 'adopted']

interface AddProps {
  data: FamilyData
  id: string
  actions: PersonActions
  /** The kinds of relatives that belong to the section. */
  kinds: RelativeKind[]
}

// The buttons for adding relatives. One that cannot be used stays in reach and says why next to it.
function AddRelatives({ data, id, actions, kinds }: AddProps) {
  const parentId = useId()
  const partnerId = useId()
  const { parent, partner } = relationOptions(data, id)
  // Set only when neither type of parent can be added, not even one who is already in the tree.
  const parentReasons = TYPES.flatMap((type) => {
    const option = parent[type]
    return !option.allowed && option.reason === 'twoParents'
      ? [`${strings.form.parentTypes[type]}: ${reasonText(option, type)}`]
      : []
  })
  const reasons: Partial<Record<RelativeKind, { id: string; texts: string[] }>> = {
    ...(parentReasons.length === TYPES.length && { parent: { id: parentId, texts: parentReasons } }),
    ...(!partner.allowed && { partner: { id: partnerId, texts: [strings.tooManyPartners] } }),
  }
  const labels: Record<RelativeKind, string> = {
    parent: strings.addParent,
    partner: strings.addPartner,
    child: strings.addChild,
  }

  const buttons = kinds.map((relation) => {
    const reason = reasons[relation]
    const unavailable = actions.busy || Boolean(reason)
    return (
      <Fragment key={relation}>
        <button
          type="button"
          aria-disabled={unavailable}
          aria-describedby={reason?.id}
          onClick={(event) => {
            if (!unavailable) actions.onAddRelative(id, relation, event.currentTarget)
          }}
        >
          {labels[relation]}
        </button>
        {reason && (
          <p id={reason.id} className="hint">
            {reason.texts.join(' ')}
          </p>
        )}
      </Fragment>
    )
  })
  return <div className="section-actions">{buttons}</div>
}

interface Props {
  data: FamilyData
  selection: Selection
  onSelect: (id: string) => void
  onClose: () => void
  actions: PersonActions
  ref?: Ref<HTMLElement>
}

export function PersonPanel({ data, selection, onSelect, onClose, actions, ref }: Props) {
  const headingId = useId()
  const heading = useRef<HTMLHeadingElement>(null)
  useEffect(() => heading.current!.focus(), [selection])

  const person = data.persons.find(({ id }) => id === selection.id)!
  const { parents, siblings, partnerships } = relativesOf(data, person.id)
  const { busy } = actions
  const text = strings.relations
  const facts = [
    [strings.sex, person.sex && strings.sexes[person.sex]],
    [strings.birth, eventText(person.birth)],
    [strings.death, eventText(person.death)],
    [strings.occupation, person.occupation],
    [strings.notes, person.notes],
  ].filter((fact): fact is [string, string] => Boolean(fact[1]))

  return (
    // Focusable, so that a click on the text keeps the focus, and with it Esc and the scrolling keys, inside.
    <aside ref={ref} className="person-panel" aria-labelledby={headingId} tabIndex={-1}>
      <div className="person-panel-bar">
        <button type="button" onClick={onClose}>
          {strings.closeDetail}
        </button>
      </div>
      {/* A new element for every person, so that the detail starts scrolled to the top. */}
      <div key={person.id} className="person-panel-body" tabIndex={-1}>
        <h2 ref={heading} id={headingId} tabIndex={-1}>
          {fullName(person, strings.unknownName)}
        </h2>
        {/* aria-disabled: a really disabled button would lose the focus. */}
        <div className="person-actions">
          <button
            type="button"
            aria-disabled={actions.busy}
            onClick={(event) => {
              if (!actions.busy) actions.onEdit(person.id, event.currentTarget)
            }}
          >
            {strings.editPerson}
          </button>
          <button
            type="button"
            aria-disabled={actions.busy}
            onClick={() => {
              if (!actions.busy) actions.onDelete(person.id)
            }}
          >
            {strings.deletePerson}
          </button>
        </div>
        {actions.busy && <p role="status">{strings.loading}</p>}
        {facts.length > 0 && (
          <dl>
            {facts.map(([label, value]) => (
              <div key={label}>
                <dt>{label}</dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>
        )}
        <section>
          <h3>{strings.parents}</h3>
          {parents.map((group) => {
            const target = otherType(group.adopted ? 'adopted' : 'biological')
            return (
              <div key={group.unionId}>
                <p>{group.adopted ? strings.adoptiveParents : strings.biologicalParents}</p>
                <ul>
                  {group.parents.map((parent) => (
                    <li key={parent.id}>
                      <Relative person={parent} onSelect={onSelect} />{' '}
                      <RelationButton
                        busy={busy}
                        name={text.removeParentLabel(short(parent))}
                        onClick={() => actions.onRemoveParent(person.id, group.unionId, person.id, parent.id)}
                        symbol
                      >
                        ×
                      </RelationButton>
                    </li>
                  ))}
                </ul>
                <RelationButton
                  busy={busy}
                  name={`${text.changeType[target]}: ${group.parents.map(short).join(', ')}`}
                  reason={hasParentsOfType(data, person.id, target) ? text.hasParents[target] : undefined}
                  onClick={() => actions.onChangeChildType(person.id, group.unionId)}
                >
                  {text.changeType[target]}
                </RelationButton>
              </div>
            )
          })}
          <AddRelatives data={data} id={person.id} actions={actions} kinds={['parent']} />
        </section>
        {siblings.length > 0 && (
          <section>
            <h3>{strings.siblings}</h3>
            <ul>
              {siblings.map((sibling) => (
                <li key={sibling.person.id}>
                  <Relative
                    person={sibling.person}
                    note={sibling.half ? strings.halfSibling : undefined}
                    onSelect={onSelect}
                  />
                </li>
              ))}
            </ul>
          </section>
        )}
        <section>
          <h3>{strings.partnerships}</h3>
          {partnerships.map(({ unionId, partner, married, children }) => (
            <div key={unionId} className="partnership">
              <div className="partnership-name">
                {partner ? <Relative person={partner} onSelect={onSelect} /> : strings.unknownParent}{' '}
                {partner && (
                  <RelationButton
                    busy={busy}
                    name={text.dissolveLabel(short(partner))}
                    reason={
                      children.length > 0
                        ? text.commonChildren(children.map((child) => short(child.person)).join(', '))
                        : undefined
                    }
                    onClick={() => actions.onDissolve(person.id, unionId)}
                    symbol
                  >
                    ×
                  </RelationButton>
                )}
                {married && <span className="relative-note">{` ${strings.married} ${date(married)}`}</span>}
              </div>
              <div className="partnership-actions">
                {(partner || married) && (
                  <RelationButton
                    busy={busy}
                    name={text.editMarriageLabel(partner ? short(partner) : strings.unknownParent)}
                    onClick={(button) => actions.onEditMarriage(person.id, unionId, button)}
                  >
                    {text.editMarriage}
                  </RelationButton>
                )}
              </div>
              {children.length > 0 && (
                <ul>
                  {children.map((child) => (
                    <li key={child.person.id}>
                      <Relative
                        person={child.person}
                        note={child.adopted ? strings.adoption : undefined}
                        onSelect={onSelect}
                      />{' '}
                      <RelationButton
                        busy={busy}
                        name={text.removeChildLabel(short(child.person))}
                        onClick={() => actions.onRemoveParent(person.id, unionId, child.person.id, person.id)}
                        symbol
                      >
                        ×
                      </RelationButton>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          ))}
          <AddRelatives data={data} id={person.id} actions={actions} kinds={['partner', 'child']} />
        </section>
      </div>
    </aside>
  )
}
