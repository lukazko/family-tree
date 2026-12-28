// What the dialogs say: the title, the text and the confirming button of each.
import type { Prompt } from './prompts'
import { strings } from './strings'

const text = strings.dialogs

const dangerous = (title: string, question: string, label: string): Prompt => ({
  title,
  text: question,
  confirm: { label, danger: true },
})

export const discardChangesPrompt = () => dangerous(text.discardTitle, strings.discardChanges, text.discard)
export const discardFormPrompt = (question: string) => dangerous(text.discardFormTitle, question, text.discard)
export const deletePrompt = (name: string) => dangerous(text.deleteTitle, strings.confirmDelete(name), text.delete)
export const removeParentPrompt = (question: string) => dangerous(text.removeTitle, question, text.remove)
export const dissolvePrompt = (question: string): Prompt => ({
  ...dangerous(text.dissolveTitle, question, text.dissolve),
  cancel: text.keep,
})

export const savePlainPrompt = (): Prompt => ({
  title: text.savePlainTitle,
  text: strings.confirmSavePlain,
  confirm: { label: strings.savePlain },
})

export const noticePrompt = (notice: string): Prompt => ({ title: text.noticeTitle, text: notice })
