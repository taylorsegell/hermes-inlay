// @vitest-environment node
import { spawnSync } from 'node:child_process'
import { mkdtempSync, readFileSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { expect, it } from 'vitest'

const TOKENS = readFileSync('src/theme/tokens.css', 'utf8')

function check(css?: string) {
  const args = ['scripts/check-palette.mjs']
  if (css !== undefined) {
    const file = join(mkdtempSync(join(tmpdir(), 'inlay-')), 'tokens.css')
    writeFileSync(file, css)
    args.push(file)
  }
  const { status, stderr, stdout } = spawnSync('node', args, { encoding: 'utf8' })
  return { status, stderr, stdout }
}

/** The real file with one series color replaced in the light rule (first match) or the dark rule (second). */
function withSeries(number: number, color: string, mode: 'light' | 'dark') {
  let seen = 0
  return TOKENS.replace(new RegExp(`(--inlay-series-${number}:\\s*)#[0-9a-f]{6}`, 'g'), (all, start: string) =>
    seen++ === (mode === 'light' ? 0 : 1) ? `${start}${color}` : all
  )
}

it('passes the default series colors in light and dark', () => {
  const { status, stderr, stdout } = check()
  expect(stderr).toBe('')
  expect(status).toBe(0)
  expect(stdout).toContain('light:')
  expect(stdout).toContain('dark:')
})

it('has eight series colors in each mode', () => {
  expect(TOKENS.match(/--inlay-series-[1-8]:\s*#[0-9a-f]{6};/g)).toHaveLength(16)
})

it('fails a color that is too faint on the light surface', () => {
  const { status, stderr } = check(withSeries(6, '#f3d35c', 'light'))
  expect(status).toBe(1)
  expect(stderr).toMatch(/light: series 6 \(#f3d35c\) has contrast [\d.]+ to 1 on #fdfdfd, below 3 to 1/)
})

it('fails a color that is too faint on the dark surface', () => {
  const { status, stderr } = check(withSeries(1, '#1b2a6b', 'dark'))
  expect(status).toBe(1)
  expect(stderr).toMatch(/dark: series 1 \(#1b2a6b\) has contrast/)
})

it('fails a red and a green of the same weight, which protan and deutan vision cannot tell apart', () => {
  const { status, stderr } = check(withSeries(2, '#c8442c', 'light').replace(/(--inlay-series-3:\s*)#[0-9a-f]{6}/, '$1#6f7f1e'))
  expect(status).toBe(1)
  expect(stderr).toMatch(/light: series 2 \(#c8442c\) and 3 \(#6f7f1e\) are [\d.]+ apart with (protan|deutan) vision, below 8/)
})

it('fails two series that are nearly the same color', () => {
  const { status, stderr } = check(withSeries(5, '#2a5cf5', 'light'))
  expect(status).toBe(1)
  expect(stderr).toContain('with usual vision, below 15')
})

it('fails when a series color is missing or not a hex color', () => {
  const { status, stderr } = check(TOKENS.replace(/--inlay-series-8:\s*#[0-9a-f]{6};/, '--inlay-series-8: var(--ui-green);'))
  expect(status).toBe(1)
  expect(stderr).toContain('light: series 8 must be set to a six-digit hex color')
})
