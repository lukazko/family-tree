import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { App } from './App'
import { strings } from './strings'

describe('App', () => {
  it('renders the title and the empty state message', () => {
    const html = renderToStaticMarkup(<App />)

    expect(html).toContain(`<h1>${strings.appTitle}</h1>`)
    expect(html).toContain(`<p>${strings.emptyState}</p>`)
  })
})
