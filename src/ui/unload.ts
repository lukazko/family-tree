/** Makes the browser ask before the page is closed or reloaded. Returns the function that stops it. */
export function warnBeforeUnload(target: EventTarget): () => void {
  const ask = (event: Event) => event.preventDefault()
  target.addEventListener('beforeunload', ask)
  return () => target.removeEventListener('beforeunload', ask)
}
