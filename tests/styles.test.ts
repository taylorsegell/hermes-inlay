// @vitest-environment node
import { spawnSync } from 'node:child_process'
import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { expect, it } from 'vitest'

function check(files: Record<string, string>) {
  const folder = mkdtempSync(join(tmpdir(), 'inlay-'))
  for (const [name, text] of Object.entries(files)) {
    mkdirSync(join(folder, name, '..'), { recursive: true })
    writeFileSync(join(folder, name), text)
  }
  const { status, stderr } = spawnSync('node', ['scripts/check-styles.mjs', folder], { encoding: 'utf8' })
  return { status, stderr }
}

const block = (declaration: string) => `.inlay.inlay.inlay {\n  .inlay-sample {\n    ${declaration}\n  }\n}\n`
const SAMPLE = join('src', 'blocks', 'sample', 'sample.css')

it('passes the styles in this project', () => {
  const { status, stderr } = spawnSync('node', ['scripts/check-styles.mjs'], { encoding: 'utf8' })
  expect(stderr).toBe('')
  expect(status).toBe(0)
})

it('passes values that come from variables, and layout values', () => {
  const css = block(
    [
      'display: grid;',
      'grid-template-columns: repeat(auto-fit, minmax(7rem, 1fr));',
      'height: 3.25rem;',
      'line-height: 1.2;',
      'margin: var(--inlay-space-3) 0;',
      'padding: calc(var(--inlay-space-2) * 2) auto;',
      'border: var(--inlay-border-width) solid var(--inlay-line);',
      'border-radius: var(--inlay-corner);',
      'box-shadow: var(--inlay-shadow);',
      'background: color-mix(in srgb, var(--inlay-accent) 12%, transparent);',
      'font-family: var(--inlay-font-number, inherit);',
      'color: var(--inlay-series-1);'
    ].join('\n    ')
  )
  expect(check({ [SAMPLE]: css })).toMatchObject({ status: 0, stderr: '' })
})

it.each([
  ['color: #1c1c1e;', 'a fixed color'],
  ['background: rgb(0 0 0 / 0.2);', 'a fixed color'],
  ['color: red;', 'the fixed color "red"'],
  ['--local-ink: oklch(0.5 0.1 20);', 'a fixed color'],
  ['border: 1px solid var(--inlay-line);', 'a fixed border'],
  ['border-top-width: 2px;', 'a fixed border'],
  ['border-radius: 4px;', 'a fixed corner'],
  ['box-shadow: 0 1px 2px var(--inlay-line);', 'a fixed shadow'],
  ['font-family: Georgia, serif;', 'a fixed font'],
  ['font-size: 14px;', 'a fixed type value'],
  ['text-transform: uppercase;', 'a fixed type value'],
  ['padding: 12px var(--inlay-space-2);', 'fixed spacing'],
  ['gap: 0.5rem;', 'fixed spacing']
])('fails on %s and names the file and line', (declaration, reason) => {
  const { status, stderr } = check({ [SAMPLE]: block(declaration) })
  expect(status).toBe(1)
  expect(stderr).toContain(`${SAMPLE}:3 `)
  expect(stderr).toContain(reason)
})

it('checks the shared styles too, but not the file that defines the variables', () => {
  const tokens = '.inlay.inlay.inlay {\n  --inlay-series-1: #2457fc;\n  --inlay-border-width: 1px;\n}\n'
  expect(check({ [join('src', 'theme', 'tokens.css')]: tokens })).toMatchObject({ status: 0 })
  const { status, stderr } = check({ [join('src', 'theme', 'base.css')]: '.inlay.inlay.inlay {\n  border: 1px solid var(--inlay-line);\n}\n' })
  expect(status).toBe(1)
  expect(stderr).toContain(`${join('src', 'theme', 'base.css')}:2 `)
})

it('does not count a value inside a comment', () => {
  expect(check({ [SAMPLE]: block('/* was color: #fff; */ color: var(--inlay-ink);') })).toMatchObject({ status: 0 })
})
