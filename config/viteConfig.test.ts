import { describe, expect, it } from 'vitest'
import config from '../vite.config.ts'

describe('vite.config', () => {
  it('uses the CSP and port guard plugins', () => {
    const names = (config.plugins ?? []).flat().map((plugin) => plugin && 'name' in plugin && plugin.name)

    expect(names).toEqual(expect.arrayContaining(['rodokmen-csp', 'rodokmen-port-guard']))
  })
})
