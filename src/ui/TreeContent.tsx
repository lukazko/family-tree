import type { ReactNode } from 'react'
import type { FamilyData } from '../model/types'
import type { PersonActions, Selection } from './PersonPanel'
import type { Kept } from './shown'
import { strings } from './strings'
import type { TreeState } from './treeState'
import { TreeView } from './TreeView'

interface Props {
  state: TreeState
  data: FamilyData
  /** The person added last, to be shown. */
  added?: Selection
  removed?: object
  kept?: Kept
  actions: PersonActions
  /** Starts the second bar, which is there even without a tree. */
  addButton?: ReactNode
}

export function TreeContent({ state, data, added, removed, kept, actions, addButton }: Props) {
  if (state.status !== 'ready') {
    return (
      <>
        {addButton && <div className="toolbar">{addButton}</div>}
        {state.status === 'loading' ? (
          <p role="status">{strings.loading}</p>
        ) : (
          <p role="alert">{strings.layoutError}</p>
        )}
      </>
    )
  }
  return (
    <TreeView
      tree={state.tree}
      data={data}
      added={added}
      removed={removed}
      kept={kept}
      actions={actions}
      addButton={addButton}
    />
  )
}
