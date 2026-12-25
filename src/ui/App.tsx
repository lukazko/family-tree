import { useEffect, useState } from 'react'
import { saveFamilyFile } from '../io/saveFile'
import { sampleFamily } from '../model/sampleFamily'
import type { FamilyData } from '../model/types'
import { FileBar } from './FileBar'
import { LoadError } from './LoadError'
import { strings } from './strings'
import { TreeContent } from './TreeContent'
import { latestOnly, loadTree, openFamily, type OpenError, type TreeState } from './treeState'

interface Shown {
  /** A new number for every opened file, so that nothing remembered about the previous tree survives. */
  id: number
  data: FamilyData
  /** Missing for the sample data. */
  fileName?: string
  state: TreeState
}

export function App() {
  const [shown, setShown] = useState<Shown>({ id: 0, data: sampleFamily, state: { status: 'loading' } })
  const [error, setError] = useState<OpenError | null>(null)
  const [startAttempt] = useState(latestOnly)

  useEffect(() => {
    let current = true
    void loadTree(sampleFamily).then((state) => {
      // A file opened in the meantime stays.
      if (current) setShown((previous) => (previous.id === 0 ? { ...previous, state } : previous))
    })
    return () => {
      current = false
    }
  }, [])

  const open = async (file: File) => {
    const isLatest = startAttempt()
    setError(null)
    const result = await openFamily(file)
    if (!isLatest()) return
    if (!result.ok) return setError(result.error)
    const { data, tree } = result
    setShown(({ id }) => ({ id: id + 1, data, fileName: file.name, state: { status: 'ready', tree } }))
  }

  return (
    <main>
      <header>
        <h1>{strings.appTitle}</h1>
        <p>{shown.fileName === undefined ? strings.sampleNotice : strings.openedFile(shown.fileName)}</p>
      </header>
      <FileBar onOpen={(file) => void open(file)} onSave={() => saveFamilyFile(shown.data, shown.fileName)} />
      <TreeContent key={shown.id} state={shown.state} data={shown.data} />
      {error && <LoadError error={error} onClose={() => setError(null)} />}
    </main>
  )
}
