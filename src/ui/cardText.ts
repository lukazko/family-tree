// The width of a text cannot be measured while the card is drawn, so it is estimated: capitals take
// more room than the average letter, a few letters and the punctuation less.
const widthOf = (character: string) => {
  if (/[MWmw]/.test(character)) return 1.6
  if (/\p{Lu}/u.test(character)) return 1.3
  return /[ijlí .,'-]/.test(character) ? 0.6 : 1
}

/** Cuts a name to the given number of average letters, so that it does not run out of its card. */
export function cardLine(text: string, width: number): string {
  let total = 0
  let end = 0
  let kept = 0
  // One pass which stops as soon as the name is too long: a name from a file has no length limit.
  // A string is iterated by code points, so that a surrogate pair is never cut in half.
  for (const character of text) {
    total += widthOf(character)
    if (total > width) return `${text.slice(0, kept).trimEnd()}…`
    end += character.length
    // One letter of room is left for the ellipsis.
    if (total <= width - 1) kept = end
  }
  return text
}
