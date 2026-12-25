import { renderToStaticMarkup } from 'react-dom/server'
import { beforeAll, describe, expect, it } from 'vitest'
import { layoutTree } from '../model/layout'
import { sampleFamily } from '../model/sampleFamily'
import { TreeDrawing } from './TreeDrawing'

let html: string
beforeAll(async () => {
  const tree = await layoutTree(sampleFamily)
  html = renderToStaticMarkup(
    <svg>
      <TreeDrawing tree={tree} persons={sampleFamily.persons} />
    </svg>,
  )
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
    expect(html).toContain('Alžběta Kristýna…')
  })

  it('dashes the adoptive lines only', () => {
    expect(html.match(/link link-adopted/g)).toHaveLength(2)
  })
})
