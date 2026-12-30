import { strings } from './strings'

function LegendItem({ className, label }: { className: string; label: string }) {
  return (
    <li>
      <svg width="40" height="8" aria-hidden="true">
        <path className={className} d="M0 4H40" />
      </svg>
      {label}
    </li>
  )
}

/**
 * What the two kinds of lines in the tree mean. Without a tree it is not seen, but keeps its place:
 * appearing later, it could wrap the header and push the toolbar down.
 */
export function Legend({ visible }: { visible: boolean }) {
  return (
    <ul className={visible ? 'legend' : 'legend unseen'}>
      <LegendItem className="link" label={strings.legendBiological} />
      <LegendItem className="link link-adopted" label={strings.legendAdopted} />
    </ul>
  )
}
