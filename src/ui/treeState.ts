import { readFamilyFile, type FileError } from '../io/readFile'
import { layoutTree, type TreeLayout } from '../model/layout'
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
export async function openFamily(file: Blob, layout = layoutTree): Promise<Opened> {
  const read = await readFamilyFile(file)
  if (!read.ok) return read
  const state = await loadTree(read.data, layout)
  if (state.status !== 'ready') return { ok: false, error: { code: 'layout' } }
  return { ok: true, data: read.data, tree: state.tree }
}

/** Every call starts an attempt; the returned function says whether it is still the latest one. */
export function latestOnly(): () => () => boolean {
  let last = 0
  return () => {
    const mine = ++last
    return () => mine === last
  }
}
