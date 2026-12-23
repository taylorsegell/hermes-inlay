// @vitest-environment node
import { spawnSync } from 'node:child_process'
import { mkdtempSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { expect, it } from 'vitest'

function check(source: string) {
  const file = join(mkdtempSync(join(tmpdir(), 'inlay-')), 'plugin.js')
  writeFileSync(file, source)
  const { status, stderr } = spawnSync('node', ['scripts/check-bundle.mjs', file], { encoding: 'utf8' })
  return { status, stderr }
}

it('accepts the three imports Hermes supplies', () => {
  const source = 'import { jsx } from "react/jsx-runtime"; import { Button } from "@hermes/plugin-sdk"; export default () => jsx(Button, {})'
  expect(check(source)).toMatchObject({ status: 0 })
})
it.each([
  ['import { createRoot } from "react-dom/client"; export default createRoot', 'react-dom/client'],
  ['export default eval("1")', 'uses eval'],
  ['export default () => fetch("https://example.com")', 'network calls'],
  ['export default window.hermesDesktop', 'hermesDesktop']
])('refuses %s', (source, reason) => {
  const { status, stderr } = check(source)
  expect(status).toBe(1)
  expect(stderr).toContain(reason)
})
