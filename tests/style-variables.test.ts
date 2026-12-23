// @vitest-environment node
import { readFileSync } from 'node:fs'
import { expect, it } from 'vitest'

const TOKENS = readFileSync('src/theme/tokens.css', 'utf8')
const PAGE = readFileSync('docs/style-variables.md', 'utf8')

/** The variables a tokens file defines. */
function defined(css: string) {
  return [...new Set([...css.matchAll(/^\s*(--inlay-[\w-]+)\s*:/gm)].map(found => found[1]!))]
}

/** The variables a page describes: a table row that starts with the name and has a purpose. */
function listed(page: string) {
  return [...page.matchAll(/^\| `(--inlay-[\w-]+)` \| [^|\s][^|]*\|/gm)].map(found => found[1]!)
}

const missing = (css: string, page: string) => defined(css).filter(name => !listed(page).includes(name))

it('lists every variable in tokens.css with its purpose', () => {
  expect(defined(TOKENS).length).toBeGreaterThan(40)
  expect(missing(TOKENS, PAGE)).toEqual([])
})

it('lists no variable twice and none that tokens.css lacks', () => {
  const names = listed(PAGE)
  expect(names.filter((name, i) => names.indexOf(name) !== i)).toEqual([])
  expect(names.filter(name => !defined(TOKENS).includes(name))).toEqual([])
})

it('notices a variable that is added to tokens.css and not to the page', () => {
  const css = TOKENS.replace('--inlay-shadow: none;', '--inlay-shadow: none;\n  --inlay-glow: none;')
  expect(missing(css, PAGE)).toEqual(['--inlay-glow'])
})

it('notices a variable whose row is taken off the page, or has no purpose', () => {
  expect(missing(TOKENS, PAGE.replace(/^\| `--inlay-border-width` .*\n/m, ''))).toEqual(['--inlay-border-width'])
  expect(missing(TOKENS, PAGE.replace(/^(\| `--inlay-corner` \|)[^|]*\|/m, '$1 |'))).toEqual(['--inlay-corner'])
})

it('gives the same series colors on the page as in tokens.css', () => {
  for (const [, number, light, dark] of PAGE.matchAll(/^\| `--inlay-series-(\d)` \|[^|]*\| `(#[0-9a-f]{6})` \| `(#[0-9a-f]{6})` \|/gm)) {
    const values = [...TOKENS.matchAll(new RegExp(`--inlay-series-${number}:\\s*(#[0-9a-f]{6});`, 'g'))].map(found => found[1])
    expect(values, `series ${number}`).toEqual([light, dark])
  }
})
