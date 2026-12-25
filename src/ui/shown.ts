// What the page shows and whether it is saved, as pure changes of one object.
import { sampleFamily } from '../model/sampleFamily'
import type { TreeLayout } from '../model/layout'
import type { FamilyData } from '../model/types'
import type { Selection } from './PersonPanel'
import { strings } from './strings'
import type { TreeState } from './treeState'

export interface Shown {
  /** A new number for every other tree, so that nothing remembered about the previous one survives. */
  id: number
  data: FamilyData
  origin: 'sample' | 'new' | 'file'
  /** Set for an opened file. */
  fileName?: string
  state: TreeState
  unsaved: boolean
  /** The person added last. */
  added?: Selection
}

export const initialShown: Shown = {
  id: 0,
  data: sampleFamily,
  origin: 'sample',
  state: { status: 'loading' },
  unsaved: false,
}

export function openedShown({ id }: Shown, data: FamilyData, tree: TreeLayout, fileName: string): Shown {
  return { id: id + 1, data, origin: 'file', fileName, state: { status: 'ready', tree }, unsaved: false }
}

/** `fresh` means that the person is the first one of a new tree, which replaces the shown one. */
export function addedShown(
  previous: Shown,
  { data, tree, id }: { data: FamilyData; tree: TreeLayout; id: string },
  fresh: boolean,
): Shown {
  const base: Shown = fresh ? { ...initialShown, id: previous.id + 1, origin: 'new' } : previous
  return { ...base, data, state: { status: 'ready', tree }, unsaved: true, added: { id } }
}

export const savedShown = (previous: Shown): Shown => ({ ...previous, unsaved: false })

export function sourceText({ origin, fileName, added }: Shown): string {
  if (origin === 'file') return strings.openedFile(fileName!)
  if (origin === 'new') return strings.newTreeNotice
  // Saving keeps `added`: the sample stays mixed with what the user typed.
  return added ? strings.extendedSampleNotice : strings.sampleNotice
}

/** Whether work may be thrown away: without any there is nothing to ask about. */
export const mayDiscard = (atStake: boolean, ask: () => boolean) => !atStake || ask()
