import { useEffect, useRef, useState } from 'react'
import { importPassword, type PasswordKey } from '../io/crypto'
import { saveEncryptedFile, saveFamilyFile } from '../io/saveFile'
import type { PersonInput } from '../model/addPerson'
import type { Relation } from '../model/addRelative'
import {
  changeChildType,
  dissolvePartnership,
  removeParent,
  setMarriageDate,
  type RelationChange,
  type RelationChangeProblem,
} from '../model/editRelations'
import { fullName, truncate } from '../model/format'
import { orderedByDate } from '../model/partnerRow'
import { layoutTree } from '../model/layout'
import { updatePerson } from '../model/updatePerson'
import type { FamilyData } from '../model/types'
import { AddPersonButton } from './AddPersonButton'
import { AskContext } from './askContext'
import { FileBar } from './FileBar'
import { Legend } from './Legend'
import { LoadError } from './LoadError'
import { MarriageForm } from './MarriageForm'
import type { PasswordFailure, PasswordTask } from './password'
import { PasswordDialog } from './PasswordDialog'
import { PersonForm, type FormError, type FormTask } from './PersonForm'
import type { PersonActions } from './PersonPanel'
import { PersonSearch } from './PersonSearch'
import type { Prompt } from './prompts'
import { QuestionDialog } from './QuestionDialog'
import {
  deletePrompt,
  discardChangesPrompt,
  dissolvePrompt,
  removeParentPrompt,
  savePlainPrompt,
} from './questions'
import { dissolveQuestion, removeParentQuestion, shortName } from './relationTexts'
import {
  addedShown,
  deletedShown,
  editedShown,
  initialShown,
  linkedShown,
  marriedShown,
  mayDiscard,
  openedShown,
  relatedShown,
  relativeShown,
  savedShown,
  sourceText,
} from './shown'
import { strings } from './strings'
import { TreeContent } from './TreeContent'
import {
  addRelativeToTree,
  addToTree,
  deleteFromTree,
  linkRelativeInTree,
  loadTree,
  oneAtATime,
  openFamily,
  relateInTree,
  type AddError,
  type Opened,
  type OpenError,
} from './treeState'
import type { TreeHandle } from './TreeView'
import { useDialogs } from './useDialogs'
import { warnBeforeUnload } from './unload'

