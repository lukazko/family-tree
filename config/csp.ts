import type { Plugin } from 'vite'

export const buildCsp =
  "default-src 'self'; connect-src 'none'; script-src 'self'; object-src 'none'; base-uri 'none'; form-action 'none'"

// Dev server only: Fast Refresh injects an inline script, Vite injects <style> tags
// and hot reload needs a same-origin WebSocket.
export const devCsp =
  "default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; connect-src 'self'; object-src 'none'; base-uri 'none'; form-action 'none'"

// A meta CSP only governs what follows it, so it must be the first element of <head>.
export function injectCsp(html: string, csp: string): string {
  const head = '<head>'
  if (!html.includes(head)) {
    throw new Error('Cannot inject CSP: <head> not found in index.html')
  }
  // Written as text because Vite's tag descriptors would entity-encode the quotes.
  return html.replace(head, `${head}\n    <meta http-equiv="Content-Security-Policy" content="${csp}" />`)
}

export function cspPlugin(): Plugin {
  return {
    name: 'rodokmen-csp',
    transformIndexHtml: {
      // Run after other plugins so nothing gets injected above the policy.
      order: 'post',
      handler: (html, context) => injectCsp(html, context.server ? devCsp : buildCsp),
    },
  }
}
