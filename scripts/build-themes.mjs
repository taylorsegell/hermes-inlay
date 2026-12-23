// Turns each source file in themes/ into the theme's CSS file, and fails if a committed file is stale.
//
//   node scripts/build-themes.mjs           writes src/theme/themes/<name>.css, src/theme/themes/index.ts,
//                                           src/theme/themes/colors.ts and docs/theme-adjustments.md
//   node scripts/build-themes.mjs --check   writes nothing, and fails naming each theme whose file differs
//
// A source file is never changed. Every difference between it and the shipped theme comes from here:
//   1. the mapping below, from the source's names to the plugin's style variables,
//   2. the values the sources lack, read from scripts/theme-additions.json,
//   3. a lightness change for a color that is too faint on the theme's surface, and for a hover fill
//      that main text is too faint on. Only the first number of its oklch() value moves, and every
//      change is listed in docs/theme-adjustments.md.
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { contrast } from './lib/color.mjs'
import { parseColor } from './lib/css-color.mjs'
import { HERMES } from './lib/hermes-theme.mjs'
import { THEME_FOLDER, themeCss } from './lib/theme-css.mjs'

const args = process.argv.slice(2)
const checkOnly = args.includes('--check')
const root = resolve(args.find(arg => !arg.startsWith('--')) ?? fileURLToPath(new URL('..', import.meta.url)))
const here = dirname(fileURLToPath(import.meta.url))

const MODES = ['light', 'dark']
const TEXT_RATIO = 4.5
const MARK_RATIO = 3

// Source color → the variables that take it, and the least contrast it needs on the surface.
// A color with no ratio is a fill or a line, which carries no meaning on its own.
const COLORS = [
  ['card', ['--inlay-surface']],
  ['card-foreground', ['--inlay-ink'], TEXT_RATIO],
  ['muted-foreground', ['--inlay-ink-soft'], TEXT_RATIO],
  ['border', ['--inlay-line', '--inlay-line-strong']],
  ['accent', ['--inlay-hover']],
  ['primary', ['--inlay-accent'], MARK_RATIO],
  ['destructive', ['--inlay-bad'], MARK_RATIO],
  ...[1, 2, 3, 4, 5].map(n => [`chart-${n}`, [`--inlay-series-${n}`], MARK_RATIO])
]
// The values a source lacks: the names in scripts/theme-additions.json and the variables they set.
const ADDED = [
  ['good', '--inlay-good'],
  ['warn', '--inlay-warn'],
  ['series-6', '--inlay-series-6'],
  ['series-7', '--inlay-series-7'],
  ['series-8', '--inlay-series-8']
]

// Fonts are system stacks only. Nothing is bundled and nothing is fetched.
const STACKS = {
  'sans-serif': 'system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif',
  serif: 'ui-serif, Georgia, Cambria, "Times New Roman", Times, serif',
  monospace: 'ui-monospace, "SF Mono", Menlo, Consolas, "Liberation Mono", monospace'
}
// How much smaller the small corner is than the main one, as in the defaults.
const SMALL_CORNER = 0.4

/** The system stack for a source font list, by the generic family the list names. */
function stackFor(fonts) {
  const families = fonts.split(',').map(name => name.trim().toLowerCase())
  if (families.some(name => name === 'monospace' || name === 'ui-monospace')) return STACKS.monospace
  if (families.some(name => name === 'serif' || name === 'ui-serif')) return STACKS.serif
  return STACKS['sans-serif']
}

const OKLCH = /^oklch\(\s*([\d.]+)\s+([\d.]+)\s+([\d.]+)\s*\)$/

/**
 * `value` with only its lightness moved, by the smallest step that reaches `ratio` against `surface`.
 * Returns the value as it was when it already passes.
 */
function readable(value, surface, ratio, where) {
  const passes = text => contrast(parseColor(text), surface) >= ratio
  if (passes(value)) return value
  const found = OKLCH.exec(value)
  if (!found) throw new Error(`${where}: "${value}" is too faint and is not an oklch() color, so its lightness cannot be moved`)
  const [lightness, chroma, hue] = [Number(found[1]), found[2], found[3]]
  for (let step = 1; step <= 1000; step++) {
    for (const moved of [lightness - step / 1000, lightness + step / 1000]) {
      if (moved < 0 || moved > 1) continue
      const next = `oklch(${moved.toFixed(4)} ${chroma} ${hue})`
      if (passes(next)) return next
    }
  }
  throw new Error(`${where}: no lightness of "${value}" reaches ${ratio} to 1 on ${surface}`)
}

