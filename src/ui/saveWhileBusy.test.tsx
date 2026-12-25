// Story 006: a file saved while a change is being prepared would hold the old data.
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it, vi } from 'vitest'
import { saveFamilyFile } from '../io/saveFile'
import { App } from './App'

const bar = vi.hoisted(() => ({}) as { open: (file: File) => void; save: () => void })

vi.mock('../io/saveFile', () => ({ saveFamilyFile: vi.fn() }))
vi.mock('./FileBar', () => ({
  FileBar: (props: { onOpen: (file: File) => void; onSave: () => void }) => {
    bar.open = props.onOpen
    bar.save = props.onSave
    return null
  },
}))

describe('saving while another task runs', () => {
  it('saves nothing before the task is done, even without a new render', async () => {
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
})
