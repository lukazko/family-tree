import type { FamilyData } from '../model/types'
import type { PersonActions, Selection } from './PersonPanel'
import { strings } from './strings'
import type { TreeState } from './treeState'
import { TreeView } from './TreeView'

interface Props {
  state: TreeState
  data: FamilyData
  /** The person added last, to be shown. */
  added?: Selection
  removed?: object
  actions: PersonActions
}

export function TreeContent({ state, data, added, removed, actions }: Props) {
  if (state.status === 'loading') return <p role="status">{strings.loading}</p>
  if (state.status === 'error') return <p role="alert">{strings.layoutError}</p>
  return <TreeView tree={state.tree} data={data} added={added} removed={removed} actions={actions} />
}
