// Writes schema/blocks.json, the Python half's copy of the block definitions. `--check` only compares.
// It also writes fixtures/nested/blocks.json, the same file with the test-only container added, which
// the nesting tests of both languages use.
import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { dirname } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { build } from 'esbuild'

const root = fileURLToPath(new URL('..', import.meta.url))
const TARGETS = [
  ['src/core/json-schema.ts', 'schema/blocks.json'],
  ['tests/nested/schema.ts', 'fixtures/nested/blocks.json']
]
const cache = `${root}node_modules/.cache/hermes-inlay`
mkdirSync(cache, { recursive: true })
let stale = false

for (const [i, [source, written]] of TARGETS.entries()) {
  const file = `${cache}/json-schema-${process.pid}-${i}.mjs`
  // Zod is bundled in, so each file gets its own copy and the two never share Zod's list of named schemas.
  await build({
    entryPoints: [`${root}${source}`],
    bundle: true,
    format: 'esm',
    platform: 'node',
    jsx: 'automatic',
    loader: { '.css': 'text' },
    external: ['react', 'react/jsx-runtime'],
    alias: { '@hermes/plugin-sdk': `${root}tests/sdk-stub.tsx` },
    outfile: file,
    logLevel: 'error'
  })
  const { pythonSchema } = await import(pathToFileURL(file).href)
  rmSync(file)
  const json = `${JSON.stringify(pythonSchema(), null, 2)}\n`
  const target = `${root}${written}`

  if (process.argv.includes('--check')) {
    let current = ''
    try {
      current = readFileSync(target, 'utf8')
    } catch {}
    if (current !== json) {
      console.error(`${written} is out of date. Run: npm run schema`)
      stale = true
    }
  } else {
    mkdirSync(dirname(target), { recursive: true })
    writeFileSync(target, json)
  }
}
process.exit(stale ? 1 : 0)
