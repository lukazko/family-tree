import { createServer } from 'node:net'
import type { AddressInfo } from 'node:net'
import { describe, expect, it } from 'vitest'
import { isPortTaken } from './portGuard'

describe('isPortTaken', () => {
  it('detects a listening program and its absence', async () => {
    const server = createServer()
    await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve))
    const { port } = server.address() as AddressInfo

    expect(await isPortTaken('127.0.0.1', port)).toBe(true)
    await new Promise((resolve) => server.close(resolve))
    expect(await isPortTaken('127.0.0.1', port)).toBe(false)
  })
})
