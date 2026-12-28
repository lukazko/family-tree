import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { layoutTree } from '../model/layout'
import { sampleFamily } from '../model/sampleFamily'
import { App } from './App'
import { strings } from './strings'
import { TreeContent } from './TreeContent'
import { noActions } from './testActions'
import { loadTree } from './treeState'

describe('App', () => {
  it('renders the title and says that the data is made up', () => {
    const html = renderToStaticMarkup(<App />)

    expect(html).toContain(`<h1>${strings.appTitle}</h1>`)
    expect(html).toContain(strings.sampleNotice)
  })
})

describe('TreeContent', () => {
  const render = (state: Awaited<ReturnType<typeof loadTree>>) =>
    renderToStaticMarkup(<TreeContent state={state} actions={noActions} data={sampleFamily} />)

  it('says so when the layout cannot be computed', async () => {
    const state = await loadTree(sampleFamily, () => Promise.reject(new Error('boom')))

    expect(render(state)).toContain(`<p role="alert">${strings.layoutError}</p>`)
  })

  it('offers the controls and the legend with the tree', async () => {
    const html = render(await loadTree(sampleFamily, layoutTree))

    for (const text of [strings.zoomIn, strings.zoomOut, strings.fit, strings.search.label, strings.legendBiological, strings.legendAdopted]) {
      expect(html).toContain(text)
    }
    expect(html).toContain('tabindex="0"')
    expect(strings.stageLabel).toContain('Enter')
    expect(html).not.toContain('person-panel')
  })
})
