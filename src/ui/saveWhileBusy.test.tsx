// Story 006: a file saved while a change is being prepared would hold the old data.
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it, vi } from 'vitest'
import { saveFamilyFile } from '../io/saveFile'
import { App } from './App'
import { strings } from './strings'

const bar = vi.hoisted(() => ({}) as { open: (file: File) => void; save: () => void })

const dialogs = vi.hoisted(() => ({}) as { confirm: (question: string) => boolean })

vi.mock('../io/saveFile', () => ({ saveFamilyFile: vi.fn() }))
vi.mock('./useDialogs', () => ({
  useDialogs: () => ({
    prompt: null,
    ask: ({ text }: { text: string }) => Promise.resolve(dialogs.confirm(text)),
    notify: () => {},
  }),
}))
vi.mock('./FileBar', () => ({
  FileBar: (props: { onOpen: (file: File) => void; onSavePlain: () => void }) => {
    bar.open = props.onOpen
    bar.save = props.onSavePlain
    return null
  },
}))

describe('saving while another task runs', () => {
  it('saves nothing before the task is done, even without a new render', async () => {
    dialogs.confirm = () => true
    renderToStaticMarkup(<App />)
    // A server render never updates, so only the lock can know that a file is being opened.
    bar.open(new File(['not json'], 'a.json'))
    bar.save()
    expect(saveFamilyFile).not.toHaveBeenCalled()

    await vi.waitFor(() => {
      bar.save()
      expect(saveFamilyFile).toHaveBeenCalledTimes(1)
    })
  })

  it('saves nothing unencrypted when the warning is refused', async () => {
    const confirm = vi.fn(() => false)
    dialogs.confirm = confirm
    vi.mocked(saveFamilyFile).mockClear()
    renderToStaticMarkup(<App />)

    bar.save()

    await vi.waitFor(() => expect(confirm).toHaveBeenCalledWith(strings.confirmSavePlain))
    expect(saveFamilyFile).not.toHaveBeenCalled()
  })
})
