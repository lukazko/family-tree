import { useState } from 'react'
import { createPrompts, type OpenPrompt } from './prompts'
import { noticePrompt } from './questions'

/** The open question or notice, and the ways to open one. */
export function useDialogs() {
  const [prompt, setPrompt] = useState<OpenPrompt | null>(null)
  const [ask] = useState(() => createPrompts(setPrompt))
  return {
    prompt,
    ask,
    notify: (text: string) => void ask(noticePrompt(text)),
  }
}
