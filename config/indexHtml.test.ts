import { readdirSync, readFileSync, statSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { strings } from '../src/ui/strings'
import { buildCsp, injectCsp } from './csp'

const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8')
const src = new URL('../src/', import.meta.url)
const sources = readdirSync(src, { recursive: true, encoding: 'utf8' })
  .map((name) => new URL(name.replaceAll('\\', '/'), src))
  .filter((url) => statSync(url).isFile())

// Any http(s) address, or a protocol-relative one in quotes or url().
const externalReference = /https?:\/\/|(["'`]|url\(\s*)\/\//i

describe('index.html', () => {
  it('declares Czech language and the application title', () => {
    expect(html).toContain('<html lang="cs">')
    expect(html).toContain(`<title>${strings.appTitle}</title>`)
  })

  it('gets the policy as a live element, not inside a comment', () => {
    const live = injectCsp(html, buildCsp).replace(/<!--[\s\S]*?-->/g, '')

    expect(live).toContain(`content="${buildCsp}"`)
  })
})

describe('external resources', () => {
  it('are not referenced by index.html', () => {
    expect(html).not.toMatch(externalReference)
  })

  it('are not referenced by anything in src/', () => {
    expect(sources.length).toBeGreaterThan(0)
    for (const url of sources) {
      expect(readFileSync(url, 'utf8'), url.pathname).not.toMatch(externalReference)
    }
  })
})
