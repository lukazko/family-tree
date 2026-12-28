// The questions and notices of the application, in place of confirm() and alert() of the browser.

export interface Prompt {
  title: string
  text: string
  /** Missing for a notice, which can only be closed. */
  confirm?: { label: string; danger?: boolean }
  /** Label of the safe button of a question, where „Zrušit“ would be ambiguous. */
  cancel?: string
}

export interface OpenPrompt extends Prompt {
  /** A new number for every prompt. */
  key: number
  /** Gets the focus back; without it whatever has the focus when the dialog opens. */
  returnTo?: HTMLElement
  /** Only the first answer counts, a click and the closing of the dialog may both give one. */
  answer: (confirmed: boolean) => void
}

/** Resolves to true only when the confirming button was chosen. */
export type Ask = (prompt: Prompt, returnTo?: HTMLElement) => Promise<boolean>

/** `show` puts the prompt on the screen, or removes it when given null. */
export function createPrompts(show: (prompt: OpenPrompt | null) => void): Ask {
  let key = 0
  let pending = false
  return (prompt, returnTo) =>
    new Promise((resolve) => {
      // Only one at a time: another one is refused, which changes nothing.
      if (pending) return resolve(false)
      pending = true
      let answered = false
      const answer = (confirmed: boolean) => {
        if (answered) return
        answered = true
        pending = false
        // Removed first, so that the dialog is gone before the action goes on.
        show(null)
        resolve(confirmed)
      }
      show({ ...prompt, key: ++key, returnTo, answer })
    })
}

/** The second click of a double click lands in a dialog that the first one has opened. */
export const accidentalClick = (clicks: number, sinceOpened: number) =>
  // No clicks means the keyboard.
  clicks > 1 || (clicks === 1 && sinceOpened < 500)

/** A key held down since before must neither confirm nor close a dialog. */
export const heldKey = (key: string, repeat: boolean) => repeat && ['Enter', ' ', 'Escape'].includes(key)
