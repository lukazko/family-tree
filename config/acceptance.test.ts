import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { build } from 'vite'
import { describe, expect, it } from 'vitest'
import config from '../vite.config.ts'
import { buildCsp } from './csp'

const root = new URL('../', import.meta.url)

function readJson(name: string) {
  return JSON.parse(readFileSync(new URL(name, root), 'utf8'))
}

describe('package.json (AC1)', () => {
  it('pins direct dependencies to exact versions', () => {
    const { dependencies, devDependencies } = readJson('package.json')

    for (const [name, version] of Object.entries({ ...dependencies, ...devDependencies })) {
      expect(version, name).toMatch(/^\d+\.\d+\.\d+$/)
    }
  })

  it('declares the minimum Node.js version', () => {
    expect(readJson('package.json').engines.node).toBeTruthy()
  })
})

describe('TypeScript (AC3)', () => {
  it('is strict in both projects', () => {
    expect(readJson('tsconfig.base.json').compilerOptions.strict).toBe(true)
    for (const name of ['tsconfig.app.json', 'tsconfig.node.json']) {
      const project = readJson(name)
      expect(project.extends, name).toBe('./tsconfig.base.json')
      expect(project.compilerOptions.strict, name).toBeUndefined()
    }
  })
})

describe('servers (AC6, AC8, AC10, AC11)', () => {
  it.each([
    ['server', 5173],
    ['preview', 4173],
  ] as const)('%s listens only on localhost with a fixed port %i', (key, port) => {
    expect(config[key]).toMatchObject({ host: 'localhost', port, strictPort: true })
  })
})

describe('built index.html (AC12, AC15)', () => {
  it('has a single strict CSP before all scripts and styles, and nothing inline', async () => {
    const result = await build({
      root: fileURLToPath(root),
      configFile: fileURLToPath(new URL('vite.config.ts', root)),
      logLevel: 'silent',
      build: { write: false },
    })
    const outputs = [result].flat().flatMap((item) => ('output' in item ? item.output : []))
    const page = outputs.find((file) => file.fileName === 'index.html')
    const html = page?.type === 'asset' ? String(page.source) : ''

    expect(html.match(/Content-Security-Policy/g)).toHaveLength(1)
    expect(html).toContain(`content="${buildCsp}"`)
    expect(html).not.toMatch(/unsafe-inline|unsafe-eval/)

    const policy = html.indexOf('Content-Security-Policy')
    const firstResource = html.search(/<(script|style|link)\b/)
    expect(policy).toBeGreaterThan(html.indexOf('<head>'))
    expect(firstResource).toBeGreaterThan(policy)

    expect(html).not.toMatch(/<style\b|\sstyle=|\son\w+=/)
    for (const script of html.match(/<script\b[^>]*>[\s\S]*?<\/script>/g) ?? []) {
      expect(script).toMatch(/^<script\b[^>]*\ssrc="\/[^"]*"[^>]*><\/script>$/)
    }
  }, 60_000)
})
