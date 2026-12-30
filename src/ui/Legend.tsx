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

/** What the two kinds of lines in the tree mean. */
export function Legend() {
  return (
    <ul className="legend">
      <LegendItem className="link" label={strings.legendBiological} />
      <LegendItem className="link link-adopted" label={strings.legendAdopted} />
    </ul>
  )
}
