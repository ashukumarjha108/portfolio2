// Prerender the app to static HTML after `vite build` + `vite build --ssr`.
// Writes dist/index.html with the rendered markup, and dist/_headers with a
// Content-Security-Policy whose script hashes match the inline scripts exactly.
import { readFile, writeFile, rm } from 'node:fs/promises'
import { createHash } from 'node:crypto'
import { pathToFileURL } from 'node:url'
import { resolve } from 'node:path'

const dist = resolve('dist')
const ssrEntry = pathToFileURL(resolve('dist-ssr/entry-server.js')).href
const { render } = await import(ssrEntry)

const template = await readFile(`${dist}/index.html`, 'utf8')
if (!template.includes('<!--app-html-->')) throw new Error('placeholder <!--app-html--> not found in dist/index.html')
const html = template.replace('<!--app-html-->', render())
await writeFile(`${dist}/index.html`, html)

// hash every inline executable script so the CSP can allow exactly those
const hashes = [...html.matchAll(/<script(?![^>]*\bsrc=)(?![^>]*application\/ld\+json)[^>]*>([\s\S]*?)<\/script>/g)].map(
  (m) => `'sha256-${createHash('sha256').update(m[1]).digest('base64')}'`,
)
const csp = [
  "default-src 'self'",
  `script-src 'self' ${hashes.join(' ')}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data:",
  "font-src 'self'",
  "connect-src 'self'",
  "frame-ancestors 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "object-src 'none'",
].join('; ')
await writeFile(`${dist}/_headers`, `/*\n  Content-Security-Policy: ${csp}\n`)
await rm(resolve('dist-ssr'), { recursive: true, force: true })
console.log(`prerendered dist/index.html (${(html.length / 1024).toFixed(1)} KB), CSP with ${hashes.length} script hash(es)`)
