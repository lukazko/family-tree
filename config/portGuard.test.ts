import { createServer } from 'node:net'
import type { AddressInfo, Server } from 'node:net'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { isPortTaken, portGuardPlugin } from './portGuard'

const servers: Server[] = []

async function listen(host: string, port = 0, server = createServer()): Promise<number> {
  await new Promise<void>((resolve, reject) => {
    server.once('error', reject)
    server.listen(port, host, resolve)
  })
  servers.push(server)
  return (server.address() as AddressInfo).port
}

function close(server: Server): Promise<unknown> {
  return new Promise((resolve) => server.close(resolve))
}

afterEach(async () => {
  await Promise.all(servers.splice(0).map(close))
  vi.restoreAllMocks()
})

describe('isPortTaken', () => {
  it('detects a listening program and its absence', async () => {
    const port = await listen('127.0.0.1')
    expect(await isPortTaken('127.0.0.1', port)).toBe(true)

    await close(servers.pop()!)
    expect(await isPortTaken('127.0.0.1', port)).toBe(false)
  })
})

describe.each(['configureServer', 'configurePreviewServer'] as const)('port guard in %s', (hook) => {
  function guarded(isTaken = isPortTaken): Server {
    const httpServer = createServer()
    const configure = portGuardPlugin(isTaken)[hook] as unknown as (server: { httpServer: Server }) => void
    configure({ httpServer })
    return httpServer
  }

  function spyOnExit() {
    vi.spyOn(console, 'error').mockImplementation(() => {})
    return vi.spyOn(process, 'exit').mockImplementation(() => undefined as never)
  }

  it.each([
    ['127.0.0.1', '::1'],
    ['::1', '127.0.0.1'],
  ])('exits when another program holds the port on %s and the server binds %s', async (taken, bound) => {
    const exit = spyOnExit()
    const port = await listen(taken)

    await listen(bound, port, guarded())

    await vi.waitFor(() => expect(exit).toHaveBeenCalledWith(1), { timeout: 3000 })
    expect(console.error).toHaveBeenCalledWith(expect.stringContaining(`Port ${port} is already in use`))
  })

  it('keeps running when the other address is free', async () => {
    const exit = spyOnExit()
    const isTaken = vi.fn(isPortTaken)

    const port = await listen('::1', 0, guarded(isTaken))
    await vi.waitFor(() => expect(isTaken).toHaveBeenCalledWith('127.0.0.1', port))

    expect(await isTaken.mock.results[0]?.value).toBe(false)
    expect(exit).not.toHaveBeenCalled()
  })
})
