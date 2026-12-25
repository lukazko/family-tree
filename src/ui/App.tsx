import { useEffect, useState } from 'react'
import { sampleFamily } from '../model/sampleFamily'
import { strings } from './strings'
import { TreeContent } from './TreeContent'
import { loadTree, type TreeState } from './treeState'

export function App() {
  const [state, setState] = useState<TreeState>({ status: 'loading' })

  useEffect(() => {
    let current = true
    void loadTree(sampleFamily).then((loaded) => {
      if (current) setState(loaded)
    })
    return () => {
      current = false
    }
  }, [])

  return (
    <main>
      <header>
        <h1>{strings.appTitle}</h1>
        <p>{strings.sampleNotice}</p>
      </header>
      <TreeContent state={state} persons={sampleFamily.persons} />
    </main>
  )
}
