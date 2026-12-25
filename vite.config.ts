import react from '@vitejs/plugin-react'
import { defineConfig } from 'vitest/config'
import { cspPlugin } from './config/csp.ts'
import { portGuardPlugin } from './config/portGuard.ts'

const server = { host: 'localhost', strictPort: true }

export default defineConfig({
  plugins: [react(), cspPlugin(), portGuardPlugin()],
  server: { ...server, port: 5173 },
  preview: { ...server, port: 4173 },
  build: {
    // Inlined data: URLs would be blocked by the CSP.
    assetsInlineLimit: 0,
    // The polyfill uses fetch(), which connect-src 'none' forbids.
    modulePreload: { polyfill: false },
  },
  // The default pool loads Vitest twice when the shell's drive letter is lowercase (c:\).
  test: { pool: 'vmThreads' },
})
