// Story 005, acceptance criteria seen from the outside: detail, card, file round trip.
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { emptyInput, type PersonInput } from '../model/addPerson'
import { lifeYears } from '../model/format'
import { serializeFamily } from '../model/serialize'
import type { FamilyData } from '../model/types'
import { PersonPanel } from './PersonPanel'
import { strings } from './strings'
import { noActions } from './testActions'
import { addToTree, openFamily } from './treeState'

const add = async (family: FamilyData | undefined, values: Partial<PersonInput>) => {
  const result = await addToTree(family, { ...emptyInput, ...values })
  if (!result.ok) throw new Error(result.error)
  return result
}

const detail = (data: FamilyData, id: string) =>
  renderToStaticMarkup(<PersonPanel data={data} selection={{ id }} onSelect={() => {}} onClose={() => {}} actions={noActions} />)

const labels = (html: string) => [...html.matchAll(/<dt>(.*?)<\/dt>/g)].map((match) => match[1])

describe('added person', () => {
  it('has every filled field in the detail', async () => {
    const { data, id } = await add(undefined, {
      firstName: 'Jan',
      lastName: 'Zkušební',
      sex: 'M',
      birthDate: '2. 4. 1915',
      birthPlace: 'Vzorov',
      deathDate: 'asi 1990',
      deathPlace: 'Příkladov',
      occupation: 'tesař',
      notes: 'poznámka',
    })
    const html = detail(data, id)

    expect(labels(html)).toEqual([strings.sex, strings.birth, strings.death, strings.occupation, strings.notes])
    for (const text of ['Jan Zkušební', 'muž', '2. 4. 1915, Vzorov', 'asi 1990, Příkladov', 'tesař', 'poznámka']) {
      expect(html).toContain(text)
    }
  })

  it('shows nothing for empty fields', async () => {
    const { data, id } = await add(undefined, { lastName: 'Zkušební' })

    expect(labels(detail(data, id))).toEqual([])
  })

  it.each([
    ['2. 4. 1915', '1915'],
    ['5/1921', '1921'],
    ['asi 1890', '1890'],
  ])('gives the card a year for the birth "%s"', async (birthDate, year) => {
    const { data } = await add(undefined, { firstName: 'A', birthDate })

    expect(lifeYears(data.persons[0], strings.about)).toContain(year)
  })

  it.each(['jaro 1920', '13/1921', '32. 1. 1920'])('shows "%s" in the detail as typed', async (birthDate) => {
    const { data, id } = await add(undefined, { firstName: 'A', birthDate })

    expect(detail(data, id)).toContain(`<dd>${birthDate}</dd>`)
  })

  it('survives saving and opening, and saving again gives the same file', async () => {
    const first = await add(undefined, { firstName: '<img src=x onerror=alert(1)>', notes: 'a\nb "c" \\ d' })
    const second = await add(first.data, { lastName: 'Zkušební', birthDate: 'jaro 1920' })
    const saved = serializeFamily(second.data)

    const opened = await openFamily(new Blob([saved]))

    expect(opened.ok && opened.data).toEqual(second.data)
    expect(opened.ok && serializeFamily(opened.data)).toBe(saved)
    expect(opened.ok && opened.data.version).toBe(1)
  })
})
