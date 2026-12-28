import { memo, useId } from 'react'
import { fullName, lifeYears, nameLines, truncate } from '../model/format'
import { CARD_HEIGHT, CARD_WIDTH, type Link, type TreeLayout } from '../model/layout'
import type { Person } from '../model/types'
import { strings } from './strings'

const MAX_LINE_LENGTH = 17
const CUT = 14

// The shape, not only the colour, tells the sexes apart.
function CardShape({ sex, className }: { sex: Person['sex']; className: string }) {
  if (sex) {
    return <rect className={className} width={CARD_WIDTH} height={CARD_HEIGHT} rx={sex === 'F' ? 24 : 4} />
  }
  const [right, bottom] = [CARD_WIDTH, CARD_HEIGHT]
  const corners = `${CUT},0 ${right - CUT},0 ${right},${CUT} ${right},${bottom - CUT} ${right - CUT},${bottom} ${CUT},${bottom} 0,${bottom - CUT} 0,${CUT}`
  return <polygon className={className} points={corners} />
}

function PersonCard({ person, x, y, clipId }: { person: Person; x: number; y: number; clipId: string }) {
  const names = nameLines(person, strings.unknownName)
  const firstLine = names.length > 1 ? 22 : 32
  return (
    <g className={`card card-${person.sex ?? 'unknown'}`} data-person={person.id} transform={`translate(${x} ${y})`}>
      <title>{fullName(person, strings.unknownName)}</title>
      {/* A second shape instead of a CSS filter, which would slow down moving a large tree. */}
      <g transform="translate(2 3)">
        <CardShape sex={person.sex} className="card-shadow" />
      </g>
      <CardShape sex={person.sex} className="card-shape" />
      <g clipPath={`url(#${clipId})`}>
        {names.map((line, i) => (
          <text key={i} className="card-name" x={CARD_WIDTH / 2} y={firstLine + i * 18}>
            {truncate(line, MAX_LINE_LENGTH)}
          </text>
        ))}
        <text className="card-years" x={CARD_WIDTH / 2} y={60}>
          {lifeYears(person, strings.about)}
        </text>
      </g>
    </g>
  )
}

const path = ({ points }: Link) => `M${points.map(({ x, y }) => `${x} ${y}`).join('L')}`

export const TreeDrawing = memo(function TreeDrawing({ tree, persons }: { tree: TreeLayout; persons: Person[] }) {
  const clipId = useId()
  const byId = new Map(persons.map((person) => [person.id, person]))
  return (
    <>
      <clipPath id={clipId}>
        <rect x={4} width={CARD_WIDTH - 8} height={CARD_HEIGHT} />
      </clipPath>
      {tree.links.map((link) => (
        <path key={link.key} className={link.adopted ? 'link link-adopted' : 'link'} d={path(link)} />
      ))}
      {tree.cards.map(({ personId, x, y }) => (
        <PersonCard key={personId} person={byId.get(personId)!} x={x} y={y} clipId={clipId} />
      ))}
    </>
  )
})
