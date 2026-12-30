import { memo, useId } from 'react'
import { fullName, lifeYears, nameLines } from '../model/format'
import { CARD_HEIGHT, CARD_WIDTH, type Link, type TreeLayout } from '../model/layout'
import type { Person, Union } from '../model/types'
import { cardLine } from './cardText'
import { linkPaths } from './linkPath'
import { strings } from './strings'

// Right of the middle of the card, because of the stripe on its left side.
const TEXT_X = 78

// The mark in the corner, not only the colour of the stripe, tells the sexes apart. It stays above the
// first line of the name.
const SEX_MARKS = {
  M: 'M137 8a3.5 3.5 0 1 0 0 7 3.5 3.5 0 1 0 0-7M139.5 9l5-5M141 4h3.5v3.5',
  F: 'M140 3a3.5 3.5 0 1 0 0 7 3.5 3.5 0 1 0 0-7M140 10v6M137 13h6',
  unknown: 'M140 4l5 5-5 5-5-5z',
}

function PersonCard({ person, x, y, clipId }: { person: Person; x: number; y: number; clipId: string }) {
  const sex = person.sex ?? 'unknown'
  const names = nameLines(person, strings.unknownName)
  const years = lifeYears(person, strings.about)
  // Without years the name moves down, towards the middle of the card.
  const firstLine = (names.length > 1 ? 24 : 37) + (years ? 0 : 7)
  return (
    <g className={`card card-${sex}`} data-person={person.id} transform={`translate(${x} ${y})`}>
      <title>{fullName(person, strings.unknownName)}</title>
      {/* Shifted shapes instead of a CSS filter, which would slow down moving a large tree. */}
      <rect className="card-shadow-far" x={3} y={6} width={CARD_WIDTH - 2} height={CARD_HEIGHT} rx={6} />
      <rect className="card-shadow-near" x={1} y={2.5} width={CARD_WIDTH - 1} height={CARD_HEIGHT - 1} rx={6} />
      <rect className="card-shape" width={CARD_WIDTH} height={CARD_HEIGHT} rx={5} />
      <path className="card-stripe" d="M5 0H7V72H5Q0 72 0 67V5Q0 0 5 0z" />
      <path className="card-sex" d={SEX_MARKS[sex]} />
      <g clipPath={`url(#${clipId})`}>
        {names.map((line, i) => {
          const last = Boolean(person.lastName) && i === names.length - 1
          return (
            <text key={i} className={last ? 'card-last' : 'card-first'} x={TEXT_X} y={firstLine + i * 19}>
              {cardLine(line, last ? 'last' : 'first')}
            </text>
          )
        })}
        <text className="card-years" x={TEXT_X} y={62}>
          {years}
        </text>
      </g>
    </g>
  )
}

/** Two wedding rings on the line that joins two married partners, in its middle unless placed elsewhere. */
function Rings({ points: [from, to], rings }: Pick<Link, 'points' | 'rings'>) {
  const { x, y } = rings ?? { x: (from.x + to.x) / 2, y: from.y }
  // A circle of radius 6, drawn from its leftmost point.
  const ring = (left: number) => `M${left} ${y}a6 6 0 1 0 12 0a6 6 0 1 0-12 0`
  // One path for both: all of it is filled before it is outlined, so the fill hides the lines below
  // and neither ring covers the other one.
  return <path className="rings" d={ring(x - 10) + ring(x - 2)} />
}

interface Props {
  tree: TreeLayout
  persons: Person[]
  /** The layout does not change with the date of a marriage, so the rings are decided by these. */
  unions: Union[]
}

export const TreeDrawing = memo(function TreeDrawing({ tree, persons, unions }: Props) {
  const clipId = useId()
  const byId = new Map(persons.map((person) => [person.id, person]))
  const married = new Set(unions.filter((union) => union.married).map((union) => union.id))
  const paths = linkPaths(tree.links)
  return (
    <>
      <clipPath id={clipId}>
        <rect x={9} width={CARD_WIDTH - 12} height={CARD_HEIGHT} />
      </clipPath>
      {tree.links.map((link, i) => (
        <path key={link.key} className={link.adopted ? 'link link-adopted' : 'link'} d={paths[i]} />
      ))}
      {tree.links.map(
        (link) =>
          link.childId === undefined &&
          married.has(link.unionId) && <Rings key={link.key} points={link.points} rings={link.rings} />,
      )}
      {tree.cards.map(({ personId, x, y }) => (
        <PersonCard key={personId} person={byId.get(personId)!} x={x} y={y} clipId={clipId} />
      ))}
    </>
  )
})
