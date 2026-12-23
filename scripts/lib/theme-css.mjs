// The one shape every theme's CSS takes, and the reader that takes it apart again.
//
// A theme is three rules that set style variables on a board whose root carries the theme's name:
// the light values, the dark values for when Hermes marks its page as dark, and the same dark values
// for when Hermes gives no mode and the system is dark. Nothing outside a board is matched.

export const THEME_FOLDER = 'src/theme/themes'
export const MODE_ATTRIBUTE = 'data-hermes-mode'

// `:root:root` lifts every theme rule above the default dark series colors in tokens.css.
const board = (id, root = '') => `:root:root${root} .inlay.inlay.inlay[data-inlay-theme='${id}']`

const lines = (values, indent) =>
  Object.entries(values)
    .map(([name, value]) => `${indent}${name}: ${value};\n`)
    .join('')

/** The CSS for one theme. `light` and `dark` map variable names such as `--inlay-surface` to values. */
export function themeCss(id, { light, dark }) {
  if (!/^[a-z][a-z-]*$/.test(id)) throw new Error(`"${id}" is not a theme name`)
  for (const name of [...Object.keys(light), ...Object.keys(dark)]) {
    if (!/^--inlay-[a-z0-9-]+$/.test(name)) throw new Error(`${id}: "${name}" is not a style variable`)
  }
  return (
    `${board(id)} {\n${lines(light, '  ')}}\n\n` +
    `${board(id, `[${MODE_ATTRIBUTE}='dark']`)} {\n${lines(dark, '  ')}}\n\n` +
    `@media (prefers-color-scheme: dark) {\n  ${board(id, `:not([${MODE_ATTRIBUTE}])`)} {\n${lines(dark, '    ')}  }\n}\n`
  )
}

/** Every rule in a stylesheet as { selector, media, values }. Enough CSS for the files in this project. */
export function readRules(css, media = '') {
  const text = css.replace(/\/\*[\s\S]*?\*\//g, '')
  const rules = []
  let at = 0
  while (at < text.length) {
    const open = text.indexOf('{', at)
    if (open < 0) break
    let depth = 1
    let close = open + 1
    while (close < text.length && depth) {
      if (text[close] === '{') depth += 1
      if (text[close] === '}') depth -= 1
      close += 1
    }
    const selector = text.slice(at, open).trim()
    const body = text.slice(open + 1, close - 1)
    if (selector.startsWith('@media')) rules.push(...readRules(body, selector.slice(6).trim()))
    else {
      const values = Object.fromEntries([...body.matchAll(/(--[\w-]+)\s*:\s*([^;{}]+);/g)].map(found => [found[1], found[2].trim()]))
      rules.push({ selector, media, values })
    }
    at = close
  }
  return rules
}

/**
 * One theme file as { id, light, dark, fallback }, where `fallback` holds the dark values used when
 * Hermes gives no mode. Throws when the file is not in the shape `themeCss` writes.
 */
export function readTheme(css) {
  const rules = readRules(css)
  const ids = new Set(rules.map(rule => /\[data-inlay-theme='([^']+)'\]/.exec(rule.selector)?.[1]))
  const [id] = ids
  if (ids.size !== 1 || !id) throw new Error('every rule must be for one theme')
  const find = (root, media) => rules.filter(rule => rule.selector === board(id, root) && rule.media === media)
  const [light, dark, fallback] = [
    find('', ''),
    find(`[${MODE_ATTRIBUTE}='dark']`, ''),
    find(`:not([${MODE_ATTRIBUTE}])`, '(prefers-color-scheme: dark)')
  ]
  if (rules.length !== 3 || light.length !== 1 || dark.length !== 1 || fallback.length !== 1) {
    throw new Error('must hold a light rule, a dark rule and the dark rule again for a dark system')
  }
  return { id, light: light[0].values, dark: dark[0].values, fallback: fallback[0].values }
}
