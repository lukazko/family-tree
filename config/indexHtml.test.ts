import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { strings } from '../src/ui/strings'

const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8')

describe('index.html', () => {
  it('declares Czech language and the application title', () => {
    expect(html).toContain('<html lang="cs">')
    expect(html).toContain(`<title>${strings.appTitle}</title>`)
  })

  it('references no external resources', () => {
    expect(html).not.toMatch(/(src|href)="(https?:)?\/\//)
  })
})