/** One mode of one theme as style variables, with a note for each color whose lightness was moved. */
function build(id, mode, source, added) {
  const where = `${id} ${mode}`
  const need = (set, key, from) => {
    if (typeof set?.[key] !== 'string') throw new Error(`${where}: ${from} has no "${key}"`)
    return set[key]
  }
  const values = {}
  const changes = []
  const surface = parseColor(need(source, 'card', `themes/${id}.json`))
  for (const [key, names, ratio] of COLORS) {
    const before = need(source, key, `themes/${id}.json`)
    const after = ratio ? readable(before, surface, ratio, `${where} ${key}`) : before
    if (after !== before) {
      changes.push({ id, mode, names, before, after, ratio, on: 'the surface', from: contrast(parseColor(before), surface), to: contrast(parseColor(after), surface) })
    }
    for (const name of names) values[name] = after
  }
  // A row or control under the pointer keeps its main text, so that text has to stay readable on the hover fill.
  const ink = parseColor(values['--inlay-ink'])
  const hover = values['--inlay-hover']
  const fill = readable(hover, ink, TEXT_RATIO, `${where} accent`)
  if (fill !== hover) {
    changes.push({ id, mode, names: ['--inlay-hover'], before: hover, after: fill, ratio: TEXT_RATIO, on: 'main text', from: contrast(parseColor(hover), ink), to: contrast(parseColor(fill), ink) })
    values['--inlay-hover'] = fill
  }
  // Two colors the sources have no key for follow the theme's own, so no Hermes color shows in a named theme.
  values['--inlay-surface-soft'] = 'color-mix(in srgb, var(--inlay-ink) 4%, transparent)'
  values['--inlay-focus'] = 'var(--inlay-accent)'
  for (const [key, name] of ADDED) {
    const value = need(added, key, 'scripts/theme-additions.json')
    const found = contrast(parseColor(value), surface)
    if (found < MARK_RATIO) {
      throw new Error(`${where}: the added "${key}" (${value}) has contrast ${found.toFixed(2)} to 1 on the surface, below ${MARK_RATIO} to 1`)
    }
    values[name] = value
  }
  const radius = /^([\d.]+)rem$/.exec(need(source, 'radius', `themes/${id}.json`))
  if (!radius) throw new Error(`${where}: radius "${source.radius}" is not a rem value`)
  values['--inlay-corner'] = `${Number(radius[1])}rem`
  values['--inlay-corner-small'] = `${Number((Number(radius[1]) * SMALL_CORNER).toFixed(4))}rem`
  values['--inlay-shadow'] = need(source, 'shadow', `themes/${id}.json`)
  const text = stackFor(need(source, 'font-sans', `themes/${id}.json`))
  values['--inlay-font-text'] = text
  values['--inlay-font-heading'] = text
  values['--inlay-font-number'] = stackFor(need(source, 'font-mono', `themes/${id}.json`))
  return { values, changes }
}

const sorted = values => Object.fromEntries(Object.entries(values).sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0)))

function adjustmentsPage(changes, count) {
  const rows = changes.map(
    change =>
      `| \`${change.id}\` | ${change.mode} | ${change.names.map(name => `\`${name}\``).join(', ')} | \`${change.before}\` | \`${change.after}\` | ` +
      `${change.on} | ${change.from.toFixed(2)} | ${change.to.toFixed(2)} | ${change.ratio} |`
  )
  return [
    '# Theme adjustments',
    '',
    'Written by `npm run themes`. Do not edit it by hand: `npm test` fails when it differs from what the script writes.',
    '',
    `A color that is too faint on its theme's surface has its lightness moved until it passes, and nothing else about it changes. ` +
      'Lightness is the first number in `oklch(lightness chroma hue)`, so the second and third numbers are the same before and after in every row. ' +
      'The move is the smallest one, in steps of 0.001, that reaches the ratio.',
    '',
    'Main text and quiet text need a contrast ratio of at least 4.5 to 1 against the surface. ' +
      'The accent, the error color and the chart series need at least 3 to 1. ' +
      'The fill under the pointer is measured against main text, which sits on it and needs 4.5 to 1.',
    '',
    `${changes.length} of the ${count * 2 * 10} checked values in ${count} themes were changed. Every other value is the one in the theme's file in \`themes/\`.`,
    '',
    '| Theme | Mode | Variable | Before | After | Measured against | Contrast before | Contrast after | Needed |',
    '| --- | --- | --- | --- | --- | --- | --- | --- | --- |',
    ...rows,
    ''
  ].join('\n')
}

