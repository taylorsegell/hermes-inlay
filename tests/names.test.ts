// @vitest-environment node
import { spawnSync } from 'node:child_process'
import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { expect, it } from 'vitest'

// Written in two parts so this file passes the check it tests.
const OLD = ['-blocks', '_blocks', ' Blocks'].map(end => `hx${end}`)

function check(files: Record<string, string>) {
  const folder = mkdtempSync(join(tmpdir(), 'inlay-'))
  for (const [name, text] of Object.entries(files)) {
    mkdirSync(join(folder, name, '..'), { recursive: true })
    writeFileSync(join(folder, name), text)
  }
  const { status, stderr } = spawnSync('node', ['scripts/check-names.mjs', folder], { encoding: 'utf8' })
  return { status, stderr }
}

it('passes a folder that only uses the new name', () => {
  expect(check({ 'src/name.ts': "export const PLUGIN_ID = 'hermes-inlay'" })).toMatchObject({ status: 0 })
})

it.each(OLD)('fails on %s and names the file', old => {
  const { status, stderr } = check({ 'src/core/load.ts': `first line\nconst name = '${old}'` })
  expect(status).toBe(1)
  expect(stderr).toContain(`${join('src', 'core', 'load.ts')}:2`)
})

it('leaves the OpenSpec history and the review notes alone', () => {
  expect(check({ 'openspec/changes/a/design.md': OLD[0]!, 'docs/review/a/note.md': OLD[2]! })).toMatchObject({ status: 0 })
})
