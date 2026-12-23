// @vitest-environment node
import { spawnSync } from 'node:child_process'
import { mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { expect, it } from 'vitest'
import { parseColor } from '../scripts/lib/css-color.mjs'
import { themeCss } from '../scripts/lib/theme-css.mjs'

const TOKENS = readFileSync('src/theme/tokens.css', 'utf8')
type Values = Record<string, string>

// A whole theme with invented values that pass in both modes.
const LIGHT: Values = {
  '--inlay-surface': '#ffffff',
  '--inlay-ink': '#111111',
  '--inlay-ink-soft': '#555555',
  '--inlay-accent': 'oklch(0.5 0.2 260)',
  '--inlay-good': '#1f7a4c',
  '--inlay-bad': '#c0392b',
  ...Object.fromEntries(Array.from({ length: 8 }, (_, i) => [`--inlay-series-${i + 1}`, '#555555']))
}
const DARK: Values = {
  '--inlay-surface': '#101010',
  '--inlay-ink': '#f0f0f0',
  '--inlay-ink-soft': '#aaaaaa',
  '--inlay-accent': 'oklch(0.75 0.15 260)',
  '--inlay-good': '#4cc38a',
  '--inlay-bad': '#f0736a',
  ...Object.fromEntries(Array.from({ length: 8 }, (_, i) => [`--inlay-series-${i + 1}`, '#aaaaaa']))
}

/** Runs the check on a pretend project holding `tokens` and the given theme files. */
function check(themes: Record<string, string> = {}, tokens = TOKENS, extra: string[] = []) {
  const folder = mkdtempSync(join(tmpdir(), 'inlay-'))
  mkdirSync(join(folder, 'src', 'theme', 'themes'), { recursive: true })
  writeFileSync(join(folder, 'src', 'theme', 'tokens.css'), tokens)
  writeFileSync(join(folder, 'src', 'theme', 'themes.ts'), readFileSync('src/theme/themes.ts', 'utf8'))
  for (const [name, css] of Object.entries(themes)) writeFileSync(join(folder, 'src', 'theme', 'themes', name), css)
  const { status, stderr, stdout } = spawnSync('node', ['scripts/check-contrast.mjs', folder, ...extra], { encoding: 'utf8' })
  return { status, stderr, stdout }
}

it('passes the Hermes theme in light and dark', () => {
  const { status, stderr, stdout } = spawnSync('node', ['scripts/check-contrast.mjs'], { encoding: 'utf8' })
  expect(stderr).toBe('')
  expect(status).toBe(0)
  expect(stdout).toMatch(/hermes light: lowest contrast [\d.]+ to 1/)
  expect(stdout).toMatch(/hermes dark: lowest contrast [\d.]+ to 1/)
})

it('passes every theme file in this project', () => {
  // The same run as above: it reads src/theme/themes/ and fails on any theme or mode that is too faint.
  expect(spawnSync('node', ['scripts/check-contrast.mjs'], { encoding: 'utf8' }).stdout).toMatch(/Text and colors pass in \d+ themes?, light and dark/)
})

it('passes a theme whose colors are strong enough, written as hex or oklch', () => {
  const { status, stderr, stdout } = check({ 'mono.css': themeCss('mono', { light: LIGHT, dark: DARK }) })
  expect(stderr).toBe('')
  expect(status).toBe(0)
  expect(stdout).toContain('mono light: lowest contrast')
  expect(stdout).toContain('mono dark: lowest contrast')
  expect(stdout).toContain('Text and colors pass in 2 themes, light and dark')
})

it.each([
  ['quiet text', 'light', '--inlay-ink-soft', '#8a8a8a', 4.5],
  ['main text', 'dark', '--inlay-ink', '#6a6a6a', 4.5],
  ['the accent', 'light', '--inlay-accent', 'oklch(0.9 0.1 100)', 3],
  ['the good color', 'dark', '--inlay-good', '#1f4a30', 3],
  ['the bad color', 'light', '--inlay-bad', '#f4b0a8', 3],
  ['the warning color', 'dark', '--inlay-warn', '#4a3a10', 3],
  ['a series color', 'light', '--inlay-series-6', '#f3d35c', 3],
  ['a series color', 'dark', '--inlay-series-2', '#3a3a3a', 3]
] as const)('fails on a deliberate low-contrast pair: %s in %s', (_, mode, name, color, least) => {
  const modes = { light: { ...LIGHT }, dark: { ...DARK } }
  modes[mode][name] = color
  const { status, stderr } = check({ 'mono.css': themeCss('mono', modes) })
  expect(status).toBe(1)
  const hex = parseColor(color)
  expect(stderr).toContain(`mono ${mode}: ${name} (${hex}) has contrast `)
  expect(stderr).toContain(`below ${least} to 1`)
  // Only the one pair is reported, and the other mode still passes.
  expect(stderr.trim().split('\n')).toHaveLength(1)
})

it('holds text to 4.5 to 1 and colors to 3 to 1', () => {
  // #808080 on white is 3.95 to 1: enough for a series color, not for text.
  const series = check({ 'mono.css': themeCss('mono', { light: { ...LIGHT, '--inlay-series-1': '#808080' }, dark: DARK }) })
  expect(series.status).toBe(0)
  const text = check({ 'mono.css': themeCss('mono', { light: { ...LIGHT, '--inlay-ink-soft': '#808080' }, dark: DARK }) })
  expect(text.stderr).toMatch(/mono light: --inlay-ink-soft \(#808080\) has contrast 3\.95 to 1 on the surface \(#ffffff\), below 4\.5 to 1/)
})

it('fails the Hermes theme when a default color is too faint', () => {
  const { status, stderr } = check({}, TOKENS.replace('--inlay-series-6: #b08505', '--inlay-series-6: #f3d35c'))
  expect(status).toBe(1)
  expect(stderr).toMatch(/hermes light: --inlay-series-6 \(#f3d35c\) has contrast [\d.]+ to 1/)
})

it('checks a value a theme leaves alone against the surface that theme sets', () => {
  // The default good color is the Hermes green, which is too faint on this dark green surface.
  const light: Values = { ...LIGHT, '--inlay-surface': '#1f6a50', '--inlay-ink': '#ffffff', '--inlay-ink-soft': '#ffffff' }
  delete light['--inlay-good']
  const { status, stderr } = check({ 'mono.css': themeCss('mono', { light, dark: DARK }) })
  expect(status).toBe(1)
  expect(stderr).toContain('mono light: --inlay-good (#1f8a65)')
})

it('uses the light value in dark when the dark rule does not set one', () => {
  const dark: Values = { ...DARK }
  delete dark['--inlay-ink']
  const { status, stderr } = check({ 'mono.css': themeCss('mono', { light: LIGHT, dark }) })
  expect(status).toBe(1)
  expect(stderr).toContain('mono dark: --inlay-ink (#111111)')
})

it('fails when the two dark rules of a theme differ', () => {
  const css = themeCss('mono', { light: LIGHT, dark: DARK })
  const at = css.lastIndexOf('--inlay-ink: #f0f0f0')
  const { status, stderr } = check({ 'mono.css': `${css.slice(0, at)}--inlay-ink: #efefef${css.slice(at + 20)}` })
  expect(status).toBe(1)
  expect(stderr).toContain('mono: mono.css its two dark rules differ')
})

it('fails on a file that is not in the shape of a theme, or is named for another theme', () => {
  const css = themeCss('mono', { light: LIGHT, dark: DARK })
  expect(check({ 'graphite.css': css }).stderr).toContain('graphite: graphite.css holds the theme "mono"')
  expect(check({ 'mono.css': `${css}\n.inlay { color: red; }` }).stderr).toContain('mono: mono.css every rule must be for one theme')
  expect(check({ 'mono.css': css.split('@media')[0]! }).stderr).toContain('must hold a light rule, a dark rule and the dark rule again')
})

it('fails on a color it cannot read, and names it', () => {
  const { status, stderr } = check({ 'mono.css': themeCss('mono', { light: { ...LIGHT, '--inlay-accent': 'rgb(0 0 0 / 0.2)' }, dark: DARK }) })
  expect(status).toBe(1)
  expect(stderr).toContain('mono light: --inlay-accent: "rgb(0 0 0 / 0.2)" is not a solid hex or oklch() color')
})

it('checks the warning color, and says so when tokens.css does not define one', () => {
  expect(check().stdout).not.toContain('Note:')
  const pale = check({}, TOKENS.replace('--inlay-warn: #a16207;', '--inlay-warn: #fff3c4;'))
  expect(pale.status).toBe(1)
  expect(pale.stderr).toContain('hermes light: --inlay-warn (#fff3c4)')
  const without = check({}, TOKENS.replace(/^\s*--inlay-warn:.*\n/gm, ''))
  expect(without.status).toBe(0)
  expect(without.stdout).toContain('Note: --inlay-warn is not defined in tokens.css yet')
})

it('fails when main text is hard to read on a hover fill the theme sets', () => {
  // A dark rule that leaves the hover fill alone would get the light one, so both modes set it here.
  const dark = { ...DARK, '--inlay-hover': '#222222' }
  const faint = check({ 'mono.css': themeCss('mono', { light: { ...LIGHT, '--inlay-hover': '#555555' }, dark }) })
  expect(faint.status).toBe(1)
  expect(faint.stderr).toMatch(/mono light: --inlay-ink \(#111111\) has contrast [\d.]+ to 1 on the hover fill \(#555555\), below 4\.5 to 1/)
  expect(faint.stderr.trim().split('\n')).toHaveLength(1)
  expect(check({ 'mono.css': themeCss('mono', { light: { ...LIGHT, '--inlay-hover': '#eeeeee' }, dark }) }).status).toBe(0)
})

it('with --all, fails while a named theme has no file', () => {
  const { status, stderr } = check({ 'mono.css': themeCss('mono', { light: LIGHT, dark: DARK }) }, TOKENS, ['--all'])
  expect(status).toBe(1)
  expect(stderr).toContain('claymorphism: has no file in src/theme/themes')
  expect(stderr).not.toContain('mono: has no file')
  expect(stderr).not.toContain('hermes: has no file')
  expect(stderr.trim().split('\n')).toHaveLength(11)
})

it('reads the colors the themes use', () => {
  const read = parseColor
  expect(read('oklch(0.5555 0 0)')).toBe('#737373')
  expect(read('oklch(1.0000 0 0)')).toBe('#ffffff')
  expect(read('oklch(0.7022 0.1892 22.2279)')).toBe('#ff6467')
  expect(read(' #ABC ')).toBe('#aabbcc')
  expect(() => read('red')).toThrow('not a solid hex or oklch() color')
})
