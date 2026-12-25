import { connect } from 'node:net'
import type { Server } from 'node:net'
import type { Plugin } from 'vite'

// "localhost" is two addresses (127.0.0.1 and ::1). Binding one of them succeeds even when
// another program holds the same port on the other, so strictPort alone does not notice.
const otherLoopback: Record<string, string> = { '127.0.0.1': '::1', '::1': '127.0.0.1' }

export function isPortTaken(host: string, port: number): Promise<boolean> {
  return new Promise((resolve) => {
    const socket = connect({ host, port })
    const finish = (taken: boolean) => {
      socket.destroy()
      resolve(taken)
    }
    socket.once('connect', () => finish(true))
    socket.once('error', () => finish(false))
    socket.setTimeout(1000, () => finish(false))
  })
}

// Checked only once listening: a check in configureServer would hit our own previous server
// when Vite restarts after a config change.
function guard(httpServer: Pick<Server, 'once' | 'address'> | null, isTaken: typeof isPortTaken): void {
  httpServer?.once('listening', () => {
    const bound = httpServer.address()
    if (!bound || typeof bound === 'string') return
    const other = otherLoopback[bound.address]
    if (!other) return

    void isTaken(other, bound.port).then((taken) => {
      if (!taken) return
      console.error(`Error: Port ${bound.port} is already in use (on ${other}). Stop the other program first.`)
      process.exit(1)
    })
  })
}

export function portGuardPlugin(isTaken = isPortTaken): Plugin {
  return {
    name: 'rodokmen-port-guard',
    configureServer: (server) => guard(server.httpServer, isTaken),
    configurePreviewServer: (server) => guard(server.httpServer, isTaken),
  }
}
