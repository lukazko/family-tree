import type { PasswordKey } from '../io/crypto'
import { readFamilyFile, type FileError } from '../io/readFile'
import { addPerson, type AddProblem, type PersonInput } from '../model/addPerson'
import { addRelative, type Relation, type RelativeProblem } from '../model/addRelative'
import { deletePerson } from '../model/deletePerson'
import {
  setMarriageDate,
  type RelationChange,
  type RelationChangeProblem,
} from '../model/editRelations'
import { layoutTree, type TreeLayout } from '../model/layout'
import { linkRelative, type LinkProblem } from '../model/linkRelative'
import { orderedByDate } from '../model/partnerRow'
import type { FamilyData } from '../model/types'

export type TreeState = { status: 'loading' } | { status: 'error' } | { status: 'ready'; tree: TreeLayout }

export async function loadTree(data: FamilyData, layout = layoutTree): Promise<TreeState> {
  try {
    return { status: 'ready', tree: await layout(data) }
  } catch {
    // Deliberately not logged: the message could quote the family data.
    return { status: 'error' }
  }
}

export type OpenError = FileError | { code: 'layout' }

export type Opened = { ok: true; data: FamilyData; tree: TreeLayout } | { ok: false; error: OpenError }

/** The file is read, checked and laid out as a whole before anything on the screen changes. */
export async function openFamily(file: Blob, layout = layoutTree, password?: PasswordKey): Promise<Opened> {
  const read = await readFamilyFile(file, password)
  if (!read.ok) return read
  const state = await loadTree(read.data, layout)
  if (state.status !== 'ready') return { ok: false, error: { code: 'layout' } }
  return { ok: true, data: read.data, tree: state.tree }
}

export type AddError = AddProblem | 'layout'

export type Added = { ok: true; data: FamilyData; tree: TreeLayout; id: string } | { ok: false; error: AddError }

/** Like opening a file: nothing on the screen changes unless the new family can be laid out. */
export async function addToTree(family: FamilyData | undefined, input: PersonInput, layout = layoutTree): Promise<Added> {
  const addition = addPerson(family, input)
  if (!addition.ok) return addition
  const state = await loadTree(addition.data, layout)
  if (state.status !== 'ready') return { ok: false, error: 'layout' }
  return { ...addition, tree: state.tree }
}

export type AddedRelative =
  | { ok: true; data: FamilyData; tree: TreeLayout }
  | { ok: false; error: RelativeProblem | 'layout' }

export async function addRelativeToTree(
  family: FamilyData,
  id: string,
  input: PersonInput,
  relation: Relation,
  layout = layoutTree,
): Promise<AddedRelative> {
  const addition = addRelative(family, id, input, relation)
  if (!addition.ok) return addition
  const state = await loadTree(addition.data, layout)
  if (state.status !== 'ready') return { ok: false, error: 'layout' }
  return { ok: true, data: addition.data, tree: state.tree }
}

export type Linked =
  | { ok: true; data: FamilyData; tree: TreeLayout }
  | { ok: false; error: LinkProblem['code'] | 'layout' }

export async function linkRelativeInTree(
  family: FamilyData,
  id: string,
  otherId: string,
  relation: Relation,
  layout = layoutTree,
): Promise<Linked> {
  const link = linkRelative(family, id, otherId, relation)
  if (!link.ok) return { ok: false, error: link.error.code }
  const state = await loadTree(link.data, layout)
  if (state.status !== 'ready') return { ok: false, error: 'layout' }
  return { ok: true, data: link.data, tree: state.tree }
}

export type Deleted =
  | { ok: true; data: FamilyData; tree: TreeLayout }
  | { ok: false; error: 'lastPerson' | 'layout' }

export async function deleteFromTree(family: FamilyData, id: string, layout = layoutTree): Promise<Deleted> {
  const deletion = deletePerson(family, id)
  if (!deletion.ok) return deletion
  const state = await loadTree(deletion.data, layout)
  if (state.status !== 'ready') return { ok: false, error: 'layout' }
  return { ...deletion, tree: state.tree }
}

export type Related =
  | { ok: true; data: FamilyData; tree: TreeLayout }
  | { ok: false; error: RelationChangeProblem | 'layout' }

export async function relateInTree(change: RelationChange, layout = layoutTree): Promise<Related> {
  if (!change.ok) return change
  const state = await loadTree(change.data, layout)
  if (state.status !== 'ready') return { ok: false, error: 'layout' }
  return { ok: true, data: change.data, tree: state.tree }
}

/** `tree` is set only when the new date may have moved somebody. */
export type Married =
  | { ok: true; data: FamilyData; changed: boolean; tree?: TreeLayout }
  | { ok: false; error: RelationChangeProblem | 'layout' }

export async function marryInTree(
  family: FamilyData,
  unionId: string,
  initial: string,
  input: string,
  layout = layoutTree,
): Promise<Married> {
  const result = setMarriageDate(family, unionId, initial, input)
  // The order of many partners follows the dates.
  if (!result.ok || !result.changed || !orderedByDate(result.data)) return result
  const related = await relateInTree(result, layout)
  return related.ok ? { ...related, changed: true } : related
}

/**
 * Runs one task at a time: a task asked for while another one is running is dropped.
 * The returned promise says whether the task was run.
 */
export function oneAtATime(): (task: () => Promise<void>) => Promise<boolean> {
  let running = false
  return async (task) => {
    if (running) return false
    running = true
    try {
      await task()
    } finally {
      running = false
    }
    return true
  }
}
