// The width of a text cannot be measured while the card is drawn, so it is estimated: capitals take
// more room than the average letter, a few letters and the punctuation less.
const widthOf = (character: string) => {
  if (/[MWmw]/.test(character)) return 1.6
  if (/\p{Lu}/u.test(character)) return 1.3
  return /[ijlí .,'-]/.test(character) ? 0.6 : 1
}

const total = (characters: string[]) => characters.reduce((sum, character) => sum + widthOf(character), 0)

/** Cuts a name to the given number of average letters, so that it does not run out of its card. */
export function cardLine(text: string, width: number): string {
  // By code points, so that a surrogate pair is never cut in half.
  const characters = Array.from(text)
  if (total(characters) <= width) return text
  // One letter of room is left for the ellipsis.
  while (total(characters) > width - 1) characters.pop()
  return `${characters.join('').trimEnd()}…`
}
