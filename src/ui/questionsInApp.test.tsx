// Story 016: what the page does with the answers. A server render never updates, so the start
// state is set up here and the effects are watched on the functions that would change the data.
import { renderToStaticMarkup } from 'react-dom/server'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { saveEncryptedFile, saveFamilyFile } from '../io/saveFile'
import { sampleFamily } from '../model/sampleFamily'
import type { Union } from '../model/types'
import { App } from './App'
import type { PersonActions } from './PersonPanel'
import type { OpenPrompt } from './prompts'
import type { Shown } from './shown'
import { strings } from './strings'
import { deleteFromTree, openFamily, relateInTree } from './treeState'

const page = vi.hoisted(
  () =>
    ({}) as {
      start: Partial<Shown>
      prompt: OpenPrompt | null
      actions: PersonActions
      bar: {
        onNew: (opener: HTMLElement) => void
        onOpen: (file: File, opener?: HTMLElement) => void
        onSave: (opener: HTMLElement) => void
        onSavePlain: () => void
      }
    },
)

vi.mock('../io/saveFile', () => ({ saveFamilyFile: vi.fn(), saveEncryptedFile: vi.fn() }))
vi.mock('./treeState', async (original) => ({
  ...(await original<typeof import('./treeState')>()),
  openFamily: vi.fn(),
  deleteFromTree: vi.fn(),
  relateInTree: vi.fn(),
}))
vi.mock('./shown', async (original) => {
  const module = await original<typeof import('./shown')>()
  return {
    ...module,
    // Read at every render, so that each test can set up its own page.
    get initialShown() {
      return { ...module.initialShown, state: { status: 'error' }, ...page.start }
    },
  }
})
vi.mock('./useDialogs', async () => {
  const { createPrompts } = await import('./prompts')
  const { noticePrompt } = await import('./questions')
  const ask = createPrompts((prompt) => {
    page.prompt = prompt
  })
  return { useDialogs: () => ({ prompt: null, ask, notify: (text: string) => void ask(noticePrompt(text)) }) }
})
vi.mock('./FileBar', () => ({
  FileBar: (props: typeof page.bar) => {
    page.bar = props
    return null
  },
}))
vi.mock('./TreeContent', () => ({
  TreeContent: ({ actions }: { actions: PersonActions }) => {
    page.actions = actions
    return null
  },
}))

const opener = {} as HTMLElement
const settle = () => new Promise((resolve) => setTimeout(resolve))
const answer = async (confirmed: boolean) => {
  page.prompt!.answer(confirmed)
  await settle()
}

// A union without children and a child of two parents, both from the sample.
const couple = sampleFamily.unions.find((union) => union.partners.length === 2 && union.children.length > 0)!
const childless: Union = { id: 'childless', partners: [couple.partners[0], 'other'], children: [] }
const data = {
  ...sampleFamily,
  persons: [...sampleFamily.persons, { id: 'other', firstName: 'Jiná' }],
  unions: [...sampleFamily.unions, childless],
}
const [person] = data.persons

const render = (start: Partial<Shown> = {}) => {
  page.start = { data, ...start }
  renderToStaticMarkup(<App />)
}

beforeEach(async () => {
  // A question left open by the previous test would refuse the next one.
  page.prompt?.answer(false)
  await settle()
  vi.mocked(saveFamilyFile).mockReset()
  vi.mocked(saveEncryptedFile).mockReset()
  vi.mocked(openFamily).mockReset()
  vi.mocked(deleteFromTree).mockReset().mockResolvedValue({ ok: false, error: 'layout' })
  vi.mocked(relateInTree).mockReset().mockResolvedValue({ ok: false, error: 'layout' })
})

const changes = [
  ['deleting', () => page.actions.onDelete(person.id), deleteFromTree, 'Smazat osobu?', strings.deleteFailed],
  [
    'removing a parent',
    () => page.actions.onRemoveParent(person.id, couple.id, couple.children[0].id, couple.partners[0]),
    relateInTree,
    'Odebrat vazbu?',
    strings.relations.errors.layout,
  ],
  [
    'ending a partnership',
    () => page.actions.onDissolve(couple.partners[0], childless.id),
    relateInTree,
    'Zrušit partnerství?',
    strings.relations.errors.layout,
  ],
] as const

describe.each(changes)('%s', (_, start, change, title, failed) => {
  it('does nothing when refused', async () => {
    render()
    start()
    expect(page.prompt?.title).toBe(title)

    await answer(false)

    expect(change).not.toHaveBeenCalled()
    expect(page.prompt).toBeNull()
  })

  it('runs once when confirmed and tells about a failure', async () => {
    render()
    start()
    // Nothing else starts while the question is open.
    start()
    page.bar.onSavePlain()
    const question = page.prompt!

    question.answer(true)
    question.answer(true)
    await settle()

    expect(change).toHaveBeenCalledTimes(1)
    expect(saveFamilyFile).not.toHaveBeenCalled()
    expect(page.prompt).toMatchObject({ title: 'Upozornění', text: failed })
    expect(page.prompt!.confirm).toBeUndefined()
  })
})

describe('the only person', () => {
  it('cannot be deleted, which a notice says', () => {
    render({ data: { version: 1, persons: [person], unions: [] } })

    page.actions.onDelete(person.id)

    expect(page.prompt).toMatchObject({ title: 'Upozornění', text: strings.lastPerson })
    expect(deleteFromTree).not.toHaveBeenCalled()
  })
})

describe('saving unencrypted', () => {
  it('downloads the current data once, only after the confirmation', async () => {
    render({ fileName: 'a.json' })

    page.bar.onSavePlain()
    page.bar.onSavePlain()
    await settle()
    expect(saveFamilyFile).not.toHaveBeenCalled()
    await answer(true)

    expect(saveFamilyFile).toHaveBeenCalledTimes(1)
    expect(saveFamilyFile).toHaveBeenCalledWith(data, 'a.json')
  })
})

describe('a failed encryption', () => {
  it('is told in a notice', async () => {
    vi.mocked(saveEncryptedFile).mockResolvedValue(false)
    render({ passwordKey: {} as Shown['passwordKey'] })

    page.bar.onSave(opener)
    await settle()

    expect(page.prompt).toMatchObject({ title: 'Upozornění', text: strings.saveFailed })
  })
})

describe('unsaved changes', () => {
  const file = new File([], 'b.json')

  it('are asked about before a new tree and give the focus back to its button', async () => {
    render({ unsaved: true })

    page.bar.onNew(opener)
    await settle()

    expect(page.prompt).toMatchObject({ title: 'Zahodit změny?', returnTo: opener })
    await answer(false)
  })

  it('are asked about only after the file has passed its checks', async () => {
    render({ unsaved: true })
    vi.mocked(openFamily).mockResolvedValueOnce({ ok: false, error: { code: 'notJson' } })
    page.bar.onOpen(file, opener)
    await settle()
    expect(page.prompt).toBeNull()

    vi.mocked(openFamily).mockResolvedValueOnce({ ok: true, data, tree: {} as never })
    page.bar.onOpen(file, opener)
    await settle()

    expect(page.prompt).toMatchObject({ title: 'Zahodit změny?', returnTo: opener })
    await answer(true)
    expect(page.prompt).toBeNull()
  })
})
