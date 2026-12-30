// The files in examples/ are for the manual scenarios of stories 004 and 011.
import { describe, expect, it } from 'vitest'
import { openFamily } from '../ui/treeState'

const files = import.meta.glob<string>('../../examples/*/*.json', { query: '?raw', import: 'default', eager: true })

const expected: Record<string, string> = {
  'ok-mala-rodina.json': 'ok',
  'chyba-neni-json.json': 'notJson',
  'chyba-verze.json': 'unsupportedVersion',
  'chyba-neexistujici-osoba.json': 'missingPerson',
  'chyba-opakovane-id.json': 'duplicatePersonId',
  'chyba-neznama-polozka.json': 'unknownField',
  'chyba-vlastni-predek.json': 'ownAncestor',
  'chyba-kruh-partneru.json': 'partnerRing',
  'chyba-dvojice-dvakrat.json': 'repeatedCouple',
  'chyba-partner-potomek.json': 'partnerDescendant',
  'ok-tri-partneri.json': 'ok',
  'ok-deset-partneru.json': 'ok',
  'ok-dva-s-tremi-partnery.json': 'ok',
}

const byName = new Map(Object.entries(files).map(([path, text]) => [path.split('/').at(-1)!, text]))

describe('example files', () => {
  it('are exactly the expected ones', () => {
    expect([...byName.keys()].sort()).toEqual(Object.keys(expected).sort())
  })

  it.each(Object.entries(expected))('%s gives %s', async (name, code) => {
    const opened = await openFamily(new Blob([byName.get(name)!]))

    expect(opened.ok ? 'ok' : opened.error.code).toBe(code)
  })
})