export function App() {
  const [shown, setShown] = useState(initialShown)
  const [error, setError] = useState<OpenError | null>(null)
  const [form, setForm] = useState<{ task: FormTask; opener: HTMLElement } | null>(null)
  const [marriage, setMarriage] = useState<{ id: string; unionId: string; opener: HTMLElement } | null>(null)
  const [asked, setAsked] = useState<{ task: PasswordTask; opener?: HTMLElement } | null>(null)
  const [working, setWorking] = useState(false)
  const [exclusive] = useState(oneAtATime)
  const { prompt, ask, notify } = useDialogs()
  const tree = useRef<TreeHandle>(null)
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

  const whileWorking = async (task: () => Promise<void>) => {
    setWorking(true)
    try {
      await task()
    } finally {
      setWorking(false)
    }
  }
  const run = (task: () => Promise<void>) => exclusive(() => whileWorking(task))

  // The question and the confirmed action run under one lock, so nothing else starts in between.
  const confirmed = (question: Prompt, action: () => Promise<void> | void) =>
    exclusive(async () => {
      if (await ask(question)) await action()
    })

  const mayReplace = async (opener?: HTMLElement) =>
    mayDiscard(latest.current.unsaved, () => ask(discardChangesPrompt(), opener))

  // The last step of opening a file, with or without a password.
  const show = async (opened: Opened, fileName: string, opener?: HTMLElement, passwordKey?: PasswordKey) => {
    if (!opened.ok) return setError(opened.error)
    // Asked only now, a faulty file must not throw anything away.
    if (!(await mayReplace(opener))) return
    setShown((previous) => openedShown(previous, opened.data, opened.tree, fileName, passwordKey))
  }

  const open = (file: File, opener?: HTMLElement) =>
    run(async () => {
      setError(null)
      const result = await openFamily(file)
      if (!result.ok && result.error.code === 'passwordNeeded') return setAsked({ task: { kind: 'open', file }, opener })
      await show(result, file.name, opener)
    })

  const unlock = async (file: File, password: string, opener?: HTMLElement) => {
    let failure: PasswordFailure | undefined
    await run(async () => {
      const passwordKey = await importPassword(password)
      const result = await openFamily(file, layoutTree, passwordKey)
      if (!result.ok && result.error.code === 'wrongPassword') {
        failure = 'wrongPassword'
        return
      }
      setAsked(null)
      await show(result, file.name, opener, passwordKey)
    })
    return failure
  }

  /** The password is remembered only once a file has been saved with it. */
  const saveWithNewPassword = async (password: string) => {
    let failure: PasswordFailure | undefined
    await run(async () => {
      const passwordKey = await importPassword(password)
      if (!(await saveEncryptedFile(shown.data, passwordKey, shown.fileName))) {
        failure = 'saveFailed'
        return
      }
      setShown((previous) => savedShown(previous, passwordKey))
      setAsked(null)
    })
    return failure
  }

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

  const edit = async (id: string, input: PersonInput, initial: PersonInput) => {
    let failure: FormError | undefined
    await run(async () => {
      const updated = updatePerson(latest.current.data, id, initial, input)
      if (!updated.ok) {
        failure = updated.error
        return
      }
      if (updated.changed) {
        setShown((previous) => editedShown(previous, updated.data))
        setError(null)
      }
      setForm(null)
    })
    return failure
  }

  const addRelated = async (id: string, input: PersonInput, relation: Relation) => {
    let failure: FormError | undefined
    await run(async () => {
      const added = await addRelativeToTree(latest.current.data, id, input, relation)
      if (!added.ok) {
        failure = added.error
        return
      }
      setShown((previous) => relativeShown(previous, added.data, added.tree, id))
      setForm(null)
      setError(null)
    })
    return failure
  }

  const link = async (id: string, otherId: string, relation: Relation) => {
    let failure: FormError | undefined
    await run(async () => {
      const linked = await linkRelativeInTree(latest.current.data, id, otherId, relation)
      if (!linked.ok) {
        failure = linked.error
        return
      }
      setShown((previous) => linkedShown(previous, linked.data, linked.tree, id))
      setForm(null)
      setError(null)
    })
    return failure
  }

  const remove = (id: string) => {
    if (busy) return
    const { data } = latest.current
    if (data.persons.length === 1) return notify(strings.lastPerson)
    const person = data.persons.find((other) => other.id === id)!
    // A name from a file may be megabytes long.
    const name = truncate(fullName(person, strings.unknownName), 80)
    void confirmed(deletePrompt(name), () =>
      whileWorking(async () => {
        const { data } = latest.current
        if (!data.persons.some((other) => other.id === id)) return
        const deleted = await deleteFromTree(data, id)
        if (!deleted.ok) return notify(deleted.error === 'layout' ? strings.deleteFailed : strings.lastPerson)
        setShown((previous) => deletedShown(previous, deleted.data, deleted.tree))
        setError(null)
      }),
    )
  }

  // `id` is the person whose detail is open.
  const applyChange = (id: string, change: (data: FamilyData) => RelationChange) =>
    whileWorking(async () => {
      const related = await relateInTree(change(latest.current.data))
      if (!related.ok) return notify(strings.relations.errors[related.error])
      setShown((previous) => relatedShown(previous, related.data, related.tree, id))
      setError(null)
    })

  const marry = async (id: string, unionId: string, input: string, initial: string) => {
    let failure: RelationChangeProblem | 'layout' | undefined
    await run(async () => {
      const result = setMarriageDate(latest.current.data, unionId, initial, input)
      if (!result.ok) {
        failure = result.error
        return
      }
      if (result.changed) {
        // The order of many partners follows the dates, so the tree may have to be laid out again.
        const related = orderedByDate(result.data) ? await relateInTree(result) : undefined
        if (related && !related.ok) {
          failure = related.error
          return
        }
        // Without the union there is no button to return the focus to.
        const gone = !result.data.unions.some((union) => union.id === unionId)
        setShown((previous) => marriedShown(previous, result.data, id, gone, related?.tree))
        setError(null)
      }
      setMarriage(null)
    })
    return failure
  }

  const submit = (
    task: FormTask,
    input: PersonInput,
    initial: PersonInput,
    relation?: Relation,
    existingId?: string,
  ) => {
    if (task.kind === 'add') return add(input, task.fresh)
    if (task.kind === 'edit') return edit(task.person.id, input, initial)
    if (existingId !== undefined) return link(task.person.id, existingId, relation!)
    return addRelated(task.person.id, input, relation!)
  }

  const personOf = (id: string) => shown.data.persons.find((person) => person.id === id)!
  const actions: PersonActions = {
    busy,
    onEdit: (id, opener) => setForm({ task: { kind: 'edit', person: personOf(id) }, opener }),
    onAddRelative: (id, relation, opener) =>
      setForm({ task: { kind: 'relative', relation, person: personOf(id), data: shown.data }, opener }),
    onDelete: remove,
    onRemoveParent: (id, unionId, childId, parentId) => {
      if (busy) return
      const question = removeParentQuestion(latest.current.data, unionId, childId, parentId)
      void confirmed(removeParentPrompt(question), async () => {
        const union = latest.current.data.unions.find((other) => other.id === unionId)
        if (!union?.partners.includes(parentId) || !union.children.some((child) => child.id === childId)) return
        await applyChange(id, (data) => removeParent(data, unionId, childId, parentId))
      })
    },
    onDissolve: (id, unionId) => {
      if (busy) return
      const question = dissolveQuestion(latest.current.data, unionId, id)
      void confirmed(dissolvePrompt(question), async () => {
        if (!latest.current.data.unions.some((union) => union.id === unionId)) return
        await applyChange(id, (data) => dissolvePartnership(data, unionId))
      })
    },
    onEditMarriage: (id, unionId, opener) => setMarriage({ id, unionId, opener }),
    onChangeChildType: (id, unionId) => {
      if (!busy) void exclusive(() => applyChange(id, (data) => changeChildType(data, unionId, id)))
    },
  }
  // Gone once saving an empty date has removed the union.
  const married = marriage && shown.data.unions.find((union) => union.id === marriage.unionId)

  // Through the lock: while a change is being prepared, `shown` still holds the old data.
  const save = (opener: HTMLElement) => {
    const { passwordKey } = shown
    if (!passwordKey) return setAsked({ task: { kind: 'set' }, opener })
    void run(async () => {
      if (!(await saveEncryptedFile(shown.data, passwordKey, shown.fileName))) return notify(strings.saveFailed)
      setShown((previous) => savedShown(previous))
    })
  }

  // Nothing may be awaited between the answer and the download, which needs the click.
  const savePlain = () =>
    void confirmed(savePlainPrompt(), () => {
      const { data, fileName } = latest.current
      saveFamilyFile(data, fileName)
      setShown((previous) => savedShown(previous))
    })

  return (
    <AskContext value={ask}>
      <main>
        <header>
          <h1>{strings.appTitle}</h1>
          <p>{sourceText(shown)}</p>
          <p className="unsaved" role="status">
            {shown.unsaved && strings.unsaved}
          </p>
          <Legend visible={shown.state.status === 'ready'} />
        </header>
        {/* Outside TreeContent, so that a new tree does not take the focus from its buttons. */}
        <div className="toolbar">
          <FileBar
            busy={busy}
            onNew={(opener) =>
              void exclusive(async () => {
                if (await mayReplace(opener)) setForm({ task: { kind: 'add', fresh: true }, opener })
              })
            }
            onOpen={(file, opener) => void open(file, opener)}
            onSave={save}
            onSavePlain={savePlain}
            onChangePassword={shown.passwordKey && ((opener) => setAsked({ task: { kind: 'change' }, opener }))}
            onEscape={() => tree.current?.closeDetail()}
          />
          <span className="separator" aria-hidden="true" />
          <AddPersonButton busy={busy} onAdd={(opener) => setForm({ task: { kind: 'add', fresh: false }, opener })} />
          {shown.state.status === 'ready' && (
            <>
              <span className="separator" aria-hidden="true" />
              {/* A new tree empties the field. */}
              <PersonSearch key={shown.id} data={shown.data} onSelect={(id) => tree.current!.goTo(id)} />
            </>
          )}
        </div>
        <TreeContent
          ref={tree}
          key={shown.id}
          state={shown.state}
          data={shown.data}
          added={shown.added}
          removed={shown.removed}
          kept={shown.kept}
          actions={actions}
        />
        {error && <LoadError error={error} onClose={() => setError(null)} />}
        {asked && (
          <PasswordDialog
            task={asked.task}
            busy={working}
            opener={asked.opener}
            onSubmit={(password) =>
              asked.task.kind === 'open'
                ? unlock(asked.task.file, password, asked.opener)
                : saveWithNewPassword(password)
            }
            onCancel={() => setAsked(null)}
          />
        )}
        {form && (
          <PersonForm
            task={form.task}
            busy={working}
            opener={form.opener}
            onSubmit={(input, initial, relation, existingId) => submit(form.task, input, initial, relation, existingId)}
            onCancel={() => setForm(null)}
          />
        )}
        {marriage && married && (
          <MarriageForm
            names={married.partners.map((partner) => shortName(shown.data, partner)).join(', ')}
            married={married.married}
            busy={working}
            opener={marriage.opener}
            onSubmit={(input, initial) => marry(marriage.id, marriage.unionId, input, initial)}
            onCancel={() => setMarriage(null)}
          />
        )}
        {prompt && <QuestionDialog key={prompt.key} prompt={prompt} />}
      </main>
    </AskContext>
  )
}
