import { useEffect, useId, useRef, type ReactNode, type Ref } from 'react'
import { relationOptions, type ParentType, type RelativeKind } from '../model/addRelative'
import { hasParentsOfType, otherType } from '../model/editRelations'
import { formatDate, fullName, lifeYears, truncate } from '../model/format'
import { relativesOf } from '../model/relatives'
import type { FamilyData, LifeEvent, Person } from '../model/types'
import { Icon, type IconName } from './Icon'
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
  icon?: IconName
  /** The label is only a symbol, so the name is also shown in a tooltip. */
  symbol?: boolean
  /** The name of the person, drawn in one bubble with the button. */
  inBubbleWith?: ReactNode
}

// A button that changes an existing relationship.
function RelationButton({ busy, name, reason, onClick, children, icon, symbol, inBubbleWith }: ActionProps) {
  const reasonId = useId()
  const unavailable = busy || Boolean(reason)
  const button = (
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
      {icon && <Icon name={icon} />}
      {children}
    </button>
  )
  return (
    <>
      {inBubbleWith ? (
        <span className="bubble">
          {inBubbleWith}
          {button}
        </span>
      ) : (
        button
      )}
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
  /** The kind of relative that belongs to the section. */
  kind: RelativeKind
}

// Why a relative of the kind cannot be added at all.
function addReason(data: FamilyData, id: string, kind: RelativeKind): string | undefined {
  const { parent, partner } = relationOptions(data, id)
  if (kind === 'partner') return partner.allowed ? undefined : strings.tooManyPartners
  if (kind === 'child') return undefined
  // Only when neither type of parent can be added, not even one who is already in the tree.
  const reasons = TYPES.flatMap((type) => {
    const option = parent[type]
    return !option.allowed && option.reason === 'twoParents'
      ? [`${strings.form.parentTypes[type]}: ${reasonText(option, type)}`]
      : []
  })
  return reasons.length === TYPES.length ? reasons.join(' ') : undefined
}

// A button that cannot be used stays in reach and says why next to it.
function AddRelative({ data, id, actions, kind }: AddProps) {
  const reasonId = useId()
  const reason = addReason(data, id, kind)
  const unavailable = actions.busy || Boolean(reason)
  const labels: Record<RelativeKind, string> = {
    parent: strings.addParent,
    partner: strings.addPartner,
    child: strings.addChild,
  }
  return (
    <div className="section-actions">
      <button
        type="button"
        aria-disabled={unavailable}
        aria-describedby={reason ? reasonId : undefined}
        onClick={(event) => {
          if (!unavailable) actions.onAddRelative(id, kind, event.currentTarget)
        }}
      >
        <Icon name="addPerson" />
        {labels[kind]}
      </button>
      {reason && (
        <p id={reasonId} className="hint">
          {reason}
        </p>
      )}
    </div>
  )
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
  // A union with an unknown other parent is listed among the partners only for its date of marriage.
  const couples = partnerships.filter(({ partner, married }) => partner || married)
  const families = partnerships.filter(({ children }) => children.length > 0)
  const { busy } = actions
  const text = strings.relations
  const facts = [
    [strings.birthSurname, person.birthSurname],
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
          <Icon name="close" />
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
            <Icon name="edit" />
            {strings.editPerson}
          </button>
          <button
            type="button"
            className="danger"
            aria-disabled={actions.busy}
            onClick={() => {
              if (!actions.busy) actions.onDelete(person.id)
            }}
          >
            <Icon name="delete" />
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
                      <RelationButton
                        inBubbleWith={<Relative person={parent} onSelect={onSelect} />}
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
                  icon="changeType"
                  reason={hasParentsOfType(data, person.id, target) ? text.hasParents[target] : undefined}
                  onClick={() => actions.onChangeChildType(person.id, group.unionId)}
                >
                  {text.changeType[target]}
                </RelationButton>
              </div>
            )
          })}
          <AddRelative data={data} id={person.id} actions={actions} kind="parent" />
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
          <h3>{strings.partners}</h3>
          {couples.map(({ unionId, partner, married, children }) => (
            <div key={unionId} className="partnership">
              <div className="partnership-name">
                {partner ? (
                  <RelationButton
                    inBubbleWith={<Relative person={partner} onSelect={onSelect} />}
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
                ) : (
                  strings.unknownParent
                )}
                {married && <span className="relative-note">{` ${strings.married} ${date(married)}`}</span>}
              </div>
              <div className="partnership-actions">
                <RelationButton
                  busy={busy}
                  name={text.editMarriageLabel(partner ? short(partner) : strings.unknownParent)}
                  icon="marriage"
                  onClick={(button) => actions.onEditMarriage(person.id, unionId, button)}
                >
                  {text.editMarriage}
                </RelationButton>
              </div>
            </div>
          ))}
          <AddRelative data={data} id={person.id} actions={actions} kind="partner" />
        </section>
        <section>
          <h3>{strings.children}</h3>
          {families.map(({ unionId, partner, children }) => (
            <div key={unionId}>
              <p>{partner ? strings.otherParent(fullName(partner, strings.unknownName)) : strings.unknownParent}</p>
              <ul>
                {children.map((child) => (
                  <li key={child.person.id}>
                    <RelationButton
                      inBubbleWith={<Relative person={child.person} onSelect={onSelect} />}
                      busy={busy}
                      name={text.removeChildLabel(short(child.person))}
                      onClick={() => actions.onRemoveParent(person.id, unionId, child.person.id, person.id)}
                      symbol
                    >
                      ×
                    </RelationButton>
                    {child.adopted && <span className="relative-note"> {strings.adoption}</span>}
                  </li>
                ))}
              </ul>
            </div>
          ))}
          <AddRelative data={data} id={person.id} actions={actions} kind="child" />
        </section>
      </div>
    </aside>
  )
}
