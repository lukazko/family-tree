// What the page shows and whether it is saved, as pure changes of one object.
import type { PasswordKey } from '../io/crypto'
import { sampleFamily } from '../model/sampleFamily'
import type { TreeLayout } from '../model/layout'
import type { FamilyData } from '../model/types'
import type { Selection } from './PersonPanel'
import { strings } from './strings'
import type { TreeState } from './treeState'

/** Whose card stays in view after a change of relationships. */
export interface Kept extends Selection {
  /** The focus goes to the heading of their detail; otherwise it is left where it is. */
  heading?: boolean
  /** The layout is the same, so nothing has to be fitted again. */
  still?: boolean
}

export interface Shown {
  /** A new number for every other tree, so that nothing remembered about the previous one survives. */
  id: number
  data: FamilyData
  origin: 'sample' | 'new' | 'file'
  /** Set for an opened file. */
  fileName?: string
  /** The remembered password of this tree. It lives only here, so it is gone with the tree. */
  passwordKey?: PasswordKey
  state: TreeState
  unsaved: boolean
  /** The person added last. */
  added?: Selection
  /** Somebody was changed or deleted. */
  edited?: boolean
  /** A new object after every deletion. */
  removed?: object
  /** Whose relationships changed last. */
  kept?: Kept
}

export const initialShown: Shown = {
  id: 0,
  data: sampleFamily,
  origin: 'sample',
  state: { status: 'loading' },
  unsaved: false,
}

/** `passwordKey` is that of the file, if it was encrypted. */
export function openedShown(
  { id }: Shown,
  data: FamilyData,
  tree: TreeLayout,
  fileName: string,
  passwordKey?: PasswordKey,
): Shown {
  return { id: id + 1, data, origin: 'file', fileName, passwordKey, state: { status: 'ready', tree }, unsaved: false }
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

/** The layout does not depend on what is written about a person, so the tree stays. */
export const editedShown = (previous: Shown, data: FamilyData): Shown => ({
  ...previous,
  data,
  unsaved: true,
  edited: true,
})

export const deletedShown = (previous: Shown, data: FamilyData, tree: TreeLayout): Shown => ({
  ...editedShown(previous, data),
  state: { status: 'ready', tree },
  removed: {},
})

/** The detail of the person who got the relative stays open. */
export const relativeShown = (previous: Shown, data: FamilyData, tree: TreeLayout, id: string): Shown => ({
  ...previous,
  data,
  state: { status: 'ready', tree },
  unsaved: true,
  kept: { id },
})

/** No person was added, so the sample counts as edited. */
export const linkedShown = (previous: Shown, data: FamilyData, tree: TreeLayout, id: string): Shown => ({
  ...relativeShown(previous, data, tree, id),
  edited: true,
})

/** Existing relationships of the person `id` were removed or changed. */
export const relatedShown = (previous: Shown, data: FamilyData, tree: TreeLayout, id: string): Shown => ({
  ...editedShown(previous, data),
  state: { status: 'ready', tree },
  kept: { id, heading: true },
})

/**
 * `heading` when the form has lost its button. `tree` only where the date of a marriage changes the
 * layout: with many partners they stand in the order of the dates.
 */
export const marriedShown = (
  previous: Shown,
  data: FamilyData,
  id: string,
  heading: boolean,
  tree?: TreeLayout,
): Shown => ({
  ...editedShown(previous, data),
  ...(tree && { state: { status: 'ready', tree } }),
  kept: { id, heading, still: true },
})

/** Without `passwordKey`, as after saving an unencrypted file, the remembered one stays. */
export const savedShown = (previous: Shown, passwordKey = previous.passwordKey): Shown => ({
  ...previous,
  passwordKey,
  unsaved: false,
})

export function sourceText({ origin, fileName, added, edited, kept }: Shown): string {
  if (origin === 'file') return strings.openedFile(fileName!)
  if (origin === 'new') return strings.newTreeNotice
  // Saving keeps the marks: the sample stays mixed with what the user typed.
  if (edited) return strings.editedSampleNotice
  return added || kept ? strings.extendedSampleNotice : strings.sampleNotice
}

/** Whether work may be thrown away: without any there is nothing to ask about. */
export const mayDiscard = <T,>(atStake: boolean, ask: () => T): true | T => !atStake || ask()
