// Story 004, independent checks of the acceptance criteria and of the table of a valid file.
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { MAX_BYTES, readFamilyFile } from '../io/readFile'
import { layoutTree } from '../model/layout'
import { parseFamily } from '../model/parse'
import { sampleFamily } from '../model/sampleFamily'
import { serializeFamily } from '../model/serialize'
import type { FamilyData } from '../model/types'
import { errorMessage } from './errorMessage'
import { PersonPanel } from './PersonPanel'
import { noActions } from './testActions'
import { openFamily } from './treeState'

const examples = import.meta.glob<string>('../../examples/004/*.json', { query: '?raw', import: 'default', eager: true })
const example = (name: string) => examples[`../../examples/004/${name}`]

const open = async (text: string) => {
  const result = await readFamilyFile(new Blob([text]))
  if (!result.ok) throw new Error(JSON.stringify(result.error))
  return result.data
}

const panels = (data: FamilyData) =>
  data.persons.map((person) =>
    renderToStaticMarkup(
      <PersonPanel data={data} selection={{ id: person.id }} onSelect={() => {}} onClose={() => {}} actions={noActions} />,
    ),
  )

describe('AC1-AC3: saving and opening again', () => {
  it.each([
    ['the sample', serializeFamily(sampleFamily)],
    ['the small family', example('ok-mala-rodina.json')],
  ])('keeps the tree, every detail and the saved bytes of %s', async (_, text) => {
    const first = await open(text)
    const saved = serializeFamily(first)
    const second = await open(saved)

    expect(JSON.parse(saved)).toEqual(JSON.parse(text))
    expect(serializeFamily(second)).toBe(saved)
    expect(panels(second)).toEqual(panels(first))
    expect(await layoutTree(second)).toEqual(await layoutTree(first))
  })

  it('keeps diacritics, line breaks, angle brackets and unusual characters', async () => {
    const data: FamilyData = {
      version: 1,
      persons: [{ id: '__proto__', firstName: 'Žluťoučký <i>', notes: 'a\r\nb\nc\t"\\ \u2028 \ud800', lastName: ' ' }],
      unions: [],
    }

    expect(await open(serializeFamily(data))).toStrictEqual(data)
  })
})

describe('limits of the file', () => {
  const small = '{"version":1,"persons":[{"id":"a"}],"unions":[]}'

  it('accepts exactly 5 MB and rejects one byte more', async () => {
    const exact = small + ' '.repeat(MAX_BYTES - small.length)

    expect((await readFamilyFile(new Blob([exact]))).ok).toBe(true)
    expect(await readFamilyFile(new Blob([`${exact} `]))).toEqual({ ok: false, error: { code: 'tooLarge' } })
  })

  it('rejects UTF-16 with a byte order mark as not UTF-8', async () => {
    const bytes = new Uint8Array([0xff, 0xfe, ...[...small].flatMap((c) => [c.charCodeAt(0), 0])])

    expect(await readFamilyFile(new Blob([bytes]))).toEqual({ ok: false, error: { code: 'notUtf8' } })
  })
})

describe('AC10: relationships that cannot be shown name a person', () => {
  it.each([
    'chyba-tri-partneri.json',
    'chyba-kruh-partneru.json',
    'chyba-dvojice-dvakrat.json',
    'chyba-partner-potomek.json',
  ])('%s', async (name) => {
    const opened = await openFamily(new Blob([example(name)]))

    expect(opened.ok).toBe(false)
    if (opened.ok) return
    const message = errorMessage(opened.error)
    expect(message).toContain('Aplikace neumí zobrazit')
    expect(message).toMatch(/osoba „[^“]+ Zkušební“/)
  })
})

// A rule of thumb check that validation and layout agree.
describe('every accepted random family can be laid out', () => {
  it('holds for 400 small families', async () => {
    let seed = 4
    const random = (n: number) => {
      seed = (seed * 48271) % 2147483647
      return seed % n
    }
    let accepted = 0
    for (let run = 0; run < 1500 && accepted < 400; run++) {
      const persons = Array.from({ length: 2 + random(8) }, (_, i) => ({ id: `p${i}` }))
      const pick = () => persons[random(persons.length)].id
      const unions = Array.from({ length: random(5) }, (_, u) => ({
        id: `p${u}`,
        partners: random(3) === 0 ? [pick()] : [pick(), pick()],
        children: Array.from({ length: random(3) }, () => ({ id: pick(), type: random(4) === 0 ? 'adopted' : 'biological' })),
      }))
      const result = parseFamily({ version: 1, persons, unions })
      if (!result.ok) continue
      accepted++
      const tree = await layoutTree(result.data)
      expect(tree.cards.map((card) => card.personId).sort()).toEqual(persons.map((person) => person.id).sort())
    }
    expect(accepted).toBeGreaterThan(300)
  }, 60_000)
})
