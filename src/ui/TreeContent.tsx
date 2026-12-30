import type { Ref } from 'react'
import type { FamilyData } from '../model/types'
import type { PersonActions, Selection } from './PersonPanel'
import type { Kept } from './shown'
import { strings } from './strings'
import type { TreeState } from './treeState'
import { TreeView, type TreeHandle } from './TreeView'

interface Props {
  /** What the toolbar can ask of the drawn tree; null while there is none. */
  ref?: Ref<TreeHandle>
  state: TreeState
  data: FamilyData
  /** The person added last, to be shown. */
  added?: Selection
  removed?: object
  kept?: Kept
  actions: PersonActions
}

export function TreeContent({ ref, state, data, added, removed, kept, actions }: Props) {
  if (state.status === 'loading') return <p role="status">{strings.loading}</p>
  if (state.status === 'error') return <p role="alert">{strings.layoutError}</p>
  return (
    <TreeView
      ref={ref}
      tree={state.tree}
      data={data}
      added={added}
      removed={removed}
      kept={kept}
      actions={actions}
    />
  )
}
