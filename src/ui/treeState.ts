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
