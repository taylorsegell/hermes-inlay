// Fails if a block's styles hold a fixed visual value, and names the file and line.
// Usage: node scripts/check-styles.mjs [folder]
//
// Every color, font, type size, border, corner, shadow and spacing value has to come from a variable
// in src/theme/tokens.css, so a theme can restyle every block from that one file. Layout values such
// as grid tracks, widths, heights and line heights are left alone. The check reads every .css file
// under src/blocks/ and src/theme/, except tokens.css where the values are defined and the theme
// files in src/theme/themes/, which give those same variables other values. The theme files are
// written by scripts/build-themes.mjs and only ever set variables: scripts/lib/theme-css.mjs refuses
// anything else, and the contrast check reads every value in them.
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { join, relative, sep } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = process.argv[2] ?? fileURLToPath(new URL('..', import.meta.url))
const TOKENS = join('src', 'theme', 'tokens.css')
const THEMES = join('src', 'theme', 'themes')

const COLOR_FUNCTION = /(?<![\w-])(rgba?|hsla?|hwb|lab|lch|oklab|oklch|color)\(/i
const HEX = /#[0-9a-f]{3,8}\b/i
const NAMED = new Set(
  `aliceblue antiquewhite aqua aquamarine azure beige bisque black blanchedalmond blue blueviolet brown burlywood
  cadetblue chartreuse chocolate coral cornflowerblue cornsilk crimson cyan darkblue darkcyan darkgoldenrod darkgray
  darkgreen darkgrey darkkhaki darkmagenta darkolivegreen darkorange darkorchid darkred darksalmon darkseagreen
  darkslateblue darkslategray darkslategrey darkturquoise darkviolet deeppink deepskyblue dimgray dimgrey dodgerblue
  firebrick floralwhite forestgreen fuchsia gainsboro ghostwhite gold goldenrod gray green greenyellow grey honeydew
  hotpink indianred indigo ivory khaki lavender lavenderblush lawngreen lemonchiffon lightblue lightcoral lightcyan
  lightgoldenrodyellow lightgray lightgreen lightgrey lightpink lightsalmon lightseagreen lightskyblue lightslategray
  lightslategrey lightsteelblue lightyellow lime limegreen linen magenta maroon mediumaquamarine mediumblue
  mediumorchid mediumpurple mediumseagreen mediumslateblue mediumspringgreen mediumturquoise mediumvioletred
  midnightblue mintcream mistyrose moccasin navajowhite navy oldlace olive olivedrab orange orangered orchid
  palegoldenrod palegreen paleturquoise palevioletred papayawhip peachpuff peru pink plum powderblue purple
  rebeccapurple red rosybrown royalblue saddlebrown salmon sandybrown seagreen seashell sienna silver skyblue
  slateblue slategray slategrey snow springgreen steelblue tan teal thistle tomato turquoise violet wheat white
  whitesmoke yellow yellowgreen`.split(/\s+/)
)

const TAKES_COLOR = /^(--|color$|background|border|outline|fill$|stroke$|box-shadow$|text-shadow$|text-decoration|caret-color$|accent-color$|column-rule)/
const FONT = /^(font|font-family|font-size|font-weight)$/
const TEXT = /^(letter-spacing|text-transform)$/
const EDGE = /^(border|outline|column-rule)(-(top|right|bottom|left|block|inline|start|end|width))*$/
const CORNER = /radius$/
const SHADOW = /^(box-shadow|text-shadow)$/
const SPACING = /^(margin|padding|gap|row-gap|column-gap|inset)(-|$)|^scroll-(margin|padding)/
const KEYWORDS = /^(0|auto|none|inherit|initial|unset|revert|normal|solid|dashed|dotted|double|hidden|transparent|currentcolor)$/i

/** The value with every var(...) taken out, including one nested inside another. */
function withoutVariables(value) {
  let text = value
  for (let before = ''; before !== text; ) {
    before = text
    text = text.replace(/var\([^()]*\)/g, ' ')
  }
  return text
}

/** The parts of a value that are not a variable, a keyword or sum punctuation. */
function fixedParts(value) {
  return withoutVariables(value)
    .replace(/\b(calc|min|max|clamp|color-mix)\(|[(),+*/]|\bin srgb\b|!important/g, ' ')
    .split(/\s+/)
    .filter(part => part && !KEYWORDS.test(part))
}

function problemIn(property, value) {
  if (HEX.test(value) || COLOR_FUNCTION.test(value)) return 'a fixed color'
  if (TAKES_COLOR.test(property)) {
    const named = withoutVariables(value).toLowerCase().match(/[a-z]+/g)?.find(word => NAMED.has(word))
    if (named) return `the fixed color "${named}"`
  }
  if (property.startsWith('--')) return null
  // A bare number outside a font value is a multiplier in a sum, as in calc(var(--inlay-space-2) * 2).
  const fixed = fixedParts(value).filter(part => FONT.test(property) || !/^-?[\d.]+$/.test(part))
  if (!fixed.length) return null
  if (FONT.test(property)) return property === 'font-family' || property === 'font' ? 'a fixed font' : 'a fixed type value'
  if (TEXT.test(property)) return 'a fixed type value'
  if (EDGE.test(property)) return 'a fixed border'
  if (CORNER.test(property)) return 'a fixed corner'
  if (SHADOW.test(property)) return 'a fixed shadow'
  if (SPACING.test(property)) return 'fixed spacing'
  return null
}

function cssFiles(folder) {
  if (!existsSync(folder)) return []
  return readdirSync(folder, { withFileTypes: true }).flatMap(entry => {
    const path = join(folder, entry.name)
    if (entry.isDirectory()) return cssFiles(path)
    return entry.name.endsWith('.css') ? [path] : []
  })
}

const problems = []
const files = [...cssFiles(join(root, 'src', 'blocks')), ...cssFiles(join(root, 'src', 'theme'))].filter(
  path => relative(root, path) !== TOKENS && !relative(root, path).startsWith(THEMES + sep)
)
for (const path of files) {
  // Comments are blanked out and line breaks kept, so the line numbers stay right.
  const css = readFileSync(path, 'utf8').replace(/\/\*[\s\S]*?\*\//g, comment => comment.replace(/[^\n]/g, ' '))
  for (const found of css.matchAll(/(?<![\w-])(--[\w-]+|[a-z-]+)\s*:\s*([^;{}]+);/gi)) {
    const [, property, value] = found
    const problem = problemIn(property.toLowerCase(), value.trim())
    if (!problem) continue
    const line = css.slice(0, found.index).split('\n').length
    problems.push(`${relative(root, path)}:${line} ${property}: ${value.trim()} is ${problem}. Use a variable from ${TOKENS}.`)
  }
}

for (const problem of problems) console.error(problem)
if (!problems.length) console.log(`No fixed visual value in ${files.length} style files`)
process.exit(problems.length ? 1 : 0)
