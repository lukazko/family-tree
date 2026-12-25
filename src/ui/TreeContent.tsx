import type { FamilyData } from '../model/types'
import { strings } from './strings'
import type { TreeState } from './treeState'
import { TreeView } from './TreeView'

export function TreeContent({ state, data }: { state: TreeState; data: FamilyData }) {
  if (state.status === 'loading') return <p role="status">{strings.loading}</p>
  if (state.status === 'error') return <p role="alert">{strings.layoutError}</p>
  return <TreeView tree={state.tree} data={data} />
}
