import { renderToStaticMarkup } from 'react-dom/server'
import { beforeAll, describe, expect, it } from 'vitest'
import { setMarriageDate } from '../model/editRelations'
import { layoutTree, type TreeLayout } from '../model/layout'
import { sampleFamily } from '../model/sampleFamily'
import type { FamilyData } from '../model/types'
import { TreeDrawing } from './TreeDrawing'

let tree: TreeLayout
let html: string
const draw = ({ persons, unions }: FamilyData) =>
  renderToStaticMarkup(
    <svg>
      <TreeDrawing tree={tree} persons={persons} unions={unions} />
    </svg>,
  )
const rings = (markup: string) => markup.match(/class="rings"/g)?.length ?? 0

beforeAll(async () => {
  tree = await layoutTree(sampleFamily)
  html = draw(sampleFamily)
})

describe('TreeDrawing', () => {
  it('draws one card per person', () => {
    expect(html.match(/<title>/g)).toHaveLength(sampleFamily.persons.length)
  })

  it('shows a name looking like HTML as plain text', () => {
    expect(html).toContain('&lt;b&gt;Zkouška&lt;/b&gt;')
    expect(html).not.toContain('<b>')
  })

  it('never shows raw or missing values', () => {
    expect(html).not.toMatch(/undefined|null|about/)
    expect(html).toContain('asi 1890')
    expect(html).toContain('Příkladný')
  })

  it('shortens a long name and keeps it whole in the tooltip', () => {
    expect(html).toContain('<title>Alžběta Kristýna Magdaléna Vzorná-Dlouhojmenná</title>')
    expect(html).toContain('Alžběta Kristýna M…')
  })

  it('dashes the adoptive lines only', () => {
    expect(html.match(/link link-adopted/g)).toHaveLength(2)
  })

  it('sets the last name apart from the first one', () => {
    expect(html).toContain('class="card-first" x="78" y="24">Josef</text>')
    expect(html).toContain('class="card-last" x="78" y="43">Vzorný</text>')
  })

  it('treats a single last name as a last name', () => {
    expect(html).toContain('class="card-last" x="78" y="37">Příkladný</text>')
  })

  it('marks every card with the sex', () => {
    expect(html.match(/class="card-sex"/g)).toHaveLength(sampleFamily.persons.length)
    expect(html).toContain('card card-unknown')
  })

  it('puts rings on the lines of married couples only', () => {
    const couples = sampleFamily.unions.filter((union) => union.partners.length === 2)
    const married = couples.filter((union) => union.married)
    expect(married.length).toBeLessThan(couples.length)
    expect(rings(html)).toBe(married.length)
  })

  it('follows the date of a marriage with the same layout', () => {
    const union = sampleFamily.unions.find(({ partners, married }) => partners.length === 2 && !married)!
    const dated = setMarriageDate(sampleFamily, union.id, '', '1999')
    if (!dated.ok) throw new Error(dated.error)
    expect(rings(draw(dated.data))).toBe(rings(html) + 1)
    const cleared = setMarriageDate(dated.data, union.id, '1999', '')
    if (!cleared.ok) throw new Error(cleared.error)
    expect(rings(draw(cleared.data))).toBe(rings(html))
  })
})
