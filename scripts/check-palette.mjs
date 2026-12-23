// Fails if the default chart series colors are hard to see or hard to tell apart.
// Usage: node scripts/check-palette.mjs [tokens.css]
//
// It reads --inlay-series-1 to -8 from src/theme/tokens.css: the light values from the main rule and
// the dark values from the `:root.dark` rule. For each mode it checks that
//   - every color has a contrast ratio of at least 3 to 1 against each block surface listed below,
//   - neighbors in the series order stay apart for protan, deutan and tritan color vision,
//   - every pair stays apart with usual vision, and no pair collapses with any of the three.
// Distances are OKLab distances times 100, after the color-vision transforms in scripts/lib/color.mjs.
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { contrast, distance } from './lib/color.mjs'

const file = process.argv[2] ?? fileURLToPath(new URL('../src/theme/tokens.css', import.meta.url))

// The block surface in the standard Hermes theme, and the stand-in surface the review pictures use.
// A Hermes skin can move the surface, so each mode is checked against a lighter and a darker one.
const SURFACES = { light: ['#fdfdfd', '#fafafa'], dark: ['#121213', '#1e1e21'] }
const COUNT = 8
const MIN_CONTRAST = 3
const MIN_NEIGHBOR = 8 // neighbors in the series order, with each color-vision difference
const MIN_ANY_PAIR = 6 // any two series, with each color-vision difference
const MIN_USUAL = 15 // any two series, with usual vision
const DIFFERENCES = ['protan', 'deutan', 'tritan']

const css = readFileSync(file, 'utf8').replace(/\/\*[\s\S]*?\*\//g, '')
function seriesIn(rule) {
  return Array.from({ length: COUNT }, (_, i) => new RegExp(`--inlay-series-${i + 1}\\s*:\\s*([^;]+);`).exec(rule)?.[1].trim())
}
const rules = [...css.matchAll(/([^{}]+)\{([^{}]*)\}/g)].map(([, selector, body]) => ({ selector: selector.trim(), body }))
const palettes = {
  light: seriesIn(rules.filter(rule => !rule.selector.includes('.dark')).map(rule => rule.body).join('\n')),
  dark: seriesIn(rules.filter(rule => rule.selector.includes('.dark')).map(rule => rule.body).join('\n'))
}

const problems = []
for (const [mode, colors] of Object.entries(palettes)) {
  const missing = colors.flatMap((color, i) => (/^#[0-9a-f]{6}$/i.test(color ?? '') ? [] : [i + 1]))
  if (missing.length) {
    problems.push(`${mode}: series ${missing.join(', ')} must be set to a six-digit hex color`)
    continue
  }
  let lowest = Infinity
  colors.forEach((color, i) => {
    for (const surface of SURFACES[mode]) {
      const ratio = contrast(color, surface)
      lowest = Math.min(lowest, ratio)
      if (ratio < MIN_CONTRAST) {
        problems.push(`${mode}: series ${i + 1} (${color}) has contrast ${ratio.toFixed(2)} to 1 on ${surface}, below ${MIN_CONTRAST} to 1`)
      }
    }
  })
  const closest = { usual: Infinity, neighbor: Infinity, pair: Infinity }
  for (let a = 0; a < COUNT; a++) {
    for (let b = a + 1; b < COUNT; b++) {
      const names = `series ${a + 1} (${colors[a]}) and ${b + 1} (${colors[b]})`
      const usual = distance(colors[a], colors[b])
      closest.usual = Math.min(closest.usual, usual)
      if (usual < MIN_USUAL) problems.push(`${mode}: ${names} are ${usual.toFixed(1)} apart with usual vision, below ${MIN_USUAL}`)
      for (const vision of DIFFERENCES) {
        const apart = distance(colors[a], colors[b], vision)
        const neighbors = b === a + 1
        const least = neighbors ? MIN_NEIGHBOR : MIN_ANY_PAIR
        closest[neighbors ? 'neighbor' : 'pair'] = Math.min(closest[neighbors ? 'neighbor' : 'pair'], apart)
        if (apart < least) problems.push(`${mode}: ${names} are ${apart.toFixed(1)} apart with ${vision} vision, below ${least}`)
      }
    }
  }
  if (!problems.length) {
    console.log(
      `${mode}: lowest contrast ${lowest.toFixed(2)} to 1, closest neighbors ${closest.neighbor.toFixed(1)}, ` +
        `closest other pair ${closest.pair.toFixed(1)}, closest pair with usual vision ${closest.usual.toFixed(1)}`
    )
  }
}

for (const problem of problems) console.error(problem)
if (!problems.length) console.log('The series colors pass in light and dark')
process.exit(problems.length ? 1 : 0)
