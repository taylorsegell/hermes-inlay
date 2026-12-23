// Fails if text or a meaning-carrying color is hard to read on the board surface, in any theme or mode.
// Usage: node scripts/check-contrast.mjs [project-folder] [--all]
//
// It checks the Hermes theme and every theme file in src/theme/themes/, each in light and in dark:
//   - main text and quiet text need a contrast ratio of at least 4.5 to 1 against the surface,
//   - the accent, the good, warning and bad colors and series 1 to 8 need at least 3 to 1,
//   - in a theme that sets its own hover fill, main text needs at least 4.5 to 1 against that fill.
// A theme's values are the defaults in src/theme/tokens.css with the theme's own rule on top. The
// Hermes theme sets nothing, so it is checked with the stand-ins in scripts/lib/hermes-theme.mjs.
// A theme file must be in the shape scripts/lib/theme-css.mjs writes, with the same dark values in
// both of its dark rules. With --all, a theme named in src/theme/themes.ts that has no file fails too.
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { contrast } from './lib/color.mjs'
import { parseColor } from './lib/css-color.mjs'
import { HERMES } from './lib/hermes-theme.mjs'
import { readRules, readTheme, THEME_FOLDER } from './lib/theme-css.mjs'

const args = process.argv.slice(2)
const everyTheme = args.includes('--all')
const root = resolve(args.find(arg => !arg.startsWith('--')) ?? fileURLToPath(new URL('..', import.meta.url)))

const SURFACE = '--inlay-surface'
const WARNING = '--inlay-warn'
const TEXT = ['--inlay-ink', '--inlay-ink-soft']
const MARKS = ['--inlay-accent', '--inlay-good', WARNING, '--inlay-bad', ...Array.from({ length: 8 }, (_, i) => `--inlay-series-${i + 1}`)]
const MODES = ['light', 'dark']

const problems = []
const notes = []

const tokenRules = readRules(readFileSync(join(root, 'src', 'theme', 'tokens.css'), 'utf8'))
const merged = rules => Object.assign({}, ...rules.map(rule => rule.values))
// Hermes marks its dark mode with a `dark` class, and tokens.css keys the default dark series colors to it.
const defaults = {
  light: merged(tokenRules.filter(rule => !rule.selector.includes('.dark'))),
  dark: merged(tokenRules)
}
// The warning color is checked from the moment tokens.css defines it.
const checked = [...TEXT.map(name => [name, 4.5]), ...MARKS.map(name => [name, 3])].filter(
  ([name]) => name !== WARNING || WARNING in defaults.light
)
if (!(WARNING in defaults.light)) notes.push(`${WARNING} is not defined in tokens.css yet, so no warning color was checked`)

/** A variable's value with every var() it leans on followed to the end. */
function resolveValue(name, values, seen = []) {
  if (seen.includes(name)) throw new Error(`${name} refers to itself`)
  const value = values[name]
  if (value === undefined) throw new Error(`${name} is not set`)
  return value.replace(/var\(\s*(--[\w-]+)\s*\)/g, (_, inner) => resolveValue(inner, values, [...seen, name]))
}

function checkLook(theme, mode, own) {
  const values = { ...HERMES[mode], ...defaults[mode], ...own }
  const read = name => {
    try {
      return parseColor(resolveValue(name, values))
    } catch (error) {
      problems.push(`${theme} ${mode}: ${name}: ${error.message}`)
    }
  }
  const surface = read(SURFACE)
  if (!surface) return
  let lowest = Infinity
  for (const [name, least] of checked) {
    const color = read(name)
    if (!color) continue
    const ratio = contrast(color, surface)
    lowest = Math.min(lowest, ratio)
    if (ratio < least) {
      problems.push(`${theme} ${mode}: ${name} (${color}) has contrast ${ratio.toFixed(2)} to 1 on the surface (${surface}), below ${least} to 1`)
    }
  }
  // Main text stays on a row or control under the pointer. The Hermes theme takes its hover fill from the app.
  if ('--inlay-hover' in own) {
    const [ink, hover] = [read('--inlay-ink'), read('--inlay-hover')]
    if (ink && hover && contrast(ink, hover) < 4.5) {
      problems.push(`${theme} ${mode}: --inlay-ink (${ink}) has contrast ${contrast(ink, hover).toFixed(2)} to 1 on the hover fill (${hover}), below 4.5 to 1`)
    }
  }
  return lowest
}

const themes = [{ id: 'hermes', light: {}, dark: {} }]
const folder = join(root, THEME_FOLDER)
for (const file of existsSync(folder) ? readdirSync(folder).filter(name => name.endsWith('.css')).sort() : []) {
  const id = file.replace(/\.css$/, '')
  try {
    const theme = readTheme(readFileSync(join(folder, file), 'utf8'))
    if (theme.id !== id) throw new Error(`holds the theme "${theme.id}", so it must be named ${theme.id}.css`)
    if (JSON.stringify(theme.dark) !== JSON.stringify(theme.fallback)) {
      throw new Error('its two dark rules differ, so a dark system without a Hermes mode would get other colors')
    }
    themes.push(theme)
  } catch (error) {
    problems.push(`${id}: ${file} ${error.message}`)
  }
}

if (everyTheme) {
  const list = /THEMES = \[([^\]]+)\]/.exec(readFileSync(join(root, 'src', 'theme', 'themes.ts'), 'utf8'))?.[1] ?? ''
  const named = [...list.matchAll(/'([^']+)'/g)].map(found => found[1])
  for (const id of named) if (!themes.some(theme => theme.id === id)) problems.push(`${id}: has no file in ${THEME_FOLDER}`)
  for (const { id } of themes) if (!named.includes(id)) problems.push(`${id}: is not a theme named in src/theme/themes.ts`)
}

for (const theme of themes) {
  for (const mode of MODES) {
    const before = problems.length
    const lowest = checkLook(theme.id, mode, mode === 'dark' ? { ...theme.light, ...theme.dark } : theme.light)
    if (problems.length === before) console.log(`${theme.id} ${mode}: lowest contrast ${lowest.toFixed(2)} to 1`)
  }
}

for (const note of notes) console.log(`Note: ${note}`)
for (const problem of problems) console.error(problem)
if (!problems.length) console.log(`Text and colors pass in ${themes.length} ${themes.length === 1 ? 'theme' : 'themes'}, light and dark`)
process.exit(problems.length ? 1 : 0)
