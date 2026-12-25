// Story 002, AC18: data must never reach the page as HTML.
import { readdirSync, readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'

const src = new URL('../src/', import.meta.url)
const sources = readdirSync(src, { recursive: true, encoding: 'utf8' })
  .map((name) => name.replaceAll('\\', '/'))
  .filter((name) => /\.tsx?$/.test(name) && !/\.test\.tsx?$/.test(name))

const htmlSink = /innerHTML|outerHTML|insertAdjacentHTML|dangerouslySetInnerHTML|\.html\(/

describe('sources', () => {
  it('never build page content from HTML strings', () => {
    expect(sources.length).toBeGreaterThan(0)
    for (const name of sources) {
      expect(readFileSync(new URL(name, src), 'utf8'), name).not.toMatch(htmlSink)
    }
  })
})