const indexFile = ids =>
  [
    '// Written by `npm run themes`. Do not edit it by hand.',
    ...ids.map((id, i) => `import theme${i} from './${id}.css'`),
    '',
    '/** The CSS of every named theme. The Hermes theme has none. */',
    `export const themeStyles: string = [${ids.map((_, i) => `theme${i}`).join(', ')}].join('\\n')`,
    ''
  ].join('\n')

// The surface and accent of every theme as hex, for the settings page: it refuses an accent that is too
// faint on the surface, and shows the theme's own accent in the color picker. The Hermes theme takes
// its colors from the app, so it gets the stand-ins the contrast check uses.
const colorsFile = byTheme =>
  [
    '// Written by `npm run themes`. Do not edit it by hand.',
    '',
    "/** Each theme's board surface and accent in light and dark. The Hermes values stand in for the app's own. */",
    'export const THEME_COLORS = {',
    Object.entries(byTheme)
      .map(
        ([id, modes]) =>
          `  ${/^[a-z]+$/.test(id) ? id : `'${id}'`}: { ${MODES.map(mode => `${mode}: { surface: '${modes[mode].surface}', accent: '${modes[mode].accent}' }`).join(', ')} }`
      )
      .join(',\n'),
    '} as const',
    ''
  ].join('\n')

const sourceFolder = join(root, 'themes')
const ids = readdirSync(sourceFolder).filter(name => name.endsWith('.json')).map(name => name.replace(/\.json$/, '')).sort()
const additions = JSON.parse(readFileSync(join(here, 'theme-additions.json'), 'utf8'))

const files = {}
const colors = {
  hermes: Object.fromEntries(MODES.map(mode => [mode, { surface: HERMES[mode]['--ui-widget-surface-background'], accent: HERMES[mode]['--ui-accent'] }]))
}
const allChanges = []
const problems = []
for (const id of ids) {
  try {
    const source = JSON.parse(readFileSync(join(sourceFolder, `${id}.json`), 'utf8')).cssVars
    const built = Object.fromEntries(MODES.map(mode => [mode, build(id, mode, source?.[mode], additions[id]?.[mode])]))
    const { light, dark } = { light: built.light.values, dark: built.dark.values }
    // The dark rule holds only what differs from light.
    const darkOnly = Object.fromEntries(Object.entries(dark).filter(([name, value]) => light[name] !== value))
    files[join(THEME_FOLDER, `${id}.css`)] = { id, text: themeCss(id, { light: sorted(light), dark: sorted(darkOnly) }) }
    allChanges.push(...built.light.changes, ...built.dark.changes)
    colors[id] = Object.fromEntries(MODES.map(mode => [mode, { surface: parseColor(built[mode].values['--inlay-surface']), accent: parseColor(built[mode].values['--inlay-accent']) }]))
  } catch (error) {
    problems.push(error.message)
  }
}
for (const id of Object.keys(additions)) if (!ids.includes(id)) problems.push(`scripts/theme-additions.json names "${id}", which has no file in themes/`)
files[join(THEME_FOLDER, 'index.ts')] = { id: 'the list of themes', text: indexFile(ids) }
files[join(THEME_FOLDER, 'colors.ts')] = { id: 'the theme colors', text: colorsFile(colors) }
files[join('docs', 'theme-adjustments.md')] = { id: 'the adjustments page', text: adjustmentsPage(allChanges, ids.length) }

if (!problems.length) {
  for (const [path, { id, text }] of Object.entries(files)) {
    const full = join(root, path)
    if (checkOnly) {
      if (!existsSync(full)) problems.push(`${id}: ${path} is missing. Run npm run themes.`)
      else if (readFileSync(full, 'utf8') !== text) problems.push(`${id}: ${path} is out of date. Run npm run themes.`)
    } else {
      mkdirSync(dirname(full), { recursive: true })
      writeFileSync(full, text)
    }
  }
  if (checkOnly) {
    const folder = join(root, THEME_FOLDER)
    for (const name of existsSync(folder) ? readdirSync(folder) : []) {
      if (name.endsWith('.css') && !ids.includes(name.replace(/\.css$/, ''))) problems.push(`${name.replace(/\.css$/, '')}: ${join(THEME_FOLDER, name)} has no file in themes/`)
    }
  }
}

for (const problem of problems) console.error(problem)
if (!problems.length) {
  console.log(`${checkOnly ? 'Up to date' : 'Wrote'}: ${ids.length} themes, ${allChanges.length} adjusted values`)
}
process.exit(problems.length ? 1 : 0)
