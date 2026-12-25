import { useEffect, useRef, useState } from 'react'
import { saveFamilyFile } from '../io/saveFile'
import type { PersonInput } from '../model/addPerson'
import { FileBar } from './FileBar'
import { LoadError } from './LoadError'
import { PersonForm } from './PersonForm'
import { addedShown, initialShown, mayDiscard, openedShown, savedShown, sourceText } from './shown'
import { strings } from './strings'
import { TreeContent } from './TreeContent'
import { addToTree, loadTree, oneAtATime, openFamily, type AddError, type OpenError } from './treeState'
import { warnBeforeUnload } from './unload'

export function App() {
  const [shown, setShown] = useState(initialShown)
  const [error, setError] = useState<OpenError | null>(null)
  const [form, setForm] = useState<{ fresh: boolean; opener: HTMLElement } | null>(null)
  const [working, setWorking] = useState(false)
  const [exclusive] = useState(oneAtATime)
  const busy = working || shown.state.status === 'loading'

  // What is shown after an await, which may differ from what was shown before it.
  const latest = useRef(shown)
  useEffect(() => {
    latest.current = shown
  })

  useEffect(() => {
    let current = true
    void loadTree(initialShown.data).then((state) => {
      if (current) setShown((previous) => ({ ...previous, state }))
    })
    return () => {
      current = false
    }
  }, [])

  useEffect(() => (shown.unsaved ? warnBeforeUnload(window) : undefined), [shown.unsaved])

  const run = (task: () => Promise<void>) =>
    exclusive(async () => {
      setWorking(true)
      try {
        await task()
      } finally {
        setWorking(false)
      }
    })

  const mayReplace = () => mayDiscard(latest.current.unsaved, () => window.confirm(strings.discardChanges))

  const open = (file: File) =>
    run(async () => {
      setError(null)
      const result = await openFamily(file)
      if (!result.ok) return setError(result.error)
      // Asked only now, a faulty file must not throw anything away.
      if (!mayReplace()) return
      setShown((previous) => openedShown(previous, result.data, result.tree, file.name))
    })

  const add = async (input: PersonInput, fresh: boolean) => {
    let failure: AddError | undefined
    await run(async () => {
      const added = await addToTree(fresh ? undefined : latest.current.data, input)
      if (!added.ok) {
        failure = added.error
        return
      }
      setShown((previous) => addedShown(previous, added, fresh))
      setForm(null)
      // An earlier failure to open a file no longer says anything about what is shown.
      setError(null)
    })
    return failure
  }

  const save = () => {
    saveFamilyFile(shown.data, shown.fileName)
    setShown(savedShown)
  }

  return (
    <main>
      <header>
        <h1>{strings.appTitle}</h1>
        <p>{sourceText(shown)}</p>
        <p className="unsaved" role="status">
          {shown.unsaved && strings.unsaved}
        </p>
      </header>
      <FileBar
        busy={busy}
        onNew={(opener) => {
          if (mayReplace()) setForm({ fresh: true, opener })
        }}
        onOpen={(file) => void open(file)}
        onSave={save}
        onAdd={(opener) => setForm({ fresh: false, opener })}
      />
      <TreeContent key={shown.id} state={shown.state} data={shown.data} added={shown.added} />
      {error && <LoadError error={error} onClose={() => setError(null)} />}
      {form && (
        <PersonForm
          fresh={form.fresh}
          busy={working}
          opener={form.opener}
          onSubmit={(input) => add(input, form.fresh)}
          onCancel={() => setForm(null)}
        />
      )}
    </main>
  )
}
