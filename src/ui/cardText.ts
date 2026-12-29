// The width of a text cannot be measured while the card is drawn, so it is estimated from the widest
// advance of each character, in hundredths of the font size, measured in a browser. The serif table
// covers Palatino Linotype, Cambria, Georgia and Times New Roman, the sans one Segoe UI and Arial.
const table = (groups: Record<number, string>) =>
  new Map(Object.entries(groups).flatMap(([width, characters]) => [...characters].map((c) => [c, Number(width)])))

const FONTS = {
  first: {
    size: 13,
    widths: table({
      30: " .,'’iIjl",
      35: 'frt()',
      40: '-"/',
      45: 'ť*',
      50: 'Jcksvxyz',
      60: '0123456789LŁabdeghnopqu–†',
      65: 'FTZß',
      70: 'ABEKPSVXYď',
      75: 'CDHNRUw',
      80: 'GOQ&',
      90: 'Mm%',
      95: 'Wжшщюфы',
      100: '—…',
      105: '@',
    }),
  },
  last: {
    size: 16.5,
    widths: table({
      25: ' ',
      35: ".,'’ijl",
      40: 'ft-',
      45: 'I()',
      55: 'crszť/†',
      60: '157Jaegvxy*"',
      65: '23469Sbkoq',
      70: '08FLŁPTZdhnpu–ß',
      75: 'CEY',
      80: 'ABRV',
      85: 'DGKNOQUXď&',
      90: 'w',
      95: 'H',
      100: '—…@%',
      105: 'Mm',
      115: 'Wжшщюфы',
    }),
  },
}

// The visible part of a card is 138 units wide; one unit is left free on each side.
const ROOM = 136

const widthOf = (widths: Map<string, number>, character: string) => {
  // A letter with diacritics is as wide as its base letter.
  const width = widths.get(character) ?? widths.get(character.normalize('NFD').charAt(0))
  if (width !== undefined) return width
  if (/\p{M}/u.test(character)) return 5
  if (/\p{Lu}/u.test(character)) return 130
  return /\p{Ll}/u.test(character) ? 90 : 140
}

/** Cuts a line of a name, so that it does not run out of its card. */
export function cardLine(text: string, line: keyof typeof FONTS): string {
  const { size, widths } = FONTS[line]
  const room = (ROOM * 100) / size
  let total = 0
  let end = 0
  let kept = 0
  // One pass which stops as soon as the name is too long: a name from a file has no length limit.
  // A string is iterated by code points, so that a surrogate pair is never cut in half.
  for (const character of text) {
    total += widthOf(widths, character)
    if (total > room) return `${text.slice(0, kept).trimEnd()}…`
    end += character.length
    if (total <= room - widths.get('…')!) kept = end
  }
  return text
}
