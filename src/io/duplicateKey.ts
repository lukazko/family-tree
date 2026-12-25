// JSON.parse keeps only the last of two items of the same name, so the text has to be searched.

// A string, written so that a long one needs no backtracking, or a character that gives structure.
const TOKEN = /"[^"\\]*(?:\\.[^"\\]*)*"|[{}:]/g

/** The first name that occurs twice in one object. Expects a text that JSON.parse has accepted. */
export function findDuplicateKey(text: string): string | undefined {
  // The names seen in every object that is still open, the innermost one last.
  const open: Set<string>[] = []
  let previous = ''
  for (const [token] of text.matchAll(TOKEN)) {
    if (token === '{') open.push(new Set())
    else if (token === '}') open.pop()
    else if (token === ':') {
      // The string before a colon is a name; escapes can write the same name in two ways.
      const name = previous.includes('\\') ? (JSON.parse(previous) as string) : previous.slice(1, -1)
      const names = open[open.length - 1]
      if (names.has(name)) return name
      names.add(name)
    }
    previous = token
  }
  return undefined
}
