// Checks that Hermes will accept desktop/plugin.js, and that it stays away from things a block never needs.
// Usage: node scripts/check-bundle.mjs [file]. HERMES_SOURCE names the hermes-agent checkout to check against.
import { existsSync, readFileSync } from 'node:fs'
import { homedir } from 'node:os'
import { fileURLToPath } from 'node:url'
import { build, transform } from 'esbuild'

const root = fileURLToPath(new URL('..', import.meta.url))
const file = process.argv[2] ?? `${root}desktop/plugin.js`
const source = readFileSync(file, 'utf8')
const ALLOWED = ['@hermes/plugin-sdk', 'react', 'react/jsx-runtime']
const problems = []

// 1. The real import list, read by a parser.
const { metafile } = await build({ entryPoints: [file], bundle: true, format: 'esm', external: ['*'], metafile: true, write: false, logLevel: 'error' })
for (const { imports } of Object.values(metafile.inputs)) {
  for (const { path } of imports) if (!ALLOWED.includes(path)) problems.push(`imports ${path}, which Hermes cannot load`)
}

// 2. Hermes's own scanner, taken from its source with every other import stubbed out.
const hermes = process.env.HERMES_SOURCE ?? `${homedir()}/.local/share/hermes-agent`
const loader = `${hermes}/apps/desktop/src/contrib/runtime-loader.ts`
if (!existsSync(loader)) {
  console.warn(`Skipped Hermes's own import scan: ${loader} not found. Set HERMES_SOURCE to run it.`)
} else {
  const { code } = await transform(`${readFileSync(loader, 'utf8')}\nexport { unsupportedImports as scan }`, { loader: 'ts', format: 'cjs' })
  const stub = new Proxy(function () {}, {
    get: (_, key) => (key === Symbol.toPrimitive ? () => '' : stub),
    apply: () => stub,
    construct: () => stub
  })
  const sdk = new Proxy({}, { get: (_, key) => (key === 'sdkImportMap' ? () => Object.fromEntries(ALLOWED.map(name => [name, name])) : stub) })
  const loaded = { exports: {} }
  new Function('require', 'module', 'exports', code)(() => sdk, loaded, loaded.exports)
  const { scan } = loaded.exports
  // Prove the scanner still works before trusting its answer.
  if (scan('import x from "left-pad"').join() !== 'left-pad') throw new Error(`${loader}: the import scanner has changed`)
  for (const name of scan(source)) problems.push(`Hermes would refuse its import of ${name}`)
}

// 3. Calls a block never needs.
const BANNED = {
  'window.hermesDesktop': /hermesDesktop/,
  eval: /\beval\s*\(/,
  'new Function': /\bnew\s+Function\b/,
  'network calls': /\b(?:fetch|XMLHttpRequest|WebSocket|EventSource|sendBeacon)\s*\(/,
  'raw HTML': /dangerouslySetInnerHTML|\b(?:inner|outer)HTML\b|insertAdjacentHTML/,
  'browser storage': /\b(?:localStorage|sessionStorage|indexedDB)\b/
}
for (const [name, pattern] of Object.entries(BANNED)) if (pattern.test(source)) problems.push(`uses ${name}`)

const kb = Math.round(Buffer.byteLength(source) / 1024)
if (kb > 1024) problems.push(`is ${kb} KB, over the 1 MB limit of Hermes's install scan`)

for (const problem of problems) console.error(`${file} ${problem}`)
if (!problems.length) console.log(`desktop/plugin.js is fine (${kb} KB)`)
process.exit(problems.length ? 1 : 0)
