import { describe, expect, it } from 'vitest'
import { buildCsp, cspPlugin, devCsp, injectCsp } from './csp'

describe('content security policy', () => {
  it('is strict in the build', () => {
    expect(buildCsp).toBe(
      "default-src 'self'; connect-src 'none'; script-src 'self'; object-src 'none'; base-uri 'none'; form-action 'none'",
    )
  })

  it('allows only keyword sources on the dev server', () => {
    const sources = devCsp.split(';').flatMap((directive) => directive.trim().split(' ').slice(1))

    expect(sources.length).toBeGreaterThan(0)
    for (const source of sources) {
      expect(["'self'", "'none'", "'unsafe-inline'"]).toContain(source)
    }
  })
})

describe('CSP injection', () => {
  it('puts the policy first in <head>', () => {
    const html = injectCsp('<html><head><script></script></head></html>', buildCsp)

    expect(html).toMatch(/<head>\s*<meta http-equiv="Content-Security-Policy"/)
    expect(html).toContain(`content="${buildCsp}"`)
  })

  it('fails loudly when there is no <head>', () => {
    expect(() => injectCsp('<html></html>', buildCsp)).toThrow()
  })
})

describe('CSP plugin', () => {
  // Vite passes `server` in the context only when the dev server transforms the page.
  function transform(context: { server?: object }): string {
    const { handler } = cspPlugin().transformIndexHtml as unknown as {
      handler: (html: string, context: { server?: object }) => string
    }
    return handler('<html><head></head></html>', context)
  }

  it('uses the strict policy in the build', () => {
    expect(transform({})).toContain(`content="${buildCsp}"`)
  })

  it('uses the relaxed policy only on the dev server', () => {
    expect(transform({ server: {} })).toContain(`content="${devCsp}"`)
  })
})
